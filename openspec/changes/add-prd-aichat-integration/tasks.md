## 1. AIChat Preview State And Message Typing

- [x] 1.1 Extend `PreviewMode` in `src/app/pages/AIChat.tsx` to support `prd` and add page state for the currently selected PRD file
- [x] 1.2 Extend frontend chat message typing in `src/app/api/client.ts` to represent file-card metadata needed by the chat page
- [x] 1.3 Import and wire the Phase 3 `PRDPreview`, `ChatFileCard`, and `PromptTemplateSelector` components into `AIChat.tsx`

## 2. PRD Preview Pane Integration

- [x] 2.1 Add a PRD preview tab/button to the existing right-hand preview controls in `AIChat.tsx`
- [x] 2.2 Render `PRDPreview` as the third preview branch while preserving the existing wireframe and Penpot branches
- [x] 2.3 Pass the selected PRD file into `PRDPreview` so chat interactions can open generated documents programmatically

## 3. File Change And File Card Flow

- [x] 3.1 Implement frontend resolution of a workspace file path from `file_change` event filename data using the existing project file tree API
- [x] 3.2 Handle `file_change` SSE events by creating file-card chat messages with file name, resolved path, and summary text
- [x] 3.3 Auto-switch to PRD preview mode when the active prompt operation is `prd_generation` and the generated file can be resolved
- [x] 3.4 Clear prompt operation state after the PRD generation file-change flow is handled
- [x] 3.5 Render `ChatFileCard` inside the existing message timeline and open the related PRD preview when clicked

## 4. Prompt Template Sender Integration

- [x] 4.1 Render `PromptTemplateSelector` in the AI chat sender area
- [x] 4.2 Implement template selection handling with `buildPromptWithTemplate`, including validation for templates that require user input
- [x] 4.3 Set and clear shared prompt operation state for PRD generation and other template-triggered actions
- [x] 4.4 Migrate existing wireframe quick actions to use the shared prompt-template flow without breaking wireframe result handling

## 5. Verification

- [x] 5.1 Verify the AI chat page still builds successfully after PRD preview integration changes
- [ ] 5.2 Manually verify PRD preview tab switching, file-card rendering, and clicking a file card opens the corresponding document
- [ ] 5.3 Manually verify PRD template selection, input validation, and auto-switch to PRD preview after a generated file is detected
- [ ] 5.4 Manually verify existing wireframe generation and analysis flows still work after the prompt-template integration
