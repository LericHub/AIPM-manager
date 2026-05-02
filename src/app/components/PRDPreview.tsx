import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Layout, Result, Space, Spin, Splitter, Tag, Typography, message } from "antd";
import { SaveOutlined, ReloadOutlined } from "@ant-design/icons";
import { MarkdownEditor } from "@ant-design/md-editor";
import { ApiError, api } from "../api/client";
import { FileTree } from "./FileTree";

const { Content } = Layout;
const { Text } = Typography;

type PRDPreviewProps = {
  projectId: string;
  initialFile?: string | null;
};

function getFileExtension(filePath: string | null) {
  if (!filePath) {
    return null;
  }

  if (filePath.endsWith(".md")) {
    return ".md";
  }

  if (filePath.endsWith(".html")) {
    return ".html";
  }

  if (filePath.endsWith(".json")) {
    return ".json";
  }

  return "unsupported";
}

function formatJsonForPreview(content: string) {
  try {
    return JSON.stringify(JSON.parse(content), null, 2);
  } catch {
    return content;
  }
}

function isPreviewableFilePath(filePath: string) {
  return filePath.endsWith(".md") || filePath.endsWith(".html") || filePath.endsWith(".json");
}

export function PRDPreview({ projectId, initialFile = null }: PRDPreviewProps) {
  const [currentFile, setCurrentFile] = useState<string | null>(initialFile);
  const [fileContent, setFileContent] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);
  const [treeRefreshKey, setTreeRefreshKey] = useState(0);
  const pendingFileRef = useRef<string | null>(null);
  const originalContentRef = useRef("");

  const fileType = useMemo(() => getFileExtension(currentFile), [currentFile]);

  const openFile = useCallback(async (filePath: string) => {
    if (!isPreviewableFilePath(filePath)) {
      setCurrentFile(filePath);
      setFileContent("");
      originalContentRef.current = "";
      setContentError(null);
      setIsDirty(false);
      setIsLoadingContent(false);
      return;
    }

    setIsLoadingContent(true);
    setContentError(null);

    try {
      const response = await api.files.getContent(projectId, filePath);
      setCurrentFile(filePath);
      setFileContent(response.content);
      originalContentRef.current = response.content;
      setIsDirty(false);
    } catch (loadError) {
      console.error("Failed to load file content:", loadError);
      const errorMessage =
        loadError instanceof ApiError || loadError instanceof Error
          ? loadError.message
          : "加载文件内容失败";
      setContentError(errorMessage);
      setCurrentFile(filePath);
      setFileContent("");
      originalContentRef.current = "";
      setIsDirty(false);
    } finally {
      setIsLoadingContent(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (!initialFile || initialFile === currentFile) {
      return;
    }

    void openFile(initialFile);
  }, [currentFile, initialFile, openFile]);

  const handleSelectFile = useCallback((filePath: string) => {
    if (filePath === currentFile) {
      return;
    }

    if (isDirty) {
      pendingFileRef.current = filePath;
      const shouldDiscard = window.confirm("当前文档有未保存的修改，确定切换文件并丢弃这些修改吗？");
      if (!shouldDiscard) {
        pendingFileRef.current = null;
        return;
      }
    }

    pendingFileRef.current = null;
    void openFile(filePath);
  }, [currentFile, isDirty, openFile]);

  const handleSave = useCallback(async () => {
    if (!currentFile || fileType !== ".md") {
      return;
    }

    setIsSaving(true);
    try {
      await api.files.saveContent(projectId, currentFile, fileContent);
      originalContentRef.current = fileContent;
      setIsDirty(false);
      setContentError(null);
      message.success("文档已保存");
      setTreeRefreshKey((value) => value + 1);
    } catch (saveError) {
      console.error("Failed to save file content:", saveError);
      const errorMessage =
        saveError instanceof ApiError || saveError instanceof Error
          ? saveError.message
          : "保存文档失败";
      setContentError(errorMessage);
      message.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  }, [currentFile, fileContent, fileType, projectId]);

  const handleDeletedFile = useCallback((filePath: string) => {
    if (filePath !== currentFile) {
      return;
    }

    setCurrentFile(null);
    setFileContent("");
    originalContentRef.current = "";
    setIsDirty(false);
    setContentError(null);
  }, [currentFile]);

  const renderPreview = () => {
    if (!currentFile) {
      return (
        <Result
          status="info"
          title="请选择一个文件"
          subTitle="从左侧工作区树中选择文件开始预览，支持 Markdown、JSON 和 HTML。"
        />
      );
    }

    if (isLoadingContent) {
      return (
        <div
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Spin tip="加载文档中..." />
        </div>
      );
    }

    if (contentError) {
      return (
        <Result
          status="error"
          title="文档加载失败"
          subTitle={contentError}
          extra={currentFile ? <Button onClick={() => void openFile(currentFile)}>重试</Button> : undefined}
        />
      );
    }

    if (fileType === ".md") {
      return (
        <div style={{ height: "100%", overflow: "auto" }}>
          <MarkdownEditor
            key={currentFile}
            initValue={fileContent}
            height="100%"
            onChange={(value) => {
              setFileContent(value);
              setIsDirty(value !== originalContentRef.current);
            }}
          />
        </div>
      );
    }

    if (fileType === ".html") {
      return (
        <iframe
          title={currentFile}
          sandbox=""
          srcDoc={fileContent}
          style={{ width: "100%", height: "100%", border: "none", background: "#fff" }}
        />
      );
    }

    if (fileType === ".json") {
      return (
        <div style={{ height: "100%", overflow: "auto" }}>
          <pre
            style={{
              margin: 0,
              minHeight: "100%",
              padding: 16,
              borderRadius: 10,
              background: "#0F172A",
              color: "#E2E8F0",
              fontSize: 13,
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {formatJsonForPreview(fileContent)}
          </pre>
        </div>
      );
    }

    return (
      <Result
        status="warning"
        title="暂不支持预览此文件类型"
        subTitle="当前仅支持 Markdown 编辑、JSON 只读预览和 HTML 只读预览。你仍然可以在左侧树中查看、下载或删除这个文件。"
      />
    );
  };

  return (
    <Layout style={{ height: "100%", background: "#fff" }}>
      <Splitter>
        <Splitter.Panel defaultSize={320} min={200} max={600}>
          <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #F0F0F0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Text strong>项目文档</Text>
              <Button type="text" size="small" icon={<ReloadOutlined />} onClick={() => setTreeRefreshKey((v) => v + 1)} />
            </div>
            <div style={{ flex: 1, minHeight: 0 }}>
              <FileTree
                projectId={projectId}
                selectedFile={currentFile}
                onSelectFile={handleSelectFile}
                refreshKey={treeRefreshKey}
                onDeletedFile={handleDeletedFile}
              />
            </div>
          </div>
        </Splitter.Panel>

        <Splitter.Panel>
        <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid #F0F0F0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <Space size={8} wrap>
              <Text strong>{currentFile ?? "未打开文档"}</Text>
              {fileType === ".md" && <Tag color="blue">Markdown</Tag>}
              {fileType === ".json" && <Tag color="cyan">JSON 只读</Tag>}
              {fileType === ".html" && <Tag color="purple">HTML 只读</Tag>}
              {fileType === "unsupported" && <Tag color="default">不可预览</Tag>}
              {isLoadingContent && <Tag color="processing">加载中</Tag>}
              {isDirty && <Tag color="gold">未保存</Tag>}
            </Space>

            {fileType === ".md" && currentFile && (
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={() => void handleSave()}
                loading={isSaving}
                disabled={!isDirty}
              >
                保存
              </Button>
            )}
          </div>

          <div style={{ flex: 1, minHeight: 0, background: "#FAFAFA" }}>{renderPreview()}</div>
        </div>
      </Splitter.Panel>
      </Splitter>
    </Layout>
  );
}
