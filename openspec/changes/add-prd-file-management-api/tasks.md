## 1. Shared Types and Service Foundation

- [x] 1.1 Add a `FileNode` interface to `src/server/src/types/index.ts` with `key`, `title`, `isLeaf`, and optional `children` fields.
- [x] 1.2 Create `src/server/src/services/file.ts` and add project lookup helpers that return the project's `workspacePath` or throw a not found error.
- [x] 1.3 Add shared path validation that resolves user paths against the project workspace and rejects traversal outside the workspace.
- [x] 1.4 Add supported document type validation for `.md` and `.html` content operations.
- [x] 1.5 Define safe log metadata helpers so file operation logs include operation, project id, relative path, and error category without file contents.

## 2. File Service Operations

- [x] 2.1 Implement `getFileTree(projectId)` to recursively return supported files and containing directories sorted with folders first.
- [x] 2.2 Implement `getFileContent(projectId, filePath)` to validate the path/type, enforce a preview-size limit, and return text content.
- [x] 2.3 Implement `saveFile(projectId, filePath, content)` to validate the path/type, create parent directories, and write text content.
- [x] 2.4 Implement `deleteFile(projectId, filePath)` to validate the path/type and delete an existing file.
- [x] 2.5 Implement `downloadFile(projectId, filePath)` or equivalent stream metadata helper for validated file downloads.

## 3. HTTP Routes

- [x] 3.1 Create `src/server/src/routes/files.ts` using the existing Express route and logger patterns.
- [x] 3.2 Add `GET /tree` to return `FileNode[]` for the route project id.
- [x] 3.3 Add `GET /content` to read a `path` query parameter and return `{ content }`.
- [x] 3.4 Add `PUT /content` to read `{ path, content }` from the request body and return success after saving.
- [x] 3.5 Add `DELETE /` to read a `path` query parameter and return success after deletion.
- [x] 3.6 Add `GET /download` to stream a validated file with attachment headers.
- [x] 3.7 Map missing projects/files, invalid paths, unsupported types, and oversized files to appropriate HTTP errors instead of generic 500 responses.
- [x] 3.8 Add troubleshooting logs for failed operations, unsupported file types, oversized files, and unsafe path rejections using the existing logger patterns.

## 4. App Integration and Verification

- [x] 4.1 Mount the files router in `src/server/src/app.ts` under `/api/projects/:projectId/files` with merge params enabled where needed.
- [x] 4.2 Run the server TypeScript/build check and fix any compile errors.
- [x] 4.3 Manually verify tree, content read, content save, delete, and download against a test project workspace.
- [x] 4.4 Verify unsafe paths such as `../outside.md` are rejected for read, save, delete, and download.
- [x] 4.5 Verify logs are emitted for representative failures and do not include file content or saved request body content.
