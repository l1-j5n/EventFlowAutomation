import { EventEmitter } from "events";
import type { MarketPrice, OrderBook, Exchange, TradingPair } from "@shared/schema";

const TRADING_PAIRS: TradingPair[] = ["BTC/USDT", "ETH/USDT", "BNB/USDT", "SOL/USDT", "XRP/USDT"];
const EXCHANGES: Exchange[] = ["binance", "huobi"];

// Base prices for each trading pair
const BASE_PRICES: Record<TradingPair, number> = {
  "BTC/USDT": 43000,
  "ETH/USDT": 2300,
  "BNB/USDT": 310,
  "SOL/USDT": 98,
  "XRP/USDT": 0.62,
};

export class MarketSimulator extends EventEmitter {
  private prices: Map<string, MarketPrice> = new Map();
  private intervals: NodeJS.Timeout[] = [];
  private lastUpdate: Map<string, number> = new Map();
  // Shared reference prices that both exchanges follow
  private referencePrices: Map<TradingPair, number> = new Map();

  constructor() {
    super();
    this.initializePrices();
  }

  private initializePrices() {
    // Initialize shared reference prices
    for (const symbol of TRADING_PAIRS) {
      this.referencePrices.set(symbol, BASE_PRICES[symbol]);
    }

    for (const exchange of EXCHANGES) {
      for (const symbol of TRADING_PAIRS) {
        const refPrice = this.referencePrices.get(symbol)!;
        // Add tiny exchange-specific offset (max ±0.1%)
        const exchangeOffset = (Math.random() - 0.5) * 0.002;
        const price = refPrice * (1 + exchangeOffset);
        const spread = price * 0.0002; // 0.02% spread

        const marketPrice: MarketPrice = {
          exchange,
          symbol,
          price,
          bid: price - spread,
          ask: price + spread,
          volume24h: Math.random() * 1000000000,
          change24h: (Math.random() - 0.5) * 10,
          timestamp: Date.now(),
        };

        this.prices.set(`${exchange}-${symbol}`, marketPrice);
        this.lastUpdate.set(`${exchange}-${symbol}`, Date.now());
      }
    }
  }

  start() {
    // Update shared reference prices every 3 seconds
    for (const symbol of TRADING_PAIRS) {
      const interval = setInterval(() => {
        this.updateReferencePrice(symbol);
      }, 3000);
      this.intervals.push(interval);
    }

    // Update exchange-specific prices every 2-5 seconds
    for (const exchange of EXCHANGES) {
      for (const symbol of TRADING_PAIRS) {
        const interval = setInterval(() => {
          this.updatePrice(exchange, symbol);
        }, 2000 + Math.random() * 3000);
        this.intervals.push(interval);
      }
    }

    // Update order books every 3-6 seconds
    for (const exchange of EXCHANGES) {
      for (const symbol of TRADING_PAIRS) {
        const interval = setInterval(() => {
          this.updateOrderBook(exchange, symbol);
        }, 3000 + Math.random() * 3000);
        this.intervals.push(interval);
      }
    }
  }

  stop() {
    this.intervals.forEach((interval) => clearInterval(interval));
    this.intervals = [];
  }

  private updateReferencePrice(symbol: TradingPair) {
    const currentRef = this.referencePrices.get(symbol)!;
    const basePrice = BASE_PRICES[symbol];
    const refVolatility = 0.001; // 0.1% volatility for reference
    const refDrift = (basePrice - currentRef) * 0.1; // Mean reversion
    const refChange = (Math.random() - 0.5) * 2 * refVolatility;
    const newRef = Math.max(currentRef * (1 + refDrift + refChange), basePrice * 0.95);
    this.referencePrices.set(symbol, newRef);
  }

  private updatePrice(exchange: Exchange, symbol: TradingPair) {
    const key = `${exchange}-${symbol}`;
    const current = this.prices.get(key);
    if (!current) return;

    // Use current stable reference price
    const refPrice = this.referencePrices.get(symbol)!;
    const basePrice = BASE_PRICES[symbol];
    
    // Each exchange adds moderate noise around the reference price (max ±0.5%)
    const noise = (Math.random() - 0.5) * 0.01;
    let newPrice = refPrice * (1 + noise);
    
    // Safety bounds: keep within ±2% of base price to prevent extreme spreads
    newPrice = Math.max(basePrice * 0.98, Math.min(basePrice * 1.02, newPrice));

    const spread = newPrice * 0.0002;
    const timeDiff = Date.now() - this.lastUpdate.get(key)!;
    const volumeIncrease = (Math.random() * 100000 * timeDiff) / 1000;

    const updated: MarketPrice = {
      ...current,
      price: newPrice,
      bid: newPrice - spread,
      ask: newPrice + spread,
      volume24h: current.volume24h + volumeIncrease,
      change24h: ((newPrice - BASE_PRICES[symbol]) / BASE_PRICES[symbol]) * 100,
      timestamp: Date.now(),
    };

    this.prices.set(key, updated);
    this.lastUpdate.set(key, Date.now());
    this.emit("price_update", updated);
  }

  private updateOrderBook(exchange: Exchange, symbol: TradingPair) {
    const key = `${exchange}-${symbol}`;
    const price = this.prices.get(key);
    if (!price) return;

    const bids: any[] = [];
    const asks: any[] = [];

    // Generate 20 bid levels
    for (let i = 0; i < 20; i++) {
      const priceLevel = price.bid - (price.bid * 0.0001 * i);
      const quantity = Math.random() * 10 + 1;
      const total = priceLevel * quantity;
      bids.push({ price: priceLevel, quantity, total });
    }

    // Generate 20 ask levels
    for (let i = 0; i < 20; i++) {
      const priceLevel = price.ask + (price.ask * 0.0001 * i);
      const quantity = Math.random() * 10 + 1;
      const total = priceLevel * quantity;
      asks.push({ price: priceLevel, quantity, total });
    }

    const orderBook: OrderBook = {
      exchange,
      symbol,
      bids,
      asks,
      timestamp: Date.now(),
    };

    this.emit("orderbook_update", orderBook);
  }

  getPrices(): Map<string, MarketPrice> {
    return this.prices;
  }
}
