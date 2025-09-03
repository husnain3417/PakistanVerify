import {
  users,
  articles,
  categories,
  type User,
  type UpsertUser,
  type Article,
  type InsertArticle,
  type UpdateArticle,
  type Category,
  type InsertCategory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, ilike, and, or, count, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Article operations
  getArticles(status?: string, categoryId?: number, limit?: number): Promise<Article[]>;
  getArticleById(id: number): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: number, article: UpdateArticle): Promise<Article | undefined>;
  deleteArticle(id: number): Promise<boolean>;
  searchArticles(query: string, status?: string): Promise<Article[]>;
  getArticleStats(): Promise<{
    total: number;
    verified: number;
    flagged: number;
    pending: number;
    verifiedToday: number;
    flaggedToday: number;
  }>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  
  // Admin operations
  getPendingArticles(): Promise<Article[]>;
  getAdminStats(): Promise<{
    pendingReviews: number;
    verifiedToday: number;
    flaggedToday: number;
    activeUsers: number;
  }>;
  getUsersWithStats(): Promise<Array<User & { submissionCount: number; lastActive: Date | null }>>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Article operations
  async getArticles(status?: string, categoryId?: number, limit = 50): Promise<Article[]> {
    let query = db.select().from(articles);
    
    const conditions = [];
    if (status) {
      conditions.push(eq(articles.status, status));
    }
    if (categoryId) {
      conditions.push(eq(articles.categoryId, categoryId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query
      .orderBy(desc(articles.createdAt))
      .limit(limit);
  }

  async getArticleById(id: number): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    return article;
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const [newArticle] = await db
      .insert(articles)
      .values(article)
      .returning();
    return newArticle;
  }

  async updateArticle(id: number, article: UpdateArticle): Promise<Article | undefined> {
    const [updatedArticle] = await db
      .update(articles)
      .set({ ...article, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    return updatedArticle;
  }

  async deleteArticle(id: number): Promise<boolean> {
    const result = await db.delete(articles).where(eq(articles.id, id));
    return result.rowCount > 0;
  }

  async searchArticles(query: string, status?: string): Promise<Article[]> {
    const conditions = [
      or(
        ilike(articles.title, `%${query}%`),
        ilike(articles.content, `%${query}%`),
        ilike(articles.source, `%${query}%`)
      )
    ];
    
    if (status) {
      conditions.push(eq(articles.status, status));
    }
    
    return await db
      .select()
      .from(articles)
      .where(and(...conditions))
      .orderBy(desc(articles.createdAt))
      .limit(50);
  }

  async getArticleStats(): Promise<{
    total: number;
    verified: number;
    flagged: number;
    pending: number;
    verifiedToday: number;
    flaggedToday: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [stats] = await db
      .select({
        total: count(),
        verified: count(sql`case when ${articles.status} = 'verified' then 1 end`),
        flagged: count(sql`case when ${articles.status} = 'flagged' then 1 end`),
        pending: count(sql`case when ${articles.status} = 'pending' then 1 end`),
        verifiedToday: count(sql`case when ${articles.status} = 'verified' and ${articles.reviewedAt} >= ${today} then 1 end`),
        flaggedToday: count(sql`case when ${articles.status} = 'flagged' and ${articles.reviewedAt} >= ${today} then 1 end`),
      })
      .from(articles);
    
    return {
      total: Number(stats.total),
      verified: Number(stats.verified),
      flagged: Number(stats.flagged),
      pending: Number(stats.pending),
      verifiedToday: Number(stats.verifiedToday),
      flaggedToday: Number(stats.flaggedToday),
    };
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db
      .insert(categories)
      .values(category)
      .returning();
    return newCategory;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  // Admin operations
  async getPendingArticles(): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .where(eq(articles.status, "pending"))
      .orderBy(desc(articles.createdAt));
  }

  async getAdminStats(): Promise<{
    pendingReviews: number;
    verifiedToday: number;
    flaggedToday: number;
    activeUsers: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [articleStats] = await db
      .select({
        pendingReviews: count(sql`case when ${articles.status} = 'pending' then 1 end`),
        verifiedToday: count(sql`case when ${articles.status} = 'verified' and ${articles.reviewedAt} >= ${today} then 1 end`),
        flaggedToday: count(sql`case when ${articles.status} = 'flagged' and ${articles.reviewedAt} >= ${today} then 1 end`),
      })
      .from(articles);

    const [userStats] = await db
      .select({
        activeUsers: count(),
      })
      .from(users)
      .where(sql`${users.updatedAt} >= ${today}`);
    
    return {
      pendingReviews: Number(articleStats.pendingReviews),
      verifiedToday: Number(articleStats.verifiedToday),
      flaggedToday: Number(articleStats.flaggedToday),
      activeUsers: Number(userStats.activeUsers),
    };
  }

  async getUsersWithStats(): Promise<Array<User & { submissionCount: number; lastActive: Date | null }>> {
    const result = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        role: users.role,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        submissionCount: count(articles.id),
        lastActive: users.updatedAt,
      })
      .from(users)
      .leftJoin(articles, eq(users.id, articles.submittedBy))
      .groupBy(users.id)
      .orderBy(desc(users.updatedAt));
    
    return result.map(user => ({
      ...user,
      submissionCount: Number(user.submissionCount),
    }));
  }
}

export const storage = new DatabaseStorage();
