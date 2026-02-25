# vyg-cx-email-integration

**Goal:** Get the EmailComposer component live in the vyg-cx dashboard production environment
**Success:** Email Composer accessible at /email in production, full send flow verified working
**Repo:** repos/private/vyg-cx
**Branch:** feature/dev-2874
**Linear:** DEV-2874

## Overview

The EmailComposer component and all three API routes (`/api/email/send|preview|test`) were built and committed in DEV-2873. The email page (`app/(dashboard)/email/page.tsx`) and dashboard nav item have been created locally but are uncommitted. This project commits the integration, verifies the full flow works, and deploys to production.

## Quality Gates

- `npm run build`

## Current State

| Item | Status |
|------|--------|
| `components/email-composer.tsx` | Committed on main |
| `app/api/email/send/route.ts` | Committed on main |
| `app/api/email/preview/route.ts` | Committed on main |
| `app/api/email/test/route.ts` | Committed on main |
| `app/(dashboard)/email/page.tsx` | Created, uncommitted |
| `components/dashboard-layout.tsx` nav | Modified, uncommitted |

## User Stories

### US-001: Branch and commit email page + nav integration
**Description:** As a developer, I want the uncommitted email page and nav changes committed on the correct branch so that the integration is tracked in version control.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] A `feature/dev-2874` branch is created from main in repos/private/vyg-cx
- [ ] app/(dashboard)/email/page.tsx is committed on that branch
- [ ] The dashboard-layout.tsx nav item change (Email Composer at /email) is committed
- [ ] Build passes: `npm run build` completes without errors

---

### US-002: Test full email composer flow end-to-end
**Description:** As Aleena, I want to verify the composer works correctly in all modes so that I can confidently send emails from the dashboard.
**Priority:** 1
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] Navigating to /email in vyg-cx renders the EmailComposer with correct dark-theme styling
- [ ] Plain text: filling To + Subject + Body and clicking Preview renders a white-background iframe preview
- [ ] HTML mode: toggling HTML mode and entering HTML renders the raw HTML in the preview iframe
- [ ] Test Send: clicking Test Send delivers an email to aleena@liverecover.com with [TEST] prefix on subject
- [ ] Send confirmation: clicking Send shows the confirmation dialog before executing; Cancel aborts, Confirm Send executes
- [ ] Status messages appear correctly: green on success, red on error

---

### US-003: Deploy to production and close DEV-2874
**Description:** As a developer, I want the email integration live in production and the Linear ticket closed so that DEV-2874 is fully resolved.
**Priority:** 2
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] `vercel --prod` deployment succeeds from repos/private/vyg-cx
- [ ] Email Composer is accessible at https://vyg-cx.vercel.app/email
- [ ] DEV-2874 status updated to Done in Linear
- [ ] Commit pushed to GitHub

## Non-Goals

- Changes to the EmailComposer component itself (already complete)
- Modifications to the API routes (already complete)
- Adding new email features beyond what's in DEV-2874

## Technical Considerations

- Currently on `main` branch — must create `feature/dev-2874` before committing
- The nav item is already referencing `{ id: 'email', href: '/email', label: 'Email Composer' }` in dashboard-layout.tsx
- Test send hardcodes `aleena@liverecover.com` as recipient in the API route
- Preview route returns HTML directly (not JSON) — component uses `res.text()` correctly
- `vercel --prod` deploys from root; no special config needed unlike holler apply

## Open Questions

- None — all implementation decisions were made in DEV-2873
