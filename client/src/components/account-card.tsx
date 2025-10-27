import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Account } from "@shared/schema";
import { cn } from "@/lib/utils";

interface AccountCardProps {
  account: Account;
  className?: string;
}

export function AccountCard({ account, className }: AccountCardProps) {
  const marginPercent = (Number(account.marginUsed) / Number(account.balance)) * 100;
  const availablePercent = (Number(account.availableBalance) / Number(account.balance)) * 100;

  return (
    <Card className={cn("hover-elevate active-elevate-2", className)} data-testid={`card-account-${account.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{account.name}</CardTitle>
          <Badge 
            variant={account.status === "connected" ? "default" : "destructive"}
            className="text-xs"
            data-testid={`badge-status-${account.id}`}
          >
            {account.status}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground uppercase">
          {account.exchange}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-muted-foreground">Total Balance</span>
            <span className="text-xl font-mono font-semibold" data-testid={`text-balance-${account.id}`}>
              ${Number(account.balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Available</span>
            <span className="font-mono">
              ${Number(account.availableBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Margin Used</span>
            <span className="font-mono">
              ${Number(account.marginUsed).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Margin Usage</span>
            <span className="font-mono">{marginPercent.toFixed(1)}%</span>
          </div>
          <Progress value={marginPercent} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}
