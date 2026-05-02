## ADDED Requirements

### Requirement: FileNode type definition
The frontend API client SHALL define a `FileNode` interface matching the backend response format, with fields `key` (string), `title` (string), `isLeaf` (boolean), and optional `children` (FileNode[]).

#### Scenario: FileNode matches backend response
- **WHEN** the backend returns `[{ "key": "docs/prd.md", "title": "prd.md", "isLeaf": true }]`
- **THEN** TypeScript type-checks the response as `FileNode[]` without errors

### Requirement: ApiError class for enhanced error handling
The API client SHALL define an `ApiError` class extending `Error` with optional `code` (string) and `statusCode` (number) fields, thrown by `fetchAPI` when the server responds with a non-2xx status.

#### Scenario: ApiError carries backend error details
- **WHEN** `fetchAPI` receives a 404 response with body `{ "error": "File not found", "code": "file_not_found" }`
- **THEN** the thrown error is an instance of `ApiError` with `message` "File not found", `code` "file_not_found", and `statusCode` 404

#### Scenario: ApiError backward compatibility
- **WHEN** existing code catches the error and accesses `error.message`
- **THEN** the error message string matches the previous Error behavior

### Requirement: Get file tree API method
The `api.files.getTree` method SHALL send a GET request to `/api/projects/{projectId}/files/tree` and return a `FileNode[]` array.

#### Scenario: Successful file tree fetch
- **WHEN** `api.files.getTree("proj-1")` is called with an existing project
- **THEN** the method returns a `FileNode[]` array representing the project's workspace file tree

#### Scenario: Project not found
- **WHEN** `api.files.getTree("nonexistent")` is called
- **THEN** an `ApiError` is thrown with `code` "project_not_found" and `statusCode` 404

### Requirement: Get file content API method
The `api.files.getContent` method SHALL send a GET request to `/api/projects/{projectId}/files/content?path={encodedPath}` and return `{ content: string }`.

#### Scenario: Successful content fetch
- **WHEN** `api.files.getContent("proj-1", "docs/prd.md")` is called
- **THEN** the method returns `{ content: "<markdown content>" }`

#### Scenario: Path is URL-encoded
- **WHEN** `api.files.getContent("proj-1", "docs/my file.md")` is called with a path containing spaces
- **THEN** the path is encoded as `docs/my%20file.md` in the query string

### Requirement: Save file content API method
The `api.files.saveContent` method SHALL send a PUT request to `/api/projects/{projectId}/files/content` with JSON body `{ path, content }` and return `{ success: boolean }`.

#### Scenario: Successful save
- **WHEN** `api.files.saveContent("proj-1", "docs/prd.md", "# Hello")` is called
- **THEN** the method returns `{ success: true }` and the file is written on the server

#### Scenario: Empty content save
- **WHEN** `api.files.saveContent("proj-1", "docs/prd.md", "")` is called with empty content
- **THEN** the method returns `{ success: true }` and the empty file is written on the server

### Requirement: Delete file API method
The `api.files.delete` method SHALL send a DELETE request to `/api/projects/{projectId}/files?path={encodedPath}` and return `{ success: boolean }`.

#### Scenario: Successful delete
- **WHEN** `api.files.delete("proj-1", "docs/old.md")` is called
- **THEN** the method returns `{ success: true }`

#### Scenario: File not found
- **WHEN** `api.files.delete("proj-1", "docs/nonexistent.md")` is called
- **THEN** an `ApiError` is thrown with `code` "file_not_found" and `statusCode` 404

### Requirement: Download file API method
The `api.files.download` method SHALL open the download URL in a new browser tab using `window.open`, targeting `/api/projects/{projectId}/files/download?path={encodedPath}`.

#### Scenario: Trigger download
- **WHEN** `api.files.download("proj-1", "docs/prd.md")` is called
- **THEN** the browser opens `http://localhost:3001/api/projects/proj-1/files/download?path=docs%2Fprd.md` in a new tab

### Requirement: Files namespace follows existing API client pattern
The `files` namespace SHALL be added to the existing `api` object as a sibling to `models`, `projects`, and `sessions`, using the same `fetchAPI<T>` helper and `API_BASE` constant.

#### Scenario: Namespace consistency
- **WHEN** `api.files.getTree(...)` is called
- **THEN** the request URL starts with `http://localhost:3001/api/projects/`
