const API_BASE = "http://localhost:3001/api";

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

export interface PenpotUrlResponse {
  url: string | null;
}

export interface ProjectWireframeResponse {
  snapshot: string | null;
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

export interface ModelDefinition {
  id: string;
  name?: string;
}

export interface ModelProvider {
  id: string;
  name?: string;
  models: Record<string, ModelDefinition>;
}

export interface ModelsResponse {
  providers: ModelProvider[];
  default: Record<string, string>;
}

export interface SessionModelResponse {
  providerId: string | null;
  modelId: string | null;
}

export interface FileNode {
  key: string;
  title: string;
  isLeaf: boolean;
  children?: FileNode[];
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  type?: "user" | "assistant" | "system";
  systemType?: "context_compaction" | "stopped" | "wireframe_result" | "file_card";
  stoppedAt?: string;
  wireframeStatus?: "generating" | "success" | "error";
  wireframeError?: string;
  wireframeRawPayload?: string;
  fileCard?: {
    fileName: string;
    filePath: string;
    summary: string;
    mime?: string;
    url?: string;
  };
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

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = `API error: ${response.status} ${response.statusText}`;
    let errorCode: string | undefined;
    try {
      const errorBody = await response.json();
      if (typeof errorBody?.error === "string") {
        errorMessage = errorBody.error;
      }
      if (typeof errorBody?.code === "string") {
        errorCode = errorBody.code;
      }
    } catch {
      // Ignore JSON parse failures and keep the default message.
    }
    throw new ApiError(errorMessage, errorCode, response.status);
  }

  return response.json();
}

export const api = {
  models: {
    list: () => fetchAPI<ModelsResponse>("/models"),
  },

  projects: {
    list: () => fetchAPI<Project[]>("/projects"),
    get: (projectId: string) => fetchAPI<Project>(`/projects/${projectId}`),
    create: (name: string) =>
      fetchAPI<Project>("/projects", {
        method: "POST",
        body: JSON.stringify({ name }),
      }),
    delete: (projectId: string) =>
      fetchAPI<{ success: boolean }>(`/projects/${projectId}`, {
        method: "DELETE",
      }),
    getSessions: (projectId: string) =>
      fetchAPI<Session[]>(`/projects/${projectId}/sessions`),
    createSession: (projectId: string, name?: string) =>
      fetchAPI<Session>(`/projects/${projectId}/sessions`, {
        method: "POST",
        body: JSON.stringify({ name }),
      }),
    getWireframe: (projectId: string) =>
      fetchAPI<ProjectWireframeResponse>(`/projects/${projectId}/wireframe`),
    updateWireframe: (projectId: string, snapshot: string | null) =>
      fetchAPI<{ success: boolean }>(`/projects/${projectId}/wireframe`, {
        method: "PUT",
        body: JSON.stringify({ snapshot }),
      }),
    getPenpotUrl: (projectId: string) =>
      fetchAPI<PenpotUrlResponse>(`/projects/${projectId}/penpot-url`),
  },

  files: {
    getTree: (projectId: string) =>
      fetchAPI<FileNode[]>(`/projects/${projectId}/files/tree`),
    getContent: (projectId: string, filePath: string) =>
      fetchAPI<{ content: string }>(
        `/projects/${projectId}/files/content?path=${encodeURIComponent(filePath)}`
      ),
    saveContent: (projectId: string, filePath: string, content: string) =>
      fetchAPI<{ success: boolean }>(`/projects/${projectId}/files/content`, {
        method: "PUT",
        body: JSON.stringify({ path: filePath, content }),
      }),
    delete: (projectId: string, filePath: string) =>
      fetchAPI<{ success: boolean }>(
        `/projects/${projectId}/files?path=${encodeURIComponent(filePath)}`,
        { method: "DELETE" }
      ),
    download: (projectId: string, filePath: string) => {
      window.open(
        `${API_BASE}/projects/${projectId}/files/download?path=${encodeURIComponent(filePath)}`
      );
    },
  },

  sessions: {
    get: (sessionId: string) => fetchAPI<Session>(`/sessions/${sessionId}`),
    getModel: (sessionId: string) =>
      fetchAPI<SessionModelResponse>(`/sessions/${sessionId}/model`),
    getMessages: (sessionId: string) =>
      fetchAPI<ChatMessage[]>(`/sessions/${sessionId}/messages`),
    compose: (sessionId: string) =>
      fetchAPI<{ success: boolean }>(`/sessions/${sessionId}/compose`, {
        method: "POST",
      }),
    sendMessage: (sessionId: string, content: string) =>
      fetchAPI<ChatMessage>(`/sessions/${sessionId}/messages`, {
        method: "POST",
        body: JSON.stringify({ content }),
      }),
    abort: (sessionId: string) =>
      fetchAPI<{ success: boolean }>(`/sessions/${sessionId}/abort`, {
        method: "POST",
      }),
    setModel: (sessionId: string, providerId: string, modelId: string) =>
      fetchAPI<SessionModelResponse>(`/sessions/${sessionId}/model`, {
        method: "PUT",
        body: JSON.stringify({ providerId, modelId }),
      }),
    subscribeToEvents: (
      sessionId: string,
      onEvent: (event: SSEEvent) => void
    ): (() => void) => {
      const eventSource = new EventSource(
        `${API_BASE}/sessions/${sessionId}/events`
      );

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onEvent(data);
        } catch (error) {
          console.error("Error parsing SSE event:", error);
        }
      };

      eventSource.onerror = (error) => {
        console.error("SSE connection error:", error);
      };

      return () => {
        eventSource.close();
      };
    },
  },
};
