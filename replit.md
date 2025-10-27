# Cross-Exchange Arbitrage Trading System

## Overview

This is an educational cryptocurrency arbitrage trading platform that simulates cross-exchange price monitoring and opportunity detection. The system tracks real-time market data across multiple exchanges (Binance and Huobi), identifies arbitrage opportunities based on price spreads, and provides risk management tools for monitoring trading positions and account balances.

**Core Purpose**: Educational demonstration of arbitrage trading mechanics with simulated market data, order execution, and portfolio risk tracking.

**Key Features**:
- Real-time market price simulation across exchanges
- Automated arbitrage opportunity detection
- Strategy configuration and management
- Risk metrics monitoring and alerting
- WebSocket-based live data streaming

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling

**Design System**:
- Hybrid approach combining professional trading platform aesthetics with Material Design principles
- Typography: Inter font for UI, JetBrains Mono for numerical/financial data
- Focus on information density and real-time data clarity
- Dark mode as default theme with light mode support

**State Management**:
- TanStack Query (React Query) for server state management and caching
- React hooks for local component state
- WebSocket connections for real-time data streams (market prices, order books, arbitrage opportunities, risk metrics)

**Routing**: Wouter for lightweight client-side routing

**Key Pages**:
- Dashboard: Market overview with live price tickers, order books, and arbitrage opportunities
- Accounts: Exchange account management with balance tracking
- Strategy: Trading strategy configuration with parameters (spread thresholds, position sizing)
- Orders: Order history and status tracking
- Risk Control: Real-time risk metrics and position monitoring

### Backend Architecture

**Server Framework**: Express.js with TypeScript

**Real-time Communication**: WebSocket server (ws library) for bi-directional communication
- Broadcasts market updates, orderbook changes, arbitrage opportunities, and risk metrics
- Single WebSocket endpoint at `/ws` serving all real-time data types

**Core Services**:

1. **Market Simulator** (`market-simulator.ts`): 
   - Simulates real-time price movements for trading pairs
   - Generates realistic bid/ask spreads and order book depth
   - Uses reference prices with exchange-specific offsets to create realistic price discrepancies
   - Emits price and order book updates at regular intervals

2. **Arbitrage Engine** (`arbitrage-engine.ts`):
   - Consumes price updates from Market Simulator
   - Detects cross-exchange arbitrage opportunities by comparing bid/ask prices
   - Calculates spread percentages and potential profits
   - Enforces realistic maximum spread thresholds (5%) for simulation accuracy
   - Emits discovered opportunities to connected clients

3. **Risk Manager** (`risk-manager.ts`):
   - Calculates aggregate risk metrics across all accounts and positions
   - Monitors margin usage, exposure, and unrealized PnL
   - Generates risk alerts based on configurable thresholds
   - Provides periodic risk updates (every 5 seconds)

**API Design**: RESTful endpoints for CRUD operations on accounts, orders, positions, and strategies

**Event-Driven Architecture**: Services communicate via EventEmitter pattern, enabling loose coupling between market simulation, arbitrage detection, and client updates

### Data Storage

**Strategy**: In-memory storage with interface-based design for future database integration

**Storage Interface** (`IStorage`):
- Defines contracts for all CRUD operations
- Current implementation: `MemStorage` class using Map collections
- Prepared for migration to Drizzle ORM with PostgreSQL

**Database Schema** (defined but not yet implemented):
- PostgreSQL with Drizzle ORM planned
- Schema defined in `shared/schema.ts` with type-safe Zod validation
- Tables planned: accounts, orders, positions, strategies

**Data Models**:
- **Accounts**: Exchange account credentials, balances, margin tracking
- **Orders**: Trade orders with status, pricing, and execution details
- **Positions**: Open trading positions with unrealized PnL
- **Strategies**: Configurable trading strategies with parameters
- **Market Data**: Real-time prices, order books (in-memory only, not persisted)

**Why In-Memory for Now**: Simplifies initial development and testing; production deployment would require database persistence for accounts, orders, positions, and strategies

### External Dependencies

**Third-Party Services**:
- **None currently integrated**: System uses simulated market data rather than live exchange APIs
- Production deployment would integrate with:
  - Binance API for market data and order execution
  - Huobi API for market data and order execution
  - Authentication would require API keys stored securely per account

**UI Component Library**:
- Shadcn/ui: Unstyled, accessible component primitives
- Radix UI: Headless UI component library providing accessibility and interactions
- Tailwind CSS: Utility-first styling framework

**Database (Planned)**:
- PostgreSQL via Neon serverless database (@neondatabase/serverless)
- Drizzle ORM for type-safe database queries and migrations
- Connection via DATABASE_URL environment variable

**Real-time Communication**:
- WebSocket (ws library) for server-side WebSocket implementation
- Native browser WebSocket API on client

**Development Tools**:
- Vite: Fast development server and build tool
- TypeScript: Type safety across full stack
- ESBuild: Production bundling for server code

**Fonts**:
- Google Fonts CDN: Inter (UI text) and JetBrains Mono (numerical data)