## ADDED Requirements

### Requirement: AI can analyze existing wireframe
The system SHALL allow users to analyze the current wireframe in the canvas and receive a structured description of the layout.

#### Scenario: Successful wireframe analysis
- **WHEN** canvas contains wireframe shapes
- **AND** user clicks "AI 读取" button
- **THEN** system sends current tldraw JSON to LLM with analysis instructions
- **AND** system displays the analysis result in the chat

#### Scenario: Empty canvas validation
- **WHEN** user clicks "AI 读取" with empty canvas
- **THEN** system shows warning message "画布为空"
- **AND** no analysis is attempted

### Requirement: Analysis returns structured JSON
The system SHALL return wireframe analysis in a structured JSON format.

#### Scenario: Analysis output format
- **WHEN** AI analyzes a wireframe
- **THEN** output SHALL contain:
  - `page_title`: Brief title for the page
  - `elements`: Array of identified UI elements with type, description, and position
  - `layout_summary`: Overall description of the page layout
