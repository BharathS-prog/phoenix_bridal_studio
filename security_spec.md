# Security Specification — Phoenix Bridal Studio Trichy

## 1. Data Invariants
1. **Default Deny**: Every unmatched path in Firestore is strictly denied for read and write.
2. **PII Isolation on `/enquiries/{enquiryId}`**: Enquiries contain sensitive bride PII (`brideName`, `whatsappPhone`, `venueLocation`, `notes`). `get`, `list`, `update`, and `delete` are restricted exclusively to verified Studio Admins (`isAdmin()`). Unauthenticated users and non-admin signed-in users can NEVER read or enumerate enquiries.
3. **Public Lead Submission Integrity**: Any visitor may submit a new enquiry (`create`), ONLY if:
   - `enquiryId` passes `isValidId(enquiryId)` and strictly matches `incoming().referenceId` (`^PHOENIX-2026-[A-Z0-9]{4}$`).
   - All required fields exist and no ghost/shadow keys are injected (`hasAll` + `hasOnly`).
   - `status` is strictly `'New'` on creation (prevents self-locking dates or spoofing completed bookings).
   - Every string field enforces strict `.size()` bounds and regex patterns synchronized with `firebase-blueprint.json`.
   - `createdAt == request.time` and `updatedAt == request.time` (temporal integrity).
4. **Immutable Fields & Action-Based Admin Updates**:
   - `referenceId` and `createdAt` are immutable after creation.
   - Status transitions (`New` -> `Date Locked` -> `Completed`) and admin edits must pass `isValidEnquiry(incoming())`, enforce `affectedKeys().hasOnly(...)`, verify `updatedAt == request.time`, and respect terminal state locking (`existing().status != 'Completed' || isAdmin()`).
5. **Email Spoofing Guard**: Bootstrapped admin email (`vells0659@gmail.com`) MUST verify `request.auth.token.email_verified == true`.
6. **Privilege Escalation Guard**: Non-admins can NEVER write to `/admins/{adminId}` or elevate their own role.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated List Scrape**: `LIST /enquiries` without auth -> DENIED.
2. **Authenticated Non-Admin PII Read**: `GET /enquiries/PHOENIX-2026-A1B2` by signed-in non-admin user -> DENIED.
3. **Unverified Admin Email Spoof**: `LIST /enquiries` with `token.email == 'vells0659@gmail.com'` and `token.email_verified == false` -> DENIED.
4. **Shadow Field Injection on Create**: `CREATE /enquiries/PHOENIX-2026-A1B2` with extra ghost key `isVerified: true` -> DENIED.
5. **Status Shortcutting on Create**: `CREATE /enquiries/PHOENIX-2026-A1B2` with `status: 'Date Locked'` instead of `'New'` -> DENIED.
6. **ID Poisoning / Path Mismatch**: `CREATE /enquiries/../../../bad_id` or `enquiryId != referenceId` -> DENIED.
7. **Denial-of-Wallet Oversized String**: `CREATE /enquiries/PHOENIX-2026-A1B2` with 2000-char `notes` (> 1000 limit) -> DENIED.
8. **Backdated Timestamp Spoof**: `CREATE /enquiries/PHOENIX-2026-A1B2` with client-supplied `createdAt != request.time` -> DENIED.
9. **Unauthorized Status Update**: `UPDATE /enquiries/PHOENIX-2026-A1B2` by non-admin setting `status: 'Date Locked'` -> DENIED.
10. **Immutable Field Tampering**: `UPDATE /enquiries/PHOENIX-2026-A1B2` by admin modifying `createdAt` or `referenceId` -> DENIED.
11. **Value Poisoning on Update**: `UPDATE /enquiries/PHOENIX-2026-A1B2` setting `status: true` (boolean) or invalid enum `'Cancelled'` -> DENIED.
12. **Self-Assigned Admin Escalation**: `CREATE /admins/{uid}` by non-admin user -> DENIED.
