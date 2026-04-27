import { createOpencodeClient } from "@opencode-ai/sdk/v2";
import type { ChatMessage, SSEEvent } from "../types/index.js";
import { logger } from "../logger/index.js";
import * as db from "../db/index.js";

interface SdkMessageInfo {
  id?: string;
  role?: string;
  sessionID?: string;
  structured?: unknown;
  time?: {
    created?: number;
  };
}

interface SdkTextPart {
  type?: string;
  text?: string;
}

interface SdkSessionMessage {
  info?: SdkMessageInfo;
  parts?: SdkTextPart[];
}

class OpenCodeService {
  private clients: Map<string, ReturnType<typeof createOpencodeClient>> = new Map();
  private eventListeners: Map<string, Set<(event: SSEEvent) => void>> = new Map();
  private abortControllers: Map<string, AbortController> = new Map();
  private stoppingSessions: Set<string> = new Set();
  private providersCache:
    | { expiresAt: number; value: { providers: unknown[]; default: Record<string, string> } }
    | null = null;

  private getClient(projectPath: string) {
    if (!this.clients.has(projectPath)) {
      this.clients.set(projectPath, createOpencodeClient({
        baseUrl: "http://localhost:4096",
        directory: projectPath,
      }));
    }
    return this.clients.get(projectPath)!;
  }

  async getProviders(projectPath?: string) {
    const now = Date.now();
    if (this.providersCache && this.providersCache.expiresAt > now) {
      return this.providersCache.value;
    }

    const client = this.getClient(projectPath || process.cwd());
    const response = await client.config.providers();
    const value = {
      providers: ((response as any)?.data?.providers ?? []) as unknown[],
      default: ((response as any)?.data?.default ?? {}) as Record<string, string>,
    };

    this.providersCache = {
      value,
      expiresAt: now + 5 * 60 * 1000,
    };

    return value;
  }

  async getSessionModel(ocSessionId: string) {
    const session = db.getSessionByOpencodeId(ocSessionId);
    if (!session) {
      throw new Error(`Session not found for ocSessionId: ${ocSessionId}`);
    }

    if (session.providerId && session.modelId) {
      return {
        providerId: session.providerId,
        modelId: session.modelId,
      };
    }

    const project = db.getProjectById(session.projectId);
    const providers = await this.getProviders(project?.workspacePath);
    const [providerId, modelId] = Object.entries(providers.default)[0] ?? [null, null];

    return {
      providerId,
      modelId,
    };
  }

  async setSessionModel(ocSessionId: string, providerId: string, modelId: string) {
    const session = db.getSessionByOpencodeId(ocSessionId);
    if (!session) {
      throw new Error(`Session not found for ocSessionId: ${ocSessionId}`);
    }

    const project = db.getProjectById(session.projectId);
    const providers = await this.getProviders(project?.workspacePath);
    const provider = providers.providers.find((item) => {
      const candidate = item as { id?: string };
      return candidate.id === providerId;
    }) as { models?: Record<string, { id?: string }> } | undefined;
    const models = Object.values(provider?.models ?? {});
    const isValid = models.some((item) => item.id === modelId);

    if (!isValid) {
      throw new Error("Invalid provider or model");
    }

    db.updateSessionModel(session.id, providerId, modelId);

    return {
      providerId,
      modelId,
    };
  }

  async createSession(projectPath: string) {
    logger.info("Creating session for project", { projectPath });
    const client = this.getClient(projectPath);
    const session = await client.session.create({ directory: projectPath });
    logger.debug("Session create response", { session });
    
    const sessionId = (session as any)?.data?.id;
    if (!sessionId) {
      throw new Error("OpenCode session creation failed - no session ID returned");
    }
    
    logger.info("Session created", { sessionId });
    return { id: sessionId };
  }

  async composeSession(ocSessionId: string) {
    const session = db.getSessionByOpencodeId(ocSessionId);
    if (!session) {
      throw new Error(`Session not found for ocSessionId: ${ocSessionId}`);
    }

    const project = db.getProjectById(session.projectId);
    if (!project) {
      throw new Error(`Project not found: ${session.projectId}`);
    }

    const client = this.getClient(project.workspacePath);
    await client.session.summarize({
      sessionID: ocSessionId,
      ...(session.providerId ? { providerID: session.providerId } : {}),
      ...(session.modelId ? { modelID: session.modelId } : {}),
    });

    return { success: true };
  }

  async getSessionMessages(ocSessionId: string): Promise<ChatMessage[]> {
    const session = db.getSessionByOpencodeId(ocSessionId);
    if (!session) {
      throw new Error(`Session not found for ocSessionId: ${ocSessionId}`);
    }

    const project = db.getProjectById(session.projectId);
    if (!project) {
      throw new Error(`Project not found: ${session.projectId}`);
    }

    const client = this.getClient(project.workspacePath);
    const response = await client.session.messages({ sessionID: ocSessionId });
    const sdkMessages = (((response as any)?.data ?? []) as SdkSessionMessage[]);

    return this.mapSdkMessagesToChatMessages(session.id, sdkMessages);
  }

  async prompt(ocSessionId: string, message: string) {
    logger.info("[OpenCode] prompt called", { ocSessionId, message });

    // 清除停止标记
    this.stoppingSessions.delete(ocSessionId);

    const session = db.getSessionByOpencodeId(ocSessionId);
    logger.info("[OpenCode] Got session from DB", { session });
    
    if (!session) {
      throw new Error(`Session not found for ocSessionId: ${ocSessionId}`);
    }

    const project = db.getProjectById(session.projectId);
    logger.info("[OpenCode] Got project from DB", { project });
    
    if (!project) {
      throw new Error(`Project not found: ${session.projectId}`);
    }

    const projectPath = project.workspacePath;
    logger.info("[OpenCode] Project path", { projectPath });

    this.emitEvent(ocSessionId, {
      type: "session_updated",
      data: { status: "running" },
    });

    try {
      logger.info("[OpenCode] Getting SDK client...");
      const client = this.getClient(projectPath);
      logger.info("[OpenCode] SDK client obtained, calling session.prompt...");
      const model = session.providerId && session.modelId
        ? { providerID: session.providerId, modelID: session.modelId }
        : undefined;
      
      await client.session.prompt({
        sessionID: ocSessionId,
        parts: [{ type: "text", text: message }],
        ...(model ? { model } : {}),
      });
      
      logger.info("[OpenCode] SDK prompt completed successfully");
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error("[OpenCode] SDK prompt failed", { 
        error: errorMessage,
        ocSessionId 
      });
      
      this.emitEvent(ocSessionId, {
        type: "error",
        data: { message: errorMessage }
      });
      
      this.emitEvent(ocSessionId, {
        type: "session_updated",
        data: { status: "idle" }
      });
    }

    return { success: true };
  }

  async abort(ocSessionId: string) {
    logger.info("Aborting session", { ocSessionId });

    // 标记会话为正在停止
    this.stoppingSessions.add(ocSessionId);

    const session = db.getSessionByOpencodeId(ocSessionId);
    if (!session) {
      logger.warn("Session not found for abort, just updating status", { ocSessionId });
      this.emitEvent(ocSessionId, {
        type: "session_updated",
        data: { status: "idle" },
      });
      
      // 2秒后清除停止标记
      setTimeout(() => {
        this.stoppingSessions.delete(ocSessionId);
      }, 2000);
      
      return { success: true };
    }

    const project = db.getProjectById(session.projectId);
    const projectPath = project?.workspacePath;

    if (projectPath) {
      try {
        const client = this.getClient(projectPath);
        await client.session.abort({ sessionID: ocSessionId });
      } catch (error) {
        logger.warn("Abort failed", { error, ocSessionId });
      }
    }

    this.emitEvent(ocSessionId, {
      type: "session_updated",
      data: { status: "idle" },
    });

    // 2秒后清除停止标记
    setTimeout(() => {
      this.stoppingSessions.delete(ocSessionId);
    }, 2000);

    return { success: true };
  }

  subscribeToSession(ocSessionId: string, listener: (event: SSEEvent) => void) {
    logger.info("[OpenCode] subscribeToSession called", { ocSessionId });
    
    if (!this.eventListeners.has(ocSessionId)) {
      this.eventListeners.set(ocSessionId, new Set());
    }
    this.eventListeners.get(ocSessionId)!.add(listener);

    const session = db.getSessionByOpencodeId(ocSessionId);
    const project = session ? db.getProjectById(session.projectId) : undefined;
    const projectPath = project?.workspacePath;

    logger.info("[OpenCode] Subscribing to SDK events", { projectPath, ocSessionId });
    
    if (projectPath) {
      (async () => {
        try {
          const client = this.getClient(projectPath);
          logger.info("[OpenCode] SDK client obtained, calling event.subscribe...");
          
          const abortController = new AbortController();
          this.abortControllers.set(ocSessionId, abortController);
          
          const { stream } = await client.event.subscribe(
            { directory: projectPath },
            { 
              signal: abortController.signal,
              onSseEvent: (event: any) => {
                logger.info("[OpenCode] Received SDK event", { event });
                this.translateAndEmitEvent(ocSessionId, event);
              }
            }
          );
          logger.info("[OpenCode] SDK event.subscribe called successfully");
          
          logger.info("[OpenCode] Starting to iterate SSE stream", { ocSessionId });
          for await (const _ of stream) {
            // Events handled in onSseEvent
          }
          logger.info("[OpenCode] SSE stream iteration completed", { ocSessionId });
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") {
            logger.info("[OpenCode] SSE subscription aborted", { ocSessionId });
          } else {
            logger.warn("[OpenCode] Event subscription failed or stream errored", { error, ocSessionId });
          }
        } finally {
          this.abortControllers.delete(ocSessionId);
        }
      })();
    } else {
      logger.warn("[OpenCode] No projectPath found, not subscribing to SDK events");
    }

    return () => {
      logger.info("[OpenCode] Unsubscribing from session", { ocSessionId });
      this.eventListeners.get(ocSessionId)?.delete(listener);
      
      const abortController = this.abortControllers.get(ocSessionId);
      if (abortController) {
        abortController.abort();
        this.abortControllers.delete(ocSessionId);
      }
    };
  }

  private mapSdkMessagesToChatMessages(
    sessionId: string,
    sdkMessages: SdkSessionMessage[],
  ): ChatMessage[] {
    return sdkMessages
      .map((message) => {
        const info = message.info;
        const role = info?.role;

        if (!info?.id || (role !== "user" && role !== "assistant")) {
          return null;
        }

        return {
          id: info.id,
          sessionId,
          role,
          content: this.extractTextContent(message.parts),
          timestamp: info.time?.created
            ? new Date(info.time.created).toISOString()
            : new Date(0).toISOString(),
        } satisfies ChatMessage;
      })
      .filter((message): message is ChatMessage => message !== null)
      .sort(
        (left, right) =>
          new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime(),
      );
  }

  private extractTextContent(parts: SdkTextPart[] = []): string {
    return parts
      .filter((part) => part.type === "text" && typeof part.text === "string")
      .map((part) => part.text)
      .join("");
  }

  private translateAndEmitEvent(ocSessionId: string, sdkEvent: any) {
    let sseEvent: SSEEvent | null = null;
    const eventName = sdkEvent.event;
    const data = sdkEvent.data;
    const eventType = eventName || data?.type;

    if (!eventType) {
      logger.warn("[OpenCode] Event with no type", { sdkEvent });
      return;
    }

    if (eventType === "server.heartbeat") {
      return;
    }

    // message.part.delta - text content streaming
    if (eventType === "content_delta" || eventType === "message.part.delta") {
      sseEvent = {
        type: "message_delta",
        data: {
          delta: data?.delta || data?.properties?.delta || "",
          messageId: data?.messageID || data?.properties?.messageID,
          partId: data?.partID || data?.properties?.partID,
        },
      };
    }
    // tool_call - tool is being invoked
    else if (eventType === "tool_call") {
      sseEvent = {
        type: "tool_call",
        data: {
          toolName: data?.toolName || "unknown",
          input: data?.input || {},
        },
      };
    }
    // tool_result - tool has completed
    else if (eventType === "tool_result") {
      sseEvent = {
        type: "tool_result",
        data: {
          toolName: data?.toolName || "unknown",
          output: data?.output || {},
        },
      };
    }
    // session.status - session state changes (busy/idle/retry)
    else if (eventType === "session.status") {
      const statusObj = data?.properties?.status;
      if (statusObj?.type === "busy") {
        sseEvent = {
          type: "session_updated",
          data: { status: "running" },
        };
      } else if (statusObj?.type === "idle") {
        sseEvent = {
          type: "session_updated",
          data: { status: "idle" },
        };
      } else if (statusObj?.type === "retry") {
        sseEvent = {
          type: "session_updated",
          data: {
            status: "retry",
            attempt: statusObj.attempt,
            message: statusObj.message,
            next: statusObj.next,
          },
        };
      }
    }
    // session.idle - session is idle (legacy)
    else if (eventType === "session.idle") {
      sseEvent = {
        type: "session_updated",
        data: { status: "idle" },
      };
    }
    // message.updated - full message object completed
    else if (eventType === "message.updated") {
      const messageInfo = data?.properties?.info;
      const content =
        typeof data?.properties?.content === "string"
          ? data.properties.content
          : this.extractTextContent(data?.properties?.parts);

      sseEvent = {
        type: "message_completed",
        data: {
          message: {
            ...messageInfo,
            ...(content ? { content } : {}),
          },
          ...(messageInfo?.structured !== undefined ? { structured: messageInfo.structured } : {}),
        },
      };
    }
    // message.part.updated - part completed, dispatch by Part.type
    else if (eventType === "message.part.updated") {
      const part = data?.properties?.part;
      if (!part) {
        logger.warn("[OpenCode] message.part.updated with no part", { data });
        return;
      }

      const partType = part.type;

      // ToolPart
      if (partType === "tool") {
        const state = part.state;
        if (state?.status === "completed") {
          sseEvent = {
            type: "tool_result",
            data: {
              toolName: part.tool,
              output: state.output,
              time: state.time,
            },
          };
        } else if (state?.status === "pending" || state?.status === "running") {
          sseEvent = {
            type: "tool_call",
            data: {
              toolName: part.tool,
              input: state.input || {},
              status: state.status,
            },
          };
        } else if (state?.status === "error") {
          sseEvent = {
            type: "tool_result",
            data: {
              toolName: part.tool,
              error: state.error,
              status: "error",
            },
          };
        }
      }
      // ReasoningPart
      else if (partType === "reasoning") {
        sseEvent = {
          type: "reasoning_delta",
          data: {
            text: part.text,
            time: part.time,
          },
        };
      }
      // StepStartPart
      else if (partType === "step-start") {
        sseEvent = {
          type: "step_start",
          data: {
            snapshot: part.snapshot,
          },
        };
      }
      // StepFinishPart
      else if (partType === "step-finish") {
        sseEvent = {
          type: "step_finish",
          data: {
            reason: part.reason,
            cost: part.cost,
            tokens: part.tokens,
            snapshot: part.snapshot,
          },
        };
      }
      // FilePart
      else if (partType === "file") {
        sseEvent = {
          type: "file_change",
          data: {
            mime: part.mime,
            filename: part.filename,
            url: part.url,
            source: part.source,
          },
        };
      }
      // SubtaskPart
      else if (partType === "subtask") {
        sseEvent = {
          type: "subtask_start",
          data: {
            prompt: part.prompt,
            agent: part.agent,
            model: part.model,
            command: part.command,
          },
        };
      }
      // AgentPart
      else if (partType === "agent") {
        sseEvent = {
          type: "agent_switch",
          data: {
            name: part.name,
            source: part.source,
          },
        };
      }
      // RetryPart
      else if (partType === "retry") {
        sseEvent = {
          type: "session_updated",
          data: {
            status: "retry",
            attempt: part.attempt,
            error: part.error,
          },
        };
      }
      // CompactionPart
      else if (partType === "compaction") {
        sseEvent = {
          type: "context_compaction",
          data: {
            auto: part.auto,
            overflow: part.overflow,
          },
        };
      }
      // TextPart - skip, handled by message.part.delta
      else if (partType === "text") {
        return;
      }
      else {
        logger.warn("[OpenCode] Unknown part type", { partType, part });
        return;
      }
    }
    // session.updated - full session object
    else if (eventType === "session.updated") {
      sseEvent = {
        type: "session_updated",
        data: {
          session: data?.properties?.info,
        },
      };
    }
    // session.diff - file diffs
    else if (eventType === "session.diff") {
      sseEvent = {
        type: "session_diff",
        data: {
          diff: data?.properties?.diff || [],
        },
      };
    }
    // session.error
    else if (eventType === "session.error") {
      sseEvent = {
        type: "error",
        data: { message: data?.properties?.error?.data?.message || data?.message || "Unknown error" }
      };
    }
    else {
      logger.warn("[OpenCode] Unknown SDK event type", { eventType, eventName, data });
    }

    if (sseEvent) {
      this.emitEvent(ocSessionId, sseEvent);
    }
  }

  private emitEvent(ocSessionId: string, event: SSEEvent) {
    // 如果会话正在停止，只发送 session_updated 事件来更新状态
    if (this.stoppingSessions.has(ocSessionId)) {
      if (event.type !== "session_updated") {
        console.log(`[OpenCode DEBUG] Ignoring event for stopping session: ${ocSessionId}`, event);
        return;
      }
    }
    
    console.log(`[OpenCode DEBUG] emitEvent called for ocSessionId: ${ocSessionId}`);
    console.log(`[OpenCode DEBUG] Event:`, event);
    console.log(`[OpenCode DEBUG] Current eventListeners keys:`, Array.from(this.eventListeners.keys()));
    
    const listeners = this.eventListeners.get(ocSessionId);
    console.log(`[OpenCode DEBUG] Found listeners count:`, listeners ? listeners.size : 0);
    
    if (listeners) {
      listeners.forEach((listener) => {
        console.log(`[OpenCode DEBUG] Calling listener...`);
        listener(event);
      });
    } else {
      console.log(`[OpenCode DEBUG] NO LISTENERS FOUND for ocSessionId: ${ocSessionId}`);
    }
  }
}

export const openCodeService = new OpenCodeService();
