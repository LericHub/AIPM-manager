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
} from "antd";
import {
  ArrowLeftOutlined,
  SparklesOutlined,
  UserOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  Bubble,
  Welcome,
  Sender,
  Think,
  Prompts,
} from "@ant-design/x";
import logo from "../../imports/logo.png";
import { api, type Project as ApiProject, type Session, type ChatMessage, type SSEEvent } from "../api/client";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const SUGGESTIONS = [
  "帮我设计一个电商 App 首页，包含 Banner、分类和推荐商品",
  "创建一个登录/注册页面，风格简洁现代",
  "设计一个数据看板页面，展示销售额和用户增长",
  "帮我优化当前页面的用户体验和视觉层次",
];

interface SessionWithMessages extends Session {
  messages?: ChatMessage[];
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
  const eventSourceRef = useRef<(() => void) | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  const subscribeToSSE = useCallback((sessionId: string) => {
    if (eventSourceRef.current) {
      eventSourceRef.current();
    }

    const unsubscribe = api.sessions.subscribeToEvents(sessionId, (event: SSEEvent) => {
      switch (event.type) {
        case "message_delta":
          setCurrentAIMessageId((prevMsgId) => {
            if (prevMsgId) {
              setSessions((prevSessions) =>
                prevSessions.map((s) => {
                  if (s.id === activeSessionId) {
                    return {
                      ...s,
                      messages: (s.messages || []).map((m) => {
                        if (m.id === prevMsgId) {
                          return {
                            ...m,
                            content: m.content + (event.data.delta as string || ""),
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
          setIsGenerating(status === "running");
          if (status === "idle") {
            setCurrentAIMessageId(null);
          }
          break;

        case "tool_call":
          message.info(`AI 正在调用工具: ${event.data.toolName}`);
          break;

        case "tool_result":
          message.success(`工具 ${event.data.toolName} 执行完成`);
          break;

        case "error":
          message.error(`错误: ${event.data.message || "未知错误"}`);
          break;
      }
    });

    eventSourceRef.current = unsubscribe;
    return unsubscribe;
  }, [activeSessionId]);

  const loadSessionMessages = useCallback(async (sessionId: string) => {
    try {
      const messages = await api.sessions.getMessages(sessionId);
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, messages } : s))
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
        setProject(projectData);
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

    setInputValue("");
    setIsGenerating(true);

    try {
      const userMessage = await api.sessions.sendMessage(activeSessionId, value.trim());
      const aiMessage: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sessionId: activeSessionId,
        role: "assistant",
        content: "",
        timestamp: new Date().toISOString(),
      };

      setCurrentAIMessageId(aiMessage.id);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, messages: [...(s.messages || []), userMessage, aiMessage] }
            : s
        )
      );
    } catch (error) {
      console.error("Failed to send message:", error);
      message.error("发送消息失败");
      setIsGenerating(false);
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
        <Spin size="large" tip="加载中..." />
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

  const bubbleItems = messages.map((msg) => ({
    key: msg.id,
    role: msg.role,
    content: msg.content,
    loading: isGenerating && msg.id === currentAIMessageId,
  }));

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
                      <SparklesOutlined />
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
                <Bubble.List
                  items={bubbleItems}
                  variant="filled"
                  style={{ gap: "16px" }}
                />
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
              <Text strong>预览区</Text>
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
                <iframe
                  src="https://petpon.io"
                  style={{
                    width: "100%",
                    height: "100%",
                    border: "none",
                    display: "block",
                  }}
                  title="Petpon 原型预览"
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                />
              </div>
            </div>
          </div>
        </Splitter.Panel>
      </Splitter>

      {!hasMessages && (
        <div style={{ position: "absolute", bottom: "100px", left: "20px", right: "420px" }}>
          <Prompts
            items={SUGGESTIONS.map((text) => ({ text }))}
            onItemClick={({ text }) => handleSuggestionClick(text)}
          />
        </div>
      )}
    </Layout>
  );
}
