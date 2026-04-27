## ADDED Requirements

### Requirement: Assistant reply bubble SHALL continue streaming through the full reply lifecycle
The system SHALL create one optimistic assistant bubble when a user sends a message, and that same visible bubble SHALL continue receiving streamed text deltas until the reply is finished or stopped.

#### Scenario: Normal streaming reply
- **WHEN** the user sends a chat message
- **THEN** the frontend SHALL create exactly one optimistic assistant bubble for that reply
- **AND** subsequent assistant text deltas SHALL append into that same visible bubble
- **AND** the frontend SHALL NOT replace the visible bubble with a new one during streaming

#### Scenario: Early assistant metadata event
- **WHEN** the frontend receives an assistant completion or metadata event before all text deltas have arrived
- **THEN** the visible assistant bubble SHALL continue accepting later deltas
- **AND** the frontend SHALL NOT mark the reply as fully rendered solely because that early event was received

### Requirement: Assistant completion handling SHALL be separated from streaming rendering
The system SHALL treat completion-stage actions, including wireframe parsing and final status updates, as logic that runs after or alongside streaming completion without breaking the streaming bubble update path.

#### Scenario: Wireframe completion after streaming
- **WHEN** a reply is designated as a wireframe-generation response
- **THEN** the chat bubble SHALL preserve the normal streaming behavior while the reply text is arriving
- **AND** wireframe-specific parsing or status presentation SHALL occur only in the completion-stage handling path

#### Scenario: Streaming reply stop
- **WHEN** the user stops a reply before completion
- **THEN** the visible assistant bubble SHALL keep all deltas received before the stop
- **AND** the bubble SHALL be marked stopped without creating or switching to a different assistant bubble
