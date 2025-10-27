import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, XCircle, Clock, Ban } from "lucide-react";
import type { Order } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function OrdersView() {
  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const totalOrders = orders.length;
  const filledOrders = orders.filter(o => o.status === "filled").length;
  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const cancelledOrders = orders.filter(o => o.status === "cancelled").length;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "filled":
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      case "cancelled":
        return <Ban className="h-4 w-4 text-muted-foreground" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "filled":
        return "default";
      case "pending":
        return "secondary";
      case "cancelled":
      case "rejected":
        return "outline";
      default:
        return "secondary";
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Order Management</h1>
          <p className="text-sm text-muted-foreground">
            Track and monitor all trading orders across exchanges
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-total-orders">
                {totalOrders}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Filled</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-success" data-testid="text-filled-orders">
                {filledOrders}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-warning" data-testid="text-pending-orders">
                {pendingOrders}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono" data-testid="text-cancelled-orders">
                {cancelledOrders}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Order History</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-pulse text-muted-foreground">Loading orders...</div>
              </div>
            ) : orders.length > 0 ? (
              <div className="rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Exchange</TableHead>
                      <TableHead>Symbol</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Filled</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                        <TableCell className="font-medium uppercase text-xs">
                          {order.exchange}
                        </TableCell>
                        <TableCell className="font-medium">{order.symbol}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {order.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={order.side === "buy" ? "default" : "destructive"}
                            className="text-xs"
                          >
                            {order.side}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${Number(order.price).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {Number(order.quantity).toFixed(4)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {Number(order.filled).toFixed(4)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(order.status)}
                            <Badge variant={getStatusVariant(order.status)} className="text-xs">
                              {order.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {order.createdAt 
                            ? new Date(order.createdAt).toLocaleString()
                            : "-"
                          }
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 space-y-2">
                <p className="text-muted-foreground">No orders yet</p>
                <p className="text-xs text-muted-foreground">
                  Orders will appear here when strategies execute trades
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
