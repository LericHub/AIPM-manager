## Why

Phase 3 created reusable PRD preview components, but the actual chat experience still cannot surface generated PRD files, switch into document preview mode, or trigger PRD generation through the shared prompt template system. This change completes the user-facing workflow inside `AIChat.tsx` so PRD generation, preview, and file-card interactions become part of the existing conversation loop.

## What Changes

- Extend `AIChat.tsx` preview state and UI to support a third preview mode for PRD documents alongside the existing wireframe and Penpot modes.
- Integrate the Phase 3 `PRDPreview`, `ChatFileCard`, and `PromptTemplateSelector` components into the existing AI chat page.
- Handle `file_change` SSE events by creating file-card chat messages and opening newly generated PRD documents when the active operation is PRD generation.
- Extend frontend chat message typing to represent file-card messages and the metadata they need for preview navigation.
- Connect the generic prompt template system to the sender area so PRD generation and existing wireframe actions can share the same template-selection flow.

## Capabilities

### New Capabilities
- `aichat-prd-integration`: AI chat page support for PRD preview mode, PRD file-card messages, and PRD-aware file-change handling.
- `aichat-prompt-template-actions`: AI chat sender integration for reusable prompt templates, including PRD generation and migrated wireframe quick actions.

### Modified Capabilities
- None.

## Impact

- Primarily changes `src/app/pages/AIChat.tsx` and extends `src/app/api/client.ts` chat message typing for file-card metadata.
- Reuses the Phase 2 prompt-template infrastructure and Phase 3 PRD preview/chat card/toolbar components.
- Depends on the existing `file_change` SSE event shape, which currently provides `filename`, `mime`, `url`, and `source` but not a resolved workspace `filePath` or summary payload.
- Introduces no new backend endpoints in this phase, but the frontend must handle imperfect `file_change` event data carefully.
