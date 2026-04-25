## 1. Add SDK messages fetch method

- [x] 1.1 Add `getSessionMessages()` method to OpenCodeService class
- [x] 1.2 Implement `mapSdkMessagesToChatMessages()` helper function
- [x] 1.3 Implement `extractTextContent()` helper for parts

## 2. Update session service

- [x] 2.1 Update `getSessionMessages()` in `session.ts` to call SDK method instead of DB

## 3. Remove DB persistence logic

- [x] 3.1 Remove `db.createMessage()` call in `message_completed` handler from `opencode.ts`

## 4. Verify and test

- [x] 4.1 Verify frontend already calls `getMessages()` on mount
- [x] 4.2 Test: Refresh chat page, verify history loads from SDK
