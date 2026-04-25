## Why

The AIPM Manager BFF (Express server) integrates with OpenCode via `@opencode-ai/sdk`, but currently has no API endpoints to manage AI models. Users cannot view available models, see the current model, or switch models through the BFF — they must interact with OpenCode directly. Exposing model management through the BFF enables the frontend to provide model selection UI and display current model info.

## What Changes

- Add `GET /api/models` endpoint to list all available providers and their models (via `client.config.providers()`)
- Add `GET /api/sessions/:sessionId/model` endpoint to get the current model for a session
- Add `PUT /api/sessions/:sessionId/model` endpoint to set/switch the model for a session (via `client.session.prompt()` with model parameter)
- Add model info (`providerId`, `modelId`) to session response objects
- Extend `OpenCodeService` with `getProviders()` and `setSessionModel()` methods

## Capabilities

### New Capabilities
- `model-management`: API endpoints and service methods for listing providers/models and getting/setting the current model per session

### Modified Capabilities

## Impact

- **Code**: `src/server/src/services/opencode.ts` (new methods), `src/server/src/routes/sessions.ts` (new endpoints), `src/server/src/types/index.ts` (type updates)
- **API**: New routes under `/api/models` and `/api/sessions/:sessionId/model`
- **Dependencies**: Uses existing `@opencode-ai/sdk` — no new dependencies required
- **Database**: Minor — session records may store current model info for quick lookup
