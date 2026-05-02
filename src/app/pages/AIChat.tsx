import { useState, useEffect, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { useParams, useNavigate } from "react-router";
import {
  Layout,
  Typography,
  Space,
  Avatar,
  Breadcrumb,
  Spin,
  Result,
  Splitter,
  Button,
  message,
  Select,
  Tag,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  LoadingOutlined,
  UserOutlined,
  ExportOutlined,
  DownOutlined,
  UpOutlined,
  ToolOutlined,
  ThunderboltOutlined as SparklesOutlined,
} from "@ant-design/icons";
import {
  Welcome,
  Sender,
  type SenderRef,
} from "@ant-design/x";
import type { TLStoreSnapshot } from "@tldraw/tldraw";
import logo from "../../imports/logo.png";
import {
  api,
  type FileNode,
  type Project as ApiProject,
  type Session,
  type ChatMessage,
  type SSEEvent,
  type ModelsResponse,
  type ModelProvider,
  type SessionModelResponse,
} from "../api/client";
import { ChatFileCard } from "../components/ChatFileCard";
import { PRDPreview } from "../components/PRDPreview";
import { PromptTemplateSelector } from "../components/PromptTemplateSelector";
import { WireframeEditor } from "../components/WireframeEditor";
import {
  buildWireframeAnalysisMessage,
  normalizeWireframeSnapshot,
  parseFirstJsonBlock,
} from "../utils/wireframePrompts";
import {
  buildPromptWithTemplate,
  clearCurrentOperation,
  getCurrentOperation,
  startOperation,
  type PromptType,
} from "../utils/promptTemplates";

const { Header } = Layout;
const { Text } = Typography;

const SUGGESTIONS = [
  "帮我设计一个电商 App 首页，包含 Banner、分类和推荐商品",
  "创建一个登录/注册页面，风格简洁现代",
  "设计一个数据看板页面，展示销售额和用户增长",
  "帮我优化当前页面的用户体验和视觉层次",
];

interface ToolCallEvent {
  id: string;
  messageId: string;
  toolName: string;
  status: "calling" | "completed";
  timestamp: string;
  result?: string;
  collapsed?: boolean;
}

interface SessionWithMessages extends Session {
  messages?: ChatMessage[];
  toolCalls?: ToolCallEvent[];
}

type PreviewMode = "wireframe" | "penpot" | "prd";

type PendingCanvasAction = {
  type: "generate";
  sessionId: string;
  aiMessageId: string;
};

type PromptOperationData = {
  sessionId?: string;
  aiMessageId?: string;
};

function flattenFileNodes(nodes: FileNode[]): FileNode[] {
  return nodes.flatMap((node) => [node, ...(node.children ? flattenFileNodes(node.children) : [])]);
}

function isSupportedPrdFile(filename: string) {
  return filename.endsWith(".md") || filename.endsWith(".html");
}

function getPreviewTitle(previewMode: PreviewMode) {
  if (previewMode === "wireframe") {
    return "Tldraw 线框图区";
  }

  if (previewMode === "prd") {
    return "PRD 文档预览区";
  }

  return "Penpot 预览区";
}

function getFileCardSummary(content: string) {
  const normalized = content
    .replace(/```[\s\S]*?```/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" ")
    .trim();

  if (!normalized) {
    return "AI 已生成文档，点击查看完整内容。";
  }

  return normalized.length > 120 ? `${normalized.slice(0, 120).trim()}...` : normalized;
}

function mergeMessages(existing: ChatMessage[] = [], incoming: ChatMessage[] = []) {
  const incomingIds = new Set(incoming.map((message) => message.id));
  return [...incoming, ...existing.filter((message) => !incomingIds.has(message.id))];
}

type MessageRenderGroup =
  | {
      id: string;
      type: "system";
      message: ChatMessage;
    }
  | {
      id: string;
      type: "chat";
      role: "user" | "assistant";
      messages: ChatMessage[];
    };

function groupMessagesForRender(messages: ChatMessage[]) {
  const groups: MessageRenderGroup[] = [];

  for (const message of messages) {
    if (message.role === "system") {
      groups.push({
        id: message.id,
        type: "system",
        message,
      });
      continue;
    }

    const lastGroup = groups[groups.length - 1];
    if (lastGroup?.type === "chat" && lastGroup.role === message.role) {
      lastGroup.messages.push(message);
      continue;
    }

    groups.push({
      id: message.id,
      type: "chat",
      role: message.role,
      messages: [message],
    });
  }

  return groups;
}

function createSystemMessage(
  sessionId: string,
  systemType: NonNullable<ChatMessage["systemType"]>,
  content: string,
): ChatMessage {
  return {
    id: `system-${systemType}-${Date.now()}`,
    sessionId,
    role: "system",
    type: "system",
    systemType,
    content,
    timestamp: new Date().toISOString(),
  };
}

function sortSessionsByRecency(sessionList: Session[]) {
  return [...sessionList].sort((left, right) => {
    const updatedDiff = new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
    if (updatedDiff !== 0) {
      return updatedDiff;
    }

    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

function hasWireframeShapes(snapshot: TLStoreSnapshot | null) {
  if (!snapshot || !snapshot.store) {
    return false;
  }

  return Object.values(snapshot.store).some((record) => {
    if (!record || typeof record !== "object") {
      return false;
    }

    return (record as { typeName?: string }).typeName === "shape";
  });
}

function getModelLabel(provider: ModelProvider, modelId: string) {
  const model = provider.models[modelId];
  const modelLabel = model?.name || model?.id || modelId;
  return `${modelLabel}`;
}

function resolveModelSelection(
  models: ModelsResponse,
  current: SessionModelResponse,
): SessionModelResponse {
  const { providers, default: defaultModels } = models;

  if (current.providerId && current.modelId) {
    const provider = providers.find((item) => item.id === current.providerId);
    if (provider?.models[current.modelId]) {
      return current;
    }

    const firstModelId = provider ? Object.keys(provider.models)[0] ?? null : null;
    if (provider && firstModelId) {
      return { providerId: provider.id, modelId: firstModelId };
    }
  }

  for (const [providerId, modelId] of Object.entries(defaultModels)) {
    const provider = providers.find((item) => item.id === providerId);
    if (provider?.models[modelId]) {
      return { providerId, modelId };
    }
  }

  const firstProvider = providers.find((item) => Object.keys(item.models).length > 0);
  const firstModelId = firstProvider ? Object.keys(firstProvider.models)[0] ?? null : null;

  return {
    providerId: firstProvider?.id ?? null,
    modelId: firstModelId,
  };
}

export function AIChat() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<ApiProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<SessionWithMessages[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCompacting, setIsCompacting] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [currentAIMessageId, setCurrentAIMessageId] = useState<string | null>(null);
  const [toolCallsCollapsed, setToolCallsCollapsed] = useState(true);
  const [penpotWorkspaceUrl, setPenpotWorkspaceUrl] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("wireframe");
  const [currentPrdFile, setCurrentPrdFile] = useState<string | null>(null);
  const [wireframeSnapshot, setWireframeSnapshot] = useState<TLStoreSnapshot | null>(null);
  const [models, setModels] = useState<ModelsResponse | null>(null);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [isModelsLoading, setIsModelsLoading] = useState(false);
  const [isSavingModel, setIsSavingModel] = useState(false);
  const isStoppingRef = useRef(false);
  const isComposingRef = useRef(false);
  const suppressNextEnterRef = useRef(false);
  const scrollRequestIdRef = useRef(0);
  const eventSourceRef = useRef<(() => void) | null>(null);
  const senderRef = useRef<SenderRef | null>(null);
  const currentAIMessageIdRef = useRef<string | null>(null);
  const sessionsRef = useRef<SessionWithMessages[]>([]);
  const pendingCanvasActionRef = useRef<PendingCanvasAction | null>(null);
  const messageListRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [pendingBottomAnchor, setPendingBottomAnchor] = useState<{
    id: number;
    behavior: ScrollBehavior;
  } | null>(null);
  const isSavingWireframeRef = useRef(false);
  const pendingWireframeSnapshotRef = useRef<string | null>(null);
  const shouldSetPendingCanvasActionRef = useRef(false);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  useEffect(() => {
    currentAIMessageIdRef.current = currentAIMessageId;
  }, [currentAIMessageId]);

  useEffect(() => {
    sessionsRef.current = sessions;
  }, [sessions]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
      if (messageListRef.current) {
        messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
      }
    });
  }, []);

  const requestBottomAnchor = useCallback((behavior: ScrollBehavior = "smooth") => {
    scrollRequestIdRef.current += 1;
    setPendingBottomAnchor({
      id: scrollRequestIdRef.current,
      behavior,
    });
  }, []);

  useEffect(() => {
    if (!pendingBottomAnchor) {
      return;
    }

    scrollToBottom(pendingBottomAnchor.behavior);
  }, [pendingBottomAnchor, scrollToBottom]);

  const appendCompactionDivider = useCallback((sessionId: string) => {
    setSessions((prevSessions) =>
      prevSessions.map((session) => {
        if (session.id !== sessionId) {
          return session;
        }

        const messages = session.messages || [];
        const lastMessage = messages[messages.length - 1];
        if (lastMessage?.role === "system" && lastMessage.systemType === "context_compaction") {
          return session;
        }

        return {
          ...session,
          messages: [
            ...messages,
            createSystemMessage(sessionId, "context_compaction", "以上为压缩后的历史对话"),
          ],
        };
      }),
    );
  }, []);

  const markMessageStopped = useCallback((sessionId: string, messageId: string | null) => {
    if (!messageId) {
      return;
    }

    setSessions((prevSessions) =>
      prevSessions.map((session) => {
        if (session.id !== sessionId) {
          return session;
        }

        return {
          ...session,
          messages: (session.messages || []).map((messageItem) =>
            messageItem.id === messageId && !messageItem.stoppedAt
              ? {
                  ...messageItem,
                  stoppedAt: new Date().toISOString(),
                }
              : messageItem,
          ),
        };
      }),
    );
  }, []);

  const getMessageContent = useCallback((sessionId: string, messageId: string) => {
    const session = sessionsRef.current.find((item) => item.id === sessionId);
    const chatMessage = session?.messages?.find((item) => item.id === messageId);
    return chatMessage?.content?.trim() || "";
  }, []);

  const updateWireframeMessageState = useCallback(
    (
      sessionId: string,
      messageId: string,
      status: NonNullable<ChatMessage["wireframeStatus"]>,
      error?: string,
    ) => {
      setSessions((prevSessions) =>
        prevSessions.map((session) => {
          if (session.id !== sessionId) {
            return session;
          }

          return {
            ...session,
            messages: (session.messages || []).map((messageItem) =>
              messageItem.id === messageId
                ? {
                    ...messageItem,
                    systemType: "wireframe_result",
                    wireframeStatus: status,
                    wireframeError: error,
                  }
                : messageItem,
            ),
          };
        }),
      );
    },
    [],
  );

  const updateAssistantMessage = useCallback(
    (
      sessionId: string,
      messageId: string,
      updates: Partial<Pick<ChatMessage, "content" | "wireframeRawPayload" | "fileCard">>,
    ) => {
      setSessions((prevSessions) =>
        prevSessions.map((session) => {
          if (session.id !== sessionId) {
            return session;
          }

          return {
            ...session,
            messages: (session.messages || []).map((messageItem) =>
              messageItem.id === messageId
                ? {
                    ...messageItem,
                    ...updates,
                  }
                : messageItem,
            ),
          };
        }),
      );
    },
    [],
  );

  const completePendingCanvasAction = useCallback((
    sessionId: string,
    payload: {
      assistantContent?: string;
      structured?: unknown;
    },
  ) => {
    const pendingAction = pendingCanvasActionRef.current;
    if (!pendingAction || pendingAction.sessionId !== sessionId) {
      return;
    }

    pendingCanvasActionRef.current = null;

    const serializedStructuredPayload =
      payload.structured !== undefined ? JSON.stringify(payload.structured) : "";
    const assistantContent =
      serializedStructuredPayload || payload.assistantContent || getMessageContent(sessionId, pendingAction.aiMessageId);

    if (!assistantContent) {
      updateWireframeMessageState(sessionId, pendingAction.aiMessageId, "error", "AI 未返回线框图 JSON");
      message.error("AI 未返回线框图 JSON");
      return;
    }

    try {
      const parsedSnapshot = parseFirstJsonBlock(assistantContent);
      const normalizedSnapshot = normalizeWireframeSnapshot(
        parsedSnapshot,
        wireframeSnapshot
          ? {
              schema: wireframeSnapshot.schema as Record<string, unknown>,
              store: wireframeSnapshot.store as Record<string, unknown>,
            }
          : undefined,
      ) as TLStoreSnapshot;

      setWireframeSnapshot(normalizedSnapshot);
      setPreviewMode("wireframe");
      updateWireframeMessageState(sessionId, pendingAction.aiMessageId, "success");
      message.success("线框图已生成到右侧画布");
    } catch (error) {
      const normalizedError = error instanceof Error ? error : new Error("线框图加载失败");
      console.error("Failed to prepare wireframe snapshot:", {
        error: normalizedError,
        assistantContent,
        structuredPayload: payload.structured,
      });
      updateWireframeMessageState(sessionId, pendingAction.aiMessageId, "error", normalizedError.message || "线框图 JSON 解析失败");
      message.error(normalizedError.message || "线框图 JSON 解析失败，请重试");
    }
  }, [getMessageContent, updateWireframeMessageState, wireframeSnapshot]);

  const appendFileCardMessage = useCallback(
    (
      sessionId: string,
      fileCard: NonNullable<ChatMessage["fileCard"]>,
      summarySource: string,
    ) => {
      setSessions((prevSessions) =>
        prevSessions.map((session) => {
          if (session.id !== sessionId) {
            return session;
          }

          const duplicateExists = (session.messages || []).some(
            (messageItem) =>
              messageItem.systemType === "file_card"
              && messageItem.fileCard?.filePath === fileCard.filePath,
          );

          if (duplicateExists) {
            return session;
          }

          const fileCardMessage: ChatMessage = {
            id: `file-card-${Date.now()}-${fileCard.filePath}`,
            sessionId,
            role: "assistant",
            type: "assistant",
            systemType: "file_card",
            content: summarySource,
            timestamp: new Date().toISOString(),
            fileCard,
          };

          return {
            ...session,
            messages: [...(session.messages || []), fileCardMessage],
          };
        }),
      );
    },
    [],
  );

  const resolveProjectFilePath = useCallback(
    async (targetProjectId: string, filename: string) => {
      if (!isSupportedPrdFile(filename)) {
        return null;
      }

      const tree = await api.files.getTree(targetProjectId);
      const allNodes = flattenFileNodes(tree);
      const directMatch = allNodes.find((node) => node.isLeaf && node.key === filename);
      if (directMatch) {
        return directMatch.key;
      }

      const basenameMatch = allNodes.find((node) => {
        if (!node.isLeaf) {
          return false;
        }

        const segments = node.key.split("/");
        return segments[segments.length - 1] === filename;
      });

      return basenameMatch?.key ?? null;
    },
    [],
  );

  const handleFileChangeEvent = useCallback(
    async (sessionId: string, eventData: Record<string, unknown>) => {
      const filename = typeof eventData.filename === "string" ? eventData.filename : null;
      const mime = typeof eventData.mime === "string" ? eventData.mime : undefined;
      const url = typeof eventData.url === "string" ? eventData.url : undefined;

      if (!filename || !isSupportedPrdFile(filename) || !projectId) {
        return;
      }

      try {
        const filePath = await resolveProjectFilePath(projectId, filename);
        if (!filePath) {
          if (getCurrentOperation()?.type === "prd_generation") {
            message.warning(`已检测到文件 ${filename}，但暂时无法在项目文档树中定位它。`);
          }
          return;
        }

        const currentOperation = getCurrentOperation();
        const operationData = currentOperation?.data as PromptOperationData | undefined;
        const summarySource =
          currentOperation?.type === "prd_generation"
          && operationData?.sessionId === sessionId
          && operationData.aiMessageId
            ? getMessageContent(sessionId, operationData.aiMessageId)
            : "";
        const summary = getFileCardSummary(summarySource);

        appendFileCardMessage(sessionId, {
          fileName: filename,
          filePath,
          summary,
          ...(mime ? { mime } : {}),
          ...(url ? { url } : {}),
        }, summarySource || summary);

        if (currentOperation?.type === "prd_generation" && operationData?.sessionId === sessionId) {
          setCurrentPrdFile(filePath);
          setPreviewMode("prd");
          clearCurrentOperation();
        }
      } catch (error) {
        console.error("Failed to resolve file change event:", error);
        if (getCurrentOperation()?.type === "prd_generation") {
          message.error("已生成文件事件，但解析预览目标失败，请稍后在 PRD 文档标签中手动查找。");
        }
      }
    },
    [appendFileCardMessage, getMessageContent, projectId, resolveProjectFilePath],
  );

  useEffect(() => {
    isStoppingRef.current = false;
  }, [activeSessionId]);

  useEffect(() => {
    const inputElement = senderRef.current?.inputElement;
    if (!inputElement) {
      return undefined;
    }

    const handleCompositionStart = () => {
      isComposingRef.current = true;
      suppressNextEnterRef.current = false;
      setIsComposing(true);
    };

    const handleCompositionEnd = () => {
      suppressNextEnterRef.current = true;
      window.setTimeout(() => {
        isComposingRef.current = false;
        setIsComposing(false);
      }, 0);
    };

    inputElement.addEventListener("compositionstart", handleCompositionStart);
    inputElement.addEventListener("compositionend", handleCompositionEnd);

    return () => {
      inputElement.removeEventListener("compositionstart", handleCompositionStart);
      inputElement.removeEventListener("compositionend", handleCompositionEnd);
    };
  }, [activeSessionId]);

  const subscribeToSSE = useCallback((targetSessionId: string) => {
    console.log("[Frontend] Subscribing to SSE for session:", targetSessionId);
    
    if (eventSourceRef.current) {
      eventSourceRef.current();
    }

    const unsubscribe = api.sessions.subscribeToEvents(targetSessionId, (event: SSEEvent) => {
      console.log("[Frontend] Received SSE event:", event);
      
      switch (event.type) {
        case "message_delta":
          setCurrentAIMessageId((prevMsgId) => {
            console.log("[Frontend] message_delta, prevMsgId:", prevMsgId);
            if (prevMsgId && !isStoppingRef.current) {
              setSessions((prevSessions) =>
                prevSessions.map((s) => {
                  if (s.id === targetSessionId) {
                    return {
                      ...s,
                      messages: (s.messages || []).map((m) => {
                        if (m.id === prevMsgId && !m.stoppedAt) {
                          const newContent = m.content + (event.data.delta as string || "");
                          console.log("[Frontend] Updating message content:", newContent);
                          return {
                            ...m,
                            content: newContent,
                          };
                        }
                        return m;
                      }),
                    };
                  }
                  return s;
                })
              );
            }
            return prevMsgId;
          });
          requestBottomAnchor("smooth");
          break;

        case "session_updated":
          {
            const status = event.data.status as string;
            console.log("[Frontend] session_updated:", status);
            setIsGenerating(status === "running");
            if (status === "idle") {
              if (isStoppingRef.current) {
                markMessageStopped(targetSessionId, currentAIMessageIdRef.current);
                pendingCanvasActionRef.current = null;
              }
              setCurrentAIMessageId(null);
            }
          }
          break;

        case "tool_call":
          {
            const messageId = currentAIMessageIdRef.current;
            if (!messageId) {
              break;
            }

            const toolCallId = `tool-${Date.now()}`;
            setSessions((prevSessions) =>
              prevSessions.map((s) => {
                if (s.id === targetSessionId) {
                  return {
                    ...s,
                    toolCalls: [
                      ...(s.toolCalls || []),
                      {
                        id: toolCallId,
                        messageId,
                        toolName: event.data.toolName as string,
                        status: "calling",
                        timestamp: new Date().toISOString(),
                        collapsed: false,
                      },
                    ],
                  };
                }
                return s;
              })
            );
            requestBottomAnchor("smooth");
          }
          break;

        case "tool_result":
          setSessions((prevSessions) =>
            prevSessions.map((s) => {
              if (s.id === targetSessionId) {
                return {
                  ...s,
                  toolCalls: (s.toolCalls || []).map((tc, index, toolCalls) => {
                    const isLatestPending =
                      tc.toolName === event.data.toolName &&
                      tc.status === "calling" &&
                      index === toolCalls.map((item) => item.toolName === event.data.toolName && item.status === "calling").lastIndexOf(true);

                    if (isLatestPending) {
                      return {
                        ...tc,
                        status: "completed",
                        result:
                          typeof event.data.result === "string"
                            ? (event.data.result as string)
                            : JSON.stringify(event.data.output ?? event.data.result ?? {}, null, 2),
                        collapsed: false,
                      };
                    }
                    return tc;
                  }),
                };
              }
              return s;
            })
          );
          requestBottomAnchor("smooth");
          break;

        case "error":
          message.error(`错误: ${event.data.message || "未知错误"}`);
          break;

        case "message_completed":
          {
            const completedMessage = (event.data.message || {}) as {
              id?: string;
              content?: string;
              role?: string;
            };
            const structuredPayload = event.data.structured;
            const pendingAction = pendingCanvasActionRef.current;

            if (completedMessage.role && completedMessage.role !== "assistant") {
              requestBottomAnchor("smooth");
              break;
            }

            const sourceMessageId =
              pendingAction?.sessionId === targetSessionId
                ? pendingAction.aiMessageId
                : currentAIMessageIdRef.current;
            const finalContent =
              (typeof completedMessage.content === "string" && completedMessage.content.trim())
                || (sourceMessageId ? getMessageContent(targetSessionId, sourceMessageId) : "");
            const rawPayload =
              structuredPayload !== undefined
                ? JSON.stringify(structuredPayload)
                : finalContent;

            if (sourceMessageId && !isStoppingRef.current) {
              updateAssistantMessage(targetSessionId, sourceMessageId, {
                ...(finalContent ? { content: finalContent } : {}),
                ...(pendingAction?.sessionId === targetSessionId ? { wireframeRawPayload: rawPayload } : {}),
              });
            }

            if (pendingAction?.sessionId === targetSessionId && !isStoppingRef.current) {
              completePendingCanvasAction(targetSessionId, {
                assistantContent: finalContent,
                structured: structuredPayload,
              });
            }
            requestBottomAnchor("smooth");
          }
          break;

        case "reasoning_delta":
          {
            // Reasoning can be displayed in a collapsible panel or ignored initially
            console.log("[Frontend] Reasoning:", event.data.text);
          }
          break;

        case "step_start":
          {
            console.log("[Frontend] Step started:", event.data.snapshot);
          }
          break;

        case "step_finish":
          {
            console.log("[Frontend] Step finished:", event.data.reason, event.data.cost, event.data.tokens);
          }
          break;

        case "file_change":
          {
            console.log("[Frontend] File changed:", event.data.filename, event.data.mime);
            void handleFileChangeEvent(targetSessionId, event.data);
          }
          break;

        case "subtask_start":
          {
            message.info(`子任务: ${event.data.prompt}`);
          }
          break;

        case "agent_switch":
          {
            message.info(`切换 Agent: ${event.data.name}`);
          }
          break;

        case "context_compaction":
          {
            appendCompactionDivider(targetSessionId);
            message.warning("上下文已压缩，继续对话可能影响质量");
          }
          break;

        case "session_diff":
          {
            console.log("[Frontend] Session diff:", event.data.diff);
          }
          break;
      }
    });

    eventSourceRef.current = unsubscribe;
    return unsubscribe;
  }, [appendCompactionDivider, completePendingCanvasAction, getMessageContent, handleFileChangeEvent, markMessageStopped, requestBottomAnchor, updateAssistantMessage]);

  const loadSessionMessages = useCallback(async (sessionId: string) => {
    try {
      const messages = await api.sessions.getMessages(sessionId);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId ? { ...s, messages: mergeMessages(s.messages, messages) } : s
        )
      );
      if (messages.length > 0) {
        requestBottomAnchor("auto");
      }
    } catch (error) {
      console.error("Failed to load messages:", error);
      message.error("加载消息失败");
    }
  }, [requestBottomAnchor]);

  const updateSessionModelState = useCallback((sessionId: string, model: SessionModelResponse) => {
    setSelectedProviderId(model.providerId);
    setSelectedModelId(model.modelId);
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              providerId: model.providerId,
              modelId: model.modelId,
            }
          : session
      )
    );
  }, []);

  const persistSessionModel = useCallback(
    async (sessionId: string, providerId: string, modelId: string, options?: { silent?: boolean }) => {
      const savedModel = await api.sessions.setModel(sessionId, providerId, modelId);
      updateSessionModelState(sessionId, savedModel);
      if (!options?.silent) {
        message.success("模型已切换");
      }
      return savedModel;
    },
    [updateSessionModelState],
  );

  useEffect(() => {
    async function loadData() {
      if (!projectId) return;
      try {
        setLoading(true);
        setIsModelsLoading(true);
        const [projectData, sessionsData, modelsData] = await Promise.all([
          api.projects.get(projectId),
          api.projects.getSessions(projectId),
          api.models.list(),
        ]);

        try {
          const wireframeData = await api.projects.getWireframe(projectId);
          if (wireframeData.snapshot) {
            setWireframeSnapshot(JSON.parse(wireframeData.snapshot) as TLStoreSnapshot);
          } else {
            setWireframeSnapshot(null);
          }
        } catch (error) {
          console.error("Failed to load wireframe snapshot:", error);
          setWireframeSnapshot(null);
          message.error("加载线框图失败，已显示空白画布");
        }

        let penpotUrl: string | null = null;
        try {
          const penpotUrlData = await api.projects.getPenpotUrl(projectId);
          penpotUrl = penpotUrlData.url;
        } catch (error) {
          console.warn("Failed to load Penpot URL, falling back to empty preview", error);
        }

        setProject(projectData);
        setPenpotWorkspaceUrl(penpotUrl);
        setPreviewMode(penpotUrl ? "penpot" : "wireframe");
        setModels(modelsData);

        const sortedSessions = sortSessionsByRecency(sessionsData);
        const activeSession = sortedSessions[0] ?? await api.projects.createSession(projectId);
        const nextSessions = sortedSessions.length > 0 ? sortedSessions : [activeSession];

        // 先设置 sessions，不重置 messages
        setSessions(nextSessions.map((session) => ({ ...session, messages: [] })));
        setActiveSessionId(activeSession.id);
        
      } catch (error) {
        console.error("Failed to load project:", error);
        message.error("加载项目失败");
      } finally {
        setLoading(false);
        setIsModelsLoading(false);
      }
    }
    loadData();
  }, [projectId]);

  useEffect(() => {
    if (activeSessionId) {
      loadSessionMessages(activeSessionId);
      subscribeToSSE(activeSessionId);
    }

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current();
        eventSourceRef.current = null;
      }
    };
  }, [activeSessionId, loadSessionMessages, subscribeToSSE]);

  useEffect(() => {
    async function loadActiveSessionModel() {
      if (!activeSessionId || !models) {
        return;
      }

      try {
        const sessionModel = await api.sessions.getModel(activeSessionId);
        const resolvedModel = resolveModelSelection(models, sessionModel);
        updateSessionModelState(activeSessionId, resolvedModel);

        if (
          resolvedModel.providerId &&
          resolvedModel.modelId &&
          (
            resolvedModel.providerId !== sessionModel.providerId ||
            resolvedModel.modelId !== sessionModel.modelId
          ) &&
          sessionModel.providerId !== null &&
          sessionModel.modelId !== null
        ) {
          await persistSessionModel(
            activeSessionId,
            resolvedModel.providerId,
            resolvedModel.modelId,
            { silent: true },
          );
        }
      } catch (error) {
        console.error("Failed to load session model:", error);
        message.error("加载模型配置失败");
      }
    }

    loadActiveSessionModel();
  }, [activeSessionId, models, persistSessionModel, updateSessionModelState]);

  const sendSessionMessage = useCallback(async (
    content: string,
    options?: {
      clearInput?: boolean;
      optimisticUserMessageId?: string;
      optimisticAIMessageId?: string;
      wireframeResult?: boolean;
    },
  ) => {
    if (!content.trim() || isGenerating || !activeSessionId || isComposingRef.current || isComposing) {
      throw new Error("消息当前无法发送");
    }

    const normalizedContent = content.trim();
    const optimisticUserMessageId = options?.optimisticUserMessageId ?? `msg-user-${Date.now()}`;
    const optimisticAIMessageId = options?.optimisticAIMessageId ?? `msg-ai-${Date.now()}`;
    const optimisticTimestamp = new Date().toISOString();

    isStoppingRef.current = false;
    setToolCallsCollapsed(true);

    if (options?.clearInput) {
      setInputValue("");
    }

    setIsGenerating(true);
    setCurrentAIMessageId(optimisticAIMessageId);

    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSessionId
          ? {
              ...session,
              messages: [
                ...(session.messages || []),
                {
                  id: optimisticUserMessageId,
                  sessionId: activeSessionId,
                  role: "user",
                  content: normalizedContent,
                  timestamp: optimisticTimestamp,
                },
                {
                  id: optimisticAIMessageId,
                  sessionId: activeSessionId,
                  role: "assistant",
                  content: "",
                  timestamp: optimisticTimestamp,
                  ...(options?.wireframeResult
                    ? {
                        systemType: "wireframe_result" as const,
                        wireframeStatus: "generating" as const,
                      }
                    : {}),
                },
              ],
              toolCalls: [],
            }
          : session,
      ),
    );
    requestBottomAnchor("auto");

    try {
      const userMessage = await api.sessions.sendMessage(activeSessionId, normalizedContent);
      setSessions((prev) =>
        prev.map((session) =>
          session.id === activeSessionId
            ? {
                ...session,
                messages: (session.messages || []).map((messageItem) =>
                  messageItem.id === optimisticUserMessageId ? userMessage : messageItem,
                ),
              }
            : session,
        ),
      );

      return { optimisticAIMessageId };
    } catch (error) {
      console.error("Failed to send message:", error);
      message.error("发送消息失败");
      setIsGenerating(false);
      setCurrentAIMessageId(null);
      setSessions((prev) =>
        prev.map((session) =>
          session.id === activeSessionId
            ? {
                ...session,
                messages: (session.messages || []).filter(
                  (messageItem) =>
                    messageItem.id !== optimisticUserMessageId && messageItem.id !== optimisticAIMessageId,
                ),
              }
            : session,
        ),
      );
      throw error;
    }
  }, [activeSessionId, isComposing, isGenerating, requestBottomAnchor]);

  const handleSend = useCallback(async (value: string) => {
    if (!value.trim() || isGenerating || !activeSessionId || isComposingRef.current || isComposing) {
      return;
    }

    const optimisticAIMessageId = `msg-ai-${Date.now()}`;
    const currentOperation = getCurrentOperation();
    const shouldHandleWireframeResult =
      shouldSetPendingCanvasActionRef.current || currentOperation?.type === "wireframe_generation";
    const shouldPersistPromptOperation = currentOperation?.type === "prd_generation";

    if (currentOperation) {
      startOperation(currentOperation.type, {
        ...(typeof currentOperation.data === "object" && currentOperation.data !== null
          ? (currentOperation.data as Record<string, unknown>)
          : {}),
        sessionId: activeSessionId,
        aiMessageId: optimisticAIMessageId,
      });
    }
    
    // 检查是否需要设置 pendingCanvasAction（用于线框图解析）
    if (shouldHandleWireframeResult) {
      pendingCanvasActionRef.current = {
        type: "generate",
        sessionId: activeSessionId,
        aiMessageId: optimisticAIMessageId,
      };
      shouldSetPendingCanvasActionRef.current = false;
      setPreviewMode("wireframe");
      if (!shouldPersistPromptOperation) {
        clearCurrentOperation();
      }
    }

    try {
      await sendSessionMessage(value, {
        clearInput: true,
        optimisticAIMessageId,
        wireframeResult: shouldHandleWireframeResult,
      });
    } catch (error) {
      if (shouldHandleWireframeResult) {
        pendingCanvasActionRef.current = null;
      }
      clearCurrentOperation();
      throw error;
    }
  }, [activeSessionId, clearCurrentOperation, getCurrentOperation, isComposing, isGenerating, sendSessionMessage, setPreviewMode, startOperation]);

  const handleTemplateSelect = useCallback(
    async (templateId: PromptType) => {
      if (!activeSessionId || isGenerating) {
        return;
      }

      if (templateId === "wireframe_analysis") {
        if (!hasWireframeShapes(wireframeSnapshot)) {
          message.warning("画布为空");
          return;
        }

        startOperation(templateId);
        try {
          await sendSessionMessage(buildWireframeAnalysisMessage(JSON.stringify(wireframeSnapshot)), {
            optimisticUserMessageId: `msg-user-${Date.now()}`,
            optimisticAIMessageId: `msg-ai-${Date.now()}`,
          });
          setPreviewMode("wireframe");
        } catch {
          // sendSessionMessage already reports the error
        } finally {
          clearCurrentOperation();
        }
        return;
      }

      const requiresUserInput = templateId === "prd_generation";
      const trimmedInput = inputValue.trim();
      if (requiresUserInput && !trimmedInput) {
        message.warning("请先输入需求描述");
        senderRef.current?.inputElement?.focus();
        return;
      }

      startOperation(templateId);

      try {
        await handleSend(buildPromptWithTemplate(templateId, inputValue));
      } catch {
        clearCurrentOperation();
      }
    },
    [activeSessionId, clearCurrentOperation, handleSend, inputValue, isGenerating, sendSessionMessage, startOperation, wireframeSnapshot],
  );

  const handleStop = async () => {
    if (!activeSessionId || !isGenerating) return;
    
    try {
      // 设置停止标志
      isStoppingRef.current = true;
      const stoppingMessageId = currentAIMessageIdRef.current;
      markMessageStopped(activeSessionId, stoppingMessageId);
      
      // 调用后端停止接口
      await api.sessions.abort(activeSessionId);
      
      // 立即更新状态
      setIsGenerating(false);
      setCurrentAIMessageId(null);
      
      message.info("已停止生成");
    } catch (error) {
      console.error("Failed to abort:", error);
      message.error("停止请求失败，当前回复已在前端停止显示");
    }
  };

  const handleCompose = async () => {
    if (!activeSessionId || isCompacting || isGenerating) {
      return;
    }

    try {
      setIsCompacting(true);
      await api.sessions.compose(activeSessionId);
      appendCompactionDivider(activeSessionId);
      message.success("上下文已压缩");
    } catch (error) {
      console.error("Failed to compact session:", error);
      message.error("压缩失败，请重试");
    } finally {
      setIsCompacting(false);
    }
  };

  const handleGenerateWireframe = async () => {
    await handleTemplateSelect("wireframe_generation");
  };

  const handleAnalyzeWireframe = async () => {
    await handleTemplateSelect("wireframe_analysis");
  };

  const handleSenderKeyDown = (event: React.KeyboardEvent) => {
    const nativeEvent = event.nativeEvent as KeyboardEvent & {
      isComposing?: boolean;
      keyCode?: number;
      which?: number;
    };

    if (suppressNextEnterRef.current && event.key !== "Enter") {
      suppressNextEnterRef.current = false;
    }

    const isImeConfirmingEnter =
      event.key === "Enter" &&
      (
        nativeEvent.isComposing ||
        isComposingRef.current ||
        isComposing ||
        suppressNextEnterRef.current ||
        nativeEvent.keyCode === 229 ||
        nativeEvent.which === 229
      );

    if (isImeConfirmingEnter) {
      suppressNextEnterRef.current = false;
      event.preventDefault();
      event.stopPropagation();
      return false;
    }

    return undefined;
  };

  const handleSuggestionClick = (text: string) => {
    handleSend(text);
  };

  const handleModelChange = async (value: string) => {
    if (!activeSessionId || isSavingModel) {
      return;
    }

    const [providerId, modelId] = value.split("/");
    if (!providerId || !modelId) {
      return;
    }

    setIsSavingModel(true);
    try {
      await persistSessionModel(activeSessionId, providerId, modelId);
    } catch (error) {
      console.error("Failed to update model:", error);
      message.error(error instanceof Error ? error.message : "模型切换失败");
    } finally {
      setIsSavingModel(false);
    }
  };

  const handleWireframeChange = useCallback(
    async (snapshot: TLStoreSnapshot) => {
      setWireframeSnapshot(snapshot);

      if (!projectId) {
        return;
      }

      pendingWireframeSnapshotRef.current = JSON.stringify(snapshot);
      if (isSavingWireframeRef.current) {
        return;
      }

      isSavingWireframeRef.current = true;
      try {
        while (pendingWireframeSnapshotRef.current !== null) {
          const nextSnapshot = pendingWireframeSnapshotRef.current;
          pendingWireframeSnapshotRef.current = null;
          await api.projects.updateWireframe(projectId, nextSnapshot);
        }
      } catch (error) {
        console.error("Failed to save wireframe snapshot:", error);
      } finally {
        isSavingWireframeRef.current = false;
      }
    },
    [projectId],
  );

  if (loading) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#F3F3F3",
      }}>
        <Spin size="large" description="加载中..." />
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#F3F3F3",
      }}>
        <Result
          status="error"
          title="项目不存在"
        />
      </div>
    );
  }

  const messages = activeSession?.messages || [];
  const hasMessages = messages.length > 0;
  const messageGroups = groupMessagesForRender(messages);
  const modelOptions = (models?.providers || [])
    .filter((provider) => Object.keys(provider.models).length > 0)
    .map((provider) => ({
      label: provider.name || provider.id,
      options: Object.keys(provider.models).map((modelId) => ({
        value: `${provider.id}/${modelId}`,
        label: getModelLabel(provider, modelId),
      })),
    }));
  const selectedModelValue =
    selectedProviderId && selectedModelId ? `${selectedProviderId}/${selectedModelId}` : undefined;
  const visibleToolCallsByMessageId = new Map<string, ToolCallEvent[]>();

  for (const toolCall of activeSession?.toolCalls || []) {
    const existingToolCalls = visibleToolCallsByMessageId.get(toolCall.messageId) || [];
    visibleToolCallsByMessageId.set(toolCall.messageId, [...existingToolCalls, toolCall]);
  }

  const handleOpenPenpot = () => {
    if (!penpotWorkspaceUrl) {
      return;
    }

    window.open(penpotWorkspaceUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Layout style={{ height: "100vh", background: "#F3F3F3" }}>
      <Header
        style={{
          height: "52px",
          background: "#fff",
          borderBottom: "1px solid #E7E7E7",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: "12px",
          flexShrink: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <img src={logo} alt="Logo" style={{ height: "26px", width: "auto", display: "block" }} />
        </div>

        <div style={{ width: "1px", height: "20px", background: "#E7E7E7" }} />

        <Breadcrumb
          items={[
            {
              title: (
                <Space style={{ cursor: "pointer" }} onClick={() => navigate("/")}>
                  <ArrowLeftOutlined />
                  <span>项目列表</span>
                </Space>
              ),
            },
            { title: project.name },
          ]}
        />

        <div style={{ flex: 1 }} />

        <Avatar
          style={{
            background: "linear-gradient(135deg, #1677ff, #00A3FF)",
          }}
          icon={<UserOutlined />}
        />
      </Header>

      <Splitter style={{ height: "calc(100vh - 52px)" }}>
        <Splitter.Panel defaultSize={500} min={500} max={1000}>
          <div style={{
            height: "100%",
            minWidth: 500,
            maxWidth: 1000,
            background: "#fff",
            borderRight: "1px solid #E7E7E7",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}>
            <div ref={messageListRef} style={{ flex: 1, overflowY: "auto", padding: "16px 14px" }}>
              {!hasMessages ? (
                <Welcome
                  title="AI 原型设计助手"
                  description="描述您的产品需求，AI 将实时生成原型图"
                  icon={<SparklesOutlined style={{ fontSize: "32px" }} />}
                  style={{ paddingTop: "24px" }}
                />
              ) : (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {messageGroups.map((group) => {
                      if (group.type === "system") {
                        return (
                          <div
                            key={group.id}
                            style={{
                              display: "flex",
                              justifyContent: "center",
                            }}
                          >
                            <div
                              style={{
                                maxWidth: "100%",
                                padding: "8px 12px",
                                borderRadius: 999,
                                background: "#F5F5F5",
                                color: "#8C8C8C",
                                fontSize: 12,
                                border: "1px solid #EAEAEA",
                                textAlign: "center",
                              }}
                            >
                              {group.message.content}
                            </div>
                          </div>
                        );
                      }

                      const isAssistant = group.role === "assistant";
                      const hasStoppedMessage = group.messages.some((msg) => Boolean(msg.stoppedAt));

                      return (
                        <div
                          key={group.id}
                          style={{
                            display: "flex",
                            justifyContent: isAssistant ? "flex-start" : "flex-end",
                          }}
                        >
                          <div
                            style={{
                              width: isAssistant ? "100%" : undefined,
                              maxWidth: isAssistant ? "100%" : "82%",
                              display: "flex",
                              flexDirection: "row",
                              alignItems: "flex-start",
                              gap: "10px",
                            }}
                          >
                            <Avatar
                              size={32}
                              icon={isAssistant ? <SparklesOutlined /> : <UserOutlined />}
                              style={{
                                flexShrink: 0,
                                background: isAssistant
                                  ? "linear-gradient(135deg, #1677ff, #00A3FF)"
                                  : "#E8E8E8",
                                color: isAssistant ? "#fff" : "#444",
                              }}
                            />

                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                                flex: isAssistant ? 1 : undefined,
                                minWidth: 0,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 8,
                                  fontSize: 12,
                                  fontWeight: 600,
                                  marginBottom: 4,
                                  color: isAssistant ? "#1677ff" : "rgba(255,255,255,0.85)",
                                }}
                              >
                                <span>{isAssistant ? "Agent" : "You"}</span>
                                {hasStoppedMessage && (
                                  <span style={{ color: "#FA8C16", fontWeight: 500 }}>(已停止)</span>
                                )}
                              </div>

                              {group.messages.map((msg) => {
                                const isFileCard = msg.systemType === "file_card" && msg.fileCard;
                                const isStreaming = isGenerating && msg.id === currentAIMessageId;
                                const isWireframeResult = msg.systemType === "wireframe_result";
                                const shouldShowWireframeStatusCard =
                                  isWireframeResult && msg.wireframeStatus && msg.wireframeStatus !== "generating";
                                const messageToolCalls = visibleToolCallsByMessageId.get(msg.id) || [];
                                const latestToolCall = messageToolCalls[messageToolCalls.length - 1];
                                const collapsedToolCalls = latestToolCall ? [latestToolCall] : [];
                                const renderedToolCalls = toolCallsCollapsed ? collapsedToolCalls : messageToolCalls;
                                const hiddenToolCallsCount = Math.max(messageToolCalls.length - renderedToolCalls.length, 0);
                                const wireframeStatus = msg.wireframeStatus || (isStreaming ? "generating" : undefined);

                                return (
                                  <div
                                    key={msg.id}
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: 6,
                                    }}
                                  >
                                    {isFileCard && msg.fileCard ? (
                                      <ChatFileCard
                                        fileName={msg.fileCard.fileName}
                                        summary={msg.fileCard.summary}
                                        onClick={() => {
                                          setCurrentPrdFile(msg.fileCard?.filePath ?? null);
                                          setPreviewMode("prd");
                                        }}
                                      />
                                    ) : (
                                      <div
                                        style={{
                                          background: isAssistant ? "transparent" : "#1677ff",
                                          color: isAssistant ? "#1f1f1f" : "#fff",
                                          borderRadius: isAssistant ? 0 : 16,
                                          padding: isAssistant ? 0 : "10px 14px",
                                          boxShadow: "none",
                                          whiteSpace: "pre-wrap",
                                          wordBreak: "break-word",
                                          lineHeight: 1.6,
                                          minWidth: isStreaming ? 80 : undefined,
                                        }}
                                      >
                                        {shouldShowWireframeStatusCard ? (
                                          <div
                                            style={{
                                              display: "flex",
                                              flexDirection: "column",
                                              gap: 8,
                                              minWidth: 220,
                                            }}
                                          >
                                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                              {wireframeStatus === "success" ? (
                                                <CheckCircleFilled style={{ color: "#52C41A", fontSize: 16 }} />
                                              ) : wireframeStatus === "error" ? (
                                                <CloseCircleFilled style={{ color: "#FF4D4F", fontSize: 16 }} />
                                              ) : (
                                                <LoadingOutlined style={{ color: "#1677ff", fontSize: 16 }} />
                                              )}
                                              <span style={{ fontWeight: 600 }}>
                                                {wireframeStatus === "success"
                                                  ? "已生成线框图"
                                                  : wireframeStatus === "error"
                                                    ? "线框图生成失败"
                                                    : "正在生成线框图..."}
                                              </span>
                                            </div>
                                            <div style={{ color: "#595959", fontSize: 13 }}>
                                              {wireframeStatus === "success"
                                                ? "已同步到右侧画布"
                                                : wireframeStatus === "error"
                                                  ? (msg.wireframeError || "线框图 JSON 解析失败，请重试")
                                                  : "正在等待最终响应，请稍候"}
                                            </div>
                                          </div>
                                        ) : isAssistant ? (
                                          <ReactMarkdown
                                            components={{
                                              p: ({ children }) => {
                                                return <p style={{ margin: "0 0 8px 0", whiteSpace: "pre-wrap" }}>{children}</p>;
                                              },
                                              code: ({ children }) => {
                                                return <code style={{ background: "#F5F5F5", padding: "2px 6px", borderRadius: 4, fontFamily: "monospace" }}>{children}</code>;
                                              },
                                              pre: ({ children }) => {
                                                return <pre style={{ background: "#F5F5F5", padding: "12px", borderRadius: 8, overflow: "auto", margin: "8px 0" }}>{children}</pre>;
                                              },
                                              ul: ({ children }) => {
                                                return <ul style={{ margin: "8px 0", paddingLeft: "20px" }}>{children}</ul>;
                                              },
                                              ol: ({ children }) => {
                                                return <ol style={{ margin: "8px 0", paddingLeft: "20px" }}>{children}</ol>;
                                              },
                                              li: ({ children }) => {
                                                return <li style={{ marginBottom: "4px" }}>{children}</li>;
                                              },
                                              h1: ({ children }) => {
                                                return <h1 style={{ fontSize: "1.4em", margin: "16px 0 8px 0" }}>{children}</h1>;
                                              },
                                              h2: ({ children }) => {
                                                return <h2 style={{ fontSize: "1.2em", margin: "14px 0 6px 0" }}>{children}</h2>;
                                              },
                                              h3: ({ children }) => {
                                                return <h3 style={{ fontSize: "1.1em", margin: "12px 0 4px 0" }}>{children}</h3>;
                                              },
                                              blockquote: ({ children }) => {
                                                return <blockquote style={{ borderLeft: "3px solid #1677ff", paddingLeft: "12px", margin: "8px 0", color: "#666" }}>{children}</blockquote>;
                                              },
                                            }}
                                          >
                                            {msg.content || (isStreaming ? "正在生成..." : "")}
                                          </ReactMarkdown>
                                        ) : (
                                          <div>{msg.content || (isStreaming ? "正在生成..." : "")}</div>
                                        )}
                                      </div>
                                    )}

                                    {isAssistant && renderedToolCalls.length > 0 && (
                                      <div
                                        style={{
                                          marginLeft: 4,
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: 4,
                                          color: "#999999",
                                          fontSize: 12,
                                        }}
                                      >
                                        {renderedToolCalls.map((toolCall) => (
                                          <div
                                            key={toolCall.id}
                                            style={{
                                              display: "flex",
                                              alignItems: "center",
                                              gap: 6,
                                            }}
                                          >
                                            <ToolOutlined spin={toolCall.status === "calling"} />
                                            <span>
                                              {toolCall.status === "calling" ? "调用" : "已调用"}
                                              {toolCall.toolName}
                                            </span>
                                          </div>
                                        ))}
                                        {(hiddenToolCallsCount > 0 || messageToolCalls.length > 1) && (
                                          <Button
                                            type="text"
                                            size="small"
                                            icon={toolCallsCollapsed ? <DownOutlined /> : <UpOutlined />}
                                            onClick={() => setToolCallsCollapsed((prev) => !prev)}
                                            style={{
                                              alignSelf: "flex-start",
                                              padding: 0,
                                              height: "auto",
                                              color: "#999999",
                                              fontSize: 12,
                                            }}
                                          >
                                            {toolCallsCollapsed ? `展开 (+${hiddenToolCallsCount})` : "收起"}
                                          </Button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </>
              )}
            </div>

            <div style={{
              padding: "12px 14px",
              borderTop: "1px solid #F0F0F0",
              background: "#fff",
            }}>
              <div
                style={{
                  border: "1px solid #E7E7E7",
                  borderRadius: 10,
                  overflow: "hidden",
                  background: "#F3F3F3",
                }}
              >
                 <div style={{ padding: 10, background: "#fff", display: "flex", flexDirection: "column", gap: 10 }}>
                    <PromptTemplateSelector
                      onSelectTemplate={(templateId) => void handleTemplateSelect(templateId)}
                      disabled={!activeSessionId || isGenerating}
                      disabledReason={
                        !activeSessionId
                          ? "请先选择会话"
                          : isGenerating
                            ? "AI 正在生成中"
                            : undefined
                      }
                    />
                     <Sender
                       ref={senderRef}
                       value={inputValue}
                      onChange={setInputValue}
                      onSubmit={handleSend}
                      onCancel={handleStop}
                      onKeyDown={handleSenderKeyDown}
                      loading={isGenerating}
                      placeholder="描述您想要的产品设计，AI 将为您生成原型图...（Enter 发送，Shift+Enter 换行）"
                    />
                 </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "10px 12px",
                    background: "#F3F3F3",
                  }}
                >
                  <Select
                    value={selectedModelValue}
                    options={modelOptions}
                    onChange={handleModelChange}
                    loading={isModelsLoading}
                    disabled={!activeSessionId || isGenerating || isSavingModel || modelOptions.length === 0}
                    placeholder="选择模型"
                    variant="borderless"
                    popupMatchSelectWidth={280}
                    style={{ minWidth: 180, flex: "0 0 auto" }}
                  />

                  <Button
                    onClick={handleCompose}
                    loading={isCompacting}
                    disabled={!activeSessionId || isGenerating}
                  >
                    压缩上下文
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Splitter.Panel>

        <Splitter.Panel>
          <div style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            background: "#EBEBEB",
          }}>
            <div style={{
              height: "48px",
              background: "#fff",
              borderBottom: "1px solid #E7E7E7",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 16px",
              flexShrink: 0,
             }}>
              <Space align="center" size={12}>
                <Space direction="vertical" size={0}>
                  <Text strong>{getPreviewTitle(previewMode)}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {project.name}
                  </Text>
                </Space>
                {previewMode === "wireframe" && hasWireframeShapes(wireframeSnapshot) && (
                  <Tag color="blue">可编辑</Tag>
                )}
                {previewMode === "prd" && <Tag color="geekblue">文档预览</Tag>}
              </Space>

              <Space size={8}>
                <Button
                  type={previewMode === "wireframe" ? "primary" : "default"}
                  onClick={() => setPreviewMode("wireframe")}
                >
                  tldraw
                </Button>
                <Button
                  type={previewMode === "penpot" ? "primary" : "default"}
                  onClick={() => setPreviewMode("penpot")}
                >
                  penpot
                </Button>
                <Button
                  type={previewMode === "prd" ? "primary" : "default"}
                  onClick={() => setPreviewMode("prd")}
                >
                  PRD文档
                </Button>
                {previewMode === "wireframe" && (
                  <>
                    <Button onClick={handleGenerateWireframe} disabled={!activeSessionId || isGenerating}>
                      AI 生成
                    </Button>
                    <Button onClick={handleAnalyzeWireframe} disabled={!activeSessionId || isGenerating}>
                      AI 读取
                    </Button>
                  </>
                )}
              </Space>
            </div>

            <div style={{
              flex: 1,
              overflow: "hidden",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
            }}>
              <div style={{
                width: "100%",
                height: "100%",
                overflow: "hidden",
                background: "#fff",
                border: "1px solid #E7E7E7",
              }}>
                {previewMode === "wireframe" ? (
                    <WireframeEditor
                      snapshot={wireframeSnapshot}
                      onChange={handleWireframeChange}
                      onLoadError={(error) => {
                        setWireframeSnapshot(null);
                        message.error(error.message || "线框图加载失败");
                      }}
                    />
                ) : previewMode === "prd" ? (
                  <PRDPreview projectId={project.id} initialFile={currentPrdFile} />
                ) : penpotWorkspaceUrl ? (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      gap: 16,
                      padding: 24,
                      background:
                        "linear-gradient(180deg, rgba(22,119,255,0.04) 0%, rgba(255,255,255,1) 32%)",
                    }}
                  >
                    <Result
                      status="info"
                      title="当前 Penpot 测试环境不支持 iframe 嵌入"
                      subTitle="请在浏览器中打开下面的 Penpot 链接进行查看和编辑。"
                    />

                    <div
                      style={{
                        border: "1px solid #E7E7E7",
                        borderRadius: 8,
                        background: "#fff",
                        padding: 12,
                        wordBreak: "break-all",
                      }}
                    >
                      <Text type="secondary" style={{ display: "block", fontSize: 12, marginBottom: 8 }}>
                        Penpot URL
                      </Text>
                      <Text code copyable style={{ fontSize: 12, lineHeight: 1.6 }}>
                        {penpotWorkspaceUrl}
                      </Text>
                    </div>

                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <Button type="primary" icon={<ExportOutlined />} onClick={handleOpenPenpot}>
                        在新标签页打开
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 24,
                    }}
                  >
                    <Result
                      status="info"
                      title="暂无关联的设计文件"
                      subTitle="项目绑定 Penpot 文件后，会在这里显示可交互的设计预览。"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </Splitter.Panel>
      </Splitter>


    </Layout>
  );
}
