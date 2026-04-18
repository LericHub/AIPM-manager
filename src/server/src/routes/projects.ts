import { Router } from "express";
import * as projectService from "../services/project.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const projects = await projectService.getAllProjects();
    res.json(projects);
  } catch (error) {
    console.error("Error getting projects:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:projectId", async (req, res) => {
  try {
    const project = await projectService.getProject(req.params.projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json(project);
  } catch (error) {
    console.error("Error getting project:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:projectId/sessions", async (req, res) => {
  try {
    const sessions = await projectService.getProjectSessions(req.params.projectId);
    res.json(sessions);
  } catch (error) {
    console.error("Error getting project sessions:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:projectId/sessions", async (req, res) => {
  try {
    const { name } = req.body;
    const session = await projectService.createSession(req.params.projectId, name);
    res.status(201).json(session);
  } catch (error) {
    console.error("Error creating session:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Project name is required" });
    }
    const project = await projectService.createProject(name);
    res.status(201).json(project);
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ error: "Failed to create project" });
  }
});

export default router;
