export interface Project {
  id: string;
  name: string;
  description: string;
  workspacePath: string;
  opencodeProjectId: string;
  penpotFileId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  projectId: string;
  name: string;
  opencodeSessionId?: string;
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

export type SSEEventType =
  | "message_delta"
  | "tool_call"
  | "tool_result"
  | "session_updated"
  | "error";

export interface SSEEvent {
  type: SSEEventType;
  data: Record<string, unknown>;
}
