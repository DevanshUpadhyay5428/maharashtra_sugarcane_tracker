# Security review summary

Review date: 2026-12-12

## Scope

Read-only review of role authorization, the offline browser shell, the legacy pure-Java API, Spring Security, registration, and Google OAuth wiring. Secret configuration files and the SQLite database were not inspected.

## Findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | [Main.java](src/main/java/com/mahacane/Main.java), [AuthService.java](src/main/java/com/mahacane/service/AuthService.java) | Main.java 141-160, 164-188, 207-241; AuthService.java 13-46 | The legacy pure-Java API trusts a caller-selected role and keeps identity state process-wide instead of enforcing per-request authentication and role checks. | 9/10 |
| 2 | 🟡 MEDIUM | [SecurityConfig.java](src/main/java/com/paarth/fmgc_supply_chain_tracker/config/SecurityConfig.java), [AccountController.java](src/main/java/com/paarth/fmgc_supply_chain_tracker/controller/AccountController.java), [AccountService.java](src/main/java/com/paarth/fmgc_supply_chain_tracker/service/AccountService.java) | SecurityConfig.java 103, 129-133; AccountController.java 36-58; AccountService.java 33-45 | Public registration accepts a requested role and immediately authenticates the new account. Role-specific profile fields are not independent proof that the user is authorized for that role. | 8/10 |

## Mode and identity-provider behavior

- The root [index.html](index.html) is a client-side/offline shell. Its role selection changes visible client state; it is not evidence that the Spring Boot session has that role. The shared browser tab during this review was opened from `file://`.
- Spring Boot applies role checks to farmer, logistics, and mill portal routes in [SecurityConfig.java](src/main/java/com/paarth/fmgc_supply_chain_tracker/config/SecurityConfig.java). Portal authorization tests cover logistics denial for the farmer and mill routes in [PortalAuthorizationTests.java](src/test/java/com/paarth/fmgc_supply_chain_tracker/PortalAuthorizationTests.java).
- Google OAuth is enabled only when Spring can load a `ClientRegistrationRepository`. OAuth credentials were not inspected, so whether Google sign-in is currently configured is unknown. When used, the Google flow requires `email_verified` to be `true`; this verifies the Google email, not the user's business role.
- The reviewed email/password registration flow has no separate email-ownership verification and accepts a self-selected role.

## Recommended actions

1. Do not expose the legacy pure-Java API to untrusted users until it has server-side authentication, per-user sessions, and role/ownership checks.
2. Use server-side approval or another trusted process for roles that should not be self-assigned.
3. Configure and verify Google OAuth in the Spring Boot environment if Google sign-in is required; keep credentials outside source control.
