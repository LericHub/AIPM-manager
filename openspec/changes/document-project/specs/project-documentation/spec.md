## ADDED Requirements

### Requirement: README.md startup instructions SHALL be accurate

The README.md file SHALL contain working startup instructions that match the actual project structure and package.json scripts.

#### Scenario: New contributor starts project
- **WHEN** a new contributor clones the repository and follows README instructions
- **THEN** they are able to start both frontend and backend services successfully

#### Scenario: Startup instructions match package.json
- **WHEN** a contributor reads the README "Quick Start" section
- **THEN** all npm commands listed SHALL match available scripts in package.json

### Requirement: Project root SHALL NOT contain temporary files

The project root and subdirectories SHALL NOT contain files that are clearly temporary artifacts including: .tgz archives, empty placeholder files, test/debug/verify scripts, or OS system files (.DS_Store).

#### Scenario: Temporary files are identified
- **WHEN** reviewing the project for temporary files
- **THEN** the following patterns SHALL be considered temporary and removed:
  - `*.tgz` files
  - `test-*`, `debug-*`, `verify-*` prefixed files
  - Empty files (0 bytes)
  - `.DS_Store` files

### Requirement: Internal documentation SHALL cover project architecture

The `docs/` directory SHALL contain structured documentation covering:
1. Project overview and purpose
2. System architecture and component interactions
3. Module design with file locations and responsibilities
4. Feature specifications

#### Scenario: Documentation structure is navigable
- **WHEN** a developer needs to understand the project
- **THEN** they SHALL be able to find docs/README.md as the entry point
- **AND** the architecture.md describes system components
- **AND** the modules.md lists key modules with responsibilities
- **AND** the features.md documents feature specifications

### Requirement: Internal documentation SHALL be in Chinese

All internal documentation SHALL be written in Chinese to serve the development team.

#### Scenario: Documentation language
- **WHEN** reading any file in docs/
- **THEN** the content SHALL be in Chinese (Simplified)
