## Context

Phase 1 introduced project-scoped file APIs, Phase 2 introduced frontend file clients and prompt template infrastructure, and Phase 3 introduced reusable PRD preview components. The remaining gap is the actual AI chat workflow: `AIChat.tsx` still only understands wireframe and Penpot preview modes, does not render PRD document previews, and treats `file_change` SSE events as debug logs.

The current chat page already contains state for preview switching, optimistic message sending, wireframe result handling, and SSE subscription logic. Phase 4 must integrate PRD preview behavior into that page without destabilizing the existing wireframe and Penpot flows. A key constraint is that the current `file_change` event payload from the backend only includes `filename`, `mime`, `url`, and `source`; it does not include a resolved workspace `filePath` or a summary payload suitable for a file card.

## Goals / Non-Goals

**Goals:**
- Extend `AIChat.tsx` to support a third preview mode for PRD documents.
- Render the Phase 3 `PRDPreview`, `ChatFileCard`, and `PromptTemplateSelector` components in the AI chat page.
- Handle `file_change` events by creating clickable file-card messages and switching the preview to the generated PRD when appropriate.
- Connect the generic prompt template system so PRD generation and wireframe quick actions use a shared entry point.
- Keep the phase frontend-focused and additive, reusing the existing backend event stream.

**Non-Goals:**
- No new backend endpoints or event types.
- No redesign of the broader chat streaming model or session architecture.
- No changes to Phase 3 reusable components beyond what is necessary for page integration.
- No attempt to solve every possible generated-file ambiguity (for example duplicate filenames across directories) beyond a documented best-effort strategy.

## Decisions

### D1: Integrate PRD preview as a third `PreviewMode` inside `AIChat.tsx`

`AIChat.tsx` will extend its existing preview mode state from `"wireframe" | "penpot"` to `"wireframe" | "penpot" | "prd"` and add a `currentPrdFile` state for the selected document. The page will render `PRDPreview` when the mode is `prd` and keep the existing wireframe/Penpot rendering branches unchanged.

Alternative considered: Add a separate route or modal for PRD documents. Rejected because the planning document and current product layout both treat document preview as part of the right-hand workspace pane.

### D2: Represent generated-file cards as frontend message metadata, not a new message role

The frontend chat message type will be extended so a message can carry a `systemType`/metadata variant for file cards, including at minimum `fileName`, resolved `filePath`, and a summary string. The file card will still be rendered inside the existing `messages.map(...)` flow.

Alternative considered: Introduce a new message role or a separate parallel file-card list. Rejected because it would complicate message ordering and diverge from the current page's single message timeline.

### D3: Resolve PRD file paths on the frontend using the existing file tree API

Because `file_change` currently lacks a workspace `filePath`, the frontend will resolve the file path by querying the existing project file tree and matching the reported filename against supported files. This is a best-effort strategy that keeps the phase frontend-only.

Alternative considered: Change the backend to add `filePath` to `file_change`. Rejected for this phase because the proposal explicitly keeps the work frontend-scoped; if filename-only resolution proves too brittle, a later follow-up can extend the backend event payload.

### D4: Reuse prompt template infrastructure and migrate wireframe quick actions into the shared flow

The sender area will render `PromptTemplateSelector` and use `buildPromptWithTemplate`, `startOperation`, `getCurrentOperation`, and `clearCurrentOperation` as the generic operation flow. Existing wireframe quick actions should be rewritten to use the same template-selection path rather than maintaining a completely separate prompt injection pattern.

Alternative considered: Add PRD template handling only and leave wireframe actions unchanged. Rejected because it would preserve duplicate prompt-action behavior in the same page.

### D5: Keep summary extraction lightweight and chat-local

The PRD generation prompt already instructs the AI to produce a short summary in the chat. This phase will treat the assistant message content associated with the generation flow as the source of truth for file-card summary text, using a lightweight extraction or truncation strategy rather than requiring structured summary data from the backend.

Alternative considered: Require the backend or SDK to emit structured summary metadata. Rejected for this phase because no such payload exists today and introducing it would turn a frontend integration change into a backend protocol change.

## Risks / Trade-offs

- Filename-only `file_change` resolution can pick the wrong file if multiple directories contain the same basename → Prefer best-effort matching and document the limitation; if it proves real in practice, follow up with a backend `filePath` payload.
- Assistant summary text may be noisy or not follow an ideal format → Use a simple fallback such as truncating the assistant message content when structured extraction is not possible.
- Moving wireframe quick actions onto the generic prompt-template flow can regress existing behavior → Keep the existing wireframe completion handling logic intact while swapping only the prompt entry path.
- `AIChat.tsx` is already large and stateful → Keep this phase narrowly scoped to PRD preview mode, file-card rendering, and prompt action integration instead of broader page refactors.
- `PRDPreview` currently owns its own tree refresh and selected-file state → Pass only the minimal external state needed (`initialFile`/selected file) and avoid over-coupling the page to its internals.

## Migration Plan

- No data or backend migration is required.
- Roll out as an additive frontend change in `AIChat.tsx`, preserving the existing wireframe and Penpot code paths until the PRD path is explicitly selected.
- If regressions appear, rollback is limited to removing the new message metadata handling, PRD preview branch, and sender toolbar integration.

## Open Questions

- Whether the frontend should maintain a cached copy of the latest file tree to reduce repeated `getTree` calls during file resolution, or resolve on-demand inside the `file_change` handler only.
- Whether duplicate filenames across directories are realistic enough in this product that the backend event payload should be extended immediately instead of accepting best-effort frontend resolution.
