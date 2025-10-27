import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, ArrowRight } from "lucide-react";
import type { ArbitrageOpportunity } from "@shared/schema";
import { cn } from "@/lib/utils";

interface OpportunityCardProps {
  opportunity: ArbitrageOpportunity;
  onExecute?: (opportunity: ArbitrageOpportunity) => void;
  className?: string;
}

export function OpportunityCard({ opportunity, onExecute, className }: OpportunityCardProps) {
  return (
    <Card className={cn("hover-elevate active-elevate-2", className)} data-testid={`card-opportunity-${opportunity.id}`}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-success" />
            <span className="font-semibold">{opportunity.symbol}</span>
          </div>
          <Badge variant="default" className={cn(
            opportunity.spreadPercent >= 1 ? "bg-success" : "bg-warning"
          )}>
            {opportunity.spreadPercent.toFixed(2)}% spread
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground uppercase">{opportunity.buyExchange}</div>
            <div className="text-sm">
              <span className="text-muted-foreground">Buy: </span>
              <span className="font-mono font-medium text-success" data-testid={`text-buy-price-${opportunity.id}`}>
                ${opportunity.buyPrice.toFixed(2)}
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground uppercase">{opportunity.sellExchange}</div>
            <div className="text-sm">
              <span className="text-muted-foreground">Sell: </span>
              <span className="font-mono font-medium text-destructive" data-testid={`text-sell-price-${opportunity.id}`}>
                ${opportunity.sellPrice.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-border space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Est. Profit</span>
            <span className="font-mono font-semibold text-success" data-testid={`text-profit-${opportunity.id}`}>
              ${opportunity.estimatedProfit.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Required Capital</span>
            <span className="font-mono">${opportunity.requiredCapital.toFixed(2)}</span>
          </div>
        </div>

        {onExecute && (
          <Button 
            onClick={() => onExecute(opportunity)} 
            className="w-full"
            size="sm"
            data-testid={`button-execute-${opportunity.id}`}
          >
            Execute Trade
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
