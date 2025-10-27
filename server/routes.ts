import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { MarketSimulator } from "./market-simulator";
import { ArbitrageEngine } from "./arbitrage-engine";
import { RiskManager } from "./risk-manager";
import { insertAccountSchema, insertOrderSchema, insertStrategySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Initialize market simulator, arbitrage engine, and risk manager
  const marketSimulator = new MarketSimulator();
  const arbitrageEngine = new ArbitrageEngine();
  const riskManager = new RiskManager(storage);

  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const broadcastToClients = (message: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  };

  // Market data updates - forward to both arbitrage engine and clients
  marketSimulator.on("price_update", (price: any) => {
    arbitrageEngine.processPriceUpdate(price);
    broadcastToClients({ type: "market_update", data: price });
  });

  marketSimulator.on("orderbook_update", (orderbook: any) => {
    broadcastToClients({ type: "orderbook_update", data: orderbook });
  });

  // Arbitrage opportunities - forward to clients
  arbitrageEngine.on("opportunities_update", (opportunities: any) => {
    broadcastToClients({ type: "opportunity_update", data: opportunities });
  });

  // Risk metrics - calculate and broadcast every 5 seconds
  setInterval(async () => {
    const metrics = await riskManager.calculateRiskMetrics();
    broadcastToClients({ type: "risk_update", data: metrics });
  }, 5000);

  // Start market simulation
  marketSimulator.start();

  wss.on("connection", (ws) => {
    console.log("WebSocket client connected");

    ws.on("close", () => {
      console.log("WebSocket client disconnected");
    });
  });

  // Account routes
  app.get("/api/accounts", async (req, res) => {
    try {
      const accounts = await storage.getAccounts();
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.get("/api/accounts/:id", async (req, res) => {
    try {
      const account = await storage.getAccount(req.params.id);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch account" });
    }
  });

  app.post("/api/accounts", async (req, res) => {
    try {
      const data = insertAccountSchema.parse(req.body);
      const account = await storage.createAccount(data);
      res.json(account);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Invalid account data" });
    }
  });

  app.patch("/api/accounts/:id", async (req, res) => {
    try {
      const account = await storage.updateAccount(req.params.id, req.body);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(400).json({ error: "Failed to update account" });
    }
  });

  // Order routes
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const data = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(data);

      // Simulate order execution
      setTimeout(async () => {
        const updatedOrder = await storage.updateOrder(order.id, {
          status: "filled",
          filled: order.quantity,
        });

        if (updatedOrder) {
          broadcastToClients({ type: "order_update", data: updatedOrder });

          // Create position
          const position = await storage.createPosition({
            accountId: order.accountId,
            exchange: order.exchange,
            symbol: order.symbol,
            side: order.side,
            entryPrice: order.price,
            quantity: order.quantity,
            currentPrice: order.price,
            marginUsed: String(Number(order.price) * Number(order.quantity) * 0.1),
          });

          broadcastToClients({ type: "position_update", data: position });

          // Update account margin
          const account = await storage.getAccount(order.accountId);
          if (account) {
            const marginUsed = Number(account.marginUsed) + Number(position.marginUsed);
            const availableBalance = Number(account.balance) - marginUsed;
            await storage.updateAccount(order.accountId, {
              marginUsed: String(marginUsed),
              availableBalance: String(availableBalance),
            });
          }
        }
      }, 1000 + Math.random() * 2000);

      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Invalid order data" });
    }
  });

  // Position routes
  app.get("/api/positions", async (req, res) => {
    try {
      const positions = await storage.getPositions();
      res.json(positions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch positions" });
    }
  });

  app.get("/api/positions/:id", async (req, res) => {
    try {
      const position = await storage.getPosition(req.params.id);
      if (!position) {
        return res.status(404).json({ error: "Position not found" });
      }
      res.json(position);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch position" });
    }
  });

  app.delete("/api/positions/:id", async (req, res) => {
    try {
      const success = await storage.deletePosition(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Position not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete position" });
    }
  });

  // Strategy routes
  app.get("/api/strategies", async (req, res) => {
    try {
      const strategies = await storage.getStrategies();
      res.json(strategies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch strategies" });
    }
  });

  app.get("/api/strategies/:id", async (req, res) => {
    try {
      const strategy = await storage.getStrategy(req.params.id);
      if (!strategy) {
        return res.status(404).json({ error: "Strategy not found" });
      }
      res.json(strategy);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch strategy" });
    }
  });

  app.post("/api/strategies", async (req, res) => {
    try {
      const data = insertStrategySchema.parse(req.body);
      const strategy = await storage.createStrategy(data);
      res.json(strategy);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Invalid strategy data" });
    }
  });

  app.patch("/api/strategies/:id", async (req, res) => {
    try {
      const strategy = await storage.updateStrategy(req.params.id, req.body);
      if (!strategy) {
        return res.status(404).json({ error: "Strategy not found" });
      }
      res.json(strategy);
    } catch (error) {
      res.status(400).json({ error: "Failed to update strategy" });
    }
  });

  return httpServer;
}
