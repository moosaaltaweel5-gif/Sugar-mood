import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("sugar_mood.db");
const PORT = 3000;

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    imageUrl TEXT
  );
  
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT,
    total REAL,
    payment_method TEXT,
    items TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial data if empty
const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (productCount.count === 0) {
  const initialProducts = [
    {
      id: '1',
      name: 'Midnight Cocoa Cookie',
      description: 'A deep, dark chocolate experience with sea salt flakes and melted ganache center.',
      price: 4.50,
      category: 'cookie',
      imageUrl: 'https://picsum.photos/seed/cookie1/800/800',
    },
    {
      id: '2',
      name: 'Lavender Honey Cake',
      description: 'Delicate sponge infused with organic lavender and drizzled with wildflower honey.',
      price: 32.00,
      category: 'cake',
      imageUrl: 'https://picsum.photos/seed/cake1/800/800',
    }
  ];

  const insert = db.prepare("INSERT INTO products (id, name, description, price, category, imageUrl) VALUES (?, ?, ?, ?, ?, ?)");
  for (const p of initialProducts) {
    insert.run(p.id, p.name, p.description, p.price, p.category, p.imageUrl);
  }
}

const app = express();
app.use(express.json());

// File upload setup
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// API Routes
app.get("/api/products", (req, res) => {
  const products = db.prepare("SELECT * FROM products").all();
  res.json(products);
});

app.post("/api/products", (req, res) => {
  const { id, name, description, price, category, imageUrl } = req.body;
  db.prepare(
    "INSERT INTO products (id, name, description, price, category, imageUrl) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, name, description, price, category, imageUrl);
  res.json({ success: true });
});

app.put("/api/products/:id", (req, res) => {
  const { name, description, price, category, imageUrl } = req.body;
  db.prepare(
    "UPDATE products SET name = ?, description = ?, price = ?, category = ?, imageUrl = ? WHERE id = ?"
  ).run(name, description, price, category, imageUrl, req.params.id);
  res.json({ success: true });
});

app.delete("/api/products/:id", (req, res) => {
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.post("/api/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

app.post("/api/orders", (req, res) => {
  const { id, customer_name, total, payment_method, items } = req.body;
  db.prepare(
    "INSERT INTO orders (id, customer_name, total, payment_method, items) VALUES (?, ?, ?, ?, ?)"
  ).run(id, customer_name, total, payment_method, JSON.stringify(items));
  res.json({ success: true });
});

app.get("/api/orders", (req, res) => {
  const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
  res.json(orders);
});

// Serve static files from public
app.use("/uploads", express.static(uploadDir));

// Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
