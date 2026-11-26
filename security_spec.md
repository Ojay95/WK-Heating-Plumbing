# WK Heating & Plumbing — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: Customer PII (`customerName`, `phone`, `email`, `postcode`, `addressLine`, `notes`) lives exclusively in `/bookings/{bookingId}` and is NEVER readable (`get` or `list`) by unauthenticated visitors or non-engineer users.
2. **Public Slot Availability Without PII**: `/slotLocks/{slotLockId}` stores only `{ date, slotId, bookingId, isUrgent, status, createdAt }` so customers can view real-time slot availability across the next 10 days without any access to customer PII.
3. **Atomic Slot Synchronization**: A `/slotLocks/{slotLockId}` document can only be created in the same atomic batch as its parent `/bookings/{bookingId}` document (`existsAfter(...)`).
4. **Verified Engineer Allowlist**: Only Firebase-authenticated users with `request.auth.token.email_verified == true` whose email is in the authorised engineer list (`cosmoliveng@gmail.com`, `wkheatingandplumbing@gmail.com`, `aventtur26@gmail.com`) or backed by `/admins/{uid}` may read, list, update, or delete bookings or modify slot lock statuses.
5. **Immutable Audit & Temporal Integrity**: On creation, `status` must be `'pending'` (or `'booked'` for `slotLocks`), `createdAt == request.time`, and `updatedAt == request.time`. On updates, `reference` and `createdAt` are immutable, `updatedAt == request.time`, and only action-allowlisted fields may change.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **PII Read Leak (`bookings` get)**: Unauthenticated visitor attempts `get` on `/bookings/bk_001`. Must return `PERMISSION_DENIED`.
2. **PII Collection Scrape (`bookings` list)**: Authenticated non-engineer (`random@example.com`) attempts `list` on `/bookings`. Must return `PERMISSION_DENIED`.
3. **Unverified Engineer Spoof**: Signed-in user with `email: 'cosmoliveng@gmail.com'` and `email_verified: false` attempts `list` on `/bookings`. Must return `PERMISSION_DENIED`.
4. **Status Escalation on Create**: Customer submits a new booking with `status: 'confirmed'` instead of `'pending'`. Must return `PERMISSION_DENIED`.
5. **Shadow Ghost Field Injection**: Customer submits a new booking containing extra key `isAdminOverride: true`. Must return `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Customer submits a booking with backdated client timestamp `createdAt` instead of `serverTimestamp()`. Must return `PERMISSION_DENIED`.
7. **ID Poisoning Attack**: Attacker attempts to create `/bookings/../../etc/passwd` or a 200-character document ID. Must return `PERMISSION_DENIED`.
8. **Denial-of-Wallet String Overflow**: Attacker submits a 10,000-character `notes` string (exceeding `maxLength: 1200`). Must return `PERMISSION_DENIED`.
9. **Orphaned Slot Lock**: Attacker creates `/slotLocks/2026-11-28__morning` without creating a matching `/bookings/{bookingId}` in the same atomic batch. Must return `PERMISSION_DENIED`.
10. **Customer Self-Update / Tampering**: Non-engineer attempts to update `estimatedMin` or `status` on an existing booking. Must return `PERMISSION_DENIED`.
11. **Value Poisoning on Update**: Engineer attempts to update `etaMinutes` to a string `"soon"` or negative number `-10`. Must return `PERMISSION_DENIED`.
12. **Privilege Escalation via `/admins`**: Authenticated user attempts to create `/admins/{theirUid}` with `{ role: 'admin' }`. Must return `PERMISSION_DENIED`.
