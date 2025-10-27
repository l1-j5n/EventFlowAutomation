import type { RiskMetrics, RiskAlert } from "@shared/schema";
import type { IStorage } from "./storage";
import { randomUUID } from "crypto";

export class RiskManager {
  private storage: IStorage;

  constructor(storage: IStorage) {
    this.storage = storage;
  }

  async calculateRiskMetrics(): Promise<RiskMetrics> {
    const accounts = await this.storage.getAccounts();
    const positions = await this.storage.getPositions();

    const totalBalance = accounts.reduce(
      (sum, acc) => sum + Number(acc.balance),
      0
    );

    const totalMargin = accounts.reduce(
      (sum, acc) => sum + Number(acc.marginUsed),
      0
    );

    const totalExposure = positions.reduce(
      (sum, pos) => sum + Number(pos.marginUsed),
      0
    );

    const totalUnrealizedPnL = positions.reduce(
      (sum, pos) => sum + Number(pos.unrealizedPnL),
      0
    );

    const marginUsagePercent = totalBalance > 0 
      ? (totalMargin / totalBalance) * 100 
      : 0;

    const alerts: RiskAlert[] = [];

    // Generate risk alerts
    if (marginUsagePercent > 80) {
      alerts.push({
        id: randomUUID(),
        severity: "error",
        message: "Critical: Margin usage exceeds 80%. Consider reducing positions.",
        timestamp: Date.now(),
      });
    } else if (marginUsagePercent > 60) {
      alerts.push({
        id: randomUUID(),
        severity: "warning",
        message: "Warning: Margin usage is high. Monitor positions closely.",
        timestamp: Date.now(),
      });
    }

    if (totalUnrealizedPnL < -totalBalance * 0.05) {
      alerts.push({
        id: randomUUID(),
        severity: "error",
        message: "Critical: Unrealized losses exceed 5% of total balance.",
        timestamp: Date.now(),
      });
    }

    const disconnectedAccounts = accounts.filter(acc => acc.status !== "connected");
    if (disconnectedAccounts.length > 0) {
      alerts.push({
        id: randomUUID(),
        severity: "warning",
        message: `${disconnectedAccounts.length} account(s) disconnected. Check connectivity.`,
        timestamp: Date.now(),
      });
    }

    return {
      totalBalance,
      totalExposure,
      marginUsagePercent,
      openPositions: positions.length,
      totalUnrealizedPnL,
      dailyPnL: 0, // Simplified for demo
      alerts,
    };
  }
}
