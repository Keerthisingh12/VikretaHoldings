# Overview

This is a full-stack MERN (MongoDB Express React Node.js) business portfolio website for "Vikreta," an Indian MSME holding company based in Bhopal. The application showcases multiple businesses under the Vikreta umbrella with individual business pages, product catalogs, and a comprehensive admin dashboard for content management.

The system features a modern dark theme with elegant design, responsive layouts, and complete CRUD functionality for managing business information and products through a secure admin interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for type safety and modern development practices
- **Vite** as the build tool for fast development and optimized production builds
- **Wouter** for lightweight client-side routing instead of React Router
- **TailwindCSS** with custom dark theme variables for consistent, elegant styling
- **shadcn/ui** component library providing pre-built, accessible UI components
- **TanStack Query** for efficient server state management and data fetching
- **React Hook Form** with Zod validation for robust form handling

## Backend Architecture
- **Express.js** server with TypeScript for API endpoints and middleware
- **In-memory storage** (MemStorage) as the primary data layer, pre-populated with sample data
- **JWT-based authentication** for admin access with bcrypt password hashing
- **RESTful API design** with consistent error handling and logging middleware
- **Drizzle ORM** configuration ready for PostgreSQL integration when needed

## Database Schema Design
The system uses a relational data model with three main entities:
- **Users**: Admin accounts with username/password authentication
- **Businesses**: Company information including name, description, contact details, and metadata
- **Products**: Catalog items linked to businesses with pricing, categories, and images

## Authentication & Authorization
- **JWT tokens** with 24-hour expiration for admin sessions
- **Secure password hashing** using bcrypt with salt rounds
- **Token verification middleware** protecting admin routes
- **Client-side auth state management** with localStorage persistence

## API Structure
RESTful endpoints organized by resource:
- `/api/auth/*` - Authentication endpoints (login, verify)
- `/api/businesses/*` - Business CRUD operations
- `/api/businesses/:id/products` - Product management per business
- Consistent JSON responses with proper HTTP status codes

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL database driver for future database integration
- **drizzle-orm & drizzle-kit**: Type-safe ORM with schema migrations support
- **bcryptjs**: Password hashing for secure authentication
- **jsonwebtoken**: JWT token generation and verification

## UI & Styling
- **@radix-ui/***: Comprehensive set of accessible, unstyled UI primitives
- **tailwindcss**: Utility-first CSS framework with custom design system
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Icon library for consistent iconography

## Development Tools
- **@replit/vite-plugin-***: Replit-specific development plugins for enhanced IDE integration
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution environment for development server

## Planned Integrations
- **PostgreSQL**: Database migration ready through Drizzle configuration
- **Google Maps API**: Address display and mapping functionality (referenced in requirements)
- **Image Upload Service**: Product and business image management system
- **Email Service**: Contact form and notification system