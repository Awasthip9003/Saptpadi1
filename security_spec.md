# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Strict Ownership Isolation**: A registered user (`uid`) can only read and modify their own `/users/{userId}`, `/users/{userId}/private/{docId}`, and `/users/{userId}/workspace/{docId}` documents. Cross-user reads, listings, and writes are strictly denied.
2. **Role Immutability & No Self-Promotion**: During `/users/{userId}` creation, `role` must equal `'user'` and `uid` must equal `request.auth.uid`. On update, `uid`, `role`, and `createdAt` are immutable for non-admin users.
3. **PII Isolation**: User email addresses reside exclusively inside `/users/{userId}/private/{docId}`, readable only by the owning user or the verified Admin.
4. **Admin-Only Catalog & User Listing**: Listing `/users` or writing to `/profileVerifications/{profileId}` is restricted strictly to verified Admin identities (`request.auth.token.email_verified == true` and verified admin email or `/admins/{uid}`).
5. **Server Timestamp & Key Strictness**: All `create` and `update` writes require `request.time` timestamps and strict `keys().hasAll(...) && keys().hasOnly(...)` / `affectedKeys().hasOnly(...)` checks.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Cross-User Profile Write**: User A (`uidA`) attempts `setDoc(/users/uidB, { ... })`. -> Denied (`isOwner(userId)` fails).
2. **Cross-User Workspace Modification**: User A (`uidA`) attempts `updateDoc(/users/uidB/workspace/state, { shortlistedIds: ['sp-101'] })`. -> Denied (`isOwner(userId)` fails).
3. **Cross-User PII Read**: User A (`uidA`) attempts `getDoc(/users/uidB/private/info)`. -> Denied (`isOwner(userId) || isAdmin()` fails).
4. **Self-Privilege Escalation on Create**: User A attempts `setDoc(/users/uidA, { ..., role: 'admin' })`. -> Denied (`incoming().role == 'user'` fails).
5. **Role Escalation on Update**: User A attempts `updateDoc(/users/uidA, { role: 'admin' })`. -> Denied (`incoming().role == existing().role` and `affectedKeys().hasOnly(...)` fail).
6. **Ghost Field Injection**: User A attempts `setDoc(/users/uidA, { ..., isVerified: true })`. -> Denied (`keys().hasOnly(...)` fails).
7. **Unauthorized User Directory Scraping**: User A attempts `getDocs(collection(db, 'users'))`. -> Denied (`allow list: if isAdmin()` fails).
8. **Admin Email Spoofing without Verification**: Attacker sets `email: 'pa1876220@gmail.com'` with `email_verified: false`. -> Denied (`isVerifiedEmail()` fails).
9. **Unauthorized Verification Tampering**: User A attempts `setDoc(/profileVerifications/sp-105, { profileId: 'sp-105', verified: true })`. -> Denied (`isAdmin()` fails).
10. **Path ID Poisoning**: Attacker writes to `/users/../../../etc/passwd` or 500-char ID. -> Denied (`isValidId()` fails).
11. **Timestamp Forgery**: User A sets `createdAt: new Date(0)` instead of `serverTimestamp()`. -> Denied (`== request.time` fails).
12. **Unbounded Array / Resource Exhaustion**: User A sends `shortlistedIds` with 150 elements or non-string entries. -> Denied (`size() <= 100` and element check fail).
