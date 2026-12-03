# Surendra Web Studio — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: `inquiries`, `consultations`, and `contactMessages` contain client PII (`email`, `phone`, `fullName`). Public users may ONLY `create` new records with strict schema validation and initial status locks. `get`, `list`, `update`, and `delete` are strictly restricted to the verified administrator (`ksurendra3098@gmail.com` with `email_verified == true`).
2. **Consultation Approval Invariant**: Public consultation creation MUST lock `status == 'Pending Review'`, `timezone == 'IST'`, and `confirmedSlotKey == ''`. No public user can self-confirm an appointment.
3. **Overlap Prevention**: Confirmed IST consultation slots are locked in `confirmedSlots/{slotKey}` by admin writes only, exposing only `date` and `timeSlot` (zero PII) so clients cannot double-book confirmed slots.
4. **Proposal Terminal State Lock**: Clients accessing a private published proposal link (`/proposal/{proposalId}`) may ONLY transition `status` from `'Sent'` to `'Accepted'` or `'Declined'` via strictly allowlisted keys (`status`, `clientResponseNote`, `respondedAt`, `updatedAt`). Once accepted, declined, or expired, no further client updates are permitted.
5. **Client Tracker Authorization**: `projectTrackers` documents are readable/listable ONLY by the verified admin OR a signed-in verified user whose `request.auth.token.email == resource.data.clientEmail`.
6. **Admin Immutability & No Public Registration**: Admin access relies exclusively on verified Google Auth identity (`ksurendra3098@gmail.com` with `email_verified == true`). No collection allows self-assigning admin roles.
7. **Temporal Integrity & Path Hardening**: Every single-document operation validates `isValidId(id)`. Every `create` enforces `createdAt == request.time` and `updatedAt == request.time`. Every `update` preserves `createdAt` and enforces `updatedAt == request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Inquiry**: Public create on `/inquiries/inq_01` including an undeclared key `isAdminApproved: true`.
2. **Inquiry Status Tampering on Create**: Public create on `/inquiries/inq_02` setting `status: 'Approved'` instead of `'Inquiry Received'`.
3. **Client PII Read Attempt**: Unauthenticated or non-admin authenticated user calling `get` or `list` on `/inquiries` or `/consultations`.
4. **Consultation Self-Confirmation**: Public create on `/consultations/con_01` setting `status: 'Confirmed'`.
5. **Consultation Non-IST Timezone Injection**: Public create on `/consultations/con_02` setting `timezone: 'UTC'`.
6. **ID Poisoning Attack**: Public create on `/inquiries/<200-char-junk-id>` violating `isValidId()`.
7. **Denial-of-Wallet Oversized String**: Public create on `/inquiries/inq_03` with `projectDescription` exceeding 3000 characters.
8. **Timestamp Spoofing**: Public create on `/inquiries/inq_04` with a backdated client timestamp instead of `request.time`.
9. **Proposal Price Tampering by Client**: Client update on `/proposals/prop_valid` attempting to modify `developmentCost` or `scopeOfWork`.
10. **Proposal Post-Terminal Re-Write**: Client update on `/proposals/prop_accepted` where existing `status == 'Accepted'`, attempting to flip to `'Declined'`.
11. **Cross-Client Tracker Hijack**: Authenticated verified user `other@example.com` attempting `get` or `list` on a `projectTrackers` doc owned by `client@example.com`.
12. **Unverified Admin Email Spoof**: Request with `token.email == 'ksurendra3098@gmail.com'` and `token.email_verified == false` attempting to read `/inquiries` or publish `/projects`.
