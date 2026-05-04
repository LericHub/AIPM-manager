## Why

Phase 1 delivered the backend file management API, but the frontend has no way to call it and no infrastructure to support the PRD document preview user stories. Before building UI components (Phase 3), the frontend needs: an API client for file operations, a Markdown editor dependency, and a generic prompt template system that the PRD generation and wireframe workflows can both use.

## What Changes

- Install `@ant-design/md-editor` as a new frontend dependency
- Add `files` namespace to the frontend API client (`src/app/api/client.ts`) with FileNode types, `ApiError` class, and five file operation methods (tree, content, save, delete, download)
- Create a generic prompt template system (`src/app/utils/promptTemplates.ts`) that generalizes the existing wireframe prompt pattern to support PRD generation and future prompt types

## Capabilities

### New Capabilities
- `frontend-file-api-client`: Frontend API client for the workspace file management endpoints (get tree, read/save/delete files, download). Includes FileNode type definition and enhanced error handling via `ApiError`.
- `prompt-template-system`: Generic prompt template system with typed template definitions, a registry of available templates, and operation state management. Migrates the existing wireframe prompt content into the new system while preserving backward compatibility.

### Modified Capabilities
<!-- No existing capabilities have spec-level requirement changes. The API client additions are additive; the prompt template system is a new module. -->

## Impact

- **Dependencies**: Adds `@ant-design/md-editor` to `package.json` (already uses `@ant-design/x` v2.5.0 which provides folder-tree UI support via `Folder`)
- **Code**: `src/app/api/client.ts` (add types + files namespace), `src/app/utils/promptTemplates.ts` (new file)
- **Existing code**: `src/app/utils/wireframePrompts.ts` — wireframe prompt content is migrated into the new template system; existing exports are re-exported from `promptTemplates.ts` for backward compatibility. No changes to `AIChat.tsx` in this phase (re-wiring happens in Phase 4).
