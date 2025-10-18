# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Running the Application
```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build production bundle with Turbopack
npm run start        # Start production server
npm run lint         # Run ESLint
```

## Project Architecture

### Tech Stack
- **Framework**: Next.js 15.5.6 with App Router
- **Styling**: Tailwind CSS v4 with custom design system
- **Authentication**: Supabase Auth with SSR support
- **UI Components**: Configured for shadcn/ui components (New York style)
- **Database**: Supabase (PostgreSQL)
- **Package Manager**: npm (with lockfile)

### Authentication Flow
This application implements a robust authentication system using Supabase:

1. **Middleware Protection**: All routes are protected by middleware (`middleware.ts`) that checks user authentication status and redirects unauthenticated users to `/auth`

2. **Dual Client Architecture**:
   - Server-side client (`lib/supabase/server.ts`) for Server Components and API routes
   - Client-side client (`lib/supabase/client.ts`) for Client Components

3. **Auth Pages Structure**:
   - `/auth` - Main authentication page with login/signup toggle
   - `/auth/callback` - Handles OAuth redirects and email confirmations
   - `/auth/logout` - POST endpoint for signing out users

4. **Session Management**: Uses Next.js cookies with Supabase's SSR pattern for seamless session persistence across server and client

### Key Architectural Patterns

#### File Structure
```
app/                    # Next.js App Router pages
├── auth/              # Authentication-related pages
├── layout.tsx         # Root layout with Geist fonts
└── page.tsx          # Protected home page showing user profile

lib/                   # Shared utilities
├── supabase/         # Supabase client configurations
└── utils.ts          # Tailwind utility function (cn)

utils/supabase/        # Supabase middleware utilities
└── middleware.ts     # Session update logic for Next.js middleware

middleware.ts          # Next.js middleware for route protection
```

#### Environment Variables
The application expects these Supabase environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

#### Component Architecture
- Uses TypeScript with strict type checking
- Configured for shadcn/ui components with Lucide icons
- Tailwind CSS with custom CSS variables for theming
- Server Components by default with 'use client' directive where needed

#### Authentication State Management
- Server Components: Use `lib/supabase/server.ts` for authenticated requests
- Client Components: Use `lib/supabase/client.ts` for real-time auth state
- Middleware: Handles automatic session refresh and route protection

### Development Notes

#### Authentication Implementation
- The home page (`app/page.tsx`) is server-protected and redirects to `/auth` if user is not authenticated
- Auth page (`app/auth/page.tsx`) is client-side with full interactivity for login/signup
- Email confirmation flow redirects back to the app after successful verification
- Logout functionality uses a form POST to the `/auth/logout` route

#### Styling Approach
- Uses Tailwind v4 with PostCSS integration
- Custom design tokens defined in CSS variables
- Responsive design with mobile-first approach
- Geist Sans and Geist Mono fonts from Google Fonts

#### Build Configuration
- Uses Turbopack for both development and production builds
- ESLint configuration with Next.js rules
- TypeScript configuration with strict type checking