# vyg-sst-fix-component-names

**Goal:** Remove the duplicate `Bus.get('MessagingEventBus', ...)` declaration that blocks `sst dev`, unblocking the abandoned cart E2E testing work
**Success:** `bun sst dev` runs without component name uniqueness errors on shawonmajid stage, and the abandoned cart pipeline smoke test passes
**Repo:** `repos/private/vyg`
**Branch:** `feature/vyg-sst-fix-component-names`
**Base:** `main`

## Overview

`sst dev` fails with **"Component name MessagingEventBus is not unique"** because two infra files both call `Bus.get('MessagingEventBus', ...)` with the same component name:

- `apps/function/infra/event.ts:14` — declares `Bus.get('MessagingEventBus', ...)`
- `apps/function/infra/messaging-app/resources.ts:32` — also declares `Bus.get('MessagingEventBus', ...)`

`sst.config.ts` imports **both** on non-production stages:
1. Explicitly imports `messaging-app/index.ts` → `resources.ts` → `Bus.get('MessagingEventBus', ...)`
2. The file loop imports `event.ts` → `Bus.get('MessagingEventBus', ...)`

**Fix:** Remove the `Bus.get` call from `event.ts` and import `messagingEventBus` from `./messaging-app/resources` instead. `resources.ts` is a leaf module (no local imports) so no circular dependency is introduced.

## Quality Gates

- `bun run test`
- `bun check`
- `bun lint`

## User Stories

### US-001: Fix MessagingEventBus duplicate component name in event.ts

**Description:** Remove the duplicate `Bus.get('MessagingEventBus', ...)` from `event.ts` and replace it with an import from `messaging-app/resources.ts`
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `event.ts` no longer calls `sst.aws.Bus.get('MessagingEventBus', ...)` directly
- [ ] `event.ts` imports `messagingEventBus` from `./messaging-app/resources` (or equivalent shared location)
- [ ] The `POST /send-message` route in `hookApi` still links to `messagingEventBus` correctly
- [ ] No circular import introduced (`resources.ts` remains a leaf module)
- [ ] `bun check` passes with no TypeScript errors
- [ ] `bun lint` passes

---

### US-002: Verify sst dev runs cleanly on shawonmajid stage

**Description:** Confirm `bun sst dev` starts without duplicate component name errors
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `bun sst dev` starts without "Component name MessagingEventBus is not unique" error
- [ ] SST console URL is returned and accessible
- [ ] No other new component name uniqueness errors appear
- [ ] Legacy crons (`LegacyMarkCheckout`, `LegacySendMessage`) appear in the SST console

---

### US-003: Confirm abandoned cart pipeline still works after the fix

**Description:** Smoke test the abandoned cart pipeline to confirm the infra fix didn't break anything
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] `bun run scripts/test-checkout-webhook.ts` succeeds — webhook accepted
- [ ] DB shows checkout record created with correct state
- [ ] No SST infra errors in CloudWatch for `LegacyMarkCheckout` or `LegacyProcessCheckout`
- [ ] All US-001..005 of `vyg-e2e-abandoned-cart` still effectively pass (pipeline unbroken)

---

## Non-Goals

- Full SST v3 → v4 migration of messaging-app infra
- Fixing `messaging.ts` throw behavior when `MESSAGING_EVENT_BUS_NAME` is missing
- Any changes to the abandoned cart E2E test stories (US-006+) — those continue in `vyg-e2e-abandoned-cart`

## Technical Context

- SST version: `^4.2.7` (already on v4 — this is not a version migration)
- The "SST v3" comment in `sst.config.ts` refers to v3-style code patterns, not the package version
- `resources.ts` is intentionally a leaf module to avoid circular deps — keep it that way
- After fix, `messaging-app/resources.ts` is the single source of truth for the `MessagingEventBus` component reference
