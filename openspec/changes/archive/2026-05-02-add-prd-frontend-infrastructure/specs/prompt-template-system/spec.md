## ADDED Requirements

### Requirement: Prompt template type definitions
The system SHALL define a `PromptType` string union type and a `PromptTemplate` interface with fields `id`, `name`, `icon`, `template`, `requiresUserInput` (boolean), and `handlerFlag` (string).

#### Scenario: TypeScript enforces template shape
- **WHEN** a developer defines a new template object
- **THEN** TypeScript requires all `PromptTemplate` fields to be present and correctly typed

### Requirement: Template registry
The system SHALL export a `PROMPT_TEMPLATES` constant that maps every `PromptType` to its `PromptTemplate` definition. The registry SHALL include at minimum `prd_generation`, `wireframe_generation`, and `wireframe_analysis` templates.

#### Scenario: All templates are registered
- **WHEN** a consumer reads `PROMPT_TEMPLATES`
- **THEN** the object contains entries for `"prd_generation"`, `"wireframe_generation"`, and `"wireframe_analysis"`

### Requirement: Wireframe generation template
The system SHALL include a `wireframe_generation` template with the same prompt content as the current `WIREFRAME_GENERATION_PROMPT` constant, instructing the AI to generate a tldraw wireframe JSON for a 375x812 mobile canvas.

#### Scenario: Template content matches existing prompt
- **WHEN** `PROMPT_TEMPLATES.wireframe_generation.template` is read
- **THEN** the content is semantically equivalent to `WIREFRAME_GENERATION_PROMPT` from `wireframePrompts.ts`

### Requirement: Wireframe analysis template
The system SHALL include a `wireframe_analysis` template with the same prompt content as the current `WIREFRAME_ANALYSIS_PROMPT_PREFIX` constant, instructing the AI to analyze a wireframe JSON and return structured metadata.

#### Scenario: Template content matches existing prompt
- **WHEN** `PROMPT_TEMPLATES.wireframe_analysis.template` is read
- **THEN** the content is semantically equivalent to `WIREFRAME_ANALYSIS_PROMPT_PREFIX` from `wireframePrompts.ts`

### Requirement: PRD generation template
The system SHALL include a `prd_generation` template that instructs the AI to generate a PRD document in Markdown format, save it to the workspace, and provide a 1-2 sentence summary in the chat.

#### Scenario: PRD template includes all required instructions
- **WHEN** `PROMPT_TEMPLATES.prd_generation.template` is read
- **THEN** the content instructs AI to generate Markdown, save to workspace, and provide a summary

### Requirement: Operation state management
The system SHALL export `startOperation`, `getCurrentOperation`, and `clearCurrentOperation` functions for managing transient prompt operation state. State SHALL be module-level (not React state) and support storing an operation `type` and optional `data`.

#### Scenario: Set and get operation
- **WHEN** `startOperation("prd_generation", { filePath: "docs/prd.md" })` is called
- **THEN** `getCurrentOperation()` returns `{ type: "prd_generation", data: { filePath: "docs/prd.md" } }`

#### Scenario: Clear operation
- **WHEN** `clearCurrentOperation()` is called after an operation was started
- **THEN** `getCurrentOperation()` returns `null`

### Requirement: buildPromptWithTemplate function
The system SHALL export a `buildPromptWithTemplate` function that takes a `PromptType` and optional `userInput` string, and returns a combined prompt string (template content followed by user input).

#### Scenario: Template with user input
- **WHEN** `buildPromptWithTemplate("prd_generation", "a login page")` is called
- **THEN** the returned string contains the PRD template content followed by "a login page"

#### Scenario: Template without user input
- **WHEN** `buildPromptWithTemplate("wireframe_analysis", "<snapshot JSON>")` is called
- **THEN** the returned string contains the wireframe analysis template and the snapshot

### Requirement: Backward compatibility with wireframePrompts.ts
The existing `wireframePrompts.ts` SHALL continue to export `WIREFRAME_GENERATION_PROMPT`, `WIREFRAME_ANALYSIS_PROMPT_PREFIX`, `buildWireframeGenerationMessage`, `buildWireframeAnalysisMessage`, `parseFirstJsonBlock`, and `normalizeWireframeSnapshot`. All export values SHALL be sourced from `promptTemplates.ts`.

#### Scenario: Existing imports still work
- **WHEN** `AIChat.tsx` imports `buildWireframeGenerationMessage` from `wireframePrompts.ts`
- **THEN** the import resolves and returns the same function as before the migration

#### Scenario: Re-exports match original behavior
- **WHEN** `buildWireframeGenerationMessage()` is called via the `wireframePrompts.ts` re-export
- **THEN** the return value matches the original `WIREFRAME_GENERATION_PROMPT` string
