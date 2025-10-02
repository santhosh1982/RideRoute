# RideRoute: A Ride-Sharing Application

## Project Overview

RideRoute is a full-stack ride-sharing application built with a modern tech stack. It allows users to book rides, manage their wallet, and pay for services. The project is structured as a monorepo with a `client` (frontend) and a `server` (backend).

### Key Technologies

*   **Frontend:**
    *   **Framework:** React with Vite
    *   **Language:** TypeScript
    *   **UI Components:** Radix UI and shadcn/ui
    *   **Styling:** Tailwind CSS
    *   **Map:** Google Maps API
    *   **Routing:** wouter

*   **Backend:**
    *   **Framework:** Express.js
    *   **Language:** TypeScript
    *   **Database:** PostgreSQL (via Neon)
    *   **ORM:** Drizzle ORM
    *   **Authentication:** Replit Auth (Passport.js and OpenID Connect)
    *   **Payments:** Stripe

*   **Shared:**
    *   **Schema and Validation:** Drizzle Zod and Zod

## Building and Running

### Prerequisites

*   Node.js and npm
*   A PostgreSQL database (e.g., from [Neon](https://neon.tech/))
*   A Google Maps API key
*   A Stripe account and API keys

### Environment Variables

Create a `.env` file in the root of the project with the following variables:

```
DATABASE_URL="your_database_url"
GOOGLE_MAPS_API_KEY="your_google_maps_api_key"
STRIPE_SECRET_KEY="your_stripe_secret_key"
REPL_AUTH_CLIENT_ID="your_replit_auth_client_id"
REPL_AUTH_CLIENT_SECRET="your_replit_auth_client_secret"
```

### Installation

```bash
npm install
```

### Development

To start the development server for both the client and server:

```bash
npm run dev
```

This will start the backend server on the port specified by the `PORT` environment variable (defaults to 5000) and the Vite development server for the frontend.

### Building for Production

To build the application for production:

```bash
npm run build
```

This will create a `dist` directory with the compiled server code and the static frontend assets in `dist/public`.

### Running in Production

To start the production server:

```bash
npm run start
```

### Database Migrations

To push database schema changes:

```bash
npm run db:push
```

## Development Conventions

*   **Code Style:** The project uses Prettier for code formatting.
*   **Typing:** The project is written in TypeScript and uses Zod for runtime validation.
*   **Commits:** Commit messages should follow the [Conventional Commits](https.conventionalcommits.org/en/v1.0.0/) specification.
*   **Branching:** Create a new branch for each feature or bug fix.
