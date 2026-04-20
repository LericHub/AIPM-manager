import * as db from "../db/index-memory.js";
import type { Project, Session } from "../types/index.js";
import { openCodeService } from "./opencode.js";
import { mkdir } from "fs/promises";
import { join } from "path";
import { homedir } from "os";

const WORKSPACE_ROOT = join(homedir(), "AIPM-Workspaces");

async function retry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: Error | undefined;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      console.warn(`Attempt ${i + 1} failed, retrying...`);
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

async function createPenpotFile(): Promise<string> {
  return `penpot-file-${Date.now()}`;
}

export async function createProject(name: string): Promise<Project> {
  const projectId = `project-${Date.now()}`;

  const workspacePath = await retry(() => createWorkspaceDirectory(projectId));

  const [openCodeResult, penpotFileId] = await Promise.all([
    retry(() => initializeOpenCodeProject(workspacePath)),
    retry(() => createPenpotFile()),
  ]);

  const project = db.createProject(
    projectId,
    name,
    openCodeResult.description,
    workspacePath,
    openCodeResult.projectId,
    penpotFileId
  );

  await createSession(projectId, "Session 1");

  return project;
}

export async function getAllProjects(): Promise<Project[]> {
  return db.getAllProjects();
}

export async function getProject(projectId: string): Promise<Project | undefined> {
  return db.getProjectById(projectId);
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
