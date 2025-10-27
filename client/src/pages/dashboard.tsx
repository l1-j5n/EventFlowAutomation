import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PriceTicker } from "@/components/price-ticker";
import { OrderBookPanel } from "@/components/order-book-panel";
import { OpportunityCard } from "@/components/opportunity-card";
import { useToast } from "@/hooks/use-toast";
import { Activity, TrendingUp, DollarSign, AlertTriangle } from "lucide-react";
import type { MarketPrice, OrderBook, ArbitrageOpportunity, TradingPair } from "@shared/schema";

export default function Dashboard() {
  const [prices, setPrices] = useState<Record<string, MarketPrice>>({});
  const [orderBooks, setOrderBooks] = useState<Record<string, OrderBook>>({});
  const [opportunities, setOpportunities] = useState<ArbitrageOpportunity[]>([]);
  const [selectedPair, setSelectedPair] = useState<TradingPair>("BTC/USDT");
  const [ws, setWs] = useState<WebSocket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      if (message.type === "market_update") {
        setPrices(prev => ({
          ...prev,
          [`${message.data.exchange}-${message.data.symbol}`]: message.data
        }));
      } else if (message.type === "orderbook_update") {
        setOrderBooks(prev => ({
          ...prev,
          [`${message.data.exchange}-${message.data.symbol}`]: message.data
        }));
      } else if (message.type === "opportunity_update") {
        setOpportunities(message.data);
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, []);

  const handleExecuteTrade = (opportunity: ArbitrageOpportunity) => {
    toast({
      title: "Trade Execution Simulated",
      description: `Arbitrage opportunity on ${opportunity.symbol}: ${opportunity.spreadPercent.toFixed(2)}% spread`,
    });
  };

  const binancePrices = Object.values(prices).filter(p => p.exchange === "binance");
  const huobiPrices = Object.values(prices).filter(p => p.exchange === "huobi");
  const currentOrderBook = orderBooks[`binance-${selectedPair}`] || null;

  const activeOpportunities = opportunities.filter(o => o.isActive).length;
  const totalProfit = opportunities.reduce((sum, o) => sum + o.estimatedProfit, 0);

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Market Data</h1>
          <p className="text-sm text-muted-foreground">
            Real-time cross-exchange price monitoring and arbitrage detection
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Opportunities</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-active-opportunities">
                {activeOpportunities}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Across all pairs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Est. Total Profit</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-success" data-testid="text-total-profit">
                ${totalProfit.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                From current opportunities
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Markets Monitored</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-markets-monitored">
                10
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                5 pairs × 2 exchanges
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Spread</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-avg-spread">
                {opportunities.length > 0 
                  ? (opportunities.reduce((sum, o) => sum + o.spreadPercent, 0) / opportunities.length).toFixed(2)
                  : "0.00"
                }%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Current average
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Price Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="binance" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="binance" data-testid="tab-binance">Binance</TabsTrigger>
                    <TabsTrigger value="huobi" data-testid="tab-huobi">Huobi</TabsTrigger>
                  </TabsList>
                  <TabsContent value="binance" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {binancePrices.map((price) => (
                        <div 
                          key={`${price.exchange}-${price.symbol}`}
                          className="p-4 rounded-md border border-border hover-elevate cursor-pointer"
                          onClick={() => setSelectedPair(price.symbol)}
                        >
                          <PriceTicker price={price} />
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                  <TabsContent value="huobi" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {huobiPrices.map((price) => (
                        <div 
                          key={`${price.exchange}-${price.symbol}`}
                          className="p-4 rounded-md border border-border hover-elevate cursor-pointer"
                          onClick={() => setSelectedPair(price.symbol)}
                        >
                          <PriceTicker price={price} />
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Arbitrage Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                {opportunities.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {opportunities.slice(0, 6).map((opp) => (
                      <OpportunityCard
                        key={opp.id}
                        opportunity={opp}
                        onExecute={handleExecuteTrade}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48 text-muted-foreground">
                    No arbitrage opportunities detected
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <OrderBookPanel orderBook={currentOrderBook} />
          </div>
        </div>
      </div>
    </div>
  );
}
