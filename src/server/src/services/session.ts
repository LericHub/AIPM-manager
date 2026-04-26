import * as db from "../db/index.js";
import { openCodeService } from "./opencode.js";
import { logger } from "../logger/index.js";
import type { Session, ChatMessage, SSEEvent } from "../types/index.js";

export async function getSession(sessionId: string): Promise<Session | undefined> {
  return db.getSessionById(sessionId);
}

export async function getSessionModel(
  sessionId: string,
): Promise<{ providerId: string | null; modelId: string | null } | undefined> {
  const session = db.getSessionById(sessionId);
  if (!session) {
    return undefined;
  }

  if (!session.opencodeSessionId) {
    if (!session.providerId || !session.modelId) {
      const project = db.getProjectById(session.projectId);
      const providers = await openCodeService.getProviders(project?.workspacePath);
      const [providerId, modelId] = Object.entries(providers.default)[0] ?? [null, null];

      return {
        providerId,
        modelId,
      };
    }

    return {
      providerId: session.providerId,
      modelId: session.modelId,
    };
  }

  return openCodeService.getSessionModel(session.opencodeSessionId);
}

export async function setSessionModel(
  sessionId: string,
  providerId: string,
  modelId: string,
): Promise<{ providerId: string; modelId: string } | undefined> {
  const session = db.getSessionById(sessionId);
  if (!session) {
    return undefined;
  }

  let ocSessionId = session.opencodeSessionId;

  if (!ocSessionId) {
    const project = db.getProjectById(session.projectId);
    if (!project) {
      throw new Error(`Project not found: ${session.projectId}`);
    }

    const ocSession = await openCodeService.createSession(project.workspacePath);
    db.updateSessionOpencodeId(session.id, ocSession.id);
    ocSessionId = ocSession.id;
  }

  if (!ocSessionId) {
    throw new Error(`Session has no opencodeSessionId: ${sessionId}`);
  }

  return openCodeService.setSessionModel(ocSessionId, providerId, modelId);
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
  const session = db.getSessionById(sessionId);
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  if (!session.opencodeSessionId) {
    return [];
  }

  return openCodeService.getSessionMessages(session.opencodeSessionId);
}

export async function composeSession(sessionId: string): Promise<{ success: boolean }> {
  const session = db.getSessionById(sessionId);
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  if (!session.opencodeSessionId) {
    throw new Error(`Session has no opencodeSessionId: ${sessionId}`);
  }

  return openCodeService.composeSession(session.opencodeSessionId);
}

export async function sendMessage(
  sessionId: string,
  content: string
): Promise<ChatMessage> {
  logger.info("[Session Service] sendMessage called", { sessionId });
  
  const userMessage = db.createMessage(sessionId, "user", content);
  
  const session = db.getSessionById(sessionId);
  logger.info("[Session Service] session found", { session });
  
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }
  
  let ocSessionId = session.opencodeSessionId;
  if (!ocSessionId) {
    logger.info("[Session Service] No opencodeSessionId, creating one now");
    const project = db.getProjectById(session.projectId);
    if (project) {
      const ocSession = await openCodeService.createSession(project.workspacePath);
      db.updateSessionOpencodeId(sessionId, ocSession.id);
      ocSessionId = ocSession.id;
    } else {
      throw new Error(`No project found for session ${sessionId}`);
    }
  }
  
  if (ocSessionId) {
    logger.info("[Session Service] Calling openCodeService.prompt", { ocSessionId });
    try {
      await openCodeService.prompt(ocSessionId, content);
    } catch (error) {
      logger.error("[Session Service] openCodeService.prompt failed", { error });
    }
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
  logger.info("[Session Service] subscribeToSessionEvents called", { sessionId });
  
  let session = db.getSessionById(sessionId);
  let ocSessionId = session?.opencodeSessionId;
  
  if (!ocSessionId) {
    logger.warn("[Session Service] No ocSessionId found for session", { sessionId });
    return () => {};
  }
  
  if (ocSessionId) {
    logger.info("[Session Service] Subscribing to opencode session", { ocSessionId });
    return openCodeService.subscribeToSession(ocSessionId, listener);
  }
  
  logger.warn("[Session Service] No ocSessionId found, returning empty unsubscribe");
  return () => {};
}
