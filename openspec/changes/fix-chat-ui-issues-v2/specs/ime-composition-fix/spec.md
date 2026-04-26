## ADDED Requirements

### Requirement: 跨浏览器输入法状态正确检测
The system SHALL correctly detect IME composition state across different browsers including Safari and Chrome.

#### Scenario: User types with IME on Safari
- **WHEN** user is typing with IME active on Safari
- **AND** presses Enter key
- **THEN** the system SHALL NOT send the message
- **AND** the composition text SHALL be inserted correctly

#### Scenario: User selects IME candidate then presses Enter
- **WHEN** user has IME candidate selected
- **AND** presses Enter to commit the candidate
- **AND** user then presses Enter again to send
- **THEN** the system SHALL send the message correctly

#### Scenario: Composition end followed by keydown
- **WHEN** compositionend event fires
- **AND** keydown event fires shortly after
- **THEN** isComposing state SHALL remain true during keydown
- **AND** the message SHALL be sent correctly

### Requirement: setTimeout 延迟清除 composition 状态
The system SHALL use setTimeout to delay clearing composition state to handle cross-browser timing differences.

#### Scenario: Composition end fires
- **WHEN** compositionend event fires
- **THEN** isComposing SHALL be set to false AFTER current event loop completes
- **AND** the next keydown event can correctly check the state