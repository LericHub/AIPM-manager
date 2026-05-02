export interface Project {
  id: string;
  name: string;
  description: string;
  workspacePath: string;
  opencodeProjectId: string;
  penpotProjectId: string | null;
  penpotFileId: string | null;
  penpotTeamId: string | null;
  penpotPageId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  projectId: string;
  name: string;
  opencodeSessionId?: string;
  providerId: string | null;
  modelId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface FileNode {
  key: string;
  title: string;
  isLeaf: boolean;
  children?: FileNode[];
}

export type SSEEventType =
  | "message_delta"
  | "message_completed"
  | "tool_call"
  | "tool_result"
  | "session_updated"
  | "session_diff"
  | "reasoning_delta"
  | "step_start"
  | "step_finish"
  | "file_change"
  | "subtask_start"
  | "agent_switch"
  | "context_compaction"
  | "error";

export interface SSEEvent {
  type: SSEEventType;
  data: Record<string, unknown>;
}
