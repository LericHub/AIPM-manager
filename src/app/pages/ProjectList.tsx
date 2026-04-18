import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Plus,
  Search,
  Clock,
  MoreHorizontal,
  ChevronDown,
} from "lucide-react";
import logo from "../../imports/logo.png";
import { api, type Project as ApiProject } from "../api/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

interface AdaptedProject extends ApiProject {
  thumbnail: string;
  owner: string;
  nodeCount?: number;
}

const thumbnailOptions: Array<{ bg: string; accent: string; icon: string; key: string }> = [
  { key: "ecommerce", bg: "#E8F3FF", accent: "#0052D9", icon: "🛍️" },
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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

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
      setCreateError(null);
      const newProject = await api.projects.create(newProjectName.trim());
      setDialogOpen(false);
      setNewProjectName("");
      setProjects([adaptProject(newProject), ...projects]);
      navigate(`/project/${newProject.id}`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "创建失败");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F3F3F3" }}>
        <div style={{ fontSize: "16px", color: "#888" }}>加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F3F3F3" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "16px", color: "#E34D59", marginBottom: "16px" }}>
            错误: {error}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              background: "#0052D9",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              padding: "8px 16px",
              cursor: "pointer",
            }}
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#F3F3F3", fontFamily: "PingFang SC, Microsoft YaHei, sans-serif" }}>
      {/* Top Navigation */}
      <header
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

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #0052D9, #00A3FF)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            设
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px 24px" }}>
        {/* Page Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
          <div>
            <h1 style={{ fontSize: "22px", fontWeight: 600, color: "#242424", margin: 0 }}>
              我的项目
            </h1>
            <p style={{ fontSize: "13px", color: "#888", marginTop: "4px" }}>
              共 {projects.length} 个项目
            </p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "#0052D9",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 16px",
                  fontSize: "14px",
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#003FAD")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#0052D9")}
              >
                <Plus size={16} />
                新建项目
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>新建项目</DialogTitle>
                <DialogDescription>
                  输入项目名称，系统将自动创建工作区、OpenCode 项目和 Penpot 文件。
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label htmlFor="project-name" className="text-sm font-medium">
                    项目名称
                  </label>
                  <Input
                    id="project-name"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="请输入项目名称"
                    disabled={creating}
                  />
                </div>
                {createError && (
                  <div className="text-sm text-red-500">{createError}</div>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    setNewProjectName("");
                    setCreateError(null);
                  }}
                  disabled={creating}
                >
                  取消
                </Button>
                <Button
                  onClick={handleCreateProject}
                  disabled={!newProjectName.trim() || creating}
                  style={{ background: "#0052D9" }}
                >
                  {creating ? "创建中..." : "创建"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Toolbar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "20px",
            background: "#fff",
            borderRadius: "8px",
            padding: "12px 16px",
            border: "1px solid #E7E7E7",
          }}
        >
          {/* Search */}
          <div style={{ position: "relative", flex: 1, maxWidth: "320px" }}>
            <Search size={15} color="#888" style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="搜索项目名称..."
              style={{
                width: "100%",
                height: "34px",
                border: "1px solid #E7E7E7",
                borderRadius: "6px",
                paddingLeft: "32px",
                paddingRight: "12px",
                fontSize: "13px",
                color: "#242424",
                background: "#F9F9F9",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "#0052D9"; e.currentTarget.style.background = "#fff"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "#E7E7E7"; e.currentTarget.style.background = "#F9F9F9"; }}
            />
          </div>

          <div style={{ flex: 1 }} />

          {/* Sort */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setSortOpen(!sortOpen)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                border: "1px solid #E7E7E7",
                borderRadius: "6px",
                padding: "6px 12px",
                background: "#fff",
                color: "#4A4A4A",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              最近编辑
              <ChevronDown size={13} />
            </button>
          </div>
        </div>

        {/* Project Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "16px",
          }}
        >
          {filtered.map((project) => {
            const colors = getThumbnailColors(project.thumbnail);
            return (
              <ProjectCard
                key={project.id}
                project={project}
                colors={colors}
                onClick={() => navigate(`/project/${project.id}`)}
              />
            );
          })}
        </div>
      </main>
    </div>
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
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setMenuOpen(false); }}
      style={{
        background: "#fff",
        borderRadius: "10px",
        border: `1px solid ${hovered ? colors.accent + "60" : "#E7E7E7"}`,
        overflow: "hidden",
        cursor: "pointer",
        transition: "all 0.2s",
        boxShadow: hovered ? `0 4px 16px ${colors.accent}20` : "0 1px 4px rgba(0,0,0,0.04)",
      }}
    >
      {/* Thumbnail */}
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

        {/* Mock wireframe overlay */}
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

        {/* Hover overlay */}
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
            <button
              onClick={(e) => { e.stopPropagation(); onClick(); }}
              style={{
                background: colors.accent,
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "8px 20px",
                fontSize: "13px",
                fontWeight: 500,
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              }}
            >
              打开项目
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3
              style={{
                fontSize: "14px",
                fontWeight: 600,
                color: "#242424",
                margin: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {project.name}
            </h3>
            <p
              style={{
                fontSize: "12px",
                color: "#888",
                margin: "4px 0 0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {project.description}
            </p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
            style={{
              border: "none",
              background: "transparent",
              color: "#888",
              cursor: "pointer",
              padding: "2px",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              opacity: hovered ? 1 : 0,
              transition: "opacity 0.2s",
            }}
          >
            <MoreHorizontal size={16} />
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "12px" }}>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "11px",
              color: "#888",
            }}
          >
            <Clock size={11} />
            {formatDate(project.updatedAt)}
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "11px",
              color: "#888",
            }}
          >
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 6a5 5 0 0 1 10 0H3Z" fill="#888"/>
            </svg>
            {project.owner}
          </span>
        </div>
      </div>
    </div>
  );
}

