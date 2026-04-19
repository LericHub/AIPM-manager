import { useState, useEffect } from "react";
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
import { api, type Project as ApiProject, type Session, type ChatMessage } from "../api/client";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const AI_RESPONSES = [
  "好的，我正在根据您的需求生成原型设计...\n\n已更新页面布局，请在右侧预览区查看效果。如需调整，请告诉我具体的修改意见。",
  "明白您的想法！我为这个区域做了以下优化：\n\n- **视觉层次** — 加强了标题与正文的对比\n- **交互反馈** — 增加了 hover 和 active 状态\n- **间距规范** — 统一了内外边距为 8 的倍数\n\n已更新到预览区，请查看 ✨",
  "根据您的描述，我建议采用以下方案：\n\n1. 将操作按钮移至右上角，减少视觉干扰\n2. 使用卡片式布局来区分不同内容区块\n3. 添加空状态指导，提升产品完整性\n\n正在生成更新...",
  "这个需求很好！我参考了 Ant Design 规范做了优化：\n\n- 主色调：#1677ff（蚂蚁蓝）\n- 字号体系：12/14/16/20/28px\n- 圆角：4px（小）/ 6px（中）/ 8px（大）\n\n设计稿已更新，可在右侧查看效果。",
];

const SUGGESTIONS = [
  "帮我设计一个电商 App 首页，包含 Banner、分类和推荐商品",
  "创建一个登录/注册页面，风格简洁现代",
  "设计一个数据看板页面，展示销售额和用户增长",
  "帮我优化当前页面的用户体验和视觉层次",
];

export function AIChat() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<ApiProject | null>(null);
  const [loading, setLoading] = useState(true);

  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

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
        setSessions(sessionsData);
        if (sessionsData.length > 0) {
          setActiveSessionId(sessionsData[0].id);
        }
      } catch (error) {
        console.error("Failed to load project:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [projectId]);

  const handleSend = async (value: string) => {
    if (!value.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: value.trim(),
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId ? { ...s, messages: [...(s.messages || []), userMsg] } : s
      )
    );

    setInputValue("");
    setIsGenerating(true);

    const aiResponse = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
    const aiMsg: ChatMessage = {
      id: `msg-${Date.now() + 1}`,
      role: "assistant",
      content: "",
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId ? { ...s, messages: [...(s.messages || []), aiMsg] } : s
      )
    );

    let charIndex = 0;
    const controller = new AbortController();
    setAbortController(controller);

    const streamInterval = setInterval(() => {
      if (controller.signal.aborted) {
        clearInterval(streamInterval);
        return;
      }

      charIndex += Math.floor(Math.random() * 4) + 2;
      const chunk = aiResponse.slice(0, charIndex);

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                messages: (s.messages || []).map((m) =>
                  m.id === aiMsg.id ? { ...m, content: chunk } : m
                ),
              }
            : s
        )
      );

      if (charIndex >= aiResponse.length) {
        clearInterval(streamInterval);
        setIsGenerating(false);
        setAbortController(null);
      }
    }, 30);
  };

  const handleStop = () => {
    if (abortController) {
      abortController.abort();
    }
    setIsGenerating(false);
  };

  const handleNewSession = () => {
    const newSession: Session = {
      id: `session-${Date.now()}`,
      name: `新会话 ${sessions.length + 1}`,
      messages: [],
      createdAt: new Date().toISOString().split("T")[0],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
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
    loading: isGenerating && msg.id === messages[messages.length - 1]?.id && msg.role === "assistant",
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
