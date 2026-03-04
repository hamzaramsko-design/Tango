import { conversations, messages, users, otps, type Message, type InsertMessage, type Conversation, type InsertConversation, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // المستخدمين
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, data: Partial<User>): Promise<User>;
  getAllUsers(): Promise<User[]>;
  
  // OTP
  createOTP(email: string, code: string): Promise<void>;
  verifyOTP(email: string, code: string): Promise<boolean>;

  // المحادثات
  getConversations(sessionId: string, userId?: number): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | undefined>;
  createConversation(sessionId: string, data: InsertConversation & { userId?: number }): Promise<Conversation>;
  updateConversationTitle(id: number, title: string): Promise<Conversation>;
  deleteConversation(id: number): Promise<void>;
  
  // الرسائل
  getMessages(conversationId: number): Promise<Message[]>;
  createMessage(message: InsertMessage & { role: "user" | "assistant" }): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values({ ...user, isAdmin: user.email === "hamzaramsko@gmail.com" }).returning();
    return newUser;
  }

  async updateUser(id: number, data: Partial<User>): Promise<User> {
    const [updatedUser] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.id));
  }

  async createOTP(email: string, code: string): Promise<void> {
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await db.insert(otps).values({ email, code, expiresAt });
  }

  async verifyOTP(email: string, code: string): Promise<boolean> {
    const [otp] = await db.select().from(otps).where(
      and(
        eq(otps.email, email),
        eq(otps.code, code)
      )
    ).orderBy(desc(otps.expiresAt));
    
    if (otp && otp.expiresAt > new Date()) {
      await db.delete(otps).where(eq(otps.id, otp.id));
      return true;
    }
    return false;
  }

  async getConversations(sessionId: string, userId?: number): Promise<Conversation[]> {
    if (userId) {
      return await db.select().from(conversations).where(eq(conversations.userId, userId)).orderBy(desc(conversations.createdAt));
    }
    return await db.select().from(conversations).where(eq(conversations.sessionId, sessionId)).orderBy(desc(conversations.createdAt));
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conv;
  }

  async createConversation(sessionId: string, data: InsertConversation & { userId?: number }): Promise<Conversation> {
    const [conv] = await db.insert(conversations).values({ ...data, sessionId }).returning();
    return conv;
  }

  async updateConversationTitle(id: number, title: string): Promise<Conversation> {
    const [conv] = await db.update(conversations).set({ title }).where(eq(conversations.id, id)).returning();
    return conv;
  }

  async deleteConversation(id: number): Promise<void> {
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  async getMessages(conversationId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage & { role: "user" | "assistant" }): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }
}

export const storage = new DatabaseStorage();
