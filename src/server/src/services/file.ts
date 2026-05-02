import { createReadStream } from "fs";
import { lstat, mkdir, readFile, readdir, realpath, stat, unlink, writeFile } from "fs/promises";
import { basename, dirname, extname, isAbsolute, relative, resolve, sep } from "path";
import * as db from "../db/index.js";
import { logger } from "../logger/index.js";
import type { FileNode } from "../types/index.js";

const PREVIEWABLE_EXTENSIONS = new Set([".md", ".html", ".json"]);
const EDITABLE_EXTENSIONS = new Set([".md"]);
const MAX_CONTENT_BYTES = 5 * 1024 * 1024;

type FileErrorCode =
  | "project_not_found"
  | "file_not_found"
  | "invalid_path"
  | "unsupported_type"
  | "file_too_large"
  | "not_a_file";

export class FileServiceError extends Error {
  constructor(
    public readonly code: FileErrorCode,
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "FileServiceError";
  }
}

export interface FileDownload {
  fullPath: string;
  fileName: string;
  contentType: string;
  size: number;
}

function getWorkspacePath(projectId: string): string {
  const project = db.getProjectById(projectId);
  if (!project) {
    throw new FileServiceError("project_not_found", "Project not found", 404);
  }
  return project.workspacePath;
}

function toSafeRelativePath(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

function getLogMetadata(
  operation: string,
  projectId: string,
  filePath?: string,
  error?: unknown,
  extra?: Record<string, unknown>
) {
  return {
    operation,
    projectId,
    relativePath: filePath ? toSafeRelativePath(filePath) : undefined,
    errorCategory: error instanceof FileServiceError ? error.code : undefined,
    error: error instanceof Error ? error.message : error,
    ...extra,
  };
}

function logRejectedOperation(operation: string, projectId: string, filePath: string, error: unknown) {
  if (error instanceof FileServiceError) {
    logger.warn("Workspace file operation rejected", getLogMetadata(operation, projectId, filePath, error));
  }
}

function resolveWorkspacePath(workspacePath: string, filePath: string): string {
  if (!filePath || filePath.trim() === "") {
    throw new FileServiceError("invalid_path", "File path is required", 400);
  }

  const workspaceRoot = resolve(workspacePath);
  const fullPath = resolve(workspaceRoot, filePath);
  const relativePath = relative(workspaceRoot, fullPath);

  if (relativePath.startsWith(`..${sep}`) || relativePath === ".." || isAbsolute(relativePath)) {
    throw new FileServiceError("invalid_path", "File path must stay within the project workspace", 400);
  }

  return fullPath;
}

function assertInsideWorkspace(workspacePath: string, fullPath: string): void {
  const workspaceRoot = resolve(workspacePath);
  const relativePath = relative(workspaceRoot, fullPath);

  if (relativePath.startsWith(`..${sep}`) || relativePath === ".." || isAbsolute(relativePath)) {
    throw new FileServiceError("invalid_path", "File path must stay within the project workspace", 400);
  }
}

async function assertNoSymlinkTargetEscape(workspacePath: string, fullPath: string): Promise<void> {
  const workspaceRealPath = await realpath(workspacePath);

  try {
    const fileLinkStat = await lstat(fullPath);
    if (fileLinkStat.isSymbolicLink()) {
      throw new FileServiceError("invalid_path", "Symbolic links are not supported", 400);
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }

  const parentRealPath = await realpath(dirname(fullPath));
  assertInsideWorkspace(workspaceRealPath, parentRealPath);
}

function assertPreviewableDocument(filePath: string): void {
  const extension = extname(filePath).toLowerCase();
  if (!PREVIEWABLE_EXTENSIONS.has(extension)) {
    throw new FileServiceError("unsupported_type", "Only Markdown, JSON, and HTML files are previewable", 415);
  }
}

function assertEditableDocument(filePath: string): void {
  const extension = extname(filePath).toLowerCase();
  if (!EDITABLE_EXTENSIONS.has(extension)) {
    throw new FileServiceError("unsupported_type", "Only Markdown files can be edited", 415);
  }
}

function getContentType(filePath: string): string {
  switch (extname(filePath).toLowerCase()) {
    case ".md":
      return "text/markdown; charset=utf-8";
    case ".html":
      return "text/html; charset=utf-8";
    case ".json":
      return "application/json; charset=utf-8";
    default:
      return "application/octet-stream";
  }
}

function toFileNode(workspacePath: string, fullPath: string, isDirectory: boolean, children?: FileNode[]): FileNode {
  const key = toSafeRelativePath(relative(workspacePath, fullPath));
  return {
    key,
    title: basename(fullPath),
    isLeaf: !isDirectory,
    ...(children ? { children } : {}),
  };
}

async function readTreeDirectory(workspacePath: string, directoryPath: string): Promise<FileNode[]> {
  let entries;
  try {
    entries = await readdir(directoryPath, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }

  const nodes: Array<{ node: FileNode; isDirectory: boolean }> = [];

  for (const entry of entries) {
    const fullPath = resolve(directoryPath, entry.name);

    if (entry.isDirectory()) {
      const children = await readTreeDirectory(workspacePath, fullPath);
      nodes.push({ node: toFileNode(workspacePath, fullPath, true, children), isDirectory: true });
      continue;
    }

    if (entry.isFile()) {
      nodes.push({ node: toFileNode(workspacePath, fullPath, false), isDirectory: false });
    }
  }

  return nodes
    .sort((a, b) => {
      if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
      return a.node.title.localeCompare(b.node.title);
    })
    .map(({ node }) => node);
}

async function getValidatedFile(
  projectId: string,
  filePath: string,
  operation: string,
  validatePath?: (filePath: string) => void,
) {
  const workspacePath = getWorkspacePath(projectId);
  let fullPath: string;

  try {
    validatePath?.(filePath);
    fullPath = resolveWorkspacePath(workspacePath, filePath);
  } catch (error) {
    logRejectedOperation(operation, projectId, filePath, error);
    throw error;
  }

  try {
    await assertNoSymlinkTargetEscape(workspacePath, fullPath);
    const fileStat = await stat(fullPath);
    if (!fileStat.isFile()) {
      throw new FileServiceError("not_a_file", "Path is not a file", 400);
    }
    return { workspacePath, fullPath, fileStat };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new FileServiceError("file_not_found", "File not found", 404);
    }
    throw error;
  }
}

export async function getFileTree(projectId: string): Promise<FileNode[]> {
  const workspacePath = resolve(getWorkspacePath(projectId));
  try {
    return await readTreeDirectory(workspacePath, workspacePath);
  } catch (error) {
    logger.error("Workspace file tree failed", getLogMetadata("getFileTree", projectId, undefined, error));
    throw error;
  }
}

export async function getFileContent(projectId: string, filePath: string): Promise<string> {
  try {
    const { fullPath, fileStat } = await getValidatedFile(
      projectId,
      filePath,
      "getFileContent",
      assertPreviewableDocument,
    );
    if (fileStat.size > MAX_CONTENT_BYTES) {
      const error = new FileServiceError("file_too_large", "File is too large to preview", 413);
      logger.warn("Workspace file content rejected", getLogMetadata("getFileContent", projectId, filePath, error, { size: fileStat.size }));
      throw error;
    }
    return await readFile(fullPath, "utf-8");
  } catch (error) {
    if (!(error instanceof FileServiceError)) {
      logger.error("Workspace file content read failed", getLogMetadata("getFileContent", projectId, filePath, error));
    }
    throw error;
  }
}

export async function saveFile(projectId: string, filePath: string, content: string): Promise<void> {
  try {
    if (typeof content !== "string") {
      throw new FileServiceError("invalid_path", "Content must be a string", 400);
    }

    const workspacePath = getWorkspacePath(projectId);
    assertEditableDocument(filePath);
    const fullPath = resolveWorkspacePath(workspacePath, filePath);
    const parentPath = dirname(fullPath);
    const encodedSize = Buffer.byteLength(content, "utf-8");

    if (encodedSize > MAX_CONTENT_BYTES) {
      throw new FileServiceError("file_too_large", "File content is too large to save", 413);
    }

    await mkdir(parentPath, { recursive: true });
    await assertNoSymlinkTargetEscape(workspacePath, fullPath);
    await writeFile(fullPath, content, "utf-8");
    logger.info("Workspace file saved", getLogMetadata("saveFile", projectId, filePath, undefined, { size: encodedSize }));
  } catch (error) {
    if (error instanceof FileServiceError) {
      logRejectedOperation("saveFile", projectId, filePath, error);
    } else {
      logger.error("Workspace file save failed", getLogMetadata("saveFile", projectId, filePath, error));
    }
    throw error;
  }
}

export async function deleteFile(projectId: string, filePath: string): Promise<void> {
  try {
    const { fullPath } = await getValidatedFile(projectId, filePath, "deleteFile");
    await unlink(fullPath);
    logger.info("Workspace file deleted", getLogMetadata("deleteFile", projectId, filePath));
  } catch (error) {
    if (!(error instanceof FileServiceError)) {
      logger.error("Workspace file delete failed", getLogMetadata("deleteFile", projectId, filePath, error));
    }
    throw error;
  }
}

export async function getFileDownload(projectId: string, filePath: string): Promise<FileDownload> {
  try {
    const { fullPath, fileStat } = await getValidatedFile(projectId, filePath, "getFileDownload");
    return {
      fullPath,
      fileName: basename(fullPath),
      contentType: getContentType(fullPath),
      size: fileStat.size,
    };
  } catch (error) {
    if (!(error instanceof FileServiceError)) {
      logger.error("Workspace file download failed", getLogMetadata("getFileDownload", projectId, filePath, error));
    }
    throw error;
  }
}

export function createDownloadStream(download: FileDownload) {
  return createReadStream(download.fullPath);
}
