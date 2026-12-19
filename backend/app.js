import dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./db.js";
import authRoutes from "./routes/auth.js";
import avatarRoutes from "./routes/avatar.js";
import calendarRouter from "./routes/calender.js";
import chapterroutes from "./routes/chapters.js";
import communityroutes from "./routes/community.js";
import diaryroutes from "./routes/diary.js";
import eventsRouter from "./routes/events.js";
import levelroutes from "./routes/levels.js";
import ParentRouter from "./routes/parentAlert.js";
import performanceRouter from "./routes/performance.js";
import router from "./routes/progress.js";
import recRouter from "./routes/recommend.js";
import { checkSidecarHealth } from "./utils/emotionAnalyser.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 5000;

// Start connecting right away; requests below wait for it
connectDB().catch(() => {});

// Middleware
app.use(cors({
  origin: [
    'http://localhost:8081',
    'http://127.0.0.1:5500',
    'https://parkette.vercel.app',
    // Vercel's per-deployment and preview addresses for this account's projects
    /^https:\/\/parkette-[a-z0-9-]+-esralsayeds-projects\.vercel\.app$/,
  ],
  credentials: true
}));
app.use(express.json());

// Health check (does not need the database)
app.get("/api/health", (req, res) => {
  res.json({ message: "Server is running" });
});

// Make sure the database is connected before any route runs. If connecting
// fails, answer quickly with 503; the next request tries to connect again.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch {
    res.status(503).json({ message: "Database unavailable, please try again" });
  }
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/chapters" , chapterroutes);
app.use("/api/levels", levelroutes);
app.use("/api/progress", router);
app.use("/api/performance", performanceRouter);
app.use("/api/diary",diaryroutes);
app.use("/api/community" , communityroutes);
app.use("/api/events", eventsRouter); // real-time events, picked up by client polling
app.use("/api/avatar", avatarRoutes);
app.use("/api/recommend", recRouter)
app.use("/api/calender", calendarRouter);
app.use("/api/parent", ParentRouter);

// ── Emotion analysis (optional, local only) ──────────────────────
// Set ENABLE_ML_SIDECAR=true to run the Python emotion model next to the
// server. Without it, diary entries still save; emotion alerts are skipped.
async function startMLSidecar() {
  const { spawn } = await import("child_process");

  return new Promise((resolve, reject) => {
    const sidecar = spawn("python", [
      path.join(__dirname, "ml", "emotion.py")
    ]);

    sidecar.stdout.on("data", (data) => {
      const msg = data.toString();
      console.log(`[ML] ${msg.trim()}`);

      // Resolve once the model confirms it's ready
      if (msg.includes("Model ready")) resolve(sidecar);
    });

    sidecar.stderr.on("data", (data) => {
      // transformers logs to stderr by default — not always an error
      console.log(`[ML stderr] ${data.toString().trim()}`);
    });

    sidecar.on("error", (err) => {
      console.error("Failed to start ML sidecar:", err);
      reject(err);
    });

    sidecar.on("close", (code) => {
      if (code !== 0) {
        console.error(`ML sidecar exited with code ${code}`);
      }
    });

    // Fallback: if model takes too long to log "Model ready",
    // resolve anyway after 30s (transformers logs go to stderr)
    setTimeout(() => resolve(sidecar), 30000);
  });
}

async function bootstrapML() {
  try {
    console.log("Starting ML sidecar...");
    await startMLSidecar();
    const healthy = await checkSidecarHealth();
    console.log(healthy
      ? "ML sidecar is up and healthy."
      : "ML sidecar health check failed. Emotion alerts are disabled.");
  } catch {
    console.warn("ML sidecar could not start. Emotion alerts are disabled.");
  }
}

// On Vercel the app runs as a serverless function: Vercel imports it and
// handles requests itself. Locally, start a normal server.
if (!process.env.VERCEL) {
  if (process.env.ENABLE_ML_SIDECAR === "true") bootstrapML();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
