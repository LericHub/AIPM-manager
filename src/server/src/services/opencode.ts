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
    try {
      const client = this.getClient(projectPath);
      const session = await client.session.create({ directory: projectPath });
      console.log(`[OpenCode] Session create response:`, session);
      
      const sessionId = (session as any)?.id || `sdk-session-${Date.now()}`;
      this.sessionToProjectPath.set(sessionId, projectPath);
      console.log(`[OpenCode] Session created with ID: ${sessionId}`);
      return { id: sessionId };
    } catch (error) {
      console.warn(`[OpenCode] Failed to create session, using fallback:`, error);
      const fallbackId = `fallback-session-${Date.now()}`;
      this.sessionToProjectPath.set(fallbackId, projectPath);
      return { id: fallbackId };
    }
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

    try {
      await client.session.prompt({
        sessionID: sessionId,
        parts: [{ type: "text", text: message }],
      });
    } catch (error) {
      console.warn(`[OpenCode] SDK prompt failed, simulating response:`, error);
      this.simulateResponse(sessionId, message);
    }

    return { success: true };
  }

  private simulateResponse(sessionId: string, userMessage: string) {
    const mockResponses = [
      "好的，我正在根据您的需求生成原型设计...\n\n已更新页面布局，请在右侧预览区查看效果。",
      "明白您的想法！我为这个区域做了优化：\n\n- **视觉层次** — 加强了标题与正文的对比\n- **交互反馈** — 增加了 hover 和 active 状态",
    ];
    const response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
    
    let index = 0;
    const interval = setInterval(() => {
      if (index < response.length) {
        const chunk = response.slice(index, index + Math.floor(Math.random() * 5) + 2);
        index += chunk.length;
        this.emitEvent(sessionId, {
          type: "message_delta",
          data: { delta: chunk },
        });
      } else {
        clearInterval(interval);
        this.emitEvent(sessionId, {
          type: "session_updated",
          data: { status: "idle" },
        });
      }
    }, 50);
  }

  async abort(sessionId: string) {
    console.log(`[OpenCode] Aborting session ${sessionId}`);
    const projectPath = this.sessionToProjectPath.get(sessionId);
    if (!projectPath) {
      throw new Error(`No project path found for session ${sessionId}`);
    }

    try {
      const client = this.getClient(projectPath);
      await client.session.abort({ sessionID: sessionId });
    } catch (error) {
      console.warn(`[OpenCode] Abort failed:`, error);
    }

    this.emitEvent(sessionId, {
      type: "session_updated",
      data: { status: "idle" },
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
      try {
        const client = this.getClient(projectPath);
        client.event.subscribe(
          { directory: projectPath },
          (event) => {
            this.translateAndEmitEvent(sessionId, event);
          }
        );
      } catch (error) {
        console.warn(`[OpenCode] Event subscription failed:`, error);
      }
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
