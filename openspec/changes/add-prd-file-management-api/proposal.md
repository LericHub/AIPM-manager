## Why

The PRD document preview iteration needs a backend foundation that lets the frontend list, read, save, delete, and download files from each project's workspace. Today workspace files are created by the agent but are not accessible through first-class APIs, blocking the planned PRD preview and editing UI.

## What Changes

- Add a workspace file management API under project-scoped routes.
- Add a backend file service that resolves a project's `workspacePath` and performs safe file-system operations within that workspace.
- Return workspace files as a sorted tree suitable for the planned PRD document browser.
- Support reading and saving text document content for Markdown/HTML preview workflows.
- Support deleting and downloading individual workspace files.
- Add targeted troubleshooting logs for file API failures and safety rejections.
- Add shared file node typing for server responses.

## Capabilities

### New Capabilities
- `workspace-file-management`: Project-scoped file browsing and file operations for workspace documents.

### Modified Capabilities
- None.

## Impact

- Adds server-side files service and files route modules.
- Mounts new project-scoped API endpoints in `src/server/src/app.ts`.
- Extends shared server types in `src/server/src/types/index.ts`.
- Uses existing project records and `workspacePath` as the source of truth.
- Extends backend observability for workspace file operations without logging file contents.
- Introduces no new database tables and no frontend dependency changes in this phase.
