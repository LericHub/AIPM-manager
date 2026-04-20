## ADDED Requirements

### Requirement: UI components use TDesign
The system SHALL use TDesign React component library for all UI components in ProjectList and AIChat pages.

#### Scenario: ProjectList uses TDesign Dialog
- **WHEN** user clicks "新建项目" button
- **THEN** TDesign Dialog component is displayed

#### Scenario: ProjectList uses TDesign Input
- **WHEN** user interacts with search input
- **THEN** TDesign Input component is used

#### Scenario: ProjectList uses TDesign Button
- **WHEN** user clicks any button in ProjectList page
- **THEN** TDesign Button component is used

#### Scenario: AIChat uses TDesign components
- **WHEN** user interacts with AIChat page
- **THEN** TDesign components are used for all UI elements

### Requirement: Node count display removed
The system SHALL NOT display node count on project cards.

#### Scenario: Node count not displayed
- **WHEN** user views project list
- **THEN** node count information is not visible on project cards

### Requirement: Layout and interaction preserved
The system SHALL maintain the same page layout and interaction logic while using TDesign components.

#### Scenario: Page layout unchanged
- **WHEN** user views ProjectList or AIChat pages
- **THEN** page layout and visual structure remain identical to original

#### Scenario: Interaction logic unchanged
- **WHEN** user performs any action in ProjectList or AIChat pages
- **THEN** interaction behavior and functionality remain identical to original

---

## MVP 阶段新增需求

### Requirement: AI thinking state displayed
The system SHALL display a thinking state when AI is processing a request.

#### Scenario: Thinking state shown during AI processing
- **WHEN** AI is generating a response
- **THEN** system displays "正在思考中..." with loading animation
- **AND** user can cancel the thinking operation

### Requirement: Markdown content rendered
The system SHALL render Markdown-formatted content in AI messages.

#### Scenario: Markdown displayed
- **WHEN** AI message contains Markdown syntax (headers, lists, bold, italic, code blocks)
- **THEN** system renders the content with proper Markdown formatting

### Requirement: Message can be copied
The system SHALL allow users to copy message content to clipboard.

#### Scenario: Message copied successfully
- **WHEN** user clicks copy button on a message
- **THEN** message content is copied to clipboard
- **AND** system displays a success notification
