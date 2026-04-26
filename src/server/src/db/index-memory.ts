import type { Project, Session, ChatMessage } from "../types/index.js";

// 内存存储
const projects: Map<string, Project> = new Map();
const sessions: Map<string, Session> = new Map();
const messages: Map<string, ChatMessage[]> = new Map();

export function getProjectById(id: string): Project | undefined {
  return projects.get(id);
}

export function getAllProjects(): Project[] {
  return Array.from(projects.values()).sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getSessionsByProjectId(projectId: string): Session[] {
  return Array.from(sessions.values())
    .filter(s => s.projectId === projectId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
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
  const session: Session = {
    id,
    projectId,
    name,
    opencodeSessionId,
    providerId,
    modelId,
    createdAt: now,
    updatedAt: now,
  };
  sessions.set(id, session);
  return session;
}

export function getSessionById(id: string): Session | undefined {
  return sessions.get(id);
}

export function getMessagesBySessionId(sessionId: string): ChatMessage[] {
  return messages.get(sessionId) || [];
}

export function createMessage(
  sessionId: string,
  role: "user" | "assistant",
  content: string
): ChatMessage {
  const id = `msg-${Date.now()}`;
  const timestamp = new Date().toISOString();
  const message: ChatMessage = {
    id,
    sessionId,
    role,
    content,
    timestamp,
  };
  
  if (!messages.has(sessionId)) {
    messages.set(sessionId, []);
  }
  messages.get(sessionId)!.push(message);
  return message;
}

export function updateSessionOpencodeId(
  sessionId: string,
  opencodeSessionId: string
): void {
  const session = sessions.get(sessionId);
  if (session) {
    session.opencodeSessionId = opencodeSessionId;
    session.updatedAt = new Date().toISOString();
  }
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
  const project: Project = {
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
  projects.set(id, project);
  return project;
}

export function deleteProject(id: string): boolean {
  return projects.delete(id);
}

export function seedData(): void {
  const projectId = "project-1";
  createProject(
    projectId,
    "电商 App 原型",
    "一个电商应用的原型设计项目",
    "/Users/bytealiez/Documents/Code/AIPM-manager",
    "oc-project-123",
    "penpot-project-123",
    "penpot-file-123",
    "2f2b18c2-ccdd-81b2-8007-dfa81d582a21",
    "2f2b18c2-ccdd-81b2-8007-e052bf4f098c"
  );

  const initialSession = createSession(projectId, "首页设计会话", "initial-session-123");
  console.log("Memory storage seeded with test data, sessionId:", initialSession.id);
}

seedData();
