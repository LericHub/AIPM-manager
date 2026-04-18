## ADDED Requirements

### Requirement: User can view all projects
The system SHALL display a list of all projects on the project list page.

#### Scenario: Project list loads on page visit
- **WHEN** user navigates to the project list page
- **THEN** system fetches all projects from the API
- **THEN** projects are displayed in a grid or list view
- **THEN** projects are sorted by updatedAt in descending order

#### Scenario: Project card displays correct information
- **WHEN** project list is displayed
- **THEN** each project card shows project name
- **THEN** each project card shows project description
- **THEN** each project card shows last updated time

---

### Requirement: GET /api/projects endpoint
The system SHALL provide a GET /api/projects endpoint that returns all projects.

#### Scenario: Get all projects
- **WHEN** client calls GET /api/projects
- **THEN** endpoint returns an array of all projects
- **THEN** projects are ordered by updatedAt descending
- **THEN** each project contains all required fields

---

### Requirement: User can open a project
The system SHALL allow users to open a project from the project list.

#### Scenario: Clicking project card opens chat page
- **WHEN** user clicks on a project card
- **THEN** user is navigated to the project's chat page
- **THEN** the latest session for that project is automatically selected
