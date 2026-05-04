## 1. Setup Dependencies

- [x] 1.1 Install `@tldraw/tldraw` package
- [x] 1.2 Verify package installation works

## 2. Create Wireframe Component

- [x] 2.1 Create `src/app/components/WireframeEditor.tsx` component
- [x] 2.2 Add tldraw canvas with basic styling
- [x] 2.3 Implement snapshot loading and onChange callback

## 3. Create Prompt Utils

- [x] 3.1 Create `src/app/utils/wireframePrompts.ts`
- [x] 3.2 Add wireframe generation prompt template
- [x] 3.3 Add wireframe analysis prompt template

## 4. Integrate into AIChat Page

- [x] 4.1 Add wireframe state to `AIChat.tsx`
- [x] 4.2 Replace Penpot area with wireframe panel (or add toggle)
- [x] 4.3 Add toolbar with "AI 生成" and "AI 读取" buttons

## 5. Implement Wireframe Generation

- [x] 5.1 Implement `handleGenerateWireframe` function
- [x] 5.2 Add validation for empty prompt
- [x] 5.3 Integrate with OpenCode session to send prompt
- [x] 5.4 Parse LLM response and load into canvas

## 6. Implement Wireframe Analysis

- [x] 6.1 Implement `handleAnalyzeWireframe` function
- [x] 6.2 Add validation for empty canvas
- [x] 6.3 Integrate with OpenCode session to send canvas JSON
- [x] 6.4 Display analysis result in chat

## 7. Test & Verify

- [x] 7.1 Test end-to-end flow: generate → edit → analyze
- [x] 7.2 Verify UI matches existing style
- [x] 7.3 Test edge cases (invalid JSON, empty canvas, etc.)
