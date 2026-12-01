# Security Specification: Offline Poultry Disease Detector Cloud Sync & Tele-Vet

## 1. Data Invariants
1. A user profile at `/users/{userId}` can only be read or created/updated by `request.auth.uid == userId` (or admin), and contains zero email/phone PII.
2. PII (`email`) is strictly isolated at `/users/{userId}/private/info` and readable/writable exclusively by the verified account owner.
3. Cloud scan backups at `/users/{userId}/scans/{scanId}` require `userId == request.auth.uid`, valid enum values, bounded thumbnail size (`<= 45000`), and server timestamps (`request.time`).
4. A tele-consultation at `/consultations/{consultationId}` starts with `farmerId == request.auth.uid`, `vetId == ''`, and `status == 'open'`.
5. Only a non-owner verified user can claim an `'open'` consultation (setting `vetId == request.auth.uid` and `status == 'active'`), and once `status == 'resolved'` no further non-admin mutations are permitted.
6. Messages at `/consultations/{consultationId}/messages/{messageId}` require parent consultation membership (`farmerId` or `vetId`), non-resolved status, and immutable `senderId == request.auth.uid` + `createdAt == request.time`.

## 2. Dirty Dozen Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated read/write** on `/users/u1/scans/s1` -> DENIED.
2. **Unverified email write** (`email_verified == false`) on `/users/u1` -> DENIED.
3. **Cross-user scan read/list** by `u2` on `/users/u1/scans` -> DENIED.
4. **Cross-user PII read** by `u2` on `/users/u1/private/info` -> DENIED.
5. **Shadow field injection** (`isAdmin: true`) on `/users/u1` create/update -> DENIED.
6. **Spoofed scan owner** (`userId: 'u2'`) created under `/users/u1/scans/s1` -> DENIED.
7. **Oversized thumbnail DoS** (`thumbnailDataUrl` > 45,000 chars) in `/users/u1/scans/s1` -> DENIED.
8. **Spoofed timestamp** (`createdAt` != `request.time`) on `/consultations/c1` -> DENIED.
9. **Consultation state shortcutting** (`status: 'resolved'` on create) -> DENIED.
10. **Farmer self-claiming vet slot** (`farmerId == vetId`) on `/consultations/c1` update -> DENIED.
11. **Mutation after terminal `'resolved'` state** on `/consultations/c1` -> DENIED.
12. **Non-participant chat message injection** by `u3` into `/consultations/c1/messages/m1` -> DENIED.
