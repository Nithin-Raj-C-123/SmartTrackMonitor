# Smart Railway Track Inspection System

## Overview

The Smart Railway Track Inspection System is a real-time monitoring and management platform for railway infrastructure. It provides GPS-based visualization of track sections, automated fault detection, inspection history tracking, and comprehensive reporting capabilities. The system supports QR code-based inspections, WebSocket-powered live updates, sound alerts for critical faults, and export functionality for inspection data.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component System**: 
- Radix UI primitives for accessible, headless components
- shadcn/ui component library with customized "new-york" style
- Tailwind CSS for styling with custom design tokens
- Material Design 3 inspired dashboard with influence from monitoring systems (Grafana, Linear, DataDog)

**State Management**:
- TanStack Query (React Query) for server state management with aggressive caching (staleTime: Infinity)
- Local React state for UI interactions
- WebSocket integration for real-time updates that invalidate cached queries

**Routing**: Wouter for lightweight client-side routing

**Key Design Decisions**:
- Full viewport dashboard approach (no traditional hero section)
- Fixed sidebar navigation (256px width)
- Enterprise-focused data-intensive UI with clear information hierarchy
- Typography: Inter for UI text, JetBrains Mono for technical data/IDs
- Responsive grid system: 4-column for metrics, 2-column for map views, adapts to mobile
- Dark/light theme support with localStorage persistence

### Backend Architecture

**Runtime**: Node.js with Express.js

**API Pattern**: RESTful HTTP endpoints with real-time WebSocket layer

**Key Routes**:
- `/api/sections` - CRUD operations for track sections
- `/api/sections/:id/status` - Update section status and create inspection records
- `/api/inspections` - Retrieve inspection history
- `/ws` - WebSocket endpoint for real-time updates

**Real-time Updates**:
- WebSocket server broadcasts events on data changes (section_created, section_updated, section_deleted, inspection_created)
- Clients maintain persistent connections with automatic reconnection (3-second delay)
- Events trigger React Query cache invalidation on frontend

**Data Validation**: Zod schemas with drizzle-zod integration for type-safe validation

### Data Storage

**Database**: PostgreSQL (configured for Neon serverless via `@neondatabase/serverless`)

**ORM**: Drizzle ORM with type-safe schema definitions

**Schema Design**:

1. **track_sections table**:
   - Stores section metadata (name, status, GPS coordinates, QR codes)
   - Tracks fault counts (total and critical)
   - Records last inspection details
   - Status values: "safe", "faulty", "critical"

2. **inspection_history table**:
   - Complete audit trail of all inspections
   - Foreign key relationship to track_sections (cascade delete)
   - Captures inspector, notes, fault severity, timestamp, GPS location
   - Fault severity levels: "low", "medium", "high", "critical"

3. **system_settings table**:
   - Global application configuration
   - Auto-refresh intervals, sound alert preferences, theme settings

**Migration Strategy**: Drizzle Kit with migrations directory, schema-first approach

### Authentication and Authorization

**Current State**: No authentication system implemented

**Consideration**: The application currently assumes trusted internal network access. Future implementations should add authentication middleware for production deployments.

### External Dependencies

**Database Service**: Neon Serverless PostgreSQL
- WebSocket-based connection pooling
- Environment variable: `DATABASE_URL` (required)

**Maps & Geolocation**:
- Leaflet.js for interactive map rendering
- Custom marker icons for status visualization (safe=green, faulty=yellow, critical=red)
- OpenStreetMap tile layer

**QR Code Generation & Scanning**:
- `qrcode.react` for SVG QR code generation
- `html5-qrcode` for camera-based scanning
- QR codes encode JSON: `{id, name, type: "railway-track-section"}`

**Chart Visualization**:
- Recharts for responsive bar and pie charts
- Status distribution and trend analysis

**Audio Alerts**:
- Web Audio API for sound generation (no external dependencies)
- Context-based alerts: warning (600Hz sine), critical (800Hz square), success (400Hz sine)
- User-controllable via settings with localStorage persistence

**Development Tools**:
- Replit-specific plugins for development environment
- ESBuild for production server bundling
- TypeScript with strict mode enabled

**Font Loading**:
- Google Fonts CDN for Inter (UI) and JetBrains Mono (technical data)

**Key Architectural Patterns**:
- Separation of concerns: `/client`, `/server`, `/shared` directories
- Shared schema definitions between frontend and backend via `/shared/schema.ts`
- Path aliases for clean imports (`@/`, `@shared/`, `@assets/`)
- Storage abstraction layer (IStorage interface) for database operations
- Broadcast pattern for WebSocket updates to all connected clients