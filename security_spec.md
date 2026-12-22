# Security Specification — Hustle Board Zambia

## Data Invariants
1. A user profile (`users/{userId}`) can only be read, created, or updated by `request.auth.uid == userId`. No listing (`allow list: if false`) prevents PII scraping.
2. Public browsing of `posts/{postId}` (`get`, `list`) works without authentication.
3. Creating or updating a post in `posts/{postId}` strictly requires `request.auth != null && request.auth.token.email_verified == true` and `ownerId == request.auth.uid`.
4. Deleting a post in `posts/{postId}` strictly requires `request.auth != null && resource.data.ownerId == request.auth.uid`.
5. Scam reports (`reports/{reportId}`) require `request.auth != null` and `reporterId == request.auth.uid`; users can only read their own reports.
6. Blocked users (`users/{userId}/blockedUsers/{blockedKey}`) are strictly isolated to `request.auth.uid == userId`.
7. All document IDs match `^[a-zA-Z0-9_\-]+$` with max length 128.
8. Every string has strict `.size()` bounds and all timestamps match `request.time`.

## Adversarial Payloads (Dirty Dozen)
1. Unverified user creating a post (`email_verified: false`) -> DENIED.
2. Signed-out user creating a post -> DENIED.
3. Verified user setting `ownerId` to another user's UID -> DENIED.
4. Verified user adding shadow field `isAdmin: true` to `users/{uid}` -> DENIED.
5. Non-owner attempting to delete another user's post -> DENIED.
6. User attempting to `list` `/users` to scrape emails/phone numbers -> DENIED.
7. Non-owner attempting to `get` `/users/otherUid` -> DENIED.
8. Updating a post to change `ownerId` or `createdAt` -> DENIED.
9. Creating a post with negative price (`price: -500`) -> DENIED.
10. Creating a post with fake client timestamp (`createdAt != request.time`) -> DENIED.
11. Creating a post with an oversized `title` (500 chars) or junk ID (`$$$`) -> DENIED.
12. Non-reporter attempting to read someone else's scam report -> DENIED.
