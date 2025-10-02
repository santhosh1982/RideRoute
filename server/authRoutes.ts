
import { Router } from "express";
import { storage } from "./storage";
import { hashPassword, comparePassword, createJWT } from "./auth";
import { protect } from "./auth";

const router = Router();

// Register a new user
router.post("/register", async (req, res) => {
  const { email, password, firstName, lastName } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const hashedPassword = await hashPassword(password);
    const user = await storage.upsertUser({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });

    const token = createJWT(user);
    res.cookie("token", token, { httpOnly: true, secure: true });
    res.json({ user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error registering user" });
  }
});

// Login a user
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await storage.getUserByEmail(email);

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValid = await comparePassword(password, user.password);

    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = createJWT(user);
    res.cookie("token", token, { httpOnly: true, secure: true });
    res.json({ user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error logging in" });
  }
});

// Logout a user
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

// Get the current user
router.get("/me", protect, async (req: any, res) => {
  try {
    const user = await storage.getUserById(req.user.id);
    res.json({ user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error getting user" });
  }
});

export default router;
