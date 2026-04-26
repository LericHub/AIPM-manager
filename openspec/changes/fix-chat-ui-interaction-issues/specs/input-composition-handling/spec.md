## ADDED Requirements

### Requirement: 输入法联想时不触发发送
When the user is using an input method editor (IME) for Chinese/Japanese/Korean text input, pressing Enter SHALL NOT trigger message sending.

#### Scenario: User types Chinese with IME active
- **WHEN** user is in Chinese input mode with composition active
- **AND** presses Enter key
- **THEN** message SHALL NOT be sent
- **AND** input field SHALL retain current text

#### Scenario: User selects IME candidate
- **WHEN** user pressesEnter to select an IME candidate
- **AND** composition is ending
- **THEN** message SHALL NOT be sent
- **AND** selected candidate SHALL be inserted into text field

#### Scenario: User sends with Shift+Enter
- **WHEN** user presses Shift+Enter
- **THEN** message SHALL be sent normally
- **AND** new line SHALL be inserted into text field first (if text exists)

### Requirement: 保留 Shift+Enter 换行
Shift+Enter key combination SHALL insert a new line and NOT send the message.

#### Scenario: Shift+Enter pressed with text
- **WHEN** user has text in input field
- **AND** presses Shift+Enter
- **THEN** a new line SHALL be inserted at cursor position
- **AND** message SHALL NOT be sent

#### Scenario: Shift+Enter pressed empty
- **WHEN** input field is empty
- **AND** presses Shift+Enter
- **THEN** message SHALL NOT be sent
- **AND** empty input field SHALL remain unchanged