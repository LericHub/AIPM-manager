## 1. Dependency Setup

- [x] 1.1 Install `@ant-design/md-editor` in frontend `package.json`
- [x] 1.2 Verify `@ant-design/x` (v2.5.0) is already installed and provides folder-tree UI support via `Folder`

## 2. Frontend File API Client

- [x] 2.1 Add `FileNode` interface to `src/app/api/client.ts` matching backend type
- [x] 2.2 Add `ApiError` class extending `Error` with `code` and `statusCode` fields
- [x] 2.3 Update `fetchAPI` to parse `code` from error response body and throw `ApiError`
- [x] 2.4 Add `files.getTree` method: GET `/projects/{pid}/files/tree` returning `FileNode[]`
- [x] 2.5 Add `files.getContent` method: GET `/projects/{pid}/files/content?path={encoded}` returning `{ content: string }`
- [x] 2.6 Add `files.saveContent` method: PUT `/projects/{pid}/files/content` with body `{ path, content }` returning `{ success: boolean }`
- [x] 2.7 Add `files.delete` method: DELETE `/projects/{pid}/files?path={encoded}` returning `{ success: boolean }`
- [x] 2.8 Add `files.download` method: `window.open` to the download URL
- [x] 2.9 Verify frontend build passes after client.ts changes

## 3. Prompt Template System

- [x] 3.1 Create `src/app/utils/promptTemplates.ts` with `PromptType` and `PromptTemplate` type definitions
- [x] 3.2 Add `prd_generation` template to the `PROMPT_TEMPLATES` registry
- [x] 3.3 Migrate `WIREFRAME_GENERATION_PROMPT` content into `wireframe_generation` template
- [x] 3.4 Migrate `WIREFRAME_ANALYSIS_PROMPT_PREFIX` content into `wireframe_analysis` template
- [x] 3.5 Implement `startOperation`, `getCurrentOperation`, `clearCurrentOperation` for module-level state
- [x] 3.6 Implement `buildPromptWithTemplate(templateId, userInput)` function
- [x] 3.7 Re-export all existing wireframe exports from `promptTemplates.ts` through `wireframePrompts.ts` for backward compatibility
- [x] 3.8 Verify frontend build passes after prompt template changes

## 4. Final Verification

- [x] 4.1 Run `npm run build` (frontend) and confirm it compiles cleanly
- [x] 4.2 Verify backend `npm run build` still passes (no regression)
