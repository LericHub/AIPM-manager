## 1. Backend Workspace Tree And Validation

- [x] 1.1 Update backend workspace tree generation in `src/server/src/services/file.ts` to include all directories and all files instead of filtering the tree by previewable extensions
- [x] 1.2 Ensure empty directories remain present in the returned `FileNode[]` hierarchy
- [x] 1.3 Separate previewable file validation from tree visibility so `.json` can be read for preview while unsupported files still fail clearly when preview is requested
- [x] 1.4 Preserve delete and download support for visible files after the tree becomes a full workspace browser

## 2. Frontend Tree And Preview Behavior

- [x] 2.1 Update `FileTree.tsx` to render the full workspace tree returned by the backend without assuming only previewable files are present
- [x] 2.2 Extend `PRDPreview.tsx` preview branching to support `.json` as a read-only preview type
- [x] 2.3 Keep `.md` editable/saveable and `.html` read-only while showing a clear unsupported-preview state for all other selected file types
- [x] 2.4 Update preview copy and file-type indicators so users can distinguish previewable and unsupported file selections

## 3. Verification

- [x] 3.1 Verify the tree shows nested directories, empty directories, previewable files, and non-previewable files from a real workspace
- [x] 3.2 Verify `.md`, `.json`, and `.html` selection behavior matches the intended editable/read-only preview rules
- [x] 3.3 Verify unsupported file types remain visible in the tree but show a clear unsupported-preview message in the right-hand pane
- [x] 3.4 Run frontend and backend build verification after the changes
