import {
  type User,
  type InsertUser,
  type Business,
  type InsertBusiness,
  type Product,
  type InsertProduct,
  type Enquiry,
  type InsertEnquiry,
} from "@shared/schema";

import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getAllBusinesses(): Promise<Business[]>;
  getBusinessById(id: string): Promise<Business | undefined>;
  getBusinessBySlug(slug: string): Promise<Business | undefined>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: string, business: Partial<InsertBusiness>): Promise<Business | undefined>;
  deleteBusiness(id: string): Promise<boolean>;

  getProductsByBusinessId(businessId: string): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  getAllEnquiries(): Promise<Enquiry[]>;
  getEnquiryById(id: string): Promise<Enquiry | undefined>;
  createEnquiry(enquiry: InsertEnquiry): Promise<Enquiry>;
  updateEnquiry(id: string, enquiry: Partial<InsertEnquiry>): Promise<Enquiry | undefined>;
  deleteEnquiry(id: string): Promise<boolean>;
}

const DATA_DIR = path.join(process.cwd(), "server", "data");
const BUSINESS_FILE = path.join(DATA_DIR, "businesses.json");
const PRODUCT_FILE = path.join(DATA_DIR, "products.json");

function saveJSON(file: string, data: any) {
  fs.writeFileSync(file, JSON.stringify([...data.values()], null, 2));
}

function loadJSON(file: string) {
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}

export class MemStorage implements IStorage {
  private users = new Map<string, User>();
  private businesses = new Map<string, Business>();
  private products = new Map<string, Product>();
  private enquiries = new Map<string, Enquiry>();

  constructor() {
    this.loadPersistedData();
    this.initializeAdmin();
  }

  private loadPersistedData() {
    const businessData = loadJSON(BUSINESS_FILE);
    businessData.forEach((b: Business) => this.businesses.set(b.id, b));

    const productData = loadJSON(PRODUCT_FILE);
    productData.forEach((p: Product) => this.products.set(p.id, p));
  }

  private async initializeAdmin() {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const admin = {
      id: randomUUID(),
      username: "admin",
      password: hashedPassword,
    };
    this.users.set(admin.id, admin);
  }

  private persistBusinesses() {
    saveJSON(BUSINESS_FILE, this.businesses);
  }

  private persistProducts() {
    saveJSON(PRODUCT_FILE, this.products);
  }

  // USER ================================
  async getUser(id: string) {
    return this.users.get(id);
  }

  async getUserByUsername(username: string) {
    return [...this.users.values()].find((u) => u.username === username);
  }

  async createUser(insert: InsertUser) {
    const id = randomUUID();
    const hashed = await bcrypt.hash(insert.password, 10);
    const user = { ...insert, id, password: hashed };
    this.users.set(id, user);
    return user;
  }

  // BUSINESS ================================
  async getAllBusinesses() {
    return [...this.businesses.values()];
  }

  async getBusinessById(id: string) {
    return this.businesses.get(id);
  }

  async getBusinessBySlug(slug: string) {
    return [...this.businesses.values()].find((b) => b.slug === slug);
  }

  async createBusiness(data: InsertBusiness) {
    const business: Business = {
      ...data,
      id: randomUUID(),
      imageUrl: data.imageUrl || null,
      isActive: true,
      createdAt: new Date(),
    };
    this.businesses.set(business.id, business);
    this.persistBusinesses();
    return business;
  }

  async updateBusiness(id: string, changes: Partial<InsertBusiness>) {
    const existing = this.businesses.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...changes };
    this.businesses.set(id, updated);
    this.persistBusinesses();
    return updated;
  }

  async deleteBusiness(id: string) {
    const ok = this.businesses.delete(id);
    this.persistBusinesses();
    return ok;
  }

  // PRODUCT ================================
  async getProductsByBusinessId(businessId: string) {
    return [...this.products.values()].filter((p) => p.businessId === businessId);
  }

  async getProductById(id: string) {
    return this.products.get(id);
  }

  async createProduct(data: InsertProduct) {
    const product: Product = {
      ...data,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.products.set(product.id, product);
    this.persistProducts();
    return product;
  }

  async updateProduct(id: string, changes: Partial<InsertProduct>) {
    const existing = this.products.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...changes };
    this.products.set(id, updated);
    this.persistProducts();
    return updated;
  }

  async deleteProduct(id: string) {
    const ok = this.products.delete(id);
    this.persistProducts();
    return ok;
  }

  // ENQUIRY (No persistence needed)
  async getAllEnquiries() {
    return [...this.enquiries.values()];
  }

  async getEnquiryById(id: string) {
    return this.enquiries.get(id);
  }

  async createEnquiry(data: InsertEnquiry) {
    const enquiry: Enquiry = {
      ...data,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.enquiries.set(enquiry.id, enquiry);
    return enquiry;
  }

  async updateEnquiry(id: string, changes: any) {
    const e = this.enquiries.get(id);
    if (!e) return undefined;
    const updated = { ...e, ...changes };
    this.enquiries.set(id, updated);
    return updated;
  }

  async deleteEnquiry(id: string) {
    return this.enquiries.delete(id);
  }
}

export const storage = new MemStorage();
