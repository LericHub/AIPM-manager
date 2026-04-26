## ADDED Requirements

### Requirement: AI can generate wireframe from user prompt
The system SHALL allow users to input a natural language description of a UI design and generate a corresponding wireframe in tldraw format.

#### Scenario: Successful wireframe generation
- **WHEN** user enters a design prompt (e.g., "design an e-commerce homepage") in the chat
- **AND** user clicks "AI 生成" button
- **THEN** system sends prompt to LLM with generation instructions
- **AND** system renders the returned tldraw JSON in the canvas

#### Scenario: Empty prompt validation
- **WHEN** user clicks "AI 生成" with no preceding user message
- **THEN** system shows warning message "请先输入设计需求"
- **AND** no generation is attempted

### Requirement: Generated wireframe uses basic tldraw shapes
The system SHALL generate wireframes using only basic tldraw shapes: rectangles and text.

#### Scenario: Wireframe contains only allowed shapes
- **WHEN** AI generates a wireframe
- **THEN** the output JSON SHALL contain only "geo" (rectangle) and "text" shape types
- **AND** page dimensions SHALL be 375px width × 812px height

### Requirement: User can edit AI-generated wireframe
The system SHALL allow users to edit the AI-generated wireframe directly in the tldraw canvas.

#### Scenario: User edits wireframe
- **WHEN** wireframe is displayed in canvas
- **THEN** user can move, resize, add, or delete shapes using tldraw's built-in tools
- **AND** canvas state updates in real-time
