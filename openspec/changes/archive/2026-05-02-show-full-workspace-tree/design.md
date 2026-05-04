## Context

The current workspace tree and preview flow treat visibility and previewability as the same thing: the backend only returns `.md` and `.html` files plus the directories needed to reach them, and the frontend only ever sees that filtered subset. This makes PRD preview tidy, but it hides the real workspace structure and prevents users from browsing the full project tree.

The requested change separates those concerns. The file tree should represent the full workspace, including empty directories and non-previewable files, while the preview pane should decide whether a selected file can be rendered. The current backend validation logic also couples content reads and writes to the same supported-extension set, so the design needs to distinguish between previewable, editable, and unsupported file types.

## Goals / Non-Goals

**Goals:**
- Show all directories and files from the project workspace in the left-hand tree.
- Keep `.md` preview and save behavior.
- Keep `.html` preview-only behavior.
- Add `.json` preview support in the right-hand pane.
- Show an explicit unsupported-preview state when users select files that are visible in the tree but not previewable.

**Non-Goals:**
- No broad file-manager redesign beyond this tree/preview behavior split.
- No support for editing or saving `.json` in this phase.
- No support for previewing binary or rich document formats such as images, PDFs, or office files.
- No backend API shape change for tree nodes beyond what is needed to include additional entries.

## Decisions

### D1: The backend tree API returns the full workspace tree

`getFileTree` will stop filtering tree nodes by previewable extension and instead return every directory and every file under the project workspace. Empty directories will remain visible.

Alternative considered: Fetch a full tree separately on the frontend by walking the workspace through new endpoints. Rejected because the existing tree API is already the natural source of truth and only needs its filtering behavior relaxed.

### D2: Previewability is extension-based and separate from tree visibility

The preview pane will classify files into three buckets:
- `.md`: previewable and editable
- `.html`: previewable and read-only
- `.json`: previewable and read-only
- all other files: visible in the tree but not previewable

Alternative considered: Hide unsupported files in the tree but show all directories. Rejected because it still obscures the real workspace content and only partially solves the user's request.

### D3: `.json` is read-only in this phase

`.json` will be readable in the preview pane, but it will not participate in save flows. This keeps the change focused on visibility and preview while avoiding extra editing semantics or validation requirements.

Alternative considered: Treat `.json` like Markdown and allow editing/saving. Rejected because the request only requires display support and this would expand the change into JSON editing UX and backend save semantics.

### D4: Delete and download actions remain available for visible files

Because the tree becomes a workspace browser rather than just a previewable-document browser, file actions should remain available for visible files even if the right-hand pane cannot preview them.

Alternative considered: Restrict delete/download to previewable types only. Rejected because that would make visible non-previewable files second-class and harder to manage.

## Risks / Trade-offs

- Showing the full tree increases clutter → Use clear unsupported-preview messaging and file-type affordances in the tree.
- Users may expect non-previewable files to work once visible → Mitigate with explicit right-hand unsupported states instead of silent failures.
- Allowing all files into the tree while keeping backend read restrictions means selection paths must fail clearly → Ensure `getFileContent` and the preview pane produce understandable errors or unsupported states.
- Empty directories may increase tree depth without adding preview value → Accepted because visibility of full structure is part of the goal.

## Migration Plan

- No data migration is required.
- Rollout is additive: the same tree API shape remains, but it returns more entries.
- If needed, rollback is straightforward by restoring filtered tree generation and the prior preview-type checks.

## Open Questions

- Whether `.json` should be rendered as formatted text only or through a code-oriented viewer treatment.
- Whether unsupported files in the tree should be visually differentiated before click, or only after selection in the preview pane.
