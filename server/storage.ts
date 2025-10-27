import { randomUUID } from "crypto";
import type {
  Account,
  InsertAccount,
  Order,
  InsertOrder,
  Position,
  InsertPosition,
  Strategy,
  InsertStrategy,
} from "@shared/schema";

export interface IStorage {
  // Account methods
  getAccounts(): Promise<Account[]>;
  getAccount(id: string): Promise<Account | undefined>;
  createAccount(account: InsertAccount): Promise<Account>;
  updateAccount(id: string, updates: Partial<Account>): Promise<Account | undefined>;

  // Order methods
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined>;

  // Position methods
  getPositions(): Promise<Position[]>;
  getPosition(id: string): Promise<Position | undefined>;
  createPosition(position: InsertPosition): Promise<Position>;
  updatePosition(id: string, updates: Partial<Position>): Promise<Position | undefined>;
  deletePosition(id: string): Promise<boolean>;

  // Strategy methods
  getStrategies(): Promise<Strategy[]>;
  getStrategy(id: string): Promise<Strategy | undefined>;
  createStrategy(strategy: InsertStrategy): Promise<Strategy>;
  updateStrategy(id: string, updates: Partial<Strategy>): Promise<Strategy | undefined>;
}

export class MemStorage implements IStorage {
  private accounts: Map<string, Account>;
  private orders: Map<string, Order>;
  private positions: Map<string, Position>;
  private strategies: Map<string, Strategy>;

  constructor() {
    this.accounts = new Map();
    this.orders = new Map();
    this.positions = new Map();
    this.strategies = new Map();

    // Initialize with sample data
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    // Create sample accounts
    const binanceAccount = await this.createAccount({
      name: "Binance Main",
      exchange: "binance",
      balance: "25000",
      availableBalance: "20000",
      marginUsed: "5000",
      status: "connected",
      apiConnected: true,
    });

    const huobiAccount = await this.createAccount({
      name: "Huobi Trading",
      exchange: "huobi",
      balance: "15000",
      availableBalance: "12000",
      marginUsed: "3000",
      status: "connected",
      apiConnected: true,
    });

    // Create sample strategy
    await this.createStrategy({
      name: "BTC/ETH Arbitrage",
      type: "arbitrage",
      isActive: true,
      minSpreadPercent: "0.5",
      maxPositionSize: "5000",
      maxMarginUsage: "70",
      stopLossPercent: "2",
      takeProfitPercent: "5",
    });
  }

  // Account methods
  async getAccounts(): Promise<Account[]> {
    return Array.from(this.accounts.values());
  }

  async getAccount(id: string): Promise<Account | undefined> {
    return this.accounts.get(id);
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const id = randomUUID();
    const account: Account = {
      id,
      name: insertAccount.name,
      exchange: insertAccount.exchange,
      balance: insertAccount.balance || "10000",
      availableBalance: insertAccount.availableBalance || "10000",
      marginUsed: insertAccount.marginUsed || "0",
      status: insertAccount.status || "connected",
      apiConnected: insertAccount.apiConnected ?? true,
      lastUpdate: new Date(),
    };
    this.accounts.set(id, account);
    return account;
  }

  async updateAccount(id: string, updates: Partial<Account>): Promise<Account | undefined> {
    const account = this.accounts.get(id);
    if (!account) return undefined;

    const updated = { ...account, ...updates, lastUpdate: new Date() };
    this.accounts.set(id, updated);
    return updated;
  }

  // Order methods
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      filled: "0",
      status: "pending",
      createdAt: new Date(),
      filledAt: null,
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updated = { ...order, ...updates };
    if (updates.status === "filled" && !updated.filledAt) {
      updated.filledAt = new Date();
    }
    this.orders.set(id, updated);
    return updated;
  }

  // Position methods
  async getPositions(): Promise<Position[]> {
    return Array.from(this.positions.values());
  }

  async getPosition(id: string): Promise<Position | undefined> {
    return this.positions.get(id);
  }

  async createPosition(insertPosition: InsertPosition): Promise<Position> {
    const id = randomUUID();
    const position: Position = {
      ...insertPosition,
      id,
      unrealizedPnL: "0",
      openedAt: new Date(),
    };
    this.positions.set(id, position);
    return position;
  }

  async updatePosition(id: string, updates: Partial<Position>): Promise<Position | undefined> {
    const position = this.positions.get(id);
    if (!position) return undefined;

    const updated = { ...position, ...updates };
    this.positions.set(id, updated);
    return updated;
  }

  async deletePosition(id: string): Promise<boolean> {
    return this.positions.delete(id);
  }

  // Strategy methods
  async getStrategies(): Promise<Strategy[]> {
    return Array.from(this.strategies.values());
  }

  async getStrategy(id: string): Promise<Strategy | undefined> {
    return this.strategies.get(id);
  }

  async createStrategy(insertStrategy: InsertStrategy): Promise<Strategy> {
    const id = randomUUID();
    const strategy: Strategy = {
      id,
      name: insertStrategy.name,
      type: insertStrategy.type,
      isActive: insertStrategy.isActive || false,
      minSpreadPercent: insertStrategy.minSpreadPercent || "0.5",
      maxPositionSize: insertStrategy.maxPositionSize || "1000",
      maxMarginUsage: insertStrategy.maxMarginUsage || "70",
      stopLossPercent: insertStrategy.stopLossPercent || "2",
      takeProfitPercent: insertStrategy.takeProfitPercent || "5",
      createdAt: new Date(),
    };
    this.strategies.set(id, strategy);
    return strategy;
  }

  async updateStrategy(id: string, updates: Partial<Strategy>): Promise<Strategy | undefined> {
    const strategy = this.strategies.get(id);
    if (!strategy) return undefined;

    const updated = { ...strategy, ...updates };
    this.strategies.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
