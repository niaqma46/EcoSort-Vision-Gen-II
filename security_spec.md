# Security Specification for EcoSort Vision Gen-2

## Data Invariants
1. A transaction cannot be created without a valid student UID matching the authenticated user.
2. Points earned must match the value defined in the `recyclable_items` collection at the time of creation (enforced via backend or strict rules if checking resource).
3. `points_balance` can only be updated by the system or carefully via transactions/redemptions (relational sync).
4. Users can only read their own private data (profiles, transactions, redemptions).
5. Admins can manage the catalog of items and rewards.

## The Dirty Dozen (Attack Vectors)
1. **Identity Spoofing**: Attempt to create a transaction for another user's UID.
2. **Resource Poisoning**: Injection of 1MB string into `item_name`.
3. **Point Inflation**: Overriding `points_earned` in a transaction manually.
4. **Negative Balance**: Redeeming a reward when `points_balance` is insufficient.
5. **Admin Escallation**: Attempt to set `isAdmin` field in user profile (if it existed in profile).
6. **Immutable Tampering**: Changing `created_at` or `student_uid` on an existing transaction.
7. **Phantom Rewards**: Redeeming a reward that has 0 stock.
8. **Ghost Field Injection**: Adding an `isVerified` field to a transaction creation.
9. **Relational Orphan**: Creating a redemption for a non-existent reward ID.
10. **PII Leak**: Querying for all student emails.
11. **Verification Bypass**: Authenticating with an unverified email (if configured to require verification).
12. **Status Skipping**: Manually setting a transaction to `verified` as a student.

## Rule Helpers
- `isValidId(id)`: Regex and size check.
- `isSignedIn()`: Basic auth check.
- `isOwner(id)`: Checks if `auth.uid` matches document ID or owner field.
- `isAdmin()`: Check against `/admins/` collection.

## Proposed Rules Implementation (Draft)
... will be implemented in `firestore.rules`.
