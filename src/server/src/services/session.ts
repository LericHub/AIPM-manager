import * as db from "../db/index-memory.js";
import { openCodeService } from "./opencode.js";
import type { Session, ChatMessage, SSEEvent } from "../types/index.js";

export async function getSession(sessionId: string): Promise<Session | undefined> {
  return db.getSessionById(sessionId);
}

export async function createSession(
  projectId: string,
  name?: string
): Promise<Session> {
  const sessionName = name || "新会话";
  const session = db.createSession(projectId, sessionName);
  
  const project = db.getProjectById(projectId);
  if (project) {
    const ocSession = await openCodeService.createSession(project.workspacePath);
    db.updateSessionOpencodeId(session.id, ocSession.id);
  }
  
  return session;
}

export async function getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
  return db.getMessagesBySessionId(sessionId);
}

export async function sendMessage(
  sessionId: string,
  content: string
): Promise<ChatMessage> {
  const userMessage = db.createMessage(sessionId, "user", content);
  
  const session = db.getSessionById(sessionId);
  if (session?.opencodeSessionId) {
    await openCodeService.prompt(session.opencodeSessionId, content);
    const aiMessage = db.createMessage(
      sessionId,
      "assistant",
      "好的，我正在根据您的需求生成原型设计..."
    );
    return aiMessage;
  }
  
  return userMessage;
}

export async function abortSession(sessionId: string): Promise<{ success: boolean }> {
  const session = db.getSessionById(sessionId);
  if (session?.opencodeSessionId) {
    await openCodeService.abort(session.opencodeSessionId);
  }
  return { success: true };
}

export function subscribeToSessionEvents(
  sessionId: string,
  listener: (event: SSEEvent) => void
): () => void {
  const session = db.getSessionById(sessionId);
  if (session?.opencodeSessionId) {
    return openCodeService.subscribeToSession(session.opencodeSessionId, listener);
  }
  return () => {};
}
