import axios from "axios";
import { logger } from "../logger/index.js";

type AxiosLikeError = {
  response?: {
    status?: number;
    data?: unknown;
  };
};

type PenpotConfig = {
  baseUrl: string;
  accessToken: string;
  teamId: string;
  pageId: string | null;
};

class PenpotService {
  private config: PenpotConfig | null = null;

  constructor() {
    this.config = this.readConfig();
  }

  private readConfig(): PenpotConfig | null {
    const baseUrl = process.env.PENPOT_BASE_URL?.trim();
    const accessToken = process.env.PENPOT_ACCESS_TOKEN?.trim();
    const teamId = process.env.PENPOT_TEAM_ID?.trim();
    const pageId = process.env.PENPOT_PAGE_ID?.trim() || null;

    if (!baseUrl || !accessToken || !teamId) {
      logger.warn("Penpot service is not fully configured", {
        hasBaseUrl: Boolean(baseUrl),
        hasAccessToken: Boolean(accessToken),
        hasTeamId: Boolean(teamId),
      });
      return null;
    }

    return {
      baseUrl: baseUrl.replace(/\/$/, ""),
      accessToken,
      teamId,
      pageId,
    };
  }

  private getConfig(): PenpotConfig {
    if (!this.config) {
      this.config = this.readConfig();
    }

    if (!this.config) {
      throw new Error("Penpot is not configured. Please set PENPOT_BASE_URL, PENPOT_ACCESS_TOKEN, and PENPOT_TEAM_ID.");
    }

    return this.config;
  }

  private async rpc<T>(method: string, payload: Record<string, unknown>): Promise<T> {
    const config = this.getConfig();

    try {
      const response = await axios.post<T>(
        `${config.baseUrl}/api/rpc/command/${method}`,
        payload,
        {
          headers: {
            Authorization: `Token ${config.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      if (this.isAxiosLikeError(error)) {
        const status = error.response?.status ?? "NETWORK_ERROR";
        const details =
          typeof error.response?.data === "string"
            ? error.response.data
            : JSON.stringify(error.response?.data ?? {});
        throw new Error(`Penpot ${method} failed (${status}): ${details}`);
      }

      throw error;
    }
  }

  private isAxiosLikeError(error: unknown): error is AxiosLikeError {
    return typeof error === "object" && error !== null && "response" in error;
  }

  getTeamId(): string {
    return this.getConfig().teamId;
  }

  isConfigured(): boolean {
    if (!this.config) {
      this.config = this.readConfig();
    }

    return this.config !== null;
  }

  getWorkspaceUrl(fileId: string, pageId?: string | null): string {
    const config = this.getConfig();
    const hashParams = new URLSearchParams();
    hashParams.set("team-id", config.teamId);
    hashParams.set("file-id", fileId);

    const resolvedPageId = pageId ?? config.pageId;
    if (resolvedPageId) {
      hashParams.set("page-id", resolvedPageId);
    }

    return `${config.baseUrl}/#/workspace?${hashParams.toString()}`;
  }

  async createProject(name: string): Promise<string> {
    const data = await this.rpc<{ id: string }>("create-project", {
      teamId: this.getTeamId(),
      name,
    });
    return data.id;
  }

  async createFile(projectId: string, name: string): Promise<string> {
    const data = await this.rpc<{ id: string }>("create-file", {
      projectId,
      name,
    });
    return data.id;
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.rpc("delete-project", { id: projectId });
  }
}

export const penpotService = new PenpotService();
