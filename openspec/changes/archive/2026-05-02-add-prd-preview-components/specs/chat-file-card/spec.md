## ADDED Requirements

### Requirement: Generated file cards are visually distinct from plain chat text
The system SHALL provide a reusable chat file card component that renders a generated file's name and summary in a clickable surface that is visually distinct from a normal assistant text bubble.

#### Scenario: Render file card summary
- **WHEN** the parent renders a chat file card with a file name and summary
- **THEN** the card displays both pieces of information in a single distinct file-oriented UI block

### Requirement: File card click is delegated to the parent
The system SHALL invoke a parent-provided click handler when the file card is activated so later chat integrations can decide how to open the related document.

#### Scenario: Click file card
- **WHEN** the user clicks the rendered chat file card
- **THEN** the card calls the parent-provided activation handler

### Requirement: File cards support compact generated-file summaries
The system SHALL support short generated-file summaries without requiring the card to parse or derive summary text itself.

#### Scenario: Summary is rendered as provided
- **WHEN** the parent supplies a one- or two-sentence summary string
- **THEN** the card renders that summary verbatim below the file name
