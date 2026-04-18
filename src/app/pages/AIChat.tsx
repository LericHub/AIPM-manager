import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  ChevronRight,
  Sparkles,
  Plus,
  Send,
  Paperclip,
  Square,
  MessageSquare,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import logo from "../../imports/logo.png";
import { api, type Project as ApiProject, type Session, type ChatMessage } from "../api/client";

const AI_RESPONSES = [
  "好的，我正在根据您的需求生成原型设计...\n\n已更新页面布局，请在右侧预览区查看效果。如需调整，请告诉我具体的修改意见。",
  "明白您的想法！我为这个区域做了以下优化：\n\n- **视觉层次** — 加强了标题与正文的对比\n- **交互反馈** — 增加了 hover 和 active 状态\n- **间距规范** — 统一了内外边距为 8 的倍数\n\n已更新到预览区，请查看 ✨",
  "根据您的描述，我建议采用以下方案：\n\n1. 将操作按钮移至右上角，减少视觉干扰\n2. 使用卡片式布局来区分不同内容区块\n3. 添加空状态设计，提升产品完整性\n\n正在生成更新...",
  "这个需求很好！我参考了 TDesign 规范做了优化：\n\n- 主色调：#0052D9（品牌蓝）\n- 字号体系：12/14/16/20/28px\n- 圆角：4px（小）/ 6px（中）/ 8px（大）\n\n设计稿已更新，可在右侧查看效果。",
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
  const [sessionListExpanded, setSessionListExpanded] = useState(true);
  const leftPanelWidth = 380;
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  useEffect(() => {
    if (activeSession?.messages) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeSession?.messages]);

  const handleSend = () => {
    if (!inputValue.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId ? { ...s, messages: [...s.messages, userMsg] } : s
      )
    );
    setInputValue("");
    setIsGenerating(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    const aiResponse = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
    let charIndex = 0;
    const aiMsg: ChatMessage = {
      id: `msg-${Date.now() + 1}`,
      role: "assistant",
      content: "",
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId ? { ...s, messages: [...s.messages, aiMsg] } : s
      )
    );

    const streamInterval = setInterval(() => {
      charIndex += Math.floor(Math.random() * 4) + 2;
      const chunk = aiResponse.slice(0, charIndex);

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === aiMsg.id ? { ...m, content: chunk } : m
                ),
              }
            : s
        )
      );

      if (charIndex >= aiResponse.length) {
        clearInterval(streamInterval);
        setIsGenerating(false);
      }
    }, 30);

    abortRef.current = streamInterval;
  };

  const handleStop = () => {
    if (abortRef.current) {
      clearInterval(abortRef.current);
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

  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F3F3F3",
        }}
      >
        <div style={{ fontSize: "16px", color: "#888" }}>加载中...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F3F3F3",
        }}
      >
        <div style={{ fontSize: "16px", color: "#E34D59" }}>项目不存在</div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#F3F3F3",
        fontFamily: "PingFang SC, Microsoft YaHei, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* ===== HEADER ===== */}
      <header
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
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <img src={logo} alt="Logo" style={{ height: "26px", width: "auto", display: "block" }} />
        </div>

        <div style={{ width: "1px", height: "20px", background: "#E7E7E7" }} />

        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button
            onClick={() => navigate("/")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              border: "none",
              background: "transparent",
              color: "#888",
              fontSize: "13px",
              cursor: "pointer",
              padding: "4px 6px",
              borderRadius: "4px",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#F5F5F5"; e.currentTarget.style.color = "#242424"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#888"; }}
          >
            <ArrowLeft size={13} />
            项目列表
          </button>
          <ChevronRight size={13} color="#C5C5C5" />
          <span style={{ fontSize: "13px", color: "#242424", fontWeight: 500 }}>{project.name}</span>
          <ChevronRight size={13} color="#C5C5C5" />
          <span
            style={{
              fontSize: "12px",
              color: "#0052D9",
              background: "#E8F3FF",
              padding: "2px 8px",
              borderRadius: "4px",
              fontWeight: 500,
            }}
          >
            {activeSession?.name || "新会话"}
          </span>
        </div>

        <div style={{ flex: 1 }} />

        {/* Avatar */}
        <div
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #0052D9, #00A3FF)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: "12px",
            fontWeight: 600,
          }}
        >
          设
        </div>
      </header>

      {/* ===== BODY ===== */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* ===== LEFT: CHAT PANEL ===== */}
        <aside
          style={{
            width: `${leftPanelWidth}px`,
            flexShrink: 0,
            background: "#fff",
            borderRight: "1px solid #E7E7E7",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Session State Area */}
          <div
            style={{
              padding: "12px 14px",
              borderBottom: "1px solid #F0F0F0",
              background: "#FAFAFA",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sessionListExpanded ? "8px" : "0" }}>
              <button
                onClick={() => setSessionListExpanded((v) => !v)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  border: "none",
                  background: "transparent",
                  color: "#888",
                  fontSize: "11px",
                  fontWeight: 500,
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  padding: "2px 0",
                }}
              >
                {sessionListExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                当前会话
              </button>
              <button
                onClick={handleNewSession}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                  border: "1px solid #E7E7E7",
                  background: "#fff",
                  color: "#0052D9",
                  fontSize: "12px",
                  padding: "3px 8px",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: 500,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#E8F3FF"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; }}
              >
                <Plus size={12} />
                新建会话
              </button>
            </div>

            {/* Session List */}
            {sessionListExpanded && (
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                {sessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => setActiveSessionId(session.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "7px 10px",
                      border: "none",
                      borderRadius: "6px",
                      background: session.id === activeSessionId ? "#E8F3FF" : "transparent",
                      color: session.id === activeSessionId ? "#0052D9" : "#4A4A4A",
                      fontSize: "13px",
                      cursor: "pointer",
                      textAlign: "left",
                      width: "100%",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => { if (session.id !== activeSessionId) e.currentTarget.style.background = "#F5F5F5"; }}
                    onMouseLeave={(e) => { if (session.id !== activeSessionId) e.currentTarget.style.background = "transparent"; }}
                  >
                    <MessageSquare size={13} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                      {session.name}
                    </span>
                    {session.messages.length > 0 && (
                      <span
                        style={{
                          fontSize: "10px",
                          color: "#888",
                          background: "#F0F0F0",
                          padding: "1px 5px",
                          borderRadius: "8px",
                          flexShrink: 0,
                        }}
                      >
                        {session.messages.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Messages Area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px 14px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            {activeSession.messages.length === 0 ? (
              <EmptyChat onSuggestion={(text) => setInputValue(text)} />
            ) : (
              activeSession.messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isStreaming={
                    isGenerating &&
                    msg === activeSession.messages[activeSession.messages.length - 1] &&
                    msg.role === "assistant"
                  }
                />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div
            style={{
              padding: "12px 14px",
              borderTop: "1px solid #F0F0F0",
              background: "#fff",
            }}
          >
            <div
              style={{
                border: "1px solid #E7E7E7",
                borderRadius: "10px",
                overflow: "hidden",
                transition: "border-color 0.2s",
                background: "#fff",
              }}
              onFocusCapture={(e) => { e.currentTarget.style.borderColor = "#0052D9"; }}
              onBlurCapture={(e) => { e.currentTarget.style.borderColor = "#E7E7E7"; }}
            >
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="描述您想要的产品设计，AI 将为您生成原型图...（Enter 发送，Shift+Enter 换行）"
                style={{
                  width: "100%",
                  minHeight: "72px",
                  maxHeight: "160px",
                  border: "none",
                  outline: "none",
                  resize: "none",
                  padding: "12px 12px 8px",
                  fontSize: "13px",
                  color: "#242424",
                  lineHeight: "1.6",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  background: "transparent",
                }}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "6px 10px",
                  gap: "6px",
                  background: "#FAFAFA",
                  borderTop: "1px solid #F0F0F0",
                }}
              >
                {/* Attachment */}
                <button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "30px",
                    height: "30px",
                    border: "1px solid #E7E7E7",
                    borderRadius: "6px",
                    background: "#fff",
                    color: "#888",
                    cursor: "pointer",
                  }}
                  title="添加附件"
                  onMouseEnter={(e) => { e.currentTarget.style.color = "#0052D9"; e.currentTarget.style.borderColor = "#0052D9"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "#888"; e.currentTarget.style.borderColor = "#E7E7E7"; }}
                >
                  <Paperclip size={14} />
                </button>

                <div style={{ flex: 1 }} />

                {inputValue.length > 0 && (
                  <span style={{ fontSize: "11px", color: "#C5C5C5" }}>
                    {inputValue.length} 字
                  </span>
                )}

                {/* Send / Stop */}
                {isGenerating ? (
                  <button
                    onClick={handleStop}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      background: "#FFF0ED",
                      color: "#E34D59",
                      border: "1px solid #F9C2C7",
                      borderRadius: "6px",
                      padding: "6px 14px",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    <Square size={12} fill="#E34D59" />
                    停止
                  </button>
                ) : (
                  <button
                    onClick={handleSend}
                    disabled={!inputValue.trim()}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      background: inputValue.trim() ? "#0052D9" : "#E7E7E7",
                      color: inputValue.trim() ? "#fff" : "#C5C5C5",
                      border: "none",
                      borderRadius: "6px",
                      padding: "6px 14px",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: inputValue.trim() ? "pointer" : "not-allowed",
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) => { if (inputValue.trim()) e.currentTarget.style.background = "#003FAD"; }}
                    onMouseLeave={(e) => { if (inputValue.trim()) e.currentTarget.style.background = "#0052D9"; }}
                  >
                    <Send size={13} />
                    发送
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* ===== RIGHT: PREVIEW PANEL ===== */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "#EBEBEB" }}>
          {/* Preview Toolbar */}
          <div
            style={{
              height: "48px",
              background: "#fff",
              borderBottom: "1px solid #E7E7E7",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: "13px", fontWeight: 500, color: "#4A4A4A" }}>预览区</span>
          </div>

          {/* iframe Container */}
          <div
            style={{
              flex: 1,
              overflow: "hidden",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              padding: "24px",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "10px",
                overflow: "hidden",
                boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
                background: "#fff",
                border: "1px solid #E7E7E7",
              }}
            >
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
        </main>
      </div>
    </div>
  );
}

function MessageBubble({ message, isStreaming }: { message: ChatMessage; isStreaming: boolean }) {
  const isUser = message.role === "user";

  const renderContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <span key={i}>
          {parts.map((part, j) => (j % 2 === 1 ? <strong key={j}>{part}</strong> : part))}
          {i < lines.length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: isUser ? "row-reverse" : "row", gap: "8px", alignItems: "flex-start" }}>
      {!isUser && (
        <div
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #0052D9 0%, #00A3FF 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            marginTop: "2px",
          }}
        >
          <Sparkles size={14} color="#fff" />
        </div>
      )}

      <div style={{ maxWidth: "85%", display: "flex", flexDirection: "column", gap: "4px", alignItems: isUser ? "flex-end" : "flex-start" }}>
        {!isUser && (
          <span style={{ fontSize: "11px", color: "#888", paddingLeft: "2px" }}>AI 助手 · {message.timestamp}</span>
        )}

        <div
          style={{
            padding: isUser ? "9px 12px" : "10px 14px",
            borderRadius: isUser ? "14px 14px 4px 14px" : "4px 14px 14px 14px",
            background: isUser ? "#0052D9" : "#F5F7FA",
            color: isUser ? "#fff" : "#242424",
            fontSize: "13px",
            lineHeight: "1.65",
            boxShadow: isUser ? "0 2px 8px rgba(0,82,217,0.25)" : "0 1px 4px rgba(0,0,0,0.06)",
          }}
        >
          {renderContent(message.content)}
          {isStreaming && (
            <span
              style={{
                display: "inline-block",
                width: "2px",
                height: "14px",
                background: "#0052D9",
                marginLeft: "2px",
                animation: "blink 0.8s step-end infinite",
                verticalAlign: "middle",
              }}
            />
          )}
        </div>

        {isUser && (
          <span style={{ fontSize: "11px", color: "#888", paddingRight: "2px" }}>{message.timestamp}</span>
        )}
      </div>

      {isUser && (
        <div
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #0052D9, #00A3FF)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: "11px",
            fontWeight: 600,
            flexShrink: 0,
            marginTop: "2px",
          }}
        >
          设
        </div>
      )}
    </div>
  );
}

function EmptyChat({ onSuggestion }: { onSuggestion: (text: string) => void }) {
  const suggestions = [
    "帮我设计一个电商 App 首页，包含 Banner、分类和推荐商品",
    "创建一个登录/注册页面，风格简洁现代",
    "设计一个数据看板页面，展示销售额和用户增长",
    "帮我优化当前页面的用户体验和视觉层次",
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: "24px", gap: "16px" }}>
      <div
        style={{
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #0052D9 0%, #00A3FF 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Sparkles size={24} color="#fff" />
      </div>
      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: "15px", fontWeight: 600, color: "#242424", margin: "0 0 6px" }}>
          AI 原型设计助手
        </p>
        <p style={{ fontSize: "12px", color: "#888", margin: 0, lineHeight: "1.6" }}>
          描述您的产品需求，AI 将实时生成原型图
        </p>
      </div>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "6px" }}>
        {suggestions.map((s, i) => (
          <button
            key={i}
            onClick={() => onSuggestion(s)}
            style={{
              border: "1px solid #E7E7E7",
              borderRadius: "8px",
              padding: "10px 12px",
              background: "#FAFAFA",
              color: "#4A4A4A",
              fontSize: "12px",
              textAlign: "left",
              cursor: "pointer",
              lineHeight: "1.5",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#E8F3FF"; e.currentTarget.style.borderColor = "#0052D9"; e.currentTarget.style.color = "#0052D9"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#FAFAFA"; e.currentTarget.style.borderColor = "#E7E7E7"; e.currentTarget.style.color = "#4A4A4A"; }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}