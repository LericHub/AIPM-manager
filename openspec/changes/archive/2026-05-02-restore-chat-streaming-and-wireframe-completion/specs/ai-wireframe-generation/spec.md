## MODIFIED Requirements

### Requirement: AI can generate wireframe from user prompt
The system SHALL allow users to input a natural language description of a UI design and generate a corresponding wireframe in tldraw format. The system SHALL preserve the normal assistant streaming bubble during generation, and SHALL parse the wireframe result only from the completion-stage payload path so that wireframe handling does not break normal chat rendering.

#### Scenario: Successful wireframe generation
- **WHEN** user enters a design prompt in the chat
- **AND** user triggers wireframe generation
- **THEN** system SHALL send the prompt to the LLM with wireframe generation instructions
- **AND** the assistant bubble SHALL continue streaming as a normal chat reply while text deltas are arriving
- **AND** after the reply reaches the completion-stage payload path, the system SHALL parse the returned tldraw JSON and render it in the canvas

#### Scenario: Empty prompt validation
- **WHEN** user triggers wireframe generation without any current design requirement to send
- **THEN** system SHALL show a warning explaining that a design prompt is required
- **AND** no wireframe generation request SHALL be attempted

## ADDED Requirements

### Requirement: Wireframe result presentation SHALL occur after payload handling completes
The system SHALL present wireframe generation success or failure as a completion-stage result without exposing raw machine-readable payloads as the primary chat content.

#### Scenario: Wireframe generation succeeds
- **WHEN** the final wireframe payload is valid and the canvas update succeeds
- **THEN** the system SHALL update the tldraw canvas with the generated wireframe
- **AND** the chat UI SHALL show a wireframe success result state for that reply

#### Scenario: Wireframe generation fails to parse or load
- **WHEN** the final wireframe payload is missing, invalid, or cannot be loaded into the canvas
- **THEN** the system SHALL keep the existing chat reply rendering intact
- **AND** the chat UI SHALL show a wireframe failure result state with an error message
