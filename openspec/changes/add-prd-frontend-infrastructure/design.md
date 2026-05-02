## Context

The backend file management API (Phase 1, change `add-prd-file-management-api`) exposes five endpoints under `/api/projects/:projectId/files/` for file tree, content read/write, delete, and download. The frontend currently has no API client for these endpoints and no infrastructure for the PRD document preview feature.

The existing frontend uses a single `api` object in `src/app/api/client.ts` with `models`, `projects`, and `sessions` namespaces, each wrapping `fetchAPI<T>`. The wireframe prompt system lives in `src/app/utils/wireframePrompts.ts` as hardcoded prompt strings and helper functions, tightly coupled to the wireframe workflow in `AIChat.tsx`.

## Goals / Non-Goals

**Goals:**
- Add `files` namespace to the frontend API client matching the Phase 1 backend endpoints
- Enhance error handling with a typed `ApiError` class that exposes `code` and `statusCode`
- Install `@ant-design/md-editor` as a dependency for future Phase 3 use
- Create a generic prompt template system that replaces the hardcoded wireframe pattern with typed templates, a registry, and operation state management
- Migrate wireframe prompt content into the new system while preserving backward compatibility

**Non-Goals:**
- No UI components (FileTree, PRDPreview, ChatFileCard — these are Phase 3)
- No AIChat.tsx integration (re-wiring prompt templates and event handling is Phase 4)
- No changes to backend code
- No changes to the SSE event stream or message types

## Decisions

### D1: Upgrade `fetchAPI` error handling to use `ApiError`

**Choice**: Create a single `ApiError extends Error` class with `code` and `statusCode` fields, thrown by `fetchAPI` when `response.ok === false`.

**Alternatives considered**:
- *FileApiError specific to file operations*: Rejected — duplicating error logic per namespace is unnecessary. All API calls benefit from richer errors.
- *No enhancement*: Rejected — backend returns structured errors (`{ error, code }`) and the frontend should be able to inspect the `code` for conditional handling (e.g., `"file_not_found"` vs `"unsupported_type"`).

**Rationale**: `ApiError extends Error` so existing `catch (e) { e.message }` code continues to work. The `code` and `statusCode` fields are optional (not all errors come from the server), making it a drop-in enhancement.

### D2: Download via `window.open`

**Choice**: Use `window.open(url)` for file downloads instead of `fetch` + blob + click.

**Alternatives considered**:
- *fetch + blob + createObjectURL + click*: Would allow error catching but adds complexity. Backend errors for downloads are rare (same path validation as content read), and the browser's native download UX is better.
- *Programmatic `<a>` click without fetch*: Same effect as `window.open` with less visibility.

**Rationale**: The PRD specification calls for `window.open`. The backend already returns proper `Content-Disposition` headers, so the browser handles the download automatically.

### D3: Prompt template system design

**Choice**: Define typed templates with `PromptType`, `PromptTemplate` interface, a `PROMPT_TEMPLATES` registry, and `currentOperation` state functions.

**Template structure**:
```typescript
type PromptType = "prd_generation" | "wireframe_generation" | "wireframe_analysis";

interface PromptTemplate {
  id: PromptType;
  name: string;
  icon: string;
  template: string;
  requiresUserInput: boolean;
  handlerFlag: string;
}
```

**Operation state**:
```typescript
let currentOperation: { type: PromptType; data?: unknown } | null = null;
startOperation(type, data?) → void
getCurrentOperation() → operation | null
clearCurrentOperation() → void
buildPromptWithTemplate(templateId, userInput) → string
```

**Alternatives considered**:
- *Keep wireframe prompts separate, add PRD separately*: Rejected — leads to code duplication. The wireframe pattern is already a template system, just not generalized.
- *React context for operation state*: Rejected — `currentOperation` is a transient flag used within a single send cycle, not UI state. A module-level variable is simpler and matches the existing `pendingCanvasActionRef` pattern.

### D4: Backward compatibility for wireframe prompts

**Choice**: Migrate prompt strings and helper functions into `promptTemplates.ts`. `wireframePrompts.ts` becomes a re-export shim.

**Rationale**: `AIChat.tsx` imports from `wireframePrompts.ts`. Changing imports in Phase 2 would create unnecessary churn — the re-wiring is planned for Phase 4. The shim ensures existing wireframe code continues to work without modification.

## Risks / Trade-offs

| Risk | Mitigation |
|---|---|
| `@ant-design/md-editor` API not compatible with antd v6 / React 18 | Verify version compatibility during install; the package explicitly supports React 18 and antd 5+ |
| Path encoding edge cases in query strings | Use `encodeURIComponent` consistently; backend already handles decoding |
| Wireframe prompt migration breaks existing wireframe flow | Re-export all existing exports from `wireframePrompts.ts` through `promptTemplates.ts`; verify wireframe generation still works |
| `window.open` blocked by popup blockers | Most browsers allow `window.open` called from a user click handler; this will be triggered from right-click menus or action buttons in Phase 3 |
