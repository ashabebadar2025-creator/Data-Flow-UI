# BetterPlugins Hub

A professional Minecraft plugin platform inspired by Modrinth and Replit.

## Features
- **Modern UI**: Dark-themed, high-performance interface with Framer Motion animations.
- **Plugin Directory**: Browse, search, and filter premium Minecraft plugins.
- **Admin Dashboard**: Full control over plugins, versions, and feedback.
- **Authentication**: Secure Google Login integration via Replit Auth.
- **Feedback System**: Integrated review and suggestion system.

## Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, Shadcn UI
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OIDC)

## Setup for External Hosting
To run this project outside of Replit, you will need to:
1.  **Environment Variables**: Create a `.env` file with the following:
    - `DATABASE_URL`: Your PostgreSQL connection string.
    - `SESSION_SECRET`: A secure random string for sessions.
    - `REPL_ID`: Your Replit ID (for Replit Auth).
2.  **Authentication**: This project uses Replit Auth. To use a different provider (like Google OAuth directly or Clerk), you would need to replace the `server/replit_integrations/auth` logic.
3.  **Deployment**:
    - Install dependencies: `npm install`
    - Push database schema: `npm run db:push`
    - Start the app: `npm run dev`

## License
MIT
