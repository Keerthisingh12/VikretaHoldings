import { type User, type InsertUser, type Business, type InsertBusiness, type Product, type InsertProduct } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Business methods
  getAllBusinesses(): Promise<Business[]>;
  getBusinessById(id: string): Promise<Business | undefined>;
  getBusinessBySlug(slug: string): Promise<Business | undefined>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: string, business: Partial<InsertBusiness>): Promise<Business | undefined>;
  deleteBusiness(id: string): Promise<boolean>;
  
  // Product methods
  getProductsByBusinessId(businessId: string): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private businesses: Map<string, Business>;
  private products: Map<string, Product>;

  constructor() {
    this.users = new Map();
    this.businesses = new Map();
    this.products = new Map();
    
    // Initialize with default admin user and sample businesses
    this.initializeData();
  }

  private async initializeData() {
    // Create default admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: hashedPassword,
    };
    this.users.set(adminUser.id, adminUser);

    // Create sample businesses
    const mahekSarees: Business = {
      id: randomUUID(),
      name: "Mahek Sarees",
      slug: "mahek-sarees",
      category: "Fashion & Apparel",
      description: "Premium wholesaler of traditional and contemporary sarees. Serving retailers across Central India with authentic designs and competitive pricing.",
      phone: "+91 9876543210",
      email: "info@maheksarees.com",
      address: "MP Nagar, Bhopal",
      fullAddress: "Shop No. 15, MP Nagar Zone-I, Near DB Mall, Bhopal, Madhya Pradesh 462011",
      icon: "fas fa-tshirt",
      imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isActive: true,
      createdAt: new Date(),
    };

    const luckyConfectionary: Business = {
      id: randomUUID(),
      name: "Lucky Confectionary",
      slug: "lucky-confectionary",
      category: "Food & Beverages",
      description: "Leading distributor of confectionary goods, sweets, and snacks. Quality products from trusted brands delivered across Madhya Pradesh.",
      phone: "+91 9876543211",
      email: "info@luckyconfectionary.com",
      address: "Hamidia Road, Bhopal",
      fullAddress: "Shop No. 28, Hamidia Road, Near Taj-ul-Masajid, Bhopal, Madhya Pradesh 462001",
      icon: "fas fa-candy-cane",
      imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isActive: true,
      createdAt: new Date(),
    };

    const soniaEnterprises: Business = {
      id: randomUUID(),
      name: "Sonia Enterprises",
      slug: "sonia-enterprises",
      category: "Beverages",
      description: "Comprehensive beverages wholesaler and distributor. From soft drinks to health beverages, serving the growing demand across Central India.",
      phone: "+91 9876543212",
      email: "info@soniaenterprises.com",
      address: "Kolar Road, Bhopal",
      fullAddress: "Warehouse No. 5, Kolar Road Industrial Area, Bhopal, Madhya Pradesh 462042",
      icon: "fas fa-wine-bottle",
      imageUrl: "https://images.unsplash.com/photo-1544145945-f90425340c7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      isActive: true,
      createdAt: new Date(),
    };

    this.businesses.set(mahekSarees.id, mahekSarees);
    this.businesses.set(luckyConfectionary.id, luckyConfectionary);
    this.businesses.set(soniaEnterprises.id, soniaEnterprises);

    // Add sample products for Mahek Sarees
    const sampleProducts: Product[] = [
      {
        id: randomUUID(),
        businessId: mahekSarees.id,
        name: "Premium Silk Saree",
        description: "Elegant red silk with golden embroidery",
        price: 850000, // ₹8,500 in paise
        category: "silk",
        imageUrl: "https://images.unsplash.com/photo-1583391733981-b3ed3de9b56b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        businessId: mahekSarees.id,
        name: "Cotton Print Saree",
        description: "Comfortable cotton with vibrant prints",
        price: 120000, // ₹1,200 in paise
        category: "cotton",
        imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        businessId: mahekSarees.id,
        name: "Designer Collection",
        description: "Modern designer saree with unique cuts",
        price: 1500000, // ₹15,000 in paise
        category: "designer",
        imageUrl: "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
        isActive: true,
        createdAt: new Date(),
      },
    ];

    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = { ...insertUser, id, password: hashedPassword };
    this.users.set(id, user);
    return user;
  }

  // Business methods
  async getAllBusinesses(): Promise<Business[]> {
    return Array.from(this.businesses.values()).filter(b => b.isActive);
  }

  async getBusinessById(id: string): Promise<Business | undefined> {
    return this.businesses.get(id);
  }

  async getBusinessBySlug(slug: string): Promise<Business | undefined> {
    return Array.from(this.businesses.values()).find(b => b.slug === slug);
  }

  async createBusiness(business: InsertBusiness): Promise<Business> {
    const id = randomUUID();
    const newBusiness: Business = {
      ...business,
      id,
      imageUrl: business.imageUrl || null,
      isActive: business.isActive ?? true,
      createdAt: new Date(),
    };
    this.businesses.set(id, newBusiness);
    return newBusiness;
  }

  async updateBusiness(id: string, business: Partial<InsertBusiness>): Promise<Business | undefined> {
    const existing = this.businesses.get(id);
    if (!existing) return undefined;
    
    const updated: Business = { ...existing, ...business };
    this.businesses.set(id, updated);
    return updated;
  }

  async deleteBusiness(id: string): Promise<boolean> {
    return this.businesses.delete(id);
  }

  // Product methods
  async getProductsByBusinessId(businessId: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.businessId === businessId && p.isActive);
  }

  async getProductById(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const newProduct: Product = {
      ...product,
      id,
      imageUrl: product.imageUrl || null,
      isActive: product.isActive ?? true,
      createdAt: new Date(),
    };
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;
    
    const updated: Product = { ...existing, ...product };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }
}

export const storage = new MemStorage();
