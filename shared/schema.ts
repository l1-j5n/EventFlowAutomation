import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums and constants
export const exchanges = ["binance", "huobi"] as const;
export type Exchange = typeof exchanges[number];

export const tradingPairs = ["BTC/USDT", "ETH/USDT", "BNB/USDT", "SOL/USDT", "XRP/USDT"] as const;
export type TradingPair = typeof tradingPairs[number];

export const orderSides = ["buy", "sell"] as const;
export type OrderSide = typeof orderSides[number];

export const orderTypes = ["market", "limit"] as const;
export type OrderType = typeof orderTypes[number];

export const orderStatuses = ["pending", "filled", "cancelled", "rejected"] as const;
export type OrderStatus = typeof orderStatuses[number];

export const accountStatuses = ["connected", "disconnected", "error"] as const;
export type AccountStatus = typeof accountStatuses[number];

// Market Price (real-time data from exchanges)
export interface MarketPrice {
  exchange: Exchange;
  symbol: TradingPair;
  price: number;
  bid: number;
  ask: number;
  volume24h: number;
  change24h: number;
  timestamp: number;
}

// Order Book Entry
export interface OrderBookEntry {
  price: number;
  quantity: number;
  total: number;
}

export interface OrderBook {
  exchange: Exchange;
  symbol: TradingPair;
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  timestamp: number;
}

// Accounts table
export const accounts = pgTable("accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  exchange: text("exchange").notNull(),
  balance: decimal("balance", { precision: 18, scale: 8 }).notNull().default("10000"),
  availableBalance: decimal("available_balance", { precision: 18, scale: 8 }).notNull().default("10000"),
  marginUsed: decimal("margin_used", { precision: 18, scale: 8 }).notNull().default("0"),
  status: text("status").notNull().default("connected"),
  apiConnected: boolean("api_connected").notNull().default(true),
  lastUpdate: timestamp("last_update").defaultNow(),
});

export const insertAccountSchema = createInsertSchema(accounts).omit({
  id: true,
  lastUpdate: true,
});

export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Account = typeof accounts.$inferSelect;

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull(),
  exchange: text("exchange").notNull(),
  symbol: text("symbol").notNull(),
  side: text("side").notNull(),
  type: text("type").notNull(),
  price: decimal("price", { precision: 18, scale: 8 }).notNull(),
  quantity: decimal("quantity", { precision: 18, scale: 8 }).notNull(),
  filled: decimal("filled", { precision: 18, scale: 8 }).notNull().default("0"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  filledAt: timestamp("filled_at"),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  filled: true,
  status: true,
  createdAt: true,
  filledAt: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Positions table
export const positions = pgTable("positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull(),
  exchange: text("exchange").notNull(),
  symbol: text("symbol").notNull(),
  side: text("side").notNull(),
  entryPrice: decimal("entry_price", { precision: 18, scale: 8 }).notNull(),
  quantity: decimal("quantity", { precision: 18, scale: 8 }).notNull(),
  currentPrice: decimal("current_price", { precision: 18, scale: 8 }).notNull(),
  unrealizedPnL: decimal("unrealized_pnl", { precision: 18, scale: 8 }).notNull().default("0"),
  marginUsed: decimal("margin_used", { precision: 18, scale: 8 }).notNull(),
  openedAt: timestamp("opened_at").defaultNow(),
});

export const insertPositionSchema = createInsertSchema(positions).omit({
  id: true,
  unrealizedPnL: true,
  openedAt: true,
});

export type InsertPosition = z.infer<typeof insertPositionSchema>;
export type Position = typeof positions.$inferSelect;

// Arbitrage Opportunities (calculated in real-time)
export interface ArbitrageOpportunity {
  id: string;
  symbol: TradingPair;
  buyExchange: Exchange;
  sellExchange: Exchange;
  buyPrice: number;
  sellPrice: number;
  spread: number;
  spreadPercent: number;
  estimatedProfit: number;
  requiredCapital: number;
  timestamp: number;
  isActive: boolean;
}

// Strategy Configuration
export const strategies = pgTable("strategies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'arbitrage' or 'trend_following'
  isActive: boolean("is_active").notNull().default(false),
  minSpreadPercent: decimal("min_spread_percent", { precision: 5, scale: 2 }).notNull().default("0.5"),
  maxPositionSize: decimal("max_position_size", { precision: 18, scale: 8 }).notNull().default("1000"),
  maxMarginUsage: decimal("max_margin_usage", { precision: 5, scale: 2 }).notNull().default("70"),
  stopLossPercent: decimal("stop_loss_percent", { precision: 5, scale: 2 }).notNull().default("2"),
  takeProfitPercent: decimal("take_profit_percent", { precision: 5, scale: 2 }).notNull().default("5"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStrategySchema = createInsertSchema(strategies).omit({
  id: true,
  createdAt: true,
});

export type InsertStrategy = z.infer<typeof insertStrategySchema>;
export type Strategy = typeof strategies.$inferSelect;

// Risk Metrics (calculated in real-time)
export interface RiskMetrics {
  totalBalance: number;
  totalExposure: number;
  marginUsagePercent: number;
  openPositions: number;
  totalUnrealizedPnL: number;
  dailyPnL: number;
  alerts: RiskAlert[];
}

export interface RiskAlert {
  id: string;
  severity: "info" | "warning" | "error";
  message: string;
  timestamp: number;
}

// Trade execution log
export interface TradeExecution {
  id: string;
  orderId: string;
  accountId: string;
  exchange: Exchange;
  symbol: TradingPair;
  side: OrderSide;
  price: number;
  quantity: number;
  fee: number;
  timestamp: number;
}

// WebSocket message types
export type WSMessage = 
  | { type: "market_update"; data: MarketPrice }
  | { type: "orderbook_update"; data: OrderBook }
  | { type: "opportunity_update"; data: ArbitrageOpportunity[] }
  | { type: "account_update"; data: Account }
  | { type: "position_update"; data: Position }
  | { type: "order_update"; data: Order }
  | { type: "risk_update"; data: RiskMetrics }
  | { type: "trade_execution"; data: TradeExecution };
