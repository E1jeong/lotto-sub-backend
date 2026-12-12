# Lotto Subscription Backend AI Guide

## Context

This is a code-navigation and safety guide, not project history. Product context, API contracts, deployment details, and decisions live in the vault-relative `Dev/Project/Personal/lotto-sub-backend` wiki; resolve it through `_meta/routing-tables.md` or `obsidian-wiki-sync`.

Keep the owner-facing `README.md` in Korean, preserving code identifiers. The related FisherLotto client repository is read-only unless a client change is explicitly requested.

## Code Map

| Module | Responsibility | Orient first | Local guide |
| --- | --- | --- | --- |
| `app/api/` | Next.js route handlers for users, email, billing, lotto, and FCM | `app/api/` | None |
| `lib/` | Database, Donghang Lottery, Google Play, Firebase Admin (FCM), email, main-server, session-token, and verification-store adapters | `lib/` | None |
| `scripts/` | Gabia host cron entrypoints for tier reconciliation and winning-number ingestion | `scripts/` | None |

## Change Gates

- Verify Google Play receipts or subscriptions server-side before granting paid entitlement; never trust client-supplied tier or payment state.
- Take the account for withdrawal and FCM token mutations only from a verified session token (`lib/session.ts`); never trust request-body identity there.
- Keep multi-table billing mutations transactional; run FCM and main-server calls outside committed transactions in isolated error handling.
- Preserve app-facing API status codes and JSON shapes unless the coordinated FisherLotto client contract changes.
- Return only safe client responses. Log operational failures with route and outcome so Gabia/PM2 debugging stays possible; never write credentials, keys, tokens, raw database errors, or stack traces to responses or logs.
- Keep application date calculations and stored date strings in KST; convert external UTC values only at integration boundaries.
- Never run destructive database operations. Document coordinated schema execution (DDL, preconditions, rollout checks) in the wiki's `operations/db-migrations.md`; record decisions and rationale in the wiki's `technical/design-decisions.md`.

## Verify

Run the narrowest relevant command:

```powershell
npm.cmd run lint
npm.cmd run build
```

Use `npm run ...` outside Windows.
