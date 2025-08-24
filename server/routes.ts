import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  insertTaskSchema, 
  insertPaymentSchema, 
  insertChatMessageSchema,
  insertStoreItemSchema,
  updateUserSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket setup for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const connectedClients = new Map<string, WebSocket>();

  wss.on('connection', (ws: WebSocket, request) => {
    const userId = request.url?.split('userId=')[1];
    if (userId) {
      connectedClients.set(userId, ws);
    }

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'chat_message' && message.content && message.userId) {
          const chatMessage = await storage.createChatMessage({
            userId: message.userId,
            content: message.content
          });

          // Broadcast to all connected clients
          const broadcastData = JSON.stringify({
            type: 'new_message',
            message: chatMessage
          });

          connectedClients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(broadcastData);
            }
          });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      if (userId) {
        connectedClients.delete(userId);
      }
    });
  });

  // Admin login route
  app.post('/api/auth/admin', async (req, res) => {
    const { username, password } = req.body;
    
    // Check admin credentials
    const adminUsername = process.env.ADMIN_USERNAME || 'sx_frezy';
    const adminPassword = process.env.ADMIN_PASSWORD || '@sx89273';
    
    if (username === adminUsername && password === adminPassword) {
      // Create admin user if doesn't exist
      let adminUser = await storage.getUserByUsername(adminUsername);
      
      if (!adminUser) {
        // Create admin user
        const newAdmin = {
          username: adminUsername,
          discordId: `admin_${adminUsername}`,
          discordTag: 'Admin#0001',
          avatar: null,
          role: 'admin' as const,
          totalEarnings: '0.00'
        };
        adminUser = await storage.createUser(newAdmin);
      }
      
      res.json({ 
        user: adminUser,
        message: 'Admin login successful' 
      });
    } else {
      res.status(401).json({ message: 'Invalid admin credentials' });
    }
  });

  // Discord OAuth routes
  app.get('/api/auth/discord', (req, res) => {
    const clientId = process.env.DISCORD_CLIENT_ID;
    const redirectUri = process.env.DISCORD_REDIRECT_URI;
    const scope = 'identify email';
    
    const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}`;
    
    res.json({ authUrl: discordAuthUrl });
  });

  app.get('/api/auth/discord/callback', async (req, res) => {
    try {
      const { code } = req.query;
      
      if (!code) {
        return res.status(400).json({ message: 'Authorization code not provided' });
      }

      // Exchange code for access token
      const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.DISCORD_CLIENT_ID!,
          client_secret: process.env.DISCORD_CLIENT_SECRET!,
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: process.env.DISCORD_REDIRECT_URI!,
        }),
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error('Failed to exchange code for token');
      }

      // Get user info from Discord
      const userResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      const discordUser = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error('Failed to fetch user data');
      }

      // Create or get user from database
      const userData = {
        discordId: discordUser.id,
        username: discordUser.username,
        discordTag: `${discordUser.username}#${discordUser.discriminator}`,
        avatar: discordUser.avatar 
          ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
          : `https://cdn.discordapp.com/embed/avatars/${parseInt(discordUser.discriminator) % 5}.png`
      };

      let user = await storage.getUserByDiscordId(userData.discordId);
      if (!user) {
        user = await storage.createUser(userData);
      }

      // Redirect to frontend with user data
      const userDataEncoded = encodeURIComponent(JSON.stringify(user));
      res.redirect(`/?auth=success&user=${userDataEncoded}`);
    } catch (error) {
      console.error('Discord OAuth error:', error);
      res.redirect('/?auth=error');
    }
  });

  app.post('/api/auth/discord', async (req, res) => {
    try {
      const { code } = req.body;
      
      // Exchange code for access token
      const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.DISCORD_CLIENT_ID!,
          client_secret: process.env.DISCORD_CLIENT_SECRET!,
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: process.env.DISCORD_REDIRECT_URI!,
        }),
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error('Failed to exchange code for token');
      }

      // Get user info from Discord
      const userResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      const discordUser = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error('Failed to fetch user data');
      }

      // Create or get user from database
      const userData = {
        discordId: discordUser.id,
        username: discordUser.username,
        discordTag: `${discordUser.username}#${discordUser.discriminator}`,
        avatar: discordUser.avatar 
          ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
          : `https://cdn.discordapp.com/embed/avatars/${parseInt(discordUser.discriminator) % 5}.png`
      };

      let user = await storage.getUserByDiscordId(userData.discordId);
      if (!user) {
        user = await storage.createUser(userData);
      }

      res.json({ user });
    } catch (error) {
      console.error('Discord OAuth error:', error);
      res.status(500).json({ message: 'Authentication failed' });
    }
  });

  // User routes
  app.get('/api/user/:id', async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });

  app.put('/api/user/:id', async (req, res) => {
    try {
      const updates = updateUserSchema.parse(req.body);
      const user = await storage.updateUser(req.params.id, updates);
      res.json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid user data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to update user' });
    }
  });

  app.get('/api/user/:id/stats', async (req, res) => {
    try {
      const stats = await storage.getUserStats(req.params.id);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch user stats' });
    }
  });

  // Task routes
  app.get('/api/tasks', async (req, res) => {
    try {
      const { userId, status } = req.query;
      
      let tasks;
      if (status === 'available') {
        tasks = await storage.getAvailableTasks();
      } else if (userId) {
        tasks = await storage.getUserTasks(userId as string);
      } else {
        tasks = await storage.getTasks();
      }
      
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch tasks' });
    }
  });

  app.get('/api/tasks/:id', async (req, res) => {
    try {
      const task = await storage.getTaskById(req.params.id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch task' });
    }
  });

  app.post('/api/tasks', async (req, res) => {
    try {
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid task data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create task' });
    }
  });

  app.post('/api/tasks/:id/assign', async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: 'User ID is required' });
      }
      
      const task = await storage.assignTask(req.params.id, userId);
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: 'Failed to assign task' });
    }
  });

  app.post('/api/tasks/:id/submit', async (req, res) => {
    try {
      const { submissionText } = req.body;
      if (!submissionText) {
        return res.status(400).json({ message: 'Submission text is required' });
      }
      
      const task = await storage.submitTask(req.params.id, submissionText);
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: 'Failed to submit task' });
    }
  });

  app.get('/api/admin/tasks/pending', async (req, res) => {
    try {
      const tasks = await storage.getPendingReviewTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch pending tasks' });
    }
  });

  app.post('/api/admin/tasks/:id/review', async (req, res) => {
    try {
      const { approved, reviewNotes } = req.body;
      const task = await storage.reviewTask(req.params.id, approved, reviewNotes);
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: 'Failed to review task' });
    }
  });

  // Payment routes
  app.get('/api/payments', async (req, res) => {
    try {
      const { userId } = req.query;
      
      let payments;
      if (userId) {
        payments = await storage.getUserPayments(userId as string);
      } else {
        payments = await storage.getPayments();
      }
      
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch payments' });
    }
  });

  app.post('/api/payments', async (req, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(paymentData);
      res.json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid payment data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create payment request' });
    }
  });

  app.get('/api/admin/payments/pending', async (req, res) => {
    try {
      const payments = await storage.getPendingPayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch pending payments' });
    }
  });

  app.put('/api/admin/payments/:id', async (req, res) => {
    try {
      const { status, transactionId } = req.body;
      const updates: any = { status };
      
      if (status === 'processing' || status === 'paid') {
        updates.processedAt = new Date();
      }
      
      if (transactionId) {
        updates.transactionId = transactionId;
      }
      
      const payment = await storage.updatePayment(req.params.id, updates);
      res.json(payment);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update payment' });
    }
  });

  // Chat routes
  app.get('/api/chat/messages', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const messages = await storage.getChatMessages(limit);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch chat messages' });
    }
  });

  // Admin user management
  app.get('/api/admin/users', async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  });

  app.put('/api/admin/users/:id/role', async (req, res) => {
    try {
      const { role } = req.body;
      if (!['user', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      
      const user = await storage.updateUser(req.params.id, { role });
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update user role' });
    }
  });

  app.delete('/api/admin/users/:id', async (req, res) => {
    try {
      // In a real app, you'd want to handle this more carefully
      // For now, we'll just update to mark as inactive
      const user = await storage.updateUser(req.params.id, { 
        username: `[DELETED]${req.params.id.slice(0, 8)}` 
      });
      res.json({ message: 'User deactivated', user });
    } catch (error) {
      res.status(500).json({ message: 'Failed to deactivate user' });
    }
  });

  // Admin stats
  app.get('/api/admin/stats', async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch admin stats' });
    }
  });

  // Admin analytics
  app.get('/api/admin/analytics', async (req, res) => {
    try {
      const analytics = await storage.getAdminAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch analytics' });
    }
  });

  // Store routes
  app.get("/api/store/items", async (req, res) => {
    try {
      const items = await storage.getStoreItems();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching store items: " + error.message });
    }
  });

  app.post("/api/store/items", async (req, res) => {
    try {
      const itemData = insertStoreItemSchema.parse(req.body);
      const item = await storage.createStoreItem(itemData);
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid store item data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create store item' });
    }
  });

  app.put("/api/store/items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      if (updates.price) {
        updates.price = updates.price.toString();
      }
      const item = await storage.updateStoreItem(id, updates);
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: "Error updating store item: " + error.message });
    }
  });

  app.delete("/api/store/items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteStoreItem(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting store item: " + error.message });
    }
  });

  app.post("/api/store/purchase", async (req, res) => {
    try {
      const { itemId, quantity = 1 } = req.body;
      const item = await storage.getStoreItem(itemId);

      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }

      if (item.stock < quantity) {
        return res.status(400).json({ message: "Insufficient stock" });
      }

      const totalAmount = parseFloat(item.price) * quantity;

      // Create purchase
      const purchase = await storage.createPurchase({
        userId: req.body.userId,
        itemId,
        quantity,
        totalAmount: totalAmount.toString(),
      });

      // Update item stock
      await storage.updateStoreItem(itemId, {
        stock: item.stock - quantity,
      });

      res.json(purchase);
    } catch (error: any) {
      res.status(500).json({ message: "Error processing purchase: " + error.message });
    }
  });

  app.get("/api/store/purchases", async (req, res) => {
    try {
      const { userId } = req.query;
      if (userId) {
        const purchases = await storage.getUserPurchases(userId as string);
        res.json(purchases);
      } else {
        const purchases = await storage.getAllPurchases();
        res.json(purchases);
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching purchases: " + error.message });
    }
  });

  return httpServer;
}
