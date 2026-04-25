## ADDED Requirements

### Requirement: User can compress session context
The system SHALL provide a button to trigger context compaction for the active session.

#### Scenario: User clicks compose button and compaction succeeds
- **WHEN** user clicks the "压缩上下文" (Compress Context) button
- **THEN** button shows loading/disabled state
- **THEN** backend calls OpenCode SDK session.summarize() API
- **THEN** user sees a success toast when compaction completes
- **THEN** button returns to normal state

#### Scenario: Compaction fails
- **WHEN** user clicks compose button
- **THEN** button shows loading/disabled state
- **THEN** compaction fails for any reason
- **THEN** user sees an error toast
- **THEN** button returns to normal state
