## ADDED Requirements

### Requirement: Auto-start OpenCode server
The system SHALL automatically start the OpenCode server when the BFF backend starts.

#### Scenario: Successful auto-start
- **WHEN** user runs `npm run dev` in the server directory
- **THEN** system starts `opencode serve --port 4096` as a child process
- **AND** system waits for OpenCode server to be healthy
- **AND** system starts the BFF server on port 3001

#### Scenario: OpenCode server health check
- **WHEN** OpenCode server child process is started
- **THEN** system polls `http://localhost:4096` every 200ms
- **AND** system proceeds to start BFF only after receiving a successful response
- **AND** system times out after 30 seconds if server never becomes healthy

### Requirement: Process lifecycle management
The system SHALL manage the lifecycle of both the BFF and OpenCode server processes.

#### Scenario: Clean shutdown on signal
- **WHEN** the BFF process receives SIGINT or SIGTERM
- **THEN** system kills the OpenCode server child process
- **AND** system exits cleanly

#### Scenario: OpenCode server exits unexpectedly
- **WHEN** the OpenCode server child process exits unexpectedly
- **THEN** system logs the error
- **AND** system exits the BFF process

### Requirement: Fixed port configuration
The system SHALL use a fixed port for the OpenCode server.

#### Scenario: OpenCode server uses port 4096
- **WHEN** OpenCode server is started
- **THEN** it SHALL listen on port 4096
- **AND** the SDK client in `opencode.ts` SHALL connect to `http://localhost:4096`
