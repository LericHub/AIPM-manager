import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { mkdirSync } from "fs";
import { schema } from "./schema.js";
import type { Project, Session, ChatMessage } from "../types/index.js";
import { logger } from "../logger/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dataDir = join(__dirname, "../../../data");
mkdirSync(dataDir, { recursive: true });

const dbPath = join(dataDir, "aipm-manager.db");
const db: Database.Database = new Database(dbPath);

db.exec(schema);

function ensureColumn(tableName: string, columnName: string, definition: string) {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  if (!columns.some((column) => column.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

ensureColumn("sessions", "provider_id", "TEXT");
ensureColumn("sessions", "model_id", "TEXT");
ensureColumn("projects", "penpot_project_id", "TEXT");
ensureColumn("projects", "penpot_team_id", "TEXT");
ensureColumn("projects", "penpot_page_id", "TEXT");

function mapProject(row: any): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    workspacePath: row.workspace_path,
    opencodeProjectId: row.opencode_project_id,
    penpotProjectId: row.penpot_project_id ?? null,
    penpotFileId: row.penpot_file_id ?? null,
    penpotTeamId: row.penpot_team_id ?? null,
    penpotPageId: row.penpot_page_id ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSession(row: any): Session {
  return {
    id: row.id,
    projectId: row.project_id,
    name: row.name,
    opencodeSessionId: row.opencode_session_id,
    providerId: row.provider_id ?? null,
    modelId: row.model_id ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getProjectById(id: string): Project | undefined {
  const stmt = db.prepare("SELECT * FROM projects WHERE id = ?");
  const row = stmt.get(id) as any;
  if (!row) return undefined;
  return mapProject(row);
}

export function getAllProjects(): Project[] {
  const stmt = db.prepare("SELECT * FROM projects ORDER BY updated_at DESC");
  const rows = stmt.all() as any[];
  return rows.map(mapProject);
}

export function getSessionsByProjectId(projectId: string): Session[] {
  const stmt = db.prepare("SELECT * FROM sessions WHERE project_id = ? ORDER BY created_at DESC");
  const rows = stmt.all(projectId) as any[];
  return rows.map(mapSession);
}

export function createSession(
  projectId: string,
  name: string,
  opencodeSessionId?: string,
  providerId: string | null = null,
  modelId: string | null = null,
): Session {
  const id = `session-${Date.now()}`;
  const now = new Date().toISOString();
  const stmt = db.prepare(
    "INSERT INTO sessions (id, project_id, name, opencode_session_id, provider_id, model_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  stmt.run(id, projectId, name, opencodeSessionId || null, providerId, modelId, now, now);
  return {
    id,
    projectId,
    name,
    opencodeSessionId,
    providerId,
    modelId,
    createdAt: now,
    updatedAt: now,
  };
}

export function getSessionById(id: string): Session | undefined {
  const stmt = db.prepare("SELECT * FROM sessions WHERE id = ?");
  const row = stmt.get(id) as any;
  if (!row) return undefined;
  return mapSession(row);
}

export function getSessionByOpencodeId(ocSessionId: string): Session | undefined {
  const stmt = db.prepare("SELECT * FROM sessions WHERE opencode_session_id = ?");
  const row = stmt.get(ocSessionId) as any;
  if (!row) return undefined;
  return mapSession(row);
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
  db.prepare("UPDATE sessions SET updated_at = ? WHERE id = ?").run(timestamp, sessionId);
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

export function updateSessionModel(
  sessionId: string,
  providerId: string | null,
  modelId: string | null,
): void {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    "UPDATE sessions SET provider_id = ?, model_id = ?, updated_at = ? WHERE id = ?"
  );
  stmt.run(providerId, modelId, now, sessionId);
}

export function createProject(
  id: string,
  name: string,
  description: string,
  workspacePath: string,
  opencodeProjectId: string,
  penpotProjectId: string | null,
  penpotFileId: string | null,
  penpotTeamId: string | null,
  penpotPageId: string | null
): Project {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    "INSERT INTO projects (id, name, description, workspace_path, opencode_project_id, penpot_project_id, penpot_file_id, penpot_team_id, penpot_page_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  stmt.run(
    id,
    name,
    description,
    workspacePath,
    opencodeProjectId,
    penpotProjectId,
    penpotFileId,
    penpotTeamId,
    penpotPageId,
    now,
    now
  );
  return {
    id,
    name,
    description,
    workspacePath,
    opencodeProjectId,
    penpotProjectId,
    penpotFileId,
    penpotTeamId,
    penpotPageId,
    createdAt: now,
    updatedAt: now,
  };
}

export function deleteProject(id: string): boolean {
  const stmt = db.prepare("DELETE FROM projects WHERE id = ?");
  const result = stmt.run(id);
  return result.changes > 0;
}

export function seedData(): void {
  const projectId = "project-1";
  const projectStmt = db.prepare(
    "INSERT OR IGNORE INTO projects (id, name, description, workspace_path, opencode_project_id, penpot_project_id, penpot_file_id, penpot_team_id, penpot_page_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  projectStmt.run(
    projectId,
    "电商 App 原型",
    "一个电商应用的原型设计项目",
    "/Users/bytealiez/Documents/Code/AIPM-manager",
    "oc-project-123",
    "penpot-project-123",
    "penpot-file-123",
    process.env.PENPOT_TEAM_ID ?? "2f2b18c2-ccdd-81b2-8007-dfa81d582a21",
    process.env.PENPOT_PAGE_ID ?? "2f2b18c2-ccdd-81b2-8007-e052bf4f098c"
  );

  const sessionId = "session-1";
  const sessionStmt = db.prepare(
    "INSERT OR IGNORE INTO sessions (id, project_id, name) VALUES (?, ?, ?)"
  );
  sessionStmt.run(sessionId, projectId, "首页设计会话");

  logger.info("Database seeded with test data");
}

seedData();

export { db };
