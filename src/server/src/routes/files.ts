import { Router } from "express";
import * as fileService from "../services/file.js";
import { FileServiceError } from "../services/file.js";
import type { RequestWithLogger } from "../logger/middleware.js";

const router = Router({ mergeParams: true });

function getProjectId(req: RequestWithLogger): string {
  return req.params.projectId;
}

function getQueryPath(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

function getErrorPayload(error: unknown) {
  if (error instanceof FileServiceError) {
    return { statusCode: error.statusCode, message: error.message, code: error.code };
  }

  return { statusCode: 500, message: "Internal server error", code: "internal_error" };
}

function logRouteError(req: RequestWithLogger, operation: string, error: unknown, filePath?: string) {
  const log = req.logger;
  const payload = getErrorPayload(error);
  const metadata = {
    operation,
    projectId: getProjectId(req),
    relativePath: filePath,
    errorCategory: payload.code,
    error: error instanceof Error ? error.message : error,
  };

  if (payload.statusCode >= 500) {
    log?.error("Workspace file route failed", metadata);
  } else {
    log?.warn("Workspace file route rejected request", metadata);
  }
}

router.get("/tree", async (req: RequestWithLogger, res) => {
  try {
    const tree = await fileService.getFileTree(getProjectId(req));
    res.json(tree);
  } catch (error) {
    logRouteError(req, "getFileTree", error);
    const payload = getErrorPayload(error);
    res.status(payload.statusCode).json({ error: payload.message, code: payload.code });
  }
});

router.get("/content", async (req: RequestWithLogger, res) => {
  const filePath = getQueryPath(req.query.path);
  if (!filePath) {
    req.logger?.warn("Workspace file route rejected request", {
      operation: "getFileContent",
      projectId: getProjectId(req),
      errorCategory: "missing_path",
    });
    return res.status(400).json({ error: "File path is required", code: "missing_path" });
  }

  try {
    const content = await fileService.getFileContent(getProjectId(req), filePath);
    res.json({ content });
  } catch (error) {
    logRouteError(req, "getFileContent", error, filePath);
    const payload = getErrorPayload(error);
    res.status(payload.statusCode).json({ error: payload.message, code: payload.code });
  }
});

router.put("/content", async (req: RequestWithLogger, res) => {
  const filePath = typeof req.body?.path === "string" ? req.body.path : null;
  const content = req.body?.content;

  if (!filePath) {
    req.logger?.warn("Workspace file route rejected request", {
      operation: "saveFile",
      projectId: getProjectId(req),
      errorCategory: "missing_path",
    });
    return res.status(400).json({ error: "File path is required", code: "missing_path" });
  }

  if (typeof content !== "string") {
    req.logger?.warn("Workspace file route rejected request", {
      operation: "saveFile",
      projectId: getProjectId(req),
      relativePath: filePath,
      errorCategory: "invalid_content",
    });
    return res.status(400).json({ error: "Content must be a string", code: "invalid_content" });
  }

  try {
    await fileService.saveFile(getProjectId(req), filePath, content);
    res.json({ success: true });
  } catch (error) {
    logRouteError(req, "saveFile", error, filePath);
    const payload = getErrorPayload(error);
    res.status(payload.statusCode).json({ error: payload.message, code: payload.code });
  }
});

router.delete("/", async (req: RequestWithLogger, res) => {
  const filePath = getQueryPath(req.query.path);
  if (!filePath) {
    req.logger?.warn("Workspace file route rejected request", {
      operation: "deleteFile",
      projectId: getProjectId(req),
      errorCategory: "missing_path",
    });
    return res.status(400).json({ error: "File path is required", code: "missing_path" });
  }

  try {
    await fileService.deleteFile(getProjectId(req), filePath);
    res.json({ success: true });
  } catch (error) {
    logRouteError(req, "deleteFile", error, filePath);
    const payload = getErrorPayload(error);
    res.status(payload.statusCode).json({ error: payload.message, code: payload.code });
  }
});

router.get("/download", async (req: RequestWithLogger, res) => {
  const filePath = getQueryPath(req.query.path);
  if (!filePath) {
    req.logger?.warn("Workspace file route rejected request", {
      operation: "getFileDownload",
      projectId: getProjectId(req),
      errorCategory: "missing_path",
    });
    return res.status(400).json({ error: "File path is required", code: "missing_path" });
  }

  try {
    const download = await fileService.getFileDownload(getProjectId(req), filePath);
    res.setHeader("Content-Type", download.contentType);
    res.setHeader("Content-Length", String(download.size));
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(download.fileName)}"; filename*=UTF-8''${encodeURIComponent(download.fileName)}`
    );

    const stream = fileService.createDownloadStream(download);
    stream.on("error", (error) => {
      req.logger?.error("Workspace file download stream failed", {
        operation: "getFileDownload",
        projectId: getProjectId(req),
        relativePath: filePath,
        error: error.message,
      });
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to download file", code: "download_failed" });
      } else {
        res.end();
      }
    });
    stream.pipe(res);
  } catch (error) {
    logRouteError(req, "getFileDownload", error, filePath);
    const payload = getErrorPayload(error);
    res.status(payload.statusCode).json({ error: payload.message, code: payload.code });
  }
});

export default router;
