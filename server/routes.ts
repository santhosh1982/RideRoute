import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertBookingSchema, insertWalletTransactionSchema } from "@shared/schema";
import { z } from "zod";

// Initialize Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found. Stripe functionality will be disabled.');
}

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
}) : null;

// Google Maps API key validation
if (!process.env.GOOGLE_MAPS_API_KEY) {
  console.warn('GOOGLE_MAPS_API_KEY not found. Google Maps functionality may be limited.');
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Google Maps configuration
  app.get('/api/config/maps', (req, res) => {
    res.json({
      apiKey: process.env.GOOGLE_MAPS_API_KEY || '',
    });
  });

  // Booking routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        userId,
      });

      const booking = await storage.createBooking(bookingData);
      
      // If payment method is wallet, process payment
      if (booking.paymentMethod === 'wallet') {
        const userBalance = parseFloat(await storage.getUserWalletBalance(userId));
        const bookingPrice = parseFloat(booking.estimatedPrice);

        if (userBalance >= bookingPrice) {
          // Deduct from wallet
          const newBalance = (userBalance - bookingPrice).toFixed(2);
          await storage.updateUserWalletBalance(userId, newBalance);

          // Create wallet transaction
          await storage.createWalletTransaction({
            userId,
            amount: `-${booking.estimatedPrice}`,
            type: 'debit',
            description: `Payment for booking to ${booking.destinationAddress}`,
            bookingId: booking.id,
          });

          // Update booking payment status
          await storage.updateBooking(booking.id, {
            paymentStatus: 'paid',
            finalPrice: booking.estimatedPrice,
          });
        } else {
          return res.status(400).json({ message: 'Insufficient wallet balance' });
        }
      }

      res.json(booking);
    } catch (error) {
      console.error('Error creating booking:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid booking data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create booking' });
    }
  });

  app.get('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getUserBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      res.status(500).json({ message: 'Failed to fetch bookings' });
    }
  });

  app.get('/api/bookings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const booking = await storage.getBooking(id);
      
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      
      // Check if user owns this booking
      if (booking.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      res.json(booking);
    } catch (error) {
      console.error('Error fetching booking:', error);
      res.status(500).json({ message: 'Failed to fetch booking' });
    }
  });

  // Wallet routes
  app.get('/api/wallet/balance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const balance = await storage.getUserWalletBalance(userId);
      res.json({ balance });
    } catch (error) {
      console.error('Error fetching wallet balance:', error);
      res.status(500).json({ message: 'Failed to fetch wallet balance' });
    }
  });

  app.get('/api/wallet/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getUserWalletTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching wallet transactions:', error);
      res.status(500).json({ message: 'Failed to fetch wallet transactions' });
    }
  });

  // Stripe payment routes
  app.post('/api/create-payment-intent', isAuthenticated, async (req: any, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ message: 'Stripe not configured' });
      }

      const { amount } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: 'Invalid amount' });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          userId: req.user.claims.sub,
          type: 'wallet_topup',
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.post('/api/wallet/topup', isAuthenticated, async (req: any, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ message: 'Stripe not configured' });
      }

      const { paymentIntentId } = req.body;
      const userId = req.user.claims.sub;

      // Verify payment intent
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({ message: 'Payment not successful' });
      }

      if (paymentIntent.metadata.userId !== userId) {
        return res.status(403).json({ message: 'Payment intent does not belong to user' });
      }

      const amount = (paymentIntent.amount / 100).toFixed(2); // Convert from cents
      const currentBalance = parseFloat(await storage.getUserWalletBalance(userId));
      const newBalance = (currentBalance + parseFloat(amount)).toFixed(2);

      // Update wallet balance
      await storage.updateUserWalletBalance(userId, newBalance);

      // Create wallet transaction
      await storage.createWalletTransaction({
        userId,
        amount,
        type: 'credit',
        description: 'Wallet top-up via Stripe',
        stripePaymentIntentId: paymentIntentId,
      });

      res.json({ success: true, newBalance });
    } catch (error: any) {
      console.error('Error processing wallet top-up:', error);
      res.status(500).json({ message: 'Failed to process wallet top-up' });
    }
  });

  // Price calculation endpoint
  app.post('/api/calculate-price', async (req, res) => {
    try {
      const { distance, vehicleType } = req.body;
      
      // Base pricing logic (in a real app, this would be more sophisticated)
      const baseFare = 5.00;
      const perKmRate = {
        economy: 1.50,
        premium: 2.25,
        suv: 2.95,
      };
      
      const rate = perKmRate[vehicleType as keyof typeof perKmRate] || perKmRate.economy;
      const estimatedPrice = (baseFare + (distance * rate)).toFixed(2);
      
      res.json({
        baseFare: baseFare.toFixed(2),
        distanceCharge: (distance * rate).toFixed(2),
        estimatedPrice,
      });
    } catch (error) {
      console.error('Error calculating price:', error);
      res.status(500).json({ message: 'Failed to calculate price' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
