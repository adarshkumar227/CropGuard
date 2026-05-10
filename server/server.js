import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import MongoStore from "connect-mongo";
import { connectDatabase } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import modelRoutes from "./routes/modelRoutes.js";
import predictionRoutes from "./routes/predictionRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config();

const app = express();
const DIST_DIR = path.resolve(__dirname, "..", "dist");
const INDEX_FILE = path.join(DIST_DIR, "index.html");
const PORT = Number(process.env.PORT || 5000);
const MONGODB_URI =
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/cropguard_ai";
const SESSION_SECRET = process.env.SESSION_SECRET ?? "cropguard-dev-secret";
const allowedOrigins = [
  "http://127.0.0.1:5173",
  "http://localhost:5173",
  "http://127.0.0.1:5000",
  "http://localhost:5000",
  ...(process.env.CLIENT_URLS ? process.env.CLIENT_URLS.split(",") : []),
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("CORS origin not allowed."));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(
  session({
    name: "cropguard.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: MONGODB_URI,
      collectionName: "sessions",
    }),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({ status: "healthy", service: "node-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/model-info", modelRoutes);
app.use("/api/predictions", predictionRoutes);

app.use((error, _req, res, _next) => {
  res.status(500).json({
    error: error instanceof Error ? error.message : "Unexpected server error.",
  });
});

if (existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(INDEX_FILE);
  });
}

async function startServer() {
  await connectDatabase(MONGODB_URI);
  app.listen(PORT, () => {
    console.log("");
    console.log("Crop Guard app is running.");
    console.log(`Web App: http://127.0.0.1:${PORT}`);
    console.log(`API Health: http://127.0.0.1:${PORT}/api/health`);
    console.log(`Model Info: http://127.0.0.1:${PORT}/api/model-info`);
    console.log("");
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
