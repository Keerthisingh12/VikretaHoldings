import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBusinessSchema, insertProductSchema, insertEnquirySchema, loginSchema } from "@shared/schema";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key";

const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Access token required" });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" });
    req.user = user;
    next();
  });
};

const storageConfig = multer.diskStorage({
  destination: "uploads/products/",
  filename: (_req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});

const upload = multer({ storage: storageConfig });

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      const user = await storage.getUserByUsername(username);
      if (!user) return res.status(401).json({ message: "Invalid credentials" });

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) return res.status(401).json({ message: "Invalid credentials" });

      const token = jwt.sign(
        { userId: user.id, username: user.username },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      res.json({ token, user: { id: user.id, username: user.username } });
    } catch {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/auth/verify", authenticateToken, (req: any, res) => {
    res.json({ user: req.user });
  });

  app.get("/api/businesses", async (_req, res) => {
    res.json(await storage.getAllBusinesses());
  });

  app.get("/api/businesses/:slug", async (req, res) => {
    const business = await storage.getBusinessBySlug(req.params.slug);
    if (!business) return res.status(404).json({ message: "Business not found" });
    res.json(business);
  });

  app.post("/api/businesses", authenticateToken, async (req, res) => {
    try {
      const businessData = insertBusinessSchema.parse(req.body);
      res.status(201).json(await storage.createBusiness(businessData));
    } catch {
      res.status(400).json({ message: "Invalid business data" });
    }
  });

  app.put("/api/businesses/:id", authenticateToken, async (req, res) => {
    try {
      const businessData = insertBusinessSchema.partial().parse(req.body);
      const business = await storage.updateBusiness(req.params.id, businessData);
      if (!business) return res.status(404).json({ message: "Business not found" });
      res.json(business);
    } catch {
      res.status(400).json({ message: "Invalid business data" });
    }
  });

  app.delete("/api/businesses/:id", authenticateToken, async (req, res) => {
    const success = await storage.deleteBusiness(req.params.id);
    if (!success) return res.status(404).json({ message: "Business not found" });
    res.json({ message: "Business deleted successfully" });
  });

  app.get("/api/businesses/:businessId/products", async (req, res) => {
    res.json(await storage.getProductsByBusinessId(req.params.businessId));
  });

  app.get("/api/admin/all-products", authenticateToken, async (_req, res) => {
    const businesses = await storage.getAllBusinesses();
    const allProducts = await Promise.all(
      businesses.map((b) => storage.getProductsByBusinessId(b.id))
    );
    res.json(allProducts.flat());
  });

  app.post("/api/products", authenticateToken, async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      res.status(201).json(await storage.createProduct(productData));
    } catch {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.put("/api/products/:id", authenticateToken, async (req, res) => {
    try {
      const productData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, productData);
      if (!product) return res.status(404).json({ message: "Product not found" });
      res.json(product);
    } catch {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.delete("/api/products/:id", authenticateToken, async (req, res) => {
    const success = await storage.deleteProduct(req.params.id);
    if (!success) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted successfully" });
  });

  app.get("/api/admin/stats", authenticateToken, async (_req, res) => {
    const businesses = await storage.getAllBusinesses();
    const allProducts = await Promise.all(
      businesses.map((b) => storage.getProductsByBusinessId(b.id))
    );
    res.json({
      totalBusinesses: businesses.length,
      totalProducts: allProducts.flat().length,
      activeClients: 45,
      monthlyRevenue: "₹4.2L",
    });
  });

  app.post("/api/enquiries", async (req, res) => {
    try {
      const processed = {
        ...req.body,
        productId: req.body.productId?.trim() || undefined,
        message: req.body.message?.trim() || undefined,
      };
      const enquiry = insertEnquirySchema.parse(processed);
      res.status(201).json(await storage.createEnquiry(enquiry));
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.get("/api/admin/enquiries", authenticateToken, async (_req, res) => {
    res.json(await storage.getAllEnquiries());
  });

  app.put("/api/admin/enquiries/:id", authenticateToken, async (req, res) => {
    try {
      const data = insertEnquirySchema.partial().parse(req.body);
      const enquiry = await storage.updateEnquiry(req.params.id, data);
      if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });
      res.json(enquiry);
    } catch {
      res.status(400).json({ message: "Invalid enquiry data" });
    }
  });

  app.delete("/api/admin/enquiries/:id", authenticateToken, async (req, res) => {
    const success = await storage.deleteEnquiry(req.params.id);
    if (!success) return res.status(404).json({ message: "Enquiry not found" });
    res.json({ message: "Enquiry deleted successfully" });
  });

  app.post("/api/upload", upload.single("image"), (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file received" });
    res.json({ url: `/uploads/products/${req.file.filename}` });
  });

  return createServer(app);
}
