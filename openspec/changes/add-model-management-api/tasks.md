## 1. Database Schema Updates

- [x] 1.1 Add `provider_id` and `model_id` columns to the `sessions` table in `src/server/src/db/schema.ts`
- [x] 1.2 Add migration logic in `src/server/src/db/index.ts` to ALTER TABLE sessions ADD COLUMN if not exists (for existing databases)
- [x] 1.3 Update `Session` interface in `src/server/src/types/index.ts` to include optional `providerId?: string` and `modelId?: string` fields
- [x] 1.4 Update `getSessionById`, `getSessionByOpencodeId`, `getSessionsByProjectId` DB functions to select and return the new columns
- [x] 1.5 Update `createSession` DB function to accept and store `providerId` and `modelId` (optional)

## 2. OpenCode Service Extensions

- [x] 2.1 Add `getProviders()` method to `OpenCodeService` class in `src/server/src/services/opencode.ts` that calls `client.config.providers()` with in-memory caching (5 min TTL)
- [x] 2.2 Add `getSessionModel(ocSessionId)` method to `OpenCodeService` that looks up the session in DB and returns stored `providerId`/`modelId`, falling back to default from config
- [x] 2.3 Add `setSessionModel(ocSessionId, providerId, modelId)` method to `OpenCodeService` that updates the session record in DB
- [x] 2.4 Update `prompt()` method to read the stored model from DB and pass `model: { providerID, modelID }` to `client.session.prompt()` when a model is set

## 3. API Routes — Models

- [x] 3.1 Create `src/server/src/routes/models.ts` with `GET /api/models` endpoint that calls `openCodeService.getProviders()` and returns the providers list
- [x] 3.2 Add error handling in models route: return 503 if OpenCode server is unreachable
- [x] 3.3 Register the models router in `src/server/src/app.ts` with `app.use("/api/models", modelsRouter)`

## 4. API Routes — Session Model

- [x] 4.1 Add `GET /api/sessions/:sessionId/model` endpoint in `src/server/src/routes/sessions.ts` that returns current model for the session
- [x] 4.2 Add `PUT /api/sessions/:sessionId/model` endpoint in `src/server/src/routes/sessions.ts` that accepts `{ providerId, modelId }` and updates the session model
- [x] 4.3 Add validation: return 400 if `providerId` or `modelId` is missing in PUT request body
- [x] 4.4 Add proper error handling: 404 if session not found, 400 for invalid input

## 5. Session Response Updates

- [x] 5.1 Update session GET endpoints (`GET /api/sessions/:sessionId` and project sessions list) to include `providerId` and `modelId` in the response
- [x] 5.2 Update `sessionService.getSession()` and related functions to return the new fields

## 6. Testing & Verification

- [x] 6.1 Test `GET /api/models` returns providers list when OpenCode server is running
- [ ] 6.2 Test `GET /api/models` returns 503 when OpenCode server is down
- [x] 6.3 Test `PUT /api/sessions/:sessionId/model` successfully sets model and returns 200
- [x] 6.4 Test `GET /api/sessions/:sessionId/model` returns the set model
- [x] 6.5 Test session response includes `providerId` and `modelId` fields
- [ ] 6.6 Test that subsequent prompts use the stored model
