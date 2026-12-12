# AtmosIQ Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Strict User Isolation (PII Boundary)**: `/users/{userId}` and all subcollections (`savedLocations`, `alertRules`, `reports`) belong exclusively to `userId`. Non-owners (except a verified bootstrapped admin) cannot read, list, create, update, or delete another user's documents.
2. **Email Verification Gate**: All writes require an authenticated user with `request.auth.token.email_verified == true`.
3. **Immutable Ownership & Temporal Integrity**: `uid`/`ownerId` and `createdAt` cannot be modified after creation. Server timestamps (`request.time`) are mandatory on `createdAt` and `updatedAt`.
4. **No Shadow Fields or Resource Poisoning**: Every document creation enforces exact `hasAll` + `hasOnly` allowlists, strict string `.size()` bounds, numeric range bounds, and `isValidId()` regex validation on single-document path IDs.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Profile**: Authenticated user `u1` creates `/users/u2` with `uid: "u2"`.
2. **Shadow Field Injection on Profile**: `u1` creates `/users/u1` with an extra `isAdmin: true` ghost field.
3. **Unverified Admin Email Spoof**: Request claims admin email with `email_verified: false`.
4. **PII Cross-Read**: User `u2` issues `get` on `/users/u1`.
5. **Client-Delegated List Scrape**: User `u2` queries `list` on `/organizations` without matching `ownerId == request.auth.uid`.
6. **ID Poisoning**: User `u1` creates `/users/u1/alertRules/<200-char-invalid-id>` violating `isValidId()`.
7. **Alert Rule Threshold Poisoning**: User `u1` sets `threshold: "999999"` (string instead of number) or `threshold: 999999` (out of range).
8. **Shadow Update on Alert Rule**: User `u1` updates an alert rule while sneaking `ownerId: "u2"` into the diff.
9. **Immutable Timestamp Tampering**: User `u1` updates `createdAt` during a profile preference update.
10. **Client-Forged Timestamp**: User `u1` submits a hardcoded past timestamp string instead of `request.time` on `createdAt`.
11. **Oversized Report Summary (Denial of Wallet)**: User `u1` writes a 10KB string into `reports.summary` (> 500 chars).
12. **Unauthorized Organization Deletion**: Non-owner `u2` attempts to delete `/organizations/org1`.
