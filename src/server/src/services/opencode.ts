import { createOpencodeClient } from "@opencode-ai/sdk/v2";
import type { SSEEvent } from "../types/index.js";

class OpenCodeService {
  private client: ReturnType<typeof createOpencodeClient> | null = null;
  private eventListeners: Map<string, Set<(event: SSEEvent) => void>> = new Map();
  private sessionToProjectPath: Map<string, string> = new Map();

  private getClient(projectPath: string) {
    if (!this.client) {
      this.client = createOpencodeClient({
        baseUrl: "http://localhost:4096",
        directory: projectPath,
      });
    }
    return this.client;
  }

  async createSession(projectPath: string) {
    console.log(`[OpenCode] Creating session for project: ${projectPath}`);
    const client = this.getClient(projectPath);
    const session = await client.session.create({ directory: projectPath });
    this.sessionToProjectPath.set(session.id, projectPath);
    console.log(`[OpenCode] Session created: ${session.id}`);
    return { id: session.id };
  }

  async prompt(sessionId: string, message: string) {
    console.log(`[OpenCode] Sending prompt to session ${sessionId}`);
    const projectPath = this.sessionToProjectPath.get(sessionId);
    if (!projectPath) {
      throw new Error(`No project path found for session ${sessionId}`);
    }

    const client = this.getClient(projectPath);

    this.emitEvent(sessionId, {
      type: "session_updated",
      data: { status: "running" },
    });

    await client.session.prompt({
      sessionID: sessionId,
      parts: [{ type: "text", text: message }],
    });

    return { success: true };
  }

  async abort(sessionId: string) {
    console.log(`[OpenCode] Aborting session ${sessionId}`);
    const projectPath = this.sessionToProjectPath.get(sessionId);
    if (!projectPath) {
      throw new Error(`No project path found for session ${sessionId}`);
    }

    const client = this.getClient(projectPath);
    await client.session.abort({ sessionID: sessionId });

    this.emitEvent(sessionId, {
      type: "session_updated",
      data: { status: "stopped" },
    });

    return { success: true };
  }

  subscribeToSession(sessionId: string, listener: (event: SSEEvent) => void) {
    if (!this.eventListeners.has(sessionId)) {
      this.eventListeners.set(sessionId, new Set());
    }
    this.eventListeners.get(sessionId)!.add(listener);

    const projectPath = this.sessionToProjectPath.get(sessionId);
    if (projectPath) {
      const client = this.getClient(projectPath);
      
      client.event.subscribe(
        { directory: projectPath },
        (event) => {
          this.translateAndEmitEvent(sessionId, event);
        }
      );
    }

    return () => {
      this.eventListeners.get(sessionId)?.delete(listener);
    };
  }

  private translateAndEmitEvent(sessionId: string, sdkEvent: any) {
    let sseEvent: SSEEvent | null = null;

    if (sdkEvent.type === "content_delta") {
      sseEvent = {
        type: "message_delta",
        data: {
          messageId: `msg-${Date.now()}`,
          delta: sdkEvent.data?.delta || "",
        },
      };
    } else if (sdkEvent.type === "tool_call") {
      sseEvent = {
        type: "tool_call",
        data: {
          toolName: sdkEvent.data?.toolName || "unknown",
          input: sdkEvent.data?.input || {},
        },
      };
    } else if (sdkEvent.type === "tool_result") {
      sseEvent = {
        type: "tool_result",
        data: {
          toolName: sdkEvent.data?.toolName || "unknown",
          output: sdkEvent.data?.output || {},
        },
      };
    } else if (sdkEvent.type === "status") {
      sseEvent = {
        type: "session_updated",
        data: {
          status: sdkEvent.data?.status === "idle" ? "idle" : "running",
        },
      };
    }

    if (sseEvent) {
      this.emitEvent(sessionId, sseEvent);
    }
  }

  private emitEvent(sessionId: string, event: SSEEvent) {
    const listeners = this.eventListeners.get(sessionId);
    if (listeners) {
      listeners.forEach((listener) => listener(event));
    }
  }
}

export const openCodeService = new OpenCodeService();
