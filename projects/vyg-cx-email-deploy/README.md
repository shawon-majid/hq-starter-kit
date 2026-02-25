# vyg-cx-email-deploy

**Goal:** Get the Resend email infrastructure live in vyg-cx production with all three API routes verified working.
**Success:** All 3 email API routes (send, preview, test) return correct responses in production; test email arrives at aleena@liverecover.com with correct sender and formatting; unauthenticated requests return 401.
**Repo:** repos/private/vyg-cx
**Branch:** main
**Linear:** [DEV-2873](https://linear.app/voyagesms/issue/DEV-2873/review-and-deploy-email-sending-api-routes-in-vyg-cx)
**Blocks:** DEV-2874

## Overview

Email sending infrastructure has been built in vyg-cx using Resend. The code is written and compiles — this project covers the final mile: code review, local integration testing with the live API key, and deployment to production via GitHub push.

Domain verification (DEV-2872) is complete. RESEND_API_KEY is already set in Vercel.

## Files in Scope

- `lib/email.ts` — Resend client singleton, `sendEmail()` function
- `app/api/email/send/route.ts` — POST endpoint, Clerk auth protected
- `app/api/email/preview/route.ts` — POST endpoint, returns rendered HTML
- `app/api/email/test/route.ts` — POST endpoint, sends to aleena@liverecover.com with [TEST] prefix
- `components/email-composer.tsx` — Full compose UI with preview iframe, test send, confirmation dialog

## User Stories

### US-001: Review email code for correctness and security
**Description:** Review all email-related files for correctness, security, and edge cases before testing.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] lib/email.ts reviewed: singleton correct, env var checked, from/replyTo match expected values
- [ ] send route reviewed: Clerk auth enforced, input validation present, error handling correct
- [ ] preview route reviewed: Clerk auth enforced, HTML escaping prevents XSS, content-type set correctly
- [ ] test route reviewed: Clerk auth enforced, [TEST] prefix added, hardcoded TEST_RECIPIENT
- [ ] email-composer reviewed: confirm dialog before real send, iframe sandbox attribute present
- [ ] No security issues or critical bugs found (or issues documented and fixed)

---

### US-002: Configure RESEND_API_KEY locally and test all email routes
**Description:** Add the API key to .env.local and run the dev server to test all three routes end-to-end.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] RESEND_API_KEY added to repos/private/vyg-cx/.env.local
- [ ] Dev server starts without errors
- [ ] POST /api/email/test returns 200 and email arrives with [TEST] prefix
- [ ] Received email shows sender as "Aleena <aleena@liverecover.com>" and reply-to as aleena@liverecover.com
- [ ] POST /api/email/preview returns 200 with HTML content
- [ ] Unauthenticated request to any route returns 401

---

### US-003: Push to main to trigger Vercel auto-deploy
**Description:** Push the email feature to main so Vercel auto-deploys to production.
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] All email files committed to main branch
- [ ] Git push to origin/main succeeds
- [ ] Vercel build completes without errors
- [ ] Production URL https://vyg-cx.vercel.app is accessible after deploy

---

### US-004: Verify email routes in production behind Clerk auth
**Description:** Confirm all email API routes work correctly in production, including auth enforcement.
**Priority:** 4
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] Unauthenticated POST to /api/email/test returns 401
- [ ] Authenticated POST to /api/email/test returns 200 and email arrives
- [ ] POST /api/email/preview returns rendered HTML
- [ ] POST /api/email/send returns 200 and email arrives at specified recipient
- [ ] Linear issue DEV-2873 marked as Done

---

## Non-Goals

- Building new email templates or UI beyond what's already written
- Sending to arbitrary recipients in production (only tested with aleena@liverecover.com)
- DEV-2874 (integrating the email-composer component into other pages) — that's the next issue

## Technical Considerations

- Deploy via GitHub push ONLY — never `vercel deploy` from CLI (per CLAUDE.md)
- RESEND_API_KEY=re_AJcfQosh_5SAw5aRZWNGdV8Fz5yaSQuZR is already set in Vercel; only .env.local needs updating locally
- Do NOT commit .env.local
- liverecover.com domain is verified in Resend (DEV-2872 complete)
- Clerk auth: `requireAuth()` in lib/api-auth.ts returns 401 if no userId
