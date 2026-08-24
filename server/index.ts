import express, { type Request, Response, NextFunction } from "express";
import { createServer } from "http";
import worldsRouter from "./routes/worlds.js";
import locationsRouter from "./routes/locations.js";
import settlementsRouter from "./routes/settlements.js";
import factionsRouter from "./routes/factions.js";
import technologiesRouter from "./routes/technologies.js";
import religionsRouter from "./routes/religions.js";
import magicRouter from "./routes/magic.js";
import uploadsRouter from "./routes/uploads.js";

const app = express();
const httpServer = createServer(app);

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: false }));

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  res.on("finish", () => {
    if (path.startsWith("/api")) {
      const duration = Date.now() - start;
      console.log(`${req.method} ${path} ${res.statusCode} in ${duration}ms`);
    }
  });
  next();
});

// API routes
app.use("/api/worlds", worldsRouter);
app.use("/api/locations", locationsRouter);
app.use("/api/settlements", settlementsRouter);
app.use("/api/factions", factionsRouter);
app.use("/api/technologies", technologiesRouter);
app.use("/api/religions", religionsRouter);
app.use("/api/magic", magicRouter);
app.use("/api/images", uploadsRouter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "world-builder" });
});

// Error handler
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  console.error("Server error:", err);
  if (res.headersSent) return next(err);
  return res.status(status).json({ message });
});

(async () => {
  // Set up Vite in dev, static serving in prod
  if (process.env.NODE_ENV === "production") {
    const { serveStatic } = await import("./static.js");
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite.js");
    await setupVite(httpServer, app);
  }

  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen({ port, host: "0.0.0.0" }, () => {
    console.log(`World Builder serving on port ${port}`);
  });
})();
