## Why

Phase 1 and Phase 2 established the backend file API, frontend file client, and prompt template infrastructure for PRD document workflows, but the product still has no reusable UI components for browsing, previewing, editing, or acting on those documents. This change creates the Phase 3 component layer so the later AIChat integration can compose tested building blocks instead of adding PRD behavior directly into an already large page.

## What Changes

- Add a `FileTree` component that loads project workspace documents from the existing file API, renders a navigable tree of Markdown/HTML files, and exposes file selection, delete, and download actions.
- Add a `PRDPreview` component that composes the file tree with a document preview pane, supports Markdown editing and save, supports read-only HTML preview, and shows empty/error/loading states.
- Add a `ChatFileCard` component for rendering generated-file summaries as a distinct clickable chat surface.
- Add a `PromptTemplateSelector` component that surfaces the existing prompt template registry as quick-action buttons.
- Keep the new components decoupled from `AIChat.tsx` event wiring, SSE handling, and preview-mode switching so they can be integrated in the next phase with minimal page churn.

## Capabilities

### New Capabilities
- `prd-document-preview`: Project-scoped document browser and preview surface for workspace `.md` and `.html` files, including file tree navigation and Markdown save flow.
- `chat-file-card`: Reusable chat card component for displaying a generated file name, summary, and click target distinct from plain assistant text.
- `prompt-template-toolbar`: Reusable quick-action toolbar that renders prompt templates from the registry and reports the selected template to parent components.

### Modified Capabilities
- None.

## Impact

- Adds new frontend components under `src/app/components/` for file tree browsing, PRD preview, chat file cards, and prompt template selection.
- Uses existing frontend infrastructure in `src/app/api/client.ts` and `src/app/utils/promptTemplates.ts` without changing backend APIs.
- Depends on `@ant-design/md-editor` already installed in Phase 2 and existing Ant Design/Ant Design X packages for UI composition.
- Prepares `src/app/pages/AIChat.tsx` for a later integration phase but does not change its SSE flow, message model, or preview-mode state in this change.
