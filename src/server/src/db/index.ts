import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { schema } from "./schema.js";
import type { Project, Session, ChatMessage } from "../types/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, "../../../data/aipm-manager.db");
const db = new Database(dbPath);

db.exec(schema);

export function getProjectById(id: string): Project | undefined {
  const stmt = db.prepare("SELECT * FROM projects WHERE id = ?");
  const row = stmt.get(id) as any;
  if (!row) return undefined;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    workspacePath: row.workspace_path,
    opencodeProjectId: row.opencode_project_id,
    penpotFileId: row.penpot_file_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getAllProjects(): Project[] {
  const stmt = db.prepare("SELECT * FROM projects ORDER BY updated_at DESC");
  const rows = stmt.all() as any[];
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    workspacePath: row.workspace_path,
    opencodeProjectId: row.opencode_project_id,
    penpotFileId: row.penpot_file_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export function getSessionsByProjectId(projectId: string): Session[] {
  const stmt = db.prepare("SELECT * FROM sessions WHERE project_id = ? ORDER BY created_at DESC");
  const rows = stmt.all(projectId) as any[];
  return rows.map((row) => ({
    id: row.id,
    projectId: row.project_id,
    name: row.name,
    opencodeSessionId: row.opencode_session_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export function createSession(
  projectId: string,
  name: string,
  opencodeSessionId?: string
): Session {
  const id = `session-${Date.now()}`;
  const now = new Date().toISOString();
  const stmt = db.prepare(
    "INSERT INTO sessions (id, project_id, name, opencode_session_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  stmt.run(id, projectId, name, opencodeSessionId || null, now, now);
  return {
    id,
    projectId,
    name,
    opencodeSessionId,
    createdAt: now,
    updatedAt: now,
  };
}

export function getSessionById(id: string): Session | undefined {
  const stmt = db.prepare("SELECT * FROM sessions WHERE id = ?");
  const row = stmt.get(id) as any;
  if (!row) return undefined;
  return {
    id: row.id,
    projectId: row.project_id,
    name: row.name,
    opencodeSessionId: row.opencode_session_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getMessagesBySessionId(sessionId: string): ChatMessage[] {
  const stmt = db.prepare("SELECT * FROM messages WHERE session_id = ? ORDER BY timestamp ASC");
  const rows = stmt.all(sessionId) as any[];
  return rows.map((row) => ({
    id: row.id,
    sessionId: row.session_id,
    role: row.role,
    content: row.content,
    timestamp: row.timestamp,
  }));
}

export function createMessage(
  sessionId: string,
  role: "user" | "assistant",
  content: string
): ChatMessage {
  const id = `msg-${Date.now()}`;
  const timestamp = new Date().toISOString();
  const stmt = db.prepare(
    "INSERT INTO messages (id, session_id, role, content, timestamp) VALUES (?, ?, ?, ?, ?)"
  );
  stmt.run(id, sessionId, role, content, timestamp);
  return {
    id,
    sessionId,
    role,
    content,
    timestamp,
  };
}

export function updateSessionOpencodeId(
  sessionId: string,
  opencodeSessionId: string
): void {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    "UPDATE sessions SET opencode_session_id = ?, updated_at = ? WHERE id = ?"
  );
  stmt.run(opencodeSessionId, now, sessionId);
}

export function createProject(
  id: string,
  name: string,
  description: string,
  workspacePath: string,
  opencodeProjectId: string,
  penpotFileId: string
): Project {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    "INSERT INTO projects (id, name, description, workspace_path, opencode_project_id, penpot_file_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  stmt.run(id, name, description, workspacePath, opencodeProjectId, penpotFileId, now, now);
  return {
    id,
    name,
    description,
    workspacePath,
    opencodeProjectId,
    penpotFileId,
    createdAt: now,
    updatedAt: now,
  };
}

export function seedData(): void {
  const projectId = "project-1";
  const projectStmt = db.prepare(
    "INSERT OR IGNORE INTO projects (id, name, description, workspace_path, opencode_project_id, penpot_file_id) VALUES (?, ?, ?, ?, ?, ?)"
  );
  projectStmt.run(
    projectId,
    "电商 App 原型",
    "一个电商应用的原型设计项目",
    "/Users/bytealiez/Documents/Code/AIPM-manager",
    "oc-project-123",
    "penpot-file-123"
  );

  const sessionId = "session-1";
  const sessionStmt = db.prepare(
    "INSERT OR IGNORE INTO sessions (id, project_id, name) VALUES (?, ?, ?)"
  );
  sessionStmt.run(sessionId, projectId, "首页设计会话");

  console.log("Database seeded with test data");
}

seedData();

export { db };
