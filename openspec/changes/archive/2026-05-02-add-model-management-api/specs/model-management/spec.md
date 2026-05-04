## ADDED Requirements

### Requirement: List available models and providers
The system SHALL provide an API endpoint to list all available LLM providers and their models as reported by the OpenCode server.

#### Scenario: Successful providers list
- **WHEN** a GET request is made to `/api/models`
- **THEN** the system returns 200 with a JSON body containing `providers` array and `default` object mapping provider IDs to default model IDs

#### Scenario: OpenCode server unavailable
- **WHEN** a GET request is made to `/api/models` and the OpenCode server is unreachable
- **THEN** the system returns 503 with error message "OpenCode server unavailable"

### Requirement: Get current session model
The system SHALL provide an API endpoint to retrieve the currently selected model for a given session.

#### Scenario: Get model for existing session with model set
- **WHEN** a GET request is made to `/api/sessions/:sessionId/model` and the session has a model configured
- **THEN** the system returns 200 with `{ providerId, modelId }` for that session

#### Scenario: Get model for session with no model set
- **WHEN** a GET request is made to `/api/sessions/:sessionId/model` and no model has been set
- **THEN** the system returns 200 with the default model from OpenCode config or `null`

#### Scenario: Session not found
- **WHEN** a GET request is made to `/api/sessions/:sessionId/model` and the session does not exist
- **THEN** the system returns 404 with error "Session not found"

### Requirement: Set session model
The system SHALL provide an API endpoint to set or change the model for a given session.

#### Scenario: Successfully set model
- **WHEN** a PUT request is made to `/api/sessions/:sessionId/model` with body `{ providerId, modelId }`
- **THEN** the system stores the model in the session record and returns 200 with the updated model info

#### Scenario: Invalid provider or model
- **WHEN** a PUT request is made to `/api/sessions/:sessionId/model` with a provider/model combination that is not available
- **THEN** the system returns 400 with error "Invalid provider or model"

#### Scenario: Session not found
- **WHEN** a PUT request is made to `/api/sessions/:sessionId/model` and the session does not exist
- **THEN** the system returns 404 with error "Session not found"

### Requirement: Session response includes model info
The system SHALL include `providerId` and `modelId` fields in session response objects when available.

#### Scenario: Get session with model set
- **WHEN** a GET request is made to `/api/sessions/:sessionId` and the session has a model configured
- **THEN** the response includes `providerId` and `modelId` fields

#### Scenario: Get session without model set
- **WHEN** a GET request is made to `/api/sessions/:sessionId` and no model has been configured
- **THEN** the response includes `providerId: null` and `modelId: null`
