import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Empty,
  Modal,
  Result,
  Space,
  Spin,
  Tree,
  Typography,
  message,
} from "antd";
import type { DataNode } from "antd/es/tree";
import {
  DeleteOutlined,
  DownloadOutlined,
  FileOutlined,
  FileMarkdownOutlined,
  FileTextOutlined,
  FolderOpenOutlined,
  FolderOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { ApiError, api, type FileNode } from "../api/client";

const { Text } = Typography;

type FileTreeProps = {
  projectId: string;
  selectedFile: string | null;
  onSelectFile: (filePath: string) => void;
  refreshKey?: number;
  onDeletedFile?: (filePath: string) => void;
};

type TreeNode = DataNode & {
  key: string;
  title: string;
  isLeaf?: boolean;
  children?: TreeNode[];
};

function getFileIcon(filePath: string, isLeaf: boolean, isExpanded: boolean) {
  if (!isLeaf) {
    return isExpanded ? <FolderOpenOutlined /> : <FolderOutlined />;
  }

  if (filePath.endsWith(".md")) {
    return <FileMarkdownOutlined />;
  }

  if (filePath.endsWith(".json")) {
    return <FileTextOutlined />;
  }

  if (filePath.endsWith(".html")) {
    return <FileTextOutlined />;
  }

  return <FileOutlined />;
}

function mapFileNodesToTreeData(nodes: FileNode[]): TreeNode[] {
  return nodes.map((node) => ({
    key: node.key,
    title: node.title,
    isLeaf: node.isLeaf,
    children: node.children ? mapFileNodesToTreeData(node.children) : undefined,
  }));
}

export function FileTree({
  projectId,
  selectedFile,
  onSelectFile,
  refreshKey = 0,
  onDeletedFile,
}: FileTreeProps) {
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeActionPath, setActiveActionPath] = useState<string | null>(null);

  const loadTree = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const nodes = await api.files.getTree(projectId);
      setTreeData(mapFileNodesToTreeData(nodes));
    } catch (loadError) {
      console.error("Failed to load file tree:", loadError);
      setError(loadError instanceof Error ? loadError.message : "加载文件树失败");
      setTreeData([]);
    } finally {
      setIsLoading(false);
      setActiveActionPath(null);
    }
  }, [projectId]);

  useEffect(() => {
    void loadTree();
  }, [loadTree, refreshKey]);

  const selectedKeys = useMemo(() => (selectedFile ? [selectedFile] : []), [selectedFile]);

  const ensurePathExpanded = useCallback((filePath: string) => {
    const segments = filePath.split("/");
    if (segments.length <= 1) {
      return;
    }

    const parents: string[] = [];
    for (let index = 0; index < segments.length - 1; index += 1) {
      parents.push(segments.slice(0, index + 1).join("/"));
    }

    setExpandedKeys((prev) => Array.from(new Set([...prev, ...parents])));
  }, []);

  useEffect(() => {
    if (selectedFile) {
      ensurePathExpanded(selectedFile);
    }
  }, [ensurePathExpanded, selectedFile]);

  const handleDelete = useCallback(
    async (filePath: string) => {
      setActiveActionPath(filePath);
      try {
        await api.files.delete(projectId, filePath);
        message.success("文件已删除");
        onDeletedFile?.(filePath);
        await loadTree();
      } catch (deleteError) {
        console.error("Failed to delete file:", deleteError);
        const errorMessage =
          deleteError instanceof ApiError || deleteError instanceof Error
            ? deleteError.message
            : "删除文件失败";
        message.error(errorMessage);
        setActiveActionPath(null);
      }
    },
    [loadTree, onDeletedFile, projectId],
  );

  const confirmDelete = useCallback(
    (filePath: string) => {
      Modal.confirm({
        title: "删除文件",
        content: `确认删除 ${filePath} 吗？此操作不可撤销。`,
        okText: "删除",
        okButtonProps: { danger: true },
        cancelText: "取消",
        onOk: async () => handleDelete(filePath),
      });
    },
    [handleDelete],
  );

  const titleRender = useCallback(
    (node: DataNode) => {
      const filePath = String(node.key);
      const isLeaf = Boolean(node.isLeaf);
      const isBusy = activeActionPath === filePath;
      const isExpanded = expandedKeys.includes(filePath);

      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            width: "100%",
            minWidth: 0,
          }}
        >
          <Space size={8} style={{ minWidth: 0 }}>
            <span style={{ color: "#8C8C8C" }}>{getFileIcon(filePath, isLeaf, isExpanded)}</span>
            <Text ellipsis style={{ maxWidth: 180 }} title={typeof node.title === "string" ? node.title : filePath}>
              {node.title as string}
            </Text>
          </Space>

          {isLeaf && (
            <Space size={0} onClick={(event) => event.stopPropagation()}>
              <Button
                type="text"
                size="small"
                icon={<DownloadOutlined />}
                onClick={() => {
                  api.files.download(projectId, filePath);
                  message.success("已开始下载文件");
                }}
                disabled={isBusy}
              />
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => confirmDelete(filePath)}
                loading={isBusy}
              />
            </Space>
          )}
        </div>
      );
    },
    [activeActionPath, confirmDelete, expandedKeys, projectId],
  );

  if (isLoading) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <Spin tip="加载文件树中..." />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 16 }}>
        <Result
          status="error"
          title="文件树加载失败"
          subTitle={error}
          extra={(
            <Button icon={<ReloadOutlined />} onClick={() => void loadTree()}>
              重试
            </Button>
          )}
        />
      </div>
    );
  }

  if (treeData.length === 0) {
    return (
      <div style={{ padding: 24 }}>
        <Empty description="工作区为空" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    );
  }

  return (
    <div style={{ height: "100%", overflow: "auto", padding: 12 }}>
      <Tree
        blockNode
        showIcon={false}
        treeData={treeData}
        selectedKeys={selectedKeys}
        expandedKeys={expandedKeys}
        onExpand={(keys) => setExpandedKeys(keys.map(String))}
        onSelect={(keys, info) => {
          if (info.node.isLeaf && keys.length > 0) {
            onSelectFile(String(keys[0]));
          }
        }}
        titleRender={titleRender}
      />
    </div>
  );
}
