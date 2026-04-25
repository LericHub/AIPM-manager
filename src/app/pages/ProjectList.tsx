import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  PlusOutlined,
  SearchOutlined,
  ClockCircleOutlined,
  MoreOutlined,
  DownOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Layout,
  Card,
  List,
  Input,
  Button,
  Modal,
  Typography,
  Space,
  Avatar,
  Spin,
  Result,
  message,
} from "antd";
import logo from "../../imports/logo.png";
import { api, type Project as ApiProject } from "../api/client";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

interface AdaptedProject extends ApiProject {
  thumbnail: string;
  owner: string;
  nodeCount?: number;
}

const thumbnailOptions: Array<{ bg: string; accent: string; icon: string; key: string }> = [
  { key: "ecommerce", bg: "#E8F3FF", accent: "#1677ff", icon: "🛍️" },
  { key: "dashboard", bg: "#F0F9EB", accent: "#00A870", icon: "📊" },
  { key: "social", bg: "#FEF3E2", accent: "#ED7B2F", icon: "💬" },
  { key: "education", bg: "#F4E8FF", accent: "#8B5CF6", icon: "📚" },
  { key: "iot", bg: "#E2F5FB", accent: "#0594FA", icon: "🏠" },
  { key: "finance", bg: "#FFF1E8", accent: "#E37318", icon: "💰" },
];

function adaptProject(project: ApiProject): AdaptedProject {
  const hash = Array.from(project.id).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const thumbnail = thumbnailOptions[hash % thumbnailOptions.length];
  
  return {
    ...project,
    thumbnail: thumbnail.key,
    owner: "当前用户",
  };
}

function getThumbnailColors(thumbnailKey: string) {
  const found = thumbnailOptions.find(t => t.key === thumbnailKey);
  return found || thumbnailOptions[0];
}

function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return "刚刚";
    if (diffMins < 60) return `${diffMins} 分钟前`;
    if (diffHours < 24) return `${diffHours} 小时前`;
    if (diffDays < 7) return `${diffDays} 天前`;
    
    return date.toLocaleDateString("zh-CN");
  } catch {
    return dateString;
  }
}

export function ProjectList() {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [sortOpen, setSortOpen] = useState(false);
  const [projects, setProjects] = useState<AdaptedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function loadProjects() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.projects.list();
        setProjects(data.map(adaptProject));
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载失败");
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, []);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;
    
    try {
      setCreating(true);
      const newProject = await api.projects.create(newProjectName.trim());
      setModalOpen(false);
      setNewProjectName("");
      setProjects([adaptProject(newProject), ...projects]);
      navigate(`/project/${newProject.id}`);
    } catch (err) {
      console.error("创建失败", err);
      message.error(`创建项目失败: ${err instanceof Error ? err.message : "未知错误"}`);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: "100vh", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        background: "#F3F3F3" 
      }}>
        <Spin size="large" description="加载中..." />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        minHeight: "100vh", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        background: "#F3F3F3" 
      }}>
        <Result
          status="error"
          title="错误"
          subTitle={error}
          extra={[
            <Button type="primary" key="console" onClick={() => window.location.reload()}>
              重试
            </Button>,
          ]}
        />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh", background: "#F3F3F3" }}>
      <Header
        style={{
          background: "#fff",
          borderBottom: "1px solid #E7E7E7",
          height: "56px",
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
          <img src={logo} alt="Logo" style={{ height: "28px", width: "auto", display: "block" }} />
        </div>

        <Space>
          <Avatar
            style={{
              background: "linear-gradient(135deg, #1677ff, #00A3FF)",
            }}
            icon={<UserOutlined />}
          />
        </Space>
      </Header>

      <Content style={{ width: "100%", padding: "32px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>我的项目</Title>
            <Text type="secondary" style={{ marginTop: "4px" }}>
              共 {projects.length} 个项目
            </Text>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalOpen(true)}
          >
            新建项目
          </Button>
        </div>

        <Card style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Input
              placeholder="搜索项目名称..."
              prefix={<SearchOutlined />}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{ maxWidth: "320px" }}
            />
            <div style={{ flex: 1 }} />
            <Button onClick={() => setSortOpen(!sortOpen)}>
              最近编辑 <DownOutlined />
            </Button>
          </div>
        </Card>

        <List
          grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 3, xl: 4 }}
          dataSource={filtered}
          renderItem={(project) => {
            const colors = getThumbnailColors(project.thumbnail);
            return (
              <List.Item>
                <ProjectCard
                  project={project}
                  colors={colors}
                  onClick={() => navigate(`/project/${project.id}`)}
                />
              </List.Item>
            );
          }}
        />
      </Content>

      <Modal
        title="新建项目"
        open={modalOpen}
        onOk={handleCreateProject}
        onCancel={() => {
          setModalOpen(false);
          setNewProjectName("");
        }}
        confirmLoading={creating}
        okText="创建"
        cancelText="取消"
      >
        <p>输入项目名称，系统将自动创建工作区、OpenCode 项目和 Penpot 文件。</p>
        <Input
          placeholder="请输入项目名称"
          value={newProjectName}
          onChange={(e) => setNewProjectName(e.target.value)}
          disabled={creating}
        />
      </Modal>
    </Layout>
  );
}

function ProjectCard({
  project,
  colors,
  onClick,
}: {
  project: AdaptedProject;
  colors: { bg: string; accent: string; icon: string };
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <Card
      hoverable
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        borderRadius: "10px",
        border: `1px solid ${hovered ? colors.accent + "60" : "#E7E7E7"}`,
        boxShadow: hovered ? `0 4px 16px ${colors.accent}20` : "0 1px 4px rgba(0,0,0,0.04)",
      }}
      cover={
        <div
          style={{
            height: "160px",
            background: colors.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <span style={{ fontSize: "48px" }}>{colors.icon}</span>
          
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              padding: "20px",
              opacity: 0.15,
            }}
          >
            <div style={{ height: "20px", background: colors.accent, borderRadius: "3px", width: "60%" }} />
            <div style={{ height: "10px", background: colors.accent, borderRadius: "3px", width: "90%" }} />
            <div style={{ height: "10px", background: colors.accent, borderRadius: "3px", width: "75%" }} />
            <div style={{ display: "flex", gap: "6px", marginTop: "4px" }}>
              <div style={{ height: "40px", background: colors.accent, borderRadius: "4px", flex: 1 }} />
              <div style={{ height: "40px", background: colors.accent, borderRadius: "4px", flex: 1 }} />
              <div style={{ height: "40px", background: colors.accent, borderRadius: "4px", flex: 1 }} />
            </div>
          </div>

          {hovered && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(0,0,0,0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Button type="primary" size="large" style={{ background: colors.accent }}>
                打开项目
              </Button>
            </div>
          )}
        </div>
      }
        actions={[
          <Space key="meta" style={{ width: "100%", justifyContent: "space-between", padding: "0 16px" }}>
            <Space>
              <ClockCircleOutlined style={{ color: "#888" }} />
              <Text type="secondary" style={{ fontSize: "12px" }}>
                {formatDate(project.updatedAt)}
              </Text>
            </Space>
            <Space>
              <UserOutlined style={{ color: "#888" }} />
              <Text type="secondary" style={{ fontSize: "12px" }}>
                {project.owner}
              </Text>
            </Space>
          </Space>,
        ]}
    >
      <Card.Meta
        title={project.name}
        description={
          <Text type="secondary" ellipsis={{ rows: 1 }}>
            {project.description}
          </Text>
        }
      />
    </Card>
  );
}
