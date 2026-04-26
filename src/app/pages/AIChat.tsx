import { useState, useEffect, useRef, useCallback } from "react";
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
  Collapse,
  Tag,
  Select,
} from "antd";
import {
  ArrowLeftOutlined,
  UserOutlined,
  ExportOutlined,
  DownOutlined,
  UpOutlined,
  ToolOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined as SparklesOutlined,
} from "@ant-design/icons";
import {
  Welcome,
  Sender,
} from "@ant-design/x";
import logo from "../../imports/logo.png";
import {
  api,
  type Project as ApiProject,
  type Session,
  type ChatMessage,
  type SSEEvent,
  type ModelsResponse,
  type ModelProvider,
  type SessionModelResponse,
} from "../api/client";

const { Header } = Layout;
const { Text } = Typography;
const { Panel } = Collapse;

const SUGGESTIONS = [
  "帮我设计一个电商 App 首页，包含 Banner、分类和推荐商品",
  "创建一个登录/注册页面，风格简洁现代",
  "设计一个数据看板页面，展示销售额和用户增长",
  "帮我优化当前页面的用户体验和视觉层次",
];

interface ToolCallEvent {
  id: string;
  toolName: string;
  status: "calling" | "completed";
  timestamp: string;
  result?: string;
}

interface SessionWithMessages extends Session {
  messages?: ChatMessage[];
  toolCalls?: ToolCallEvent[];
}

function mergeMessages(existing: ChatMessage[] = [], incoming: ChatMessage[] = []) {
  const incomingIds = new Set(incoming.map((message) => message.id));
  return [...incoming, ...existing.filter((message) => !incomingIds.has(message.id))];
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
  const [currentAIMessageId, setCurrentAIMessageId] = useState<string | null>(null);
  const [toolCallsCollapsed, setToolCallsCollapsed] = useState(false);
  const [penpotWorkspaceUrl, setPenpotWorkspaceUrl] = useState<string | null>(null);
  const [models, setModels] = useState<ModelsResponse | null>(null);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [isModelsLoading, setIsModelsLoading] = useState(false);
  const [isSavingModel, setIsSavingModel] = useState(false);
  const isStoppingRef = useRef(false);
  const eventSourceRef = useRef<(() => void) | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  const subscribeToSSE = useCallback((targetSessionId: string) => {
    console.log("[Frontend] Subscribing to SSE for session:", targetSessionId);
    
    if (eventSourceRef.current) {
      eventSourceRef.current();
    }

    const unsubscribe = api.sessions.subscribeToEvents(targetSessionId, (event: SSEEvent) => {
      // 如果正在停止，忽略所有事件
      if (isStoppingRef.current) {
        console.log("[Frontend] Ignoring event due to stopping:", event);
        return;
      }
      
      console.log("[Frontend] Received SSE event:", event);
      
      switch (event.type) {
        case "message_delta":
          setCurrentAIMessageId((prevMsgId) => {
            console.log("[Frontend] message_delta, prevMsgId:", prevMsgId);
            if (prevMsgId) {
              setSessions((prevSessions) =>
                prevSessions.map((s) => {
                  if (s.id === targetSessionId) {
                    return {
                      ...s,
                      messages: (s.messages || []).map((m) => {
                        if (m.id === prevMsgId) {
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
          break;

        case "session_updated":
          const status = event.data.status as string;
          console.log("[Frontend] session_updated:", status);
          setIsGenerating(status === "running");
          if (status === "idle") {
            setCurrentAIMessageId(null);
          }
          break;

        case "tool_call":
          {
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
                        toolName: event.data.toolName as string,
                        status: "calling",
                        timestamp: new Date().toISOString(),
                      },
                    ],
                  };
                }
                return s;
              })
            );
          }
          break;

        case "tool_result":
          setSessions((prevSessions) =>
            prevSessions.map((s) => {
              if (s.id === targetSessionId) {
                return {
                  ...s,
                  toolCalls: (s.toolCalls || []).map((tc) => {
                    if (tc.toolName === event.data.toolName && tc.status === "calling") {
                      return {
                        ...tc,
                        status: "completed",
                        result: event.data.result as string,
                      };
                    }
                    return tc;
                  }),
                };
              }
              return s;
            })
          );
          break;

        case "error":
          message.error(`错误: ${event.data.message || "未知错误"}`);
          break;

        case "message_completed":
          {
            const completedMessage = event.data.message as any;
            if (completedMessage?.id) {
              setSessions((prevSessions) =>
                prevSessions.map((s) => {
                  if (s.id === targetSessionId) {
                    return {
                      ...s,
                      messages: (s.messages || []).map((m) =>
                        m.id === completedMessage.id
                          ? { ...m, content: completedMessage.content || m.content }
                          : m
                      ),
                    };
                  }
                  return s;
                })
              );
            }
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
  }, []);

  const loadSessionMessages = useCallback(async (sessionId: string) => {
    try {
      const messages = await api.sessions.getMessages(sessionId);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId ? { ...s, messages: mergeMessages(s.messages, messages) } : s
        )
      );
    } catch (error) {
      console.error("Failed to load messages:", error);
      message.error("加载消息失败");
    }
  }, []);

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

        let penpotUrl: string | null = null;
        try {
          const penpotUrlData = await api.projects.getPenpotUrl(projectId);
          penpotUrl = penpotUrlData.url;
        } catch (error) {
          console.warn("Failed to load Penpot URL, falling back to empty preview", error);
        }

        setProject(projectData);
        setPenpotWorkspaceUrl(penpotUrl);
        setModels(modelsData);

        const sortedSessions = sortSessionsByRecency(sessionsData);
        const activeSession = sortedSessions[0] ?? await api.projects.createSession(projectId);
        const nextSessions = sortedSessions.length > 0 ? sortedSessions : [activeSession];

        // 先设置 sessions，不重置 messages
        setSessions(nextSessions.map((session) => ({ ...session, messages: [] })));
        setActiveSessionId(activeSession.id);
        
        // 加载活跃会话的历史消息
        if (activeSession.id) {
          const messages = await api.sessions.getMessages(activeSession.id);
          setSessions((prev) =>
            prev.map((s) =>
              s.id === activeSession.id ? { ...s, messages: mergeMessages(s.messages, messages) } : s
            )
          );
        }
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

  const handleSend = async (value: string) => {
    if (!value.trim() || isGenerating || !activeSessionId) return;

    const content = value.trim();
    const optimisticUserMessageId = `msg-user-${Date.now()}`;
    const optimisticAIMessageId = `msg-ai-${Date.now()}`;
    const optimisticTimestamp = new Date().toISOString();

    // 清除停止标志
    isStoppingRef.current = false;
    
    setInputValue("");
    setIsGenerating(true);
    setCurrentAIMessageId(optimisticAIMessageId);

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              messages: [
                ...(s.messages || []),
                {
                  id: optimisticUserMessageId,
                  sessionId: activeSessionId,
                  role: "user",
                  content,
                  timestamp: optimisticTimestamp,
                },
                {
                  id: optimisticAIMessageId,
                  sessionId: activeSessionId,
                  role: "assistant",
                  content: "",
                  timestamp: optimisticTimestamp,
                },
              ],
              toolCalls: [],
            }
          : s
      )
    );

    try {
      const userMessage = await api.sessions.sendMessage(activeSessionId, content);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                messages: (s.messages || []).map((message) =>
                  message.id === optimisticUserMessageId ? userMessage : message
                ),
              }
            : s
        )
      );
    } catch (error) {
      console.error("Failed to send message:", error);
      message.error("发送消息失败");
      setIsGenerating(false);
      setCurrentAIMessageId(null);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                messages: (s.messages || []).filter(
                  (messageItem) =>
                    messageItem.id !== optimisticUserMessageId && messageItem.id !== optimisticAIMessageId
                ),
              }
            : s
        )
      );
    }
  };

  const handleStop = async () => {
    if (!activeSessionId || !isGenerating) return;
    
    try {
      // 设置停止标志
      isStoppingRef.current = true;
      
      // 调用后端停止接口
      await api.sessions.abort(activeSessionId);
      
      // 立即更新状态
      setIsGenerating(false);
      setCurrentAIMessageId(null);
      
      message.info("已停止生成");
      
      // 延迟一段时间后清除停止标志，防止影响下一次对话
      setTimeout(() => {
        isStoppingRef.current = false;
      }, 2000);
    } catch (error) {
      console.error("Failed to abort:", error);
      message.error("停止失败");
      // 出错时也要清除停止标志
      isStoppingRef.current = false;
    }
  };

  const handleCompose = async () => {
    if (!activeSessionId || isCompacting || isGenerating) {
      return;
    }

    try {
      setIsCompacting(true);
      await api.sessions.compose(activeSessionId);
      message.success("上下文已压缩");
    } catch (error) {
      console.error("Failed to compact session:", error);
      message.error("压缩失败，请重试");
    } finally {
      setIsCompacting(false);
    }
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
        <Splitter.Panel defaultSize="45%" min="35%">
          <div style={{
            height: "100%",
            background: "#fff",
            borderRight: "1px solid #E7E7E7",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}>
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px" }}>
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
                    {messages.map((msg) => {
                      const isAssistant = msg.role === "assistant";
                      const isStreaming = isGenerating && msg.id === currentAIMessageId;

                      return (
                        <div
                          key={msg.id}
                          style={{
                            display: "flex",
                            justifyContent: isAssistant ? "flex-start" : "flex-end",
                          }}
                        >
                           <div
                             style={{
                               maxWidth: "82%",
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
                                background: isAssistant ? "#fff" : "#1677ff",
                                color: isAssistant ? "#1f1f1f" : "#fff",
                                border: isAssistant ? "1px solid #E7E7E7" : "none",
                                borderRadius: 16,
                                padding: "10px 14px",
                                boxShadow: isAssistant ? "0 4px 16px rgba(0,0,0,0.06)" : "none",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                                lineHeight: 1.6,
                                minWidth: isStreaming ? 80 : undefined,
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 12,
                                  fontWeight: 600,
                                  marginBottom: 4,
                                  color: isAssistant ? "#1677ff" : "rgba(255,255,255,0.85)",
                                }}
                              >
                                {isAssistant ? "Agent" : "You"}
                              </div>
                              <div>
                                {msg.content || (isStreaming ? "正在生成..." : "")}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {activeSession?.toolCalls && activeSession.toolCalls.length > 0 && (
                    <div style={{ marginTop: "16px" }}>
                      <Button
                        type="text"
                        size="small"
                        icon={toolCallsCollapsed ? <DownOutlined /> : <UpOutlined />}
                        onClick={() => setToolCallsCollapsed(!toolCallsCollapsed)}
                        style={{ marginBottom: "8px" }}
                      >
                        {toolCallsCollapsed ? "展开" : "收起"} 工具调用 ({activeSession.toolCalls.length})
                      </Button>
                      
                      {!toolCallsCollapsed && (
                        <Collapse
                          defaultActiveKey={activeSession.toolCalls.map((tc) => tc.id)}
                          ghost
                        >
                          {activeSession.toolCalls.map((toolCall) => (
                            <Panel
                              key={toolCall.id}
                              header={
                                <Space>
                                  {toolCall.status === "calling" ? (
                                    <ToolOutlined spin style={{ color: "#1677ff" }} />
                                  ) : (
                                    <CheckCircleOutlined style={{ color: "#52c41a" }} />
                                  )}
                                  <Text strong>{toolCall.toolName}</Text>
                                  <Tag color={toolCall.status === "calling" ? "blue" : "green"}>
                                    {toolCall.status === "calling" ? "执行中" : "已完成"}
                                  </Tag>
                                </Space>
                              }
                            >
                              {toolCall.result && (
                                <Text type="secondary" style={{ fontSize: "13px" }}>
                                  {toolCall.result}
                                </Text>
                              )}
                            </Panel>
                          ))}
                        </Collapse>
                      )}
                    </div>
                  )}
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
                 <div style={{ padding: 10, background: "#fff" }}>
                   <Sender
                     value={inputValue}
                     onChange={setInputValue}
                     onSubmit={handleSend}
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
              padding: "0 16px",
              flexShrink: 0,
            }}>
              <Space direction="vertical" size={0}>
                <Text strong>Penpot 预览区</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {project.name}
                </Text>
              </Space>
            </div>

            <div style={{
              flex: 1,
              overflow: "hidden",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              padding: "24px",
            }}>
              <div style={{
                width: "100%",
                height: "100%",
                borderRadius: "10px",
                overflow: "hidden",
                boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
                background: "#fff",
                border: "1px solid #E7E7E7",
              }}>
                {penpotWorkspaceUrl ? (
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
