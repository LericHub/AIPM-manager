import type { SSEEvent } from "../types/index.js";

class OpenCodeService {
  private eventListeners: Map<string, Set<(event: SSEEvent) => void>> = new Map();

  async createSession(projectPath: string) {
    console.log(`[OpenCode] Creating session for project: ${projectPath}`);
    const mockOpencodeSessionId = `oc-session-${Date.now()}`;
    return { id: mockOpencodeSessionId };
  }

  async prompt(sessionId: string, message: string) {
    console.log(`[OpenCode] Sending prompt to session ${sessionId}`);
    this.emitEvent(sessionId, {
      type: "session_updated",
      data: { status: "running" },
    });

    setTimeout(() => {
      this.emitEvent(sessionId, {
        type: "tool_call",
        data: { toolName: "design", input: message },
      });
    }, 500);

    let responseContent =
      "好的，我正在根据您的需求生成原型设计...\n\n已更新页面布局，请在右侧预览区查看效果。如需调整，请告诉我具体的修改意见。";

    let charIndex = 0;
    const interval = setInterval(() => {
      charIndex += Math.floor(Math.random() * 4) + 2;
      const chunk = responseContent.slice(0, charIndex);
      this.emitEvent(sessionId, {
        type: "message_delta",
        data: { messageId: `msg-${Date.now()}`, delta: chunk },
      });

      if (charIndex >= responseContent.length) {
        clearInterval(interval);
        this.emitEvent(sessionId, {
          type: "session_updated",
          data: { status: "idle" },
        });
      }
    }, 100);

    return { success: true };
  }

  async abort(sessionId: string) {
    console.log(`[OpenCode] Aborting session ${sessionId}`);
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
    return () => {
      this.eventListeners.get(sessionId)?.delete(listener);
    };
  }

  private emitEvent(sessionId: string, event: SSEEvent) {
    const listeners = this.eventListeners.get(sessionId);
    if (listeners) {
      listeners.forEach((listener) => listener(event));
    }
  }
}

export const openCodeService = new OpenCodeService();
