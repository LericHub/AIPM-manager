## Why

The current PRD file tree only shows a filtered subset of the workspace: Markdown and HTML files plus the directories needed to reach them. This makes the tree useful for previewing supported documents, but it hides the actual workspace structure and prevents users from understanding where other project assets live.

## What Changes

- Change the workspace file tree to show all directories and all files in the project workspace rather than filtering the tree down to previewable file types.
- Add `.json` as a previewable file type in the right-hand preview surface.
- Keep `.md` and `.html` preview behavior, but treat previewability as a separate concern from tree visibility.
- Show a clear unsupported-preview state when the user selects a file type that appears in the tree but cannot be rendered in the right-hand pane.

## Capabilities

### New Capabilities
- `workspace-tree-visibility`: Full workspace tree visibility, including all directories, empty folders, and files regardless of preview support.
- `selective-file-preview`: Right-hand preview behavior that supports `.md`, `.json`, and `.html`, while clearly rejecting unsupported file types.

### Modified Capabilities
- `prd-document-preview`: The document tree and preview workflow currently only covers `.md` and `.html` files and only exposes directories containing those supported files; its requirement needs to change to separate tree visibility from preview support.

## Impact

- Affects backend workspace tree construction and file validation in `src/server/src/services/file.ts`.
- Affects frontend tree rendering and preview branching in `src/app/components/FileTree.tsx` and `src/app/components/PRDPreview.tsx`.
- Changes the effective contract of `api.files.getTree` from "previewable document tree" to "workspace tree" while keeping the same node shape.
