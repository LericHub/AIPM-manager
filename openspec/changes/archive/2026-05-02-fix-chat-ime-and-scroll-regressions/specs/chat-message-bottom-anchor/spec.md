## ADDED Requirements

### Requirement: Sending a message SHALL reveal the latest chat bubble
When the user sends a message, the chat view SHALL move to the newest visible message area even if the user was previously scrolled away from the bottom.

#### Scenario: User sends while reading older history
- **WHEN** the user has scrolled up in the chat list
- **AND** the user sends a new message
- **THEN** the chat list SHALL move to the bottom
- **AND** the newly added user message SHALL be visible immediately

#### Scenario: Optimistic assistant placeholder is added
- **WHEN** the system appends the optimistic assistant placeholder for a new send
- **THEN** the chat list SHALL keep the latest assistant bubble area visible

### Requirement: Streaming updates SHALL keep the latest content visible
When the active assistant reply grows or related tool activity is appended, the chat view SHALL remain anchored to the latest visible content.

#### Scenario: Assistant delta arrives after send
- **WHEN** the active assistant message receives a streaming delta
- **THEN** the chat list SHALL stay anchored to the latest visible content

#### Scenario: Tool activity updates current reply
- **WHEN** a tool call or tool result is rendered for the current assistant reply
- **THEN** the chat list SHALL keep the current reply and latest tool activity visible

### Requirement: Auto-scroll SHALL occur after the updated content is renderable
The chat view SHALL perform bottom anchoring only after the message list has been updated enough for the latest content to be renderable.

#### Scenario: Bottom anchor waits for rendered message list
- **WHEN** a send or streaming update changes the message list state
- **THEN** the system SHALL apply bottom anchoring after the updated list content is present in the DOM
- **AND** the view SHALL NOT remain stranded on a blank region that requires manual scrolling to recover
