## Context

Phase 1 added project-scoped workspace file APIs and Phase 2 added the frontend file client plus prompt template registry, but the frontend still lacks the reusable component layer needed for PRD document workflows. The current `AIChat.tsx` page is already large and tightly manages chat streaming, preview tabs, and wireframe-specific state, so Phase 3 should introduce standalone components that can be integrated later instead of expanding page complexity immediately.

The new components must work with existing data contracts in `src/app/api/client.ts` and `src/app/utils/promptTemplates.ts`, preserve the current backend API surface, and stay compatible with the installed UI stack: Ant Design, `@ant-design/x`, and `@ant-design/md-editor`.

## Goals / Non-Goals

**Goals:**
- Add a reusable `FileTree` component that fetches supported workspace documents and exposes selection, delete, and download actions.
- Add a `PRDPreview` component that combines tree navigation with Markdown editing/saving and read-only HTML preview.
- Add presentational `ChatFileCard` and `PromptTemplateSelector` components with stable parent-facing callback contracts.
- Keep component state and props shaped so a later AIChat integration can control selected files and refresh behavior without redesigning the components.
- Minimize coupling to existing page-level SSE, session, and preview-mode logic.

**Non-Goals:**
- No `AIChat.tsx` integration, preview-mode changes, SSE `file_change` handling, or message model changes in this phase.
- No backend API changes or new database state.
- No collaborative editing, auto-save, version history, or conflict resolution.
- No full workspace file manager beyond supported `.md` and `.html` documents.

## Decisions

### D1: Keep Phase 3 component-only and defer all AIChat wiring

`FileTree`, `PRDPreview`, `ChatFileCard`, and `PromptTemplateSelector` will be built as standalone frontend components with clear props and callbacks. They will not import AIChat-local refs, session state, or SSE handlers.

Alternative considered: Modify `AIChat.tsx` in the same change to render the new components immediately. Rejected because that mixes reusable component work with Phase 4 event/state integration and makes verification harder.

### D2: Use a file-tree adapter layer between API `FileNode` and rendered tree nodes

The backend/frontend API contract returns `FileNode` entries with `{ key, title, isLeaf, children }`, while available tree components expect `{ path, title, children }`-style data or Ant Design `TreeDataNode` structures. `FileTree` will translate API nodes into the render shape internally instead of leaking component-library-specific tree types into the API layer.

Alternative considered: Change the API client `FileNode` shape to match the UI library. Rejected because the API contract is already shipped from Phase 1/2 and should remain frontend-library-agnostic.

### D3: Prefer a public Ant Design tree surface for the left navigation

The implementation should use a public tree component API that is already available in the project and supports custom node actions. Although the planning document references `@ant-design/x` "FolderTree", the installed package exposes `Folder`, not a public `FolderTree` export, and `Folder` bundles preview concerns that overlap with `PRDPreview`.

Alternative considered: Drive the entire experience through `@ant-design/x` `Folder`. Rejected because its bundled preview behavior conflicts with the desired custom right-hand preview pane and would make file actions and controlled selection less explicit.

### D4: `PRDPreview` owns document content state but remains externally steerable

`PRDPreview` will manage transient UI state such as `currentFile`, `fileContent`, dirty/saving/loading flags, and empty/error states. At the same time, it will accept an externally provided initial or selected file so a future AIChat phase can open a generated document programmatically.

Alternative considered: Push all preview state into the parent page. Rejected because this component is the natural owner of content-fetch/save transitions and keeping that state local reduces future page complexity.

### D5: Use `MarkdownEditor` for `.md` files and sandboxed iframe preview for `.html`

Markdown documents will use `@ant-design/md-editor` for editing and save flow. HTML documents will render in a read-only iframe via `srcDoc` with a restrictive sandbox so workspace HTML can be previewed without giving it direct access to the app DOM.

Alternative considered: Use `dangerouslySetInnerHTML` for HTML preview. Rejected because it increases XSS and style leakage risk inside the main React tree.

### D6: Saving remains explicit and unsaved-change handling stays minimal

Phase 3 will support explicit save actions for Markdown documents and mark the editor dirty on change. It will not implement auto-save. If users switch files while the current document is dirty, the component may use a lightweight confirmation or discard behavior documented during implementation, but full conflict management remains out of scope.

Alternative considered: Auto-save on every edit. Rejected because it complicates UX, API traffic, and failure handling before the base preview flow is stable.

## Risks / Trade-offs

- `@ant-design/md-editor` may treat `initValue` as one-time initialization rather than controlled state → Remount the editor when the active file changes and verify switching between documents.
- Tree library capabilities may not map exactly to the original planning language → Keep API-to-tree adaptation internal so the UI implementation can change without touching the file API contract.
- HTML preview content may contain styles or scripts that are unsafe in the host document → Use iframe `srcDoc` with sandboxed, read-only rendering.
- Deleting the currently opened file can leave stale preview state → Clear current selection/content after successful delete and refresh the tree.
- Unsaved edits can be lost if users switch files or refresh at the wrong time → Keep explicit dirty state visible and document minimal confirmation handling in tasks.
- Splitting reusable components from AIChat integration means no end-to-end PRD flow yet → Acceptable because this phase intentionally prepares building blocks for the next change.

## Migration Plan

- No backend or data migration is required.
- The change is additive: new frontend components can be merged without enabling them in existing pages.
- Rollback is straightforward: remove the new component files and any non-integrated exports/imports introduced during implementation.

## Open Questions

- Whether `PRDPreview` should expose a controlled `selectedFile` API immediately or start with `initialFile` plus internal state only. The implementation should choose the smallest interface that still supports Phase 4 integration.
- Whether unsaved-file switching should use a confirm dialog in this phase or remain a documented limitation until AIChat integration is complete.
