## ADDED Requirements

### Requirement: Delta events SHALL include correlation metadata
The BFF SSE contract SHALL include enough message-correlation data on assistant delta events for the frontend to associate each delta with the correct assistant reply even when completion events arrive earlier or out of order.

#### Scenario: Delta event emitted by BFF
- **WHEN** the BFF translates an OpenCode assistant text-delta event into an SSE event for the frontend
- **THEN** the emitted delta event SHALL include the delta text
- **AND** the emitted delta event SHALL include the backend assistant message identifier when that identifier is available from the upstream SDK event

### Requirement: Frontend correlation SHALL tolerate event reordering
The frontend SHALL correlate optimistic assistant state, backend completion events, and backend delta events in a way that does not lose visible streaming content when event order varies.

#### Scenario: Completion arrives before later deltas
- **WHEN** the frontend receives an assistant completion-related event before one or more later text deltas for the same reply
- **THEN** the frontend SHALL still append those later deltas to the visible reply bubble
- **AND** the frontend SHALL preserve enough local or backend correlation state to avoid dropping the deltas

#### Scenario: Backend ID is available for diagnostics or future routing
- **WHEN** the frontend receives backend message identifiers on SSE events
- **THEN** it SHALL preserve or use them in a way that does not invalidate the active visible streaming bubble
- **AND** normal text rendering SHALL remain correct even if optimistic and backend identifiers differ
