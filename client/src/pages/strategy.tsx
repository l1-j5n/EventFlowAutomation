import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Plus, Brain, TrendingUp } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStrategySchema, type Strategy, type InsertStrategy } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function StrategyView() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: strategies = [], isLoading } = useQuery<Strategy[]>({
    queryKey: ["/api/strategies"],
  });

  const createStrategyMutation = useMutation({
    mutationFn: async (data: InsertStrategy) => {
      return await apiRequest("POST", "/api/strategies", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/strategies"] });
      toast({
        title: "Strategy Created",
        description: "New strategy has been configured successfully",
      });
      setDialogOpen(false);
      form.reset();
    },
  });

  const toggleStrategyMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return await apiRequest("PATCH", `/api/strategies/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/strategies"] });
      toast({
        title: "Strategy Updated",
        description: "Strategy status has been changed",
      });
    },
  });

  const form = useForm<InsertStrategy>({
    resolver: zodResolver(insertStrategySchema),
    defaultValues: {
      name: "",
      type: "arbitrage",
      isActive: false,
      minSpreadPercent: "0.5",
      maxPositionSize: "1000",
      maxMarginUsage: "70",
      stopLossPercent: "2",
      takeProfitPercent: "5",
    },
  });

  const onSubmit = (data: InsertStrategy) => {
    createStrategyMutation.mutate(data);
  };

  const activeStrategies = strategies.filter(s => s.isActive).length;

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Strategy Management</h1>
            <p className="text-sm text-muted-foreground">
              Configure and monitor automated trading strategies
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-strategy">
                <Plus className="mr-2 h-4 w-4" />
                New Strategy
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Strategy</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Strategy Name</FormLabel>
                        <FormControl>
                          <Input placeholder="BTC/ETH Arbitrage" {...field} data-testid="input-strategy-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Strategy Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-strategy-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="arbitrage">Cross-Exchange Arbitrage</SelectItem>
                            <SelectItem value="trend_following">Trend Following</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="minSpreadPercent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min. Spread %</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" placeholder="0.5" {...field} data-testid="input-min-spread" />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Minimum profit margin
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxPositionSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Position Size</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="1000" {...field} data-testid="input-max-position" />
                          </FormControl>
                          <FormDescription className="text-xs">
                            In USDT
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="maxMarginUsage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Margin %</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="70" {...field} data-testid="input-max-margin" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="stopLossPercent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Stop Loss %</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" placeholder="2" {...field} data-testid="input-stop-loss" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="takeProfitPercent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Take Profit %</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" placeholder="5" {...field} data-testid="input-take-profit" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={createStrategyMutation.isPending} data-testid="button-create-strategy">
                    {createStrategyMutation.isPending ? "Creating..." : "Create Strategy"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Active Strategies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-active-strategies">
                {activeStrategies} / {strategies.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Strategies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-total-strategies">
                {strategies.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4">
            {[...Array(2)].map((_, i) => (
              <Card key={i} className="h-64 animate-pulse bg-muted" />
            ))}
          </div>
        ) : strategies.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {strategies.map((strategy) => (
              <Card key={strategy.id} data-testid={`card-strategy-${strategy.id}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <CardTitle>{strategy.name}</CardTitle>
                        <Badge variant={strategy.type === "arbitrage" ? "default" : "secondary"}>
                          {strategy.type === "arbitrage" ? "Arbitrage" : "Trend Following"}
                        </Badge>
                      </div>
                      <CardDescription>
                        {strategy.type === "arbitrage" 
                          ? "Cross-exchange price difference exploitation"
                          : "Follow market trends with momentum indicators"
                        }
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`strategy-${strategy.id}`} className="text-sm">
                        {strategy.isActive ? "Active" : "Inactive"}
                      </Label>
                      <Switch
                        id={`strategy-${strategy.id}`}
                        checked={strategy.isActive}
                        onCheckedChange={(checked) => 
                          toggleStrategyMutation.mutate({ id: strategy.id, isActive: checked })
                        }
                        data-testid={`switch-strategy-${strategy.id}`}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Min Spread</div>
                      <div className="text-sm font-mono font-medium">
                        {Number(strategy.minSpreadPercent).toFixed(2)}%
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Max Position</div>
                      <div className="text-sm font-mono font-medium">
                        ${Number(strategy.maxPositionSize).toLocaleString()}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Max Margin</div>
                      <div className="text-sm font-mono font-medium">
                        {Number(strategy.maxMarginUsage).toFixed(0)}%
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Stop Loss</div>
                      <div className="text-sm font-mono font-medium text-destructive">
                        -{Number(strategy.stopLossPercent).toFixed(1)}%
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Take Profit</div>
                      <div className="text-sm font-mono font-medium text-success">
                        +{Number(strategy.takeProfitPercent).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-48 space-y-4">
              <Brain className="h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">No strategies configured</p>
              <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-strategy">
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Strategy
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
