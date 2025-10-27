import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MarketPrice } from "@shared/schema";

interface PriceTickerProps {
  price: MarketPrice;
  className?: string;
}

export function PriceTicker({ price, className }: PriceTickerProps) {
  const isPositive = price.change24h >= 0;

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {price.symbol}
        </span>
        <span className="text-xs text-muted-foreground uppercase">
          {price.exchange}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-mono font-semibold" data-testid={`text-price-${price.exchange}-${price.symbol}`}>
          ${price.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <div className={cn(
          "flex items-center gap-1 text-sm font-mono",
          isPositive ? "text-success" : "text-destructive"
        )}>
          {isPositive ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          <span data-testid={`text-change-${price.exchange}-${price.symbol}`}>
            {isPositive ? "+" : ""}{price.change24h.toFixed(2)}%
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-muted-foreground">Bid: </span>
          <span className="font-mono">${price.bid.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-muted-foreground">Ask: </span>
          <span className="font-mono">${price.ask.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
