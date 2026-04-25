## Context

AIPM Manager uses an Express BFF (port 3001) that acts as a middleman between the React frontend and OpenCode server (port 4096). The BFF uses `@opencode-ai/sdk` v1.4.6 to communicate with OpenCode. Currently, there is no way to list available models, get the current model, or switch models through the BFF API.

The OpenCode SDK provides:
- `client.config.providers()` — returns `{ providers: Provider[], default: { [key: string]: string } }`
- `client.session.prompt({ sessionID, parts, model: { providerID, modelID } })` — allows specifying model per prompt
- `client.session.get({ path: { id } })` — can retrieve session details (may contain model info)

## Goals / Non-Goals

**Goals:**
- Expose model listing API so frontend can display available providers/models
- Allow getting and setting the current model for a session
- Store current model info in the session for quick retrieval

**Non-Goals:**
- Model configuration UI (frontend work — separate change)
- Persistent default model settings across server restarts (use OpenCode's own config)
- Model variant switching via API (out of scope for initial version)

## Decisions

### 1. Where to add model endpoints — dedicated `/api/models` route vs co-located with sessions

**Decision**: Add a dedicated `routes/models.ts` for the providers list, and co-locate session model endpoints in `routes/sessions.ts`.

**Rationale**: The providers list is a global resource (not tied to a session), so it gets its own route file. Session model operations are naturally co-located with session routes for consistency.

**Alternatives considered**:
- All in sessions.ts — confusing since providers list is global
- All in new models.ts — inconsistent for session-specific endpoints

### 2. How to track current model per session

**Decision**: Store `providerId` and `modelId` in the `sessions` database table, and pass the model to `client.session.prompt()` on each call.

**Rationale**: SQLite already stores session metadata. Adding two columns is simple and allows quick lookups without calling OpenCode server. The model is passed with each prompt since OpenCode SDK accepts model per-prompt.

**Alternatives considered**:
- Query OpenCode session object each time — adds latency and requires an extra SDK call
- Store in memory only — lost on server restart

### 3. Setting model: dedicated endpoint vs embed in prompt

**Decision**: Use a dedicated `PUT /api/sessions/:sessionId/model` endpoint to set the model.

**Rationale**: Cleaner separation of concerns. The model is a session property, not part of a message. The frontend can switch models independently of sending messages.

**Alternatives considered**:
- Embed model in POST `/api/sessions/:sessionId/messages` body — mixes concerns, harder to track current model state

### 4. Getting providers: cache or always fetch

**Decision**: Fetch from OpenCode server on each `GET /api/models` call, with simple in-memory caching (5 min TTL).

**Rationale**: Provider configuration can change (user adds API keys). Caching avoids hammering the OpenCode server while still picking up config changes relatively quickly.

**Alternatives considered**:
- Always fetch — simple but unnecessary load
- Cache in SQLite — overkill for this use case

## Risks / Trade-offs

- **[Risk] OpenCode SDK `session.get()` may not return current model** → Mitigation: Store model in our DB on `PUT /model`, use that as source of truth
- **[Risk] `client.config.providers()` may fail if OpenCode server is down** → Mitigation: Return 503 with clear error message, frontend handles gracefully
- **[Trade-off] Model is passed per-prompt, not persisted in OpenCode session** → Acceptable since we track it in our DB; next prompt uses stored model
