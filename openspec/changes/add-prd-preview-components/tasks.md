## 1. File Tree Component

- [x] 1.1 Create `src/app/components/FileTree.tsx` with project/file selection props and internal tree loading state
- [x] 1.2 Implement API-to-tree adaptation from `api.files.getTree` `FileNode[]` data into the rendered tree node shape
- [x] 1.3 Render a navigable tree for supported project documents with controlled selected and expanded state
- [x] 1.4 Add file-level download and delete actions, including delete confirmation and tree refresh after successful actions
- [x] 1.5 Add empty, loading, and failure states for document tree fetches

## 2. PRD Preview Component

- [x] 2.1 Create `src/app/components/PRDPreview.tsx` with local state for current file, content, dirty status, loading, saving, and error handling
- [x] 2.2 Compose `PRDPreview` with `FileTree` so selecting a file loads content through `api.files.getContent`
- [x] 2.3 Integrate `@ant-design/md-editor` for `.md` files, including remount-on-file-change behavior and dirty-state updates on edit
- [x] 2.4 Implement explicit Markdown save flow through `api.files.saveContent` and clear dirty state on success
- [x] 2.5 Implement read-only `.html` preview with sandboxed iframe `srcDoc` rendering
- [x] 2.6 Add empty and error states for no selection, unsupported preview cases, and failed content loads
- [x] 2.7 Clear or refresh preview state correctly after deleting the currently opened file

## 3. Reusable Chat and Toolbar Components

- [x] 3.1 Create `src/app/components/ChatFileCard.tsx` with props for file name, summary, and activation callback
- [x] 3.2 Implement a visually distinct clickable file-card layout that renders the provided file summary verbatim
- [x] 3.3 Create `src/app/components/PromptTemplateSelector.tsx` driven by `PROMPT_TEMPLATES`
- [x] 3.4 Implement template action rendering with icon/name display and parent callback using the selected `PromptType`
- [x] 3.5 Keep both reusable components side-effect free so they do not directly send messages or mutate operation state

## 4. Verification

- [x] 4.1 Verify the new components compile cleanly in the frontend build
- [ ] 4.2 Manually verify tree load/select/save/delete/download flows against the existing file API
- [ ] 4.3 Manually verify Markdown editing, HTML read-only preview, file-card click callback, and prompt-toolbar selection callback behavior
