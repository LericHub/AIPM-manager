import express from "express";
import cors from "cors";
import projectsRouter from "./routes/projects.js";
import sessionsRouter from "./routes/sessions.js";

const app = express();

app.use(cors());
app.use(express.json());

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
app.use("/api/sessions", sessionsRouter);

export default app;
