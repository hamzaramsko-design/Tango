# replit.md

## Overview

This is an Arabic-focused AI chat application built with a React frontend and Express backend. The application provides a conversational interface where users can send messages and receive AI-powered responses via OpenAI's GPT-4o model. The interface is designed with RTL (right-to-left) support for Arabic language users, featuring a sophisticated, minimal design with teal/emerald color theming.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management with polling-based updates (3-second intervals for message sync)
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Theming**: next-themes for dark/light mode support with CSS variables
- **Animations**: Framer Motion for smooth message transitions
- **RTL Support**: Native RTL layout with Cairo font family for Arabic typography

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Session Management**: express-session with memorystore for development (connect-pg-simple available for production)
- **AI Integration**: OpenAI API via Replit AI Integrations (gpt-4o model for chat, gpt-image-1 for image generation)

### Data Storage
- **Primary Database**: PostgreSQL accessed via Drizzle ORM
- **Schema Location**: `shared/schema.ts` defines the messages table with session-based message isolation
- **Session Storage**: In-memory store with 24-hour expiry (development), PostgreSQL-backed sessions available for production

### API Structure
- `GET /api/messages` - Retrieve messages for current session
- `POST /api/messages` - Send user message and receive AI response
- Routes defined in `shared/routes.ts` with Zod validation schemas

### Build System
- **Development**: Vite dev server with HMR, tsx for server hot-reload
- **Production**: esbuild bundles server code, Vite builds client assets
- **Output**: `dist/` directory with `index.cjs` (server) and `public/` (client assets)

### Replit Integrations
Pre-built modules in `server/replit_integrations/`:
- **batch**: Rate-limited batch processing for LLM operations
- **chat**: Conversation management with persistent storage
- **image**: Image generation via OpenAI's gpt-image-1 model

## External Dependencies

### AI Services
- **OpenAI API**: Accessed via Replit AI Integrations with environment variables `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Database
- **PostgreSQL**: Required via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations via `npm run db:push`

### Session Management
- **express-session**: Session handling with `SESSION_SECRET` environment variable (falls back to `dev_secret` in development)

### UI Components
- **shadcn/ui**: Full component library with Radix UI primitives
- **Lucide React**: Icon library
- **Google Fonts**: Cairo font for Arabic typography, DM Sans and Fira Code for additional typography needs