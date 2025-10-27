import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OrderBook } from "@shared/schema";
import { cn } from "@/lib/utils";

interface OrderBookPanelProps {
  orderBook: OrderBook | null;
  className?: string;
}

export function OrderBookPanel({ orderBook, className }: OrderBookPanelProps) {
  if (!orderBook) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Order Book</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
            Select a market to view order book
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxTotal = Math.max(
    ...orderBook.asks.slice(0, 10).map(a => a.total),
    ...orderBook.bids.slice(0, 10).map(b => b.total)
  );

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Order Book</CardTitle>
          <div className="text-xs text-muted-foreground uppercase">
            {orderBook.exchange} - {orderBook.symbol}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-0.5">
            <div className="grid grid-cols-3 gap-2 pb-1 text-xs font-medium text-muted-foreground">
              <div className="text-left">Price</div>
              <div className="text-right">Amount</div>
              <div className="text-right">Total</div>
            </div>
            {orderBook.asks.slice(0, 10).reverse().map((ask, idx) => (
              <div
                key={`ask-${idx}`}
                className="relative grid grid-cols-3 gap-2 text-xs font-mono py-0.5"
              >
                <div
                  className="absolute inset-y-0 right-0 bg-destructive/10"
                  style={{ width: `${(ask.total / maxTotal) * 100}%` }}
                />
                <div className="relative text-destructive">{ask.price.toFixed(2)}</div>
                <div className="relative text-right">{ask.quantity.toFixed(4)}</div>
                <div className="relative text-right">{ask.total.toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="py-2 text-center border-y border-border">
            <div className="text-lg font-mono font-semibold">
              ${orderBook.bids[0]?.price.toFixed(2) || "0.00"}
            </div>
            <div className="text-xs text-muted-foreground">Spread: ${((orderBook.asks[0]?.price || 0) - (orderBook.bids[0]?.price || 0)).toFixed(2)}</div>
          </div>

          <div className="space-y-0.5">
            {orderBook.bids.slice(0, 10).map((bid, idx) => (
              <div
                key={`bid-${idx}`}
                className="relative grid grid-cols-3 gap-2 text-xs font-mono py-0.5"
              >
                <div
                  className="absolute inset-y-0 right-0 bg-success/10"
                  style={{ width: `${(bid.total / maxTotal) * 100}%` }}
                />
                <div className="relative text-success">{bid.price.toFixed(2)}</div>
                <div className="relative text-right">{bid.quantity.toFixed(4)}</div>
                <div className="relative text-right">{bid.total.toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
