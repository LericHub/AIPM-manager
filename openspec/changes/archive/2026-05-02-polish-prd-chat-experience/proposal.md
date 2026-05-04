## Why

After the AIChat PRD integration lands, the workflow still needs a dedicated pass for end-to-end verification and interaction polish. The current planning document groups testing, delete/download validation, loading/error feedback, and UI refinements into a final phase, and separating that work keeps the core integration change smaller and easier to stabilize.

## What Changes

- Add a dedicated post-integration change for manual verification of the PRD workflow across file tree browsing, Markdown editing, file cards, prompt-triggered PRD generation, delete, and download actions.
- Improve UX details discovered during verification, including loading states, empty/error messaging, and visual polish for the PRD-related chat and preview surfaces.
- Tighten PRD workflow reliability in the existing frontend experience without introducing new backend APIs or expanding the overall feature scope.

## Capabilities

### New Capabilities
- `prd-workflow-verification`: Structured end-to-end verification coverage for PRD browsing, editing, generation, file-card navigation, delete, and download flows.
- `prd-workflow-ux-polish`: Final interaction polish for PRD-related loading states, error handling, and UI presentation in the existing chat and preview experience.

### Modified Capabilities
- None.

## Impact

- Primarily affects frontend PRD workflow surfaces that were added in the previous changes, especially `AIChat.tsx`, `PRDPreview`, `FileTree`, `ChatFileCard`, and `PromptTemplateSelector`.
- Focuses on verification and UX refinement rather than introducing new product capabilities or backend contracts.
- Keeps the PRD implementation split cleanly into two executable changes: integration first, polish and validation second.
