import express from "express";
import cors from "cors";
import modelsRouter from "./routes/models.js";
import filesRouter from "./routes/files.js";
import projectsRouter from "./routes/projects.js";
import sessionsRouter from "./routes/sessions.js";
import { loggingMiddleware, errorLoggingMiddleware } from "./logger/middleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(loggingMiddleware);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/", (_req, res) => {
  res.json({
    name: "AIPM Manager BFF",
    version: "0.1.0",
    status: "running",
  });
});

app.use("/api/projects", projectsRouter);
app.use("/api/projects/:projectId/files", filesRouter);
app.use("/api/models", modelsRouter);
app.use("/api/sessions", sessionsRouter);

app.use(errorLoggingMiddleware);

export default app;
