## 1. Database & Data Model Updates

- [x] 1.1 Update database schema (schema.ts) - replace local_path with workspace_path, add opencode_project_id
- [x] 1.2 Update TypeScript types (types/index.ts) - update Project interface
- [x] 1.3 Update database CRUD functions (db/index.ts) - update all project-related functions

## 2. Backend API Implementation

- [x] 2.1 Add GET /api/projects endpoint (routes/projects.ts)
- [x] 2.2 Add POST /api/projects endpoint (routes/projects.ts)
- [x] 2.3 Implement project creation service (services/project.ts) - workspace directory creation
- [x] 2.4 Implement project creation service - OpenCode project initialization
- [x] 2.5 Implement project creation service - Penpot file creation
- [x] 2.6 Implement project creation service - database save and auto-session creation
- [x] 2.7 Add retry logic for project creation steps

## 3. Frontend Integration

- [x] 3.1 Update API client (api/client.ts) - add getProjects and createProject methods
- [x] 3.2 Update ProjectList page - use real API instead of mockData
- [x] 3.3 Add "New Project" modal/dialog UI
- [x] 3.4 Implement project creation flow in frontend
- [x] 3.5 Update AIChat page - auto-select latest session on entry

## 4. Testing & Validation

- [ ] 4.1 Test project creation end-to-end
- [ ] 4.2 Test project list loading
- [ ] 4.3 Test auto-session creation
- [ ] 4.4 Test entering project with latest session
