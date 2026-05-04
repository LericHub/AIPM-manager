## Context

The application already models each product project as a local workspace directory plus OpenCode/Penpot metadata. Agents can create files in the workspace, but the app currently has no project-scoped API for browsing or manipulating those files. Phase 1 of the PRD preview iteration creates that backend contract so later frontend work can render a file tree, open Markdown/HTML documents, save edits, delete files, and download generated documents.

The current backend is an Express BFF with service modules under `src/server/src/services`, route modules under `src/server/src/routes`, and shared server types under `src/server/src/types/index.ts`. Project lookup already exists through the database/project service and exposes `workspacePath`.

## Goals / Non-Goals

**Goals:**
- Provide project-scoped file APIs rooted at each project's `workspacePath`.
- Keep all file operations confined to the project workspace.
- Return deterministic file tree data for frontend rendering.
- Support text document read/write for Markdown and HTML files.
- Support deleting and downloading individual files.
- Add troubleshooting logs for file operation failures, invalid requests, and security rejections.
- Keep implementation small and aligned with existing Express/service patterns.

**Non-Goals:**
- No frontend PRD preview UI in this phase.
- No chat file card or `file_change` event integration in this phase.
- No database persistence for file metadata.
- No multi-user edit locking, version history, or soft delete.
- No AI summarization or PRD prompt template changes.

## Decisions

### Use workspace file system as the source of truth

File metadata and content will be read directly from the project's workspace directory. This matches the existing project model and avoids duplicating generated documents into SQLite.

Alternative considered: Store file metadata/content in database tables. This would make queries easier but adds synchronization problems with files created by OpenCode tools and is unnecessary for Phase 1.

### Add a dedicated `FileService`

All file-system behavior will live in `src/server/src/services/file.ts`, while `src/server/src/routes/files.ts` handles HTTP concerns. This keeps route handlers thin and mirrors the existing project/session service split.

Alternative considered: Add file routes directly into `projects.ts`. That would reduce one file but mix project lifecycle routes with file-system operations and make the module harder to evolve.

### Resolve and validate paths before every file operation

Every endpoint accepting a user-provided path will resolve it against the project workspace and reject paths that escape the workspace. This is the main security boundary for the API.

Alternative considered: Rely on `path.join` alone. That is insufficient because traversal segments like `../` can still escape the workspace after normalization.

### Limit managed document types to Markdown and HTML

The file API will serve the planned PRD preview workflow by allowing `.md` and `.html` document operations. Tree responses may include directories needed to reach supported files. Unsupported file types are excluded from document tree results and rejected for content operations.

Alternative considered: Expose every workspace file. That is more flexible, but the product scope is PRD preview and broad access increases risk around binary files, generated assets, secrets, and very large files.

### Stream downloads instead of reading whole files

Downloads will use a readable stream with appropriate attachment headers. This avoids loading the entire file into memory and fits Express response handling.

Alternative considered: Return base64 or JSON content for downloads. That is simpler for clients but inefficient and unnecessary because browsers already handle attachment responses well.

### Add structured troubleshooting logs without file contents

File routes and service failures will use the existing request logger/backend logger patterns to record project id, relative path, operation name, error category, and safe metadata such as file size when available. Logs must not include file content or full response bodies.

Alternative considered: Rely only on HTTP error responses. That keeps code smaller but makes production debugging difficult when a file operation fails due to path validation, missing project data, unsupported extensions, or file-system errors.

## Risks / Trade-offs

- Path traversal or workspace escape → Use a shared resolver that compares resolved paths against the resolved workspace root before any read/write/delete/download.
- Large files consuming memory on content reads → Enforce a maximum content read size for preview/edit endpoints; downloads remain streamed.
- Empty directories not visible when unsupported file types are filtered → Acceptable for PRD preview; the tree is a document browser, not a full file manager.
- Concurrent edits overwrite each other → Acceptable for current single-user workflow; future iterations can add modified-time checks or versioning.
- Deleting files is irreversible → Frontend confirmation is planned; backend remains a direct delete API for Phase 1.
- Symlinks could point outside the workspace → Prefer `realpath`-based validation where practical before content operations, and avoid following unsupported directory/file entries in tree traversal.
- Logs accidentally exposing document content or local absolute paths → Log operation context and relative paths only; never log file content, request body content, or workspace file contents.
