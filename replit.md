# Overview

TaskFlow is a modern, full-stack web application designed as a part-time work platform that connects users with task opportunities. The platform provides a comprehensive system for task management, user authentication via Discord, real-time chat functionality, payment processing, and administrative controls. Built with a React frontend and Express backend, TaskFlow offers a seamless experience for both workers seeking tasks and administrators managing the platform.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
TaskFlow uses a React-based single-page application (SPA) built with TypeScript and Vite for fast development and building. The frontend follows a component-based architecture with:

- **UI Framework**: Shadcn/ui components built on top of Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Real-time Communication**: WebSocket integration for live chat functionality

The frontend is organized into logical modules including authentication, task management, payment handling, chat, and admin functionality, with shared UI components and utilities.

## Backend Architecture
The backend uses Express.js with TypeScript in an ESM environment, providing REST API endpoints and WebSocket support:

- **API Structure**: RESTful endpoints organized by feature (tasks, payments, chat, users, admin)
- **WebSocket Server**: Real-time chat functionality with user connection management
- **Middleware**: Custom logging, error handling, and development-specific middleware
- **Development Setup**: Vite integration for hot module replacement and development server

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations:

- **Database**: PostgreSQL via Neon Database serverless connection
- **ORM**: Drizzle ORM with schema-first approach for type safety
- **Schema Design**: Normalized schema with proper relationships between users, tasks, payments, and chat messages
- **Migrations**: Drizzle Kit for schema migrations and database management
- **Connection Pooling**: Neon serverless connection pooling for efficient database access

Key database entities include users with Discord authentication, tasks with status tracking, payments with UPI integration, and chat messages with user relations.

## Authentication and Authorization
The system implements Discord OAuth-based authentication with role-based access control:

- **Discord OAuth**: Primary authentication method using Discord's OAuth2 flow
- **User Roles**: Role-based system with 'user' and 'admin' permissions
- **Session Management**: Client-side authentication state management with localStorage persistence
- **Authorization**: Route and feature-level access control based on user roles

## Real-time Features
TaskFlow includes real-time capabilities for enhanced user experience:

- **WebSocket Chat**: Live chat system with user presence and message broadcasting
- **Connection Management**: Active user tracking and connection state management
- **Message Broadcasting**: Real-time message delivery to all connected clients
- **Client Reconnection**: Automatic WebSocket connection handling

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database hosting
- **Connection Management**: WebSocket constructor integration for Neon serverless

## Authentication Services
- **Discord OAuth2**: Third-party authentication provider for user login
- **Discord API**: User profile and avatar retrieval

## Payment Integration
- **UPI Payment System**: Indian payment system integration for task payments
- **Payment Status Tracking**: Comprehensive payment lifecycle management

## Development Tools
- **Vite**: Build tool and development server with HMR
- **Replit Integration**: Development environment integration with runtime error handling
- **TypeScript**: Type safety across the full stack
- **ESLint/Prettier**: Code quality and formatting tools

## UI and Styling
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Fonts**: Google Fonts integration (Inter, Architects Daughter, DM Sans, Fira Code, Geist Mono)
- **Icons**: Lucide React icons and React Icons for consistent iconography

## Validation and Forms
- **Zod**: Schema validation for API requests and form data
- **React Hook Form**: Form state management and validation
- **Drizzle-Zod**: Integration between Drizzle schemas and Zod validation