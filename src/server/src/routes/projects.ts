import { Router } from "express";
import * as projectService from "../services/project.js";
import type { RequestWithLogger } from "../logger/middleware.js";

const router = Router();

router.get("/", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const projects = await projectService.getAllProjects();
    res.json(projects);
  } catch (error) {
    log?.error("Error getting projects:", { error });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:projectId/penpot-url", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const project = await projectService.getProject(req.params.projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const url = await projectService.getPenpotWorkspaceUrl(req.params.projectId);
    res.json({ url });
  } catch (error) {
    log?.error("Error getting Penpot URL:", { error, projectId: req.params.projectId });
    res.status(500).json({ error: "Failed to get Penpot URL" });
  }
});

router.get("/:projectId", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const project = await projectService.getProject(req.params.projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json(project);
  } catch (error) {
    log?.error("Error getting project:", { error, projectId: req.params.projectId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:projectId/sessions", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const sessions = await projectService.getProjectSessions(req.params.projectId);
    res.json(sessions);
  } catch (error) {
    log?.error("Error getting project sessions:", { error, projectId: req.params.projectId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:projectId/sessions", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const { name } = req.body;
    const session = await projectService.createSession(req.params.projectId, name);
    res.status(201).json(session);
  } catch (error) {
    log?.error("Error creating session:", { error, projectId: req.params.projectId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Project name is required" });
    }
    const project = await projectService.createProject(name);
    res.status(201).json(project);
  } catch (error) {
    log?.error("Error creating project:", { error });
    const message = error instanceof Error ? error.message : "Failed to create project";
    res.status(500).json({ error: message });
  }
});

router.delete("/:projectId", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const deleted = await projectService.deleteProject(req.params.projectId);
    if (!deleted) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json({ success: true });
  } catch (error) {
    log?.error("Error deleting project:", { error, projectId: req.params.projectId });
    res.status(500).json({ error: "Failed to delete project" });
  }
});

export default router;
