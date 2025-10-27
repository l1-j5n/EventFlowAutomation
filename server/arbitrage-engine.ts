import { EventEmitter } from "events";
import type { MarketPrice, ArbitrageOpportunity, TradingPair } from "@shared/schema";
import { randomUUID } from "crypto";

export class ArbitrageEngine extends EventEmitter {
  private prices: Map<string, MarketPrice> = new Map();
  private opportunities: Map<string, ArbitrageOpportunity> = new Map();
  private checkInterval: NodeJS.Timeout | null = null;

  constructor() {
    super();
    this.startChecking();
  }

  processPriceUpdate(price: MarketPrice) {
    const key = `${price.exchange}-${price.symbol}`;
    this.prices.set(key, price);
  }

  private startChecking() {
    // Check for arbitrage opportunities every 3 seconds
    this.checkInterval = setInterval(() => {
      this.detectOpportunities();
    }, 3000);
  }

  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private detectOpportunities() {
    const symbols = new Set<TradingPair>();
    this.prices.forEach((price) => symbols.add(price.symbol));

    const opportunities: ArbitrageOpportunity[] = [];
    const MAX_REALISTIC_SPREAD = 5.0; // Max 5% spread for realism

    symbols.forEach((symbol) => {
      const binancePrice = this.prices.get(`binance-${symbol}`);
      const huobiPrice = this.prices.get(`huobi-${symbol}`);

      if (!binancePrice || !huobiPrice) {
        return;
      }

      // Check Binance buy, Huobi sell
      if (huobiPrice.bid > binancePrice.ask) {
        const spread = huobiPrice.bid - binancePrice.ask;
        const spreadPercent = (spread / binancePrice.ask) * 100;

        if (spreadPercent > 0.05 && spreadPercent < MAX_REALISTIC_SPREAD) {
          // Minimum 0.05% to be considered
          const requiredCapital = 1000; // Simplified
          const estimatedProfit = requiredCapital * (spreadPercent / 100) * 0.95; // 95% after fees

          opportunities.push({
            id: randomUUID(),
            symbol,
            buyExchange: "binance",
            sellExchange: "huobi",
            buyPrice: binancePrice.ask,
            sellPrice: huobiPrice.bid,
            spread,
            spreadPercent,
            estimatedProfit,
            requiredCapital,
            timestamp: Date.now(),
            isActive: spreadPercent > 0.3, // Active if > 0.3%
          });
        }
      }

      // Check Huobi buy, Binance sell
      if (binancePrice.bid > huobiPrice.ask) {
        const spread = binancePrice.bid - huobiPrice.ask;
        const spreadPercent = (spread / huobiPrice.ask) * 100;

        if (spreadPercent > 0.05 && spreadPercent < MAX_REALISTIC_SPREAD) {
          const requiredCapital = 1000;
          const estimatedProfit = requiredCapital * (spreadPercent / 100) * 0.95;

          opportunities.push({
            id: randomUUID(),
            symbol,
            buyExchange: "huobi",
            sellExchange: "binance",
            buyPrice: huobiPrice.ask,
            sellPrice: binancePrice.bid,
            spread,
            spreadPercent,
            estimatedProfit,
            requiredCapital,
            timestamp: Date.now(),
            isActive: spreadPercent > 0.3,
          });
        }
      }
    });

    // Update opportunities map
    this.opportunities.clear();
    opportunities.forEach((opp) => {
      this.opportunities.set(opp.id, opp);
    });

    // Emit updated opportunities
    this.emit("opportunities_update", opportunities);
  }

  getOpportunities(): ArbitrageOpportunity[] {
    return Array.from(this.opportunities.values());
  }
}
