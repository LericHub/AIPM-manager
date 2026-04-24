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
} from "antd";
import {
  ArrowLeftOutlined,
  ThunderboltOutlined,
  UserOutlined,
  PlusOutlined,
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
  Think,
  Prompts,
} from "@ant-design/x";
import logo from "../../imports/logo.png";
import { api, type Project as ApiProject, type Session, type ChatMessage, type SSEEvent } from "../api/client";

const { Header, Content } = Layout;
const { Title, Text } = Typography;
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

export function AIChat() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<ApiProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<SessionWithMessages[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentAIMessageId, setCurrentAIMessageId] = useState<string | null>(null);
  const [toolCallsCollapsed, setToolCallsCollapsed] = useState(false);
  const [penpotWorkspaceUrl, setPenpotWorkspaceUrl] = useState<string | null>(null);
  const eventSourceRef = useRef<(() => void) | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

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

  useEffect(() => {
    async function loadData() {
      if (!projectId) return;
      try {
        setLoading(true);
        const [projectData, sessionsData] = await Promise.all([
          api.projects.get(projectId),
          api.projects.getSessions(projectId),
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
        setSessions(sessionsData.map((s) => ({ ...s, messages: [] })));
        if (sessionsData.length > 0) {
          setActiveSessionId(sessionsData[0].id);
        }
      } catch (error) {
        console.error("Failed to load project:", error);
        message.error("加载项目失败");
      } finally {
        setLoading(false);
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

  const handleSend = async (value: string) => {
    if (!value.trim() || isGenerating || !activeSessionId) return;

    const content = value.trim();
    const optimisticUserMessageId = `msg-user-${Date.now()}`;
    const optimisticAIMessageId = `msg-ai-${Date.now()}`;
    const optimisticTimestamp = new Date().toISOString();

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
    if (!activeSessionId) return;
    try {
      await api.sessions.abort(activeSessionId);
      setIsGenerating(false);
      setCurrentAIMessageId(null);
      message.info("已停止生成");
    } catch (error) {
      console.error("Failed to abort:", error);
      message.error("停止失败");
    }
  };

  const handleNewSession = async () => {
    if (!projectId) return;
    try {
      const newSession = await api.projects.createSession(projectId);
      setSessions((prev) => [{ ...newSession, messages: [] }, ...prev]);
      setActiveSessionId(newSession.id);
    } catch (error) {
      console.error("Failed to create session:", error);
      message.error("创建会话失败");
    }
  };

  const handleSuggestionClick = (text: string) => {
    handleSend(text);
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
            { title: <Text type="primary">{activeSession?.name || "新会话"}</Text> },
          ]}
        />

        <div style={{ flex: 1 }} />

        <Button
          icon={<ExportOutlined />}
          onClick={handleOpenPenpot}
          disabled={!penpotWorkspaceUrl}
        >
          Open in Penpot
        </Button>

        <Avatar
          style={{
            background: "linear-gradient(135deg, #1677ff, #00A3FF)",
          }}
          icon={<UserOutlined />}
        />
      </Header>

      <Splitter style={{ height: "calc(100vh - 52px)" }}>
        <Splitter.Panel defaultSize={380} min={280} max={500}>
          <div style={{
            height: "100%",
            background: "#fff",
            borderRight: "1px solid #E7E7E7",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}>
            <div style={{
              padding: "12px 14px",
              borderBottom: "1px solid #F0F0F0",
              background: "#FAFAFA",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                <Text strong style={{ fontSize: "11px", letterSpacing: "0.5px", textTransform: "uppercase", color: "#888" }}>
                  当前会话
                </Text>
                <Button
                  type="primary"
                  ghost
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={handleNewSession}
                >
                  新建会话
                </Button>
              </div>

              <Space direction="vertical" style={{ width: "100%" }}>
                {sessions.map((session) => (
                  <Button
                    key={session.id}
                    type={session.id === activeSessionId ? "primary" : "text"}
                    block
                    onClick={() => setActiveSessionId(session.id)}
                    style={{
                      justifyContent: "flex-start",
                      textAlign: "left",
                    }}
                  >
                    <Space>
                      <ThunderboltOutlined />
                      <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {session.name}
                      </span>
                      {session.messages?.length > 0 && (
                        <Text type="secondary" style={{ fontSize: "10px" }}>
                          {session.messages.length}
                        </Text>
                      )}
                    </Space>
                  </Button>
                ))}
              </Space>
            </div>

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
                              flexDirection: isAssistant ? "row" : "row-reverse",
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

            {hasMessages && isGenerating && (
              <div style={{ padding: "12px 14px", borderTop: "1px solid #F0F0F0" }}>
                <Think loading={isGenerating} onCancel={handleStop} />
              </div>
            )}

            <div style={{
              padding: "12px 14px",
              borderTop: "1px solid #F0F0F0",
              background: "#fff",
            }}>
              <Sender
                value={inputValue}
                onChange={setInputValue}
                onSubmit={handleSend}
                loading={isGenerating}
                placeholder="描述您想要的产品设计，AI 将为您生成原型图...（Enter 发送，Shift+Enter 换行）"
              />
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
                  <iframe
                    src={penpotWorkspaceUrl}
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "none",
                      display: "block",
                    }}
                    title={`${project.name} Penpot 原型预览`}
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox allow-downloads"
                  />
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

      {!hasMessages && (
        <div style={{ 
          position: "absolute", 
          bottom: "100px", 
          left: "20px", 
          right: "420px",
          zIndex: 50
        }}>
          <Prompts
            items={SUGGESTIONS.map((text) => ({ text }))}
            onItemClick={({ text }) => handleSuggestionClick(text)}
          />
        </div>
      )}
    </Layout>
  );
}
