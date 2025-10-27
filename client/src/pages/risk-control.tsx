import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Shield, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { RiskMetrics, Position } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export default function RiskControlView() {
  const [riskMetrics, setRiskMetrics] = useState<RiskMetrics>({
    totalBalance: 0,
    totalExposure: 0,
    marginUsagePercent: 0,
    openPositions: 0,
    totalUnrealizedPnL: 0,
    dailyPnL: 0,
    alerts: [],
  });

  const { data: positions = [] } = useQuery<Position[]>({
    queryKey: ["/api/positions"],
  });

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "risk_update") {
        setRiskMetrics(message.data);
      }
    };

    return () => {
      socket.close();
    };
  }, []);

  const getRiskLevel = (marginUsage: number) => {
    if (marginUsage >= 80) return { label: "Critical", color: "text-destructive", bg: "bg-destructive/10" };
    if (marginUsage >= 60) return { label: "High", color: "text-warning", bg: "bg-warning/10" };
    if (marginUsage >= 40) return { label: "Medium", color: "text-info", bg: "bg-info/10" };
    return { label: "Low", color: "text-success", bg: "bg-success/10" };
  };

  const riskLevel = getRiskLevel(riskMetrics.marginUsagePercent);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error":
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-warning" />;
      case "info":
        return <CheckCircle className="h-4 w-4 text-info" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Risk Control</h1>
          <p className="text-sm text-muted-foreground">
            Monitor system risk metrics and exposure management
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-total-balance-risk">
                ${riskMetrics.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Exposure</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-total-exposure">
                ${riskMetrics.totalExposure.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Positions</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-open-positions">
                {riskMetrics.openPositions}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unrealized P&L</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={cn(
                "text-2xl font-bold font-mono",
                riskMetrics.totalUnrealizedPnL >= 0 ? "text-success" : "text-destructive"
              )} data-testid="text-unrealized-pnl">
                {riskMetrics.totalUnrealizedPnL >= 0 ? "+" : ""}
                ${riskMetrics.totalUnrealizedPnL.toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Margin Usage</CardTitle>
              <Badge variant="outline" className={cn("text-xs", riskLevel.color, riskLevel.bg)}>
                {riskLevel.label} Risk
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Current Usage</span>
                <span className="font-mono font-semibold">{riskMetrics.marginUsagePercent.toFixed(1)}%</span>
              </div>
              <Progress value={riskMetrics.marginUsagePercent} className="h-3" />
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Safe Zone</div>
                <div className="font-mono text-success">&lt; 40%</div>
              </div>
              <div>
                <div className="text-muted-foreground">Warning Zone</div>
                <div className="font-mono text-warning">40-80%</div>
              </div>
              <div>
                <div className="text-muted-foreground">Critical Zone</div>
                <div className="font-mono text-destructive">&gt; 80%</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Active Positions</CardTitle>
          </CardHeader>
          <CardContent>
            {positions.length > 0 ? (
              <div className="rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Exchange</TableHead>
                      <TableHead>Symbol</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead className="text-right">Entry Price</TableHead>
                      <TableHead className="text-right">Current Price</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Unrealized P&L</TableHead>
                      <TableHead className="text-right">Margin Used</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {positions.map((position) => (
                      <TableRow key={position.id} data-testid={`row-position-${position.id}`}>
                        <TableCell className="font-medium uppercase text-xs">
                          {position.exchange}
                        </TableCell>
                        <TableCell className="font-medium">{position.symbol}</TableCell>
                        <TableCell>
                          <Badge variant={position.side === "buy" ? "default" : "destructive"} className="text-xs">
                            {position.side}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${Number(position.entryPrice).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${Number(position.currentPrice).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {Number(position.quantity).toFixed(4)}
                        </TableCell>
                        <TableCell className={cn(
                          "text-right font-mono font-semibold",
                          Number(position.unrealizedPnL) >= 0 ? "text-success" : "text-destructive"
                        )}>
                          {Number(position.unrealizedPnL) >= 0 ? "+" : ""}
                          ${Number(position.unrealizedPnL).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${Number(position.marginUsed).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 space-y-2">
                <p className="text-muted-foreground">No open positions</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Risk Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {riskMetrics.alerts.length > 0 ? (
              <div className="space-y-2">
                {riskMetrics.alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={cn(
                      "p-3 rounded-md border flex items-start gap-3",
                      alert.severity === "error" && "border-destructive bg-destructive/5",
                      alert.severity === "warning" && "border-warning bg-warning/5",
                      alert.severity === "info" && "border-info bg-info/5"
                    )}
                    data-testid={`alert-${alert.id}`}
                  >
                    {getSeverityIcon(alert.severity)}
                    <div className="flex-1">
                      <p className="text-sm">{alert.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-32 space-y-2">
                <CheckCircle className="h-8 w-8 text-success" />
                <p className="text-muted-foreground">No active alerts</p>
                <p className="text-xs text-muted-foreground">All risk parameters within safe limits</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
