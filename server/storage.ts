import { 
  users, 
  tasks, 
  payments, 
  chatMessages,
  storeItems,
  purchases,
  type User, 
  type InsertUser, 
  type UpdateUser,
  type Task,
  type InsertTask,
  type TaskWithRelations,
  type Payment,
  type InsertPayment,
  type PaymentWithUser,
  type ChatMessage,
  type InsertChatMessage,
  type ChatMessageWithUser,
  type StoreItem,
  type InsertStoreItem,
  type Purchase,
  type InsertPurchase,
  type PurchaseWithItem
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByDiscordId(discordId: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: UpdateUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Task methods
  getTasks(): Promise<TaskWithRelations[]>;
  getTaskById(id: string): Promise<TaskWithRelations | undefined>;
  getUserTasks(userId: string): Promise<TaskWithRelations[]>;
  getAvailableTasks(): Promise<TaskWithRelations[]>;
  getPendingReviewTasks(): Promise<TaskWithRelations[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task>;
  assignTask(taskId: string, userId: string): Promise<Task>;
  submitTask(taskId: string, submissionText: string): Promise<Task>;
  reviewTask(taskId: string, approved: boolean, reviewNotes?: string): Promise<Task>;

  // Payment methods
  getPayments(): Promise<PaymentWithUser[]>;
  getUserPayments(userId: string): Promise<Payment[]>;
  getPendingPayments(): Promise<PaymentWithUser[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, updates: Partial<Payment>): Promise<Payment>;

  // Chat methods
  getChatMessages(limit?: number): Promise<ChatMessageWithUser[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessageWithUser>;

  // Stats methods
  getUserStats(userId: string): Promise<{
    totalEarnings: string;
    completedTasks: number;
    pendingTasks: number;
    monthlyEarnings: string;
  }>;
  getAdminStats(): Promise<{
    totalUsers: number;
    activeTasks: number;
    pendingReviews: number;
    totalPayouts: string;
  }>;
  getAdminAnalytics(): Promise<{
    dailySignups: { date: string; count: number }[];
    taskCompletionRate: number;
    averageTaskReward: string;
    topEarners: { username: string; earnings: string }[];
    paymentStats: { pending: number; processing: number; paid: number };
  }>;

  // Store operations
  createStoreItem(item: InsertStoreItem): Promise<StoreItem>;
  updateStoreItem(id: string, updates: Partial<StoreItem>): Promise<StoreItem>;
  deleteStoreItem(id: string): Promise<void>;
  getStoreItems(): Promise<StoreItem[]>;
  getStoreItem(id: string): Promise<StoreItem | undefined>;
  
  // Purchase operations
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getUserPurchases(userId: string): Promise<PurchaseWithItem[]>;
  getAllPurchases(): Promise<PurchaseWithItem[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByDiscordId(discordId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.discordId, discordId));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: UpdateUser): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getTasks(): Promise<TaskWithRelations[]> {
    return await db
      .select()
      .from(tasks)
      .leftJoin(users, eq(tasks.createdBy, users.id))
      .orderBy(desc(tasks.createdAt))
      .then(results => results.map(row => ({
        ...row.tasks,
        creator: row.users || undefined
      })));
  }

  async getTaskById(id: string): Promise<TaskWithRelations | undefined> {
    const results = await db
      .select()
      .from(tasks)
      .leftJoin(users, eq(tasks.createdBy, users.id))
      .where(eq(tasks.id, id));
    
    if (results.length === 0) return undefined;
    
    const row = results[0];
    return {
      ...row.tasks,
      creator: row.users || undefined
    };
  }

  async getUserTasks(userId: string): Promise<TaskWithRelations[]> {
    return await db
      .select()
      .from(tasks)
      .leftJoin(users, eq(tasks.createdBy, users.id))
      .where(eq(tasks.assignedTo, userId))
      .orderBy(desc(tasks.createdAt))
      .then(results => results.map(row => ({
        ...row.tasks,
        creator: row.users || undefined
      })));
  }

  async getAvailableTasks(): Promise<TaskWithRelations[]> {
    return await db
      .select()
      .from(tasks)
      .leftJoin(users, eq(tasks.createdBy, users.id))
      .where(eq(tasks.status, 'available'))
      .orderBy(desc(tasks.createdAt))
      .then(results => results.map(row => ({
        ...row.tasks,
        creator: row.users || undefined
      })));
  }

  async getPendingReviewTasks(): Promise<TaskWithRelations[]> {
    return await db
      .select()
      .from(tasks)
      .leftJoin(users, eq(tasks.assignedTo, users.id))
      .where(eq(tasks.status, 'completed'))
      .orderBy(desc(tasks.submittedAt))
      .then(results => results.map(row => ({
        ...row.tasks,
        assignee: row.users || undefined
      })));
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const [task] = await db.update(tasks).set(updates).where(eq(tasks.id, id)).returning();
    return task;
  }

  async assignTask(taskId: string, userId: string): Promise<Task> {
    const [task] = await db
      .update(tasks)
      .set({ 
        assignedTo: userId, 
        status: 'in_progress' as const 
      })
      .where(eq(tasks.id, taskId))
      .returning();
    return task;
  }

  async submitTask(taskId: string, submissionText: string): Promise<Task> {
    const [task] = await db
      .update(tasks)
      .set({ 
        submissionText, 
        submittedAt: new Date(), 
        status: 'completed' as const 
      })
      .where(eq(tasks.id, taskId))
      .returning();
    return task;
  }

  async reviewTask(taskId: string, approved: boolean, reviewNotes?: string): Promise<Task> {
    const status = approved ? 'approved' : 'rejected';
    const [task] = await db
      .update(tasks)
      .set({ 
        status: status,
        reviewedAt: new Date(), 
        reviewNotes 
      })
      .where(eq(tasks.id, taskId))
      .returning();

    // If approved, add to user's balance
    if (approved && task.assignedTo) {
      await db
        .update(users)
        .set({
          totalEarnings: sql`${users.totalEarnings} + ${task.reward}`,
          availableBalance: sql`${users.availableBalance} + ${task.reward}`
        })
        .where(eq(users.id, task.assignedTo));
    }

    return task;
  }

  async getPayments(): Promise<PaymentWithUser[]> {
    return await db
      .select()
      .from(payments)
      .innerJoin(users, eq(payments.userId, users.id))
      .orderBy(desc(payments.requestedAt))
      .then(results => results.map(row => ({
        ...row.payments,
        user: row.users
      })));
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    return await db
      .select()
      .from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.requestedAt));
  }

  async getPendingPayments(): Promise<PaymentWithUser[]> {
    return await db
      .select()
      .from(payments)
      .innerJoin(users, eq(payments.userId, users.id))
      .where(eq(payments.status, 'pending'))
      .orderBy(desc(payments.requestedAt))
      .then(results => results.map(row => ({
        ...row.payments,
        user: row.users
      })));
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(insertPayment).returning();
    
    // Deduct from available balance
    await db
      .update(users)
      .set({
        availableBalance: sql`${users.availableBalance} - ${insertPayment.amount}`
      })
      .where(eq(users.id, insertPayment.userId));

    return payment;
  }

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment> {
    const [payment] = await db.update(payments).set(updates).where(eq(payments.id, id)).returning();
    return payment;
  }

  async getChatMessages(limit = 50): Promise<ChatMessageWithUser[]> {
    return await db
      .select()
      .from(chatMessages)
      .innerJoin(users, eq(chatMessages.userId, users.id))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit)
      .then(results => results.map(row => ({
        ...row.chat_messages,
        user: row.users
      })).reverse());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessageWithUser> {
    const [message] = await db.insert(chatMessages).values(insertMessage).returning();
    
    const [user] = await db.select().from(users).where(eq(users.id, insertMessage.userId));
    
    return {
      ...message,
      user: user!
    };
  }

  async getUserStats(userId: string): Promise<{
    totalEarnings: string;
    completedTasks: number;
    pendingTasks: number;
    monthlyEarnings: string;
  }> {
    const user = await this.getUser(userId);
    if (!user) throw new Error('User not found');

    const completedTasks = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(and(eq(tasks.assignedTo, userId), eq(tasks.status, 'approved')));

    const pendingTasks = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(and(eq(tasks.assignedTo, userId), or(
        eq(tasks.status, 'in_progress'), 
        eq(tasks.status, 'completed')
      )));

    const monthlyEarnings = await db
      .select({ sum: sql<string>`COALESCE(sum(reward), '0.00')` })
      .from(tasks)
      .where(and(
        eq(tasks.assignedTo, userId),
        eq(tasks.status, 'approved'),
        sql`${tasks.reviewedAt} >= date_trunc('month', current_date)`
      ));

    return {
      totalEarnings: user.totalEarnings || '0.00',
      completedTasks: completedTasks[0]?.count || 0,
      pendingTasks: pendingTasks[0]?.count || 0,
      monthlyEarnings: monthlyEarnings[0]?.sum || '0.00',
    };
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    activeTasks: number;
    pendingReviews: number;
    totalPayouts: string;
  }> {
    const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(users);
    
    const activeTasks = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(or(eq(tasks.status, 'available'), eq(tasks.status, 'in_progress')));

    const pendingReviews = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(eq(tasks.status, 'completed'));

    const totalPayouts = await db
      .select({ sum: sql<string>`COALESCE(sum(amount), '0.00')` })
      .from(payments)
      .where(eq(payments.status, 'paid'));

    return {
      totalUsers: totalUsers[0]?.count || 0,
      activeTasks: activeTasks[0]?.count || 0,
      pendingReviews: pendingReviews[0]?.count || 0,
      totalPayouts: totalPayouts[0]?.sum || '0.00',
    };
  }

  async getAdminAnalytics(): Promise<{
    dailySignups: { date: string; count: number }[];
    taskCompletionRate: number;
    averageTaskReward: string;
    topEarners: { username: string; earnings: string }[];
    paymentStats: { pending: number; processing: number; paid: number };
  }> {
    // Daily signups for last 7 days
    const dailySignups = await db
      .select({
        date: sql<string>`DATE(${users.createdAt})`,
        count: sql<number>`count(*)`
      })
      .from(users)
      .where(sql`${users.createdAt} >= NOW() - INTERVAL '7 days'`)
      .groupBy(sql`DATE(${users.createdAt})`)
      .orderBy(sql`DATE(${users.createdAt})`);

    // Task completion rate
    const totalTasks = await db.select({ count: sql<number>`count(*)` }).from(tasks);
    const completedTasks = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(eq(tasks.status, 'approved'));
    
    const completionRate = totalTasks[0]?.count 
      ? Math.round((completedTasks[0]?.count / totalTasks[0]?.count) * 100)
      : 0;

    // Average task reward
    const avgReward = await db
      .select({ avg: sql<string>`COALESCE(AVG(CAST(reward AS DECIMAL)), 0)` })
      .from(tasks);

    // Top earners
    const topEarners = await db
      .select({
        username: users.username,
        earnings: users.totalEarnings
      })
      .from(users)
      .where(sql`CAST(${users.totalEarnings} AS DECIMAL) > 0`)
      .orderBy(sql`CAST(${users.totalEarnings} AS DECIMAL) DESC`)
      .limit(5);

    // Payment stats
    const paymentStatsQuery = await db
      .select({
        status: payments.status,
        count: sql<number>`count(*)`
      })
      .from(payments)
      .groupBy(payments.status);

    const paymentStats = {
      pending: paymentStatsQuery.find(p => p.status === 'pending')?.count || 0,
      processing: paymentStatsQuery.find(p => p.status === 'processing')?.count || 0,
      paid: paymentStatsQuery.find(p => p.status === 'paid')?.count || 0
    };

    return {
      dailySignups,
      taskCompletionRate: completionRate,
      averageTaskReward: Number(avgReward[0]?.avg || 0).toFixed(2),
      topEarners,
      paymentStats
    };
  }

  // Store operations
  async createStoreItem(item: InsertStoreItem): Promise<StoreItem> {
    const [newItem] = await db.insert(storeItems).values(item).returning();
    return newItem;
  }

  async updateStoreItem(id: string, updates: Partial<StoreItem>): Promise<StoreItem> {
    const [updatedItem] = await db.update(storeItems).set(updates).where(eq(storeItems.id, id)).returning();
    return updatedItem;
  }

  async deleteStoreItem(id: string): Promise<void> {
    await db.delete(storeItems).where(eq(storeItems.id, id));
  }

  async getStoreItems(): Promise<StoreItem[]> {
    return await db.select().from(storeItems).where(eq(storeItems.isActive, true)).orderBy(desc(storeItems.createdAt));
  }

  async getStoreItem(id: string): Promise<StoreItem | undefined> {
    const [item] = await db.select().from(storeItems).where(eq(storeItems.id, id));
    return item || undefined;
  }

  // Purchase operations
  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [newPurchase] = await db.insert(purchases).values(purchase).returning();
    return newPurchase;
  }

  async getUserPurchases(userId: string): Promise<PurchaseWithItem[]> {
    return await db
      .select()
      .from(purchases)
      .innerJoin(storeItems, eq(purchases.itemId, storeItems.id))
      .innerJoin(users, eq(purchases.userId, users.id))
      .where(eq(purchases.userId, userId))
      .orderBy(desc(purchases.purchasedAt));
  }

  async getAllPurchases(): Promise<PurchaseWithItem[]> {
    return await db
      .select()
      .from(purchases)
      .innerJoin(storeItems, eq(purchases.itemId, storeItems.id))
      .innerJoin(users, eq(purchases.userId, users.id))
      .orderBy(desc(purchases.purchasedAt));
  }
}

export const storage = new DatabaseStorage();
