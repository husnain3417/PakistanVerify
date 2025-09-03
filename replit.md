# Overview

PakiFactCheck is a full-stack news verification platform built for Pakistan, designed to combat misinformation by providing comprehensive fact-checking capabilities. The application allows users to submit news articles for verification, view verified and flagged content, and enables administrators to moderate submissions. Built with a modern React frontend and Express.js backend, it features a comprehensive authentication system using Replit Auth and a PostgreSQL database for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect for secure user authentication
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful API endpoints with proper error handling and validation

## Database Design
- **Database**: PostgreSQL with Neon serverless connection
- **Schema Management**: Drizzle migrations for version control
- **Key Tables**:
  - `users`: User profiles with role-based access (user, moderator, admin)
  - `articles`: News articles with verification status (pending, verified, flagged)
  - `categories`: Article categorization system
  - `sessions`: Session storage for authentication (required for Replit Auth)

## Authentication & Authorization
- **Provider**: Replit Auth with OIDC for seamless integration
- **Session Strategy**: Server-side sessions with PostgreSQL persistence
- **Role System**: Three-tier access control (user, moderator, admin)
- **Security**: HTTPS-only cookies, CSRF protection, and secure session handling

## Data Flow & State Management
- **Client State**: TanStack Query for caching and synchronization
- **Form Handling**: React Hook Form with Zod validation
- **Real-time Updates**: Query invalidation for immediate UI updates
- **Error Handling**: Centralized error management with user-friendly messaging

## Project Structure
- **Monorepo Layout**: Client, server, and shared code in organized directories
- **Shared Schema**: Common TypeScript types and Zod schemas in `/shared`
- **Development**: Hot reloading with Vite dev server proxying to Express
- **Production**: Static file serving with Express in production mode

# External Dependencies

## Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection for Neon database
- **drizzle-orm**: Type-safe ORM for database operations and migrations
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React routing solution

## Authentication & Security
- **openid-client**: OpenID Connect client for Replit Auth integration
- **passport**: Authentication middleware for Express
- **express-session**: Session management with PostgreSQL store
- **connect-pg-simple**: PostgreSQL session store adapter

## UI & Styling
- **@radix-ui/react-***: Accessible UI primitives for components
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Icon library for consistent iconography

## Form & Validation
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Validation resolver for Zod integration
- **zod**: Schema validation for type-safe data handling
- **drizzle-zod**: Bridge between Drizzle schemas and Zod validation

## Development Tools
- **typescript**: Static type checking for JavaScript
- **vite**: Fast build tool and development server
- **tsx**: TypeScript execution for server development
- **esbuild**: Fast JavaScript bundler for production builds

## Utility Libraries
- **date-fns**: Modern date manipulation library
- **clsx**: Utility for constructing className strings
- **nanoid**: URL-safe unique string ID generator