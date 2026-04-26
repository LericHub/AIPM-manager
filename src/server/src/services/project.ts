import * as db from "../db/index.js";
import type { Project, Session } from "../types/index.js";
import { openCodeService } from "./opencode.js";
import { mkdir } from "fs/promises";
import { join } from "path";
import { homedir } from "os";
import { logger } from "../logger/index.js";
import { penpotService } from "./penpot.js";

const WORKSPACE_ROOT = join(homedir(), "AIPM-Workspaces");

async function retry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: Error | undefined;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      logger.warn(`Attempt ${i + 1} failed, retrying...`, { error });
    }
  }
  throw lastError;
}

async function createWorkspaceDirectory(projectId: string): Promise<string> {
  const workspacePath = join(WORKSPACE_ROOT, projectId);
  await mkdir(workspacePath, { recursive: true });
  return workspacePath;
}

async function initializeOpenCodeProject(workspacePath: string): Promise<{ projectId: string; description: string }> {
  const session = await openCodeService.createSession(workspacePath);
  return {
    projectId: session.id,
    description: "AIPM project",
  };
}

export async function createProject(name: string): Promise<Project> {
  const projectId = `project-${Date.now()}`;
  let penpotProjectId: string | null = null;

  try {
    const workspacePath = await retry(() => createWorkspaceDirectory(projectId));
    const openCodeResult = await retry(() => initializeOpenCodeProject(workspacePath));

    penpotProjectId = await penpotService.createProject(name);
    const penpotFileId = await penpotService.createFile(penpotProjectId, name);
    const penpotTeamId = penpotService.getTeamId();
    const penpotPageId = process.env.PENPOT_PAGE_ID?.trim() || null;

    const project = db.createProject(
      projectId,
      name,
      openCodeResult.description,
      workspacePath,
      openCodeResult.projectId,
      penpotProjectId,
      penpotFileId,
      penpotTeamId,
      penpotPageId
    );

    await createSession(projectId, "Session 1");

    return project;
  } catch (error) {
    if (penpotProjectId) {
      try {
        await penpotService.deleteProject(penpotProjectId);
      } catch (rollbackError) {
        logger.error("Failed to rollback Penpot project after create failure", {
          rollbackError,
          penpotProjectId,
          projectId,
        });
      }
    }

    if (db.getProjectById(projectId)) {
      db.deleteProject(projectId);
    }

    throw error;
  }
}

export async function getAllProjects(): Promise<Project[]> {
  return db.getAllProjects();
}

export async function getProject(projectId: string): Promise<Project | undefined> {
  return db.getProjectById(projectId);
}

export async function getPenpotWorkspaceUrl(projectId: string): Promise<string | null> {
  const project = db.getProjectById(projectId);
  if (!project?.penpotFileId) {
    return null;
  }

  if (!penpotService.isConfigured()) {
    logger.warn("Penpot URL requested but Penpot is not configured", { projectId });
    return null;
  }

  return penpotService.getWorkspaceUrl(project.penpotFileId, project.penpotPageId);
}

export async function getProjectSessions(projectId: string): Promise<Session[]> {
  return db.getSessionsByProjectId(projectId);
}

export async function createSession(projectId: string, name?: string): Promise<Session> {
  const session = db.createSession(projectId, name || "New Session");
  
  const project = db.getProjectById(projectId);
  if (project) {
    const ocSession = await openCodeService.createSession(project.workspacePath);
    db.updateSessionOpencodeId(session.id, ocSession.id);
  }
  
  return session;
}

export async function deleteProject(projectId: string): Promise<boolean> {
  const project = db.getProjectById(projectId);
  if (!project) {
    return false;
  }

  if (project.penpotProjectId) {
    try {
      await penpotService.deleteProject(project.penpotProjectId);
    } catch (error) {
      logger.error("Failed to delete Penpot project during project removal", {
        error,
        projectId,
        penpotProjectId: project.penpotProjectId,
      });
    }
  }

  return db.deleteProject(projectId);
}
