# vyg-agentops-resend

**Goal:** Enable Aliyya to send recruitment emails directly from Agent Ops HQ dashboard via Resend, eliminating the need to switch to a separate email client for candidate outreach.

**Success:** Aliyya can compose, preview, and send recruitment emails from the dashboard — both from the recruiting pipeline (candidate-specific) and from a standalone email page (ad-hoc).

**Repo:** repos/private/agent-ops-hq

**Branch:** feature/vyg-agentops-resend

## Overview

Integrate Resend email service into Agent Ops HQ so recruitment emails can be composed and sent directly from the dashboard, mirroring the vyg-cx email pattern. Uses the same Resend API key and liverecover.com domain. Default sender: aliyya@liverecover.com.

## Quality Gates

- `pnpm typecheck && pnpm lint && pnpm build`

## User Stories

### US-001: Resend client library and email sending utility
**Description:** As a developer, I want a Resend email client utility so that the app can send emails via Resend API with aliyya@liverecover.com as the default sender.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] resend package added to package.json dependencies
- [ ] RESEND_API_KEY env var read from environment (same key as vyg-cx)
- [ ] src/lib/email.ts exports a sendEmail() function accepting to, subject, text, html, from, replyTo parameters
- [ ] Default sender is 'Aliyya <aliyya@liverecover.com>'
- [ ] sendEmail() returns { id: string, success: boolean }
- [ ] RESEND_API_KEY added to .env.local.example with placeholder
- [ ] Function handles errors gracefully and returns success: false on failure

---

### US-002: Send email API route
**Description:** As the app, I need API routes to send and preview recruitment emails so the frontend can trigger email delivery.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] POST /api/recruiting/email/send accepts { to, subject, text?, html?, from? } and sends via Resend
- [ ] Route validates at least one recipient and a subject are provided
- [ ] Route validates email format for all recipients
- [ ] Route is protected by Clerk auth
- [ ] Returns { success, messageId, recipientCount } on success
- [ ] Returns appropriate error response on validation failure or send failure
- [ ] POST /api/recruiting/email/preview accepts { html, text, subject } and returns rendered HTML for browser preview

---

### US-003: Email composer component for recruiting outreach
**Description:** As Aliyya, I want an email composer in the recruiting section so I can write and send recruitment emails directly from the dashboard without leaving the app.
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] EmailComposer component renders with To, Subject, and Body fields
- [ ] To field accepts comma-separated email addresses with validation
- [ ] Body supports plain text mode
- [ ] Preview button opens rendered email preview via /api/recruiting/email/preview
- [ ] Send button sends email via /api/recruiting/email/send with confirmation dialog
- [ ] Status feedback shown during sending (loading, success, error states)
- [ ] Component accepts optional prefilled values (to, subject, body) for template integration
- [ ] Recipient count displayed when multiple recipients entered

---

### US-004: Wire email composer into outreach flow with template merge fields
**Description:** As Aliyya, I want the outreach compose modal to actually send emails via Resend (instead of just creating drafts) so I can email candidates directly from the pipeline.
**Priority:** 4
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] Outreach compose modal has a 'Send Email' button in addition to 'Create Draft'
- [ ] Clicking 'Send Email' sends the composed email via Resend and creates an outreach record with status='sent' and sent_at timestamp
- [ ] Template merge fields ({name}, {company}, {role}) are resolved before sending
- [ ] Candidate's email is auto-populated in the To field when composing from a candidate card
- [ ] Activity log records 'email_sent' event on the candidate timeline
- [ ] Outreach history shows sent emails with delivery status
- [ ] If candidate has no email address, the Send Email button is disabled with a tooltip explaining why

---

### US-005: Standalone email page for ad-hoc recruitment emails
**Description:** As Aliyya, I want a dedicated email page in the dashboard so I can send ad-hoc recruitment emails that aren't tied to a specific candidate in the pipeline.
**Priority:** 5
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] New route at /email renders the EmailComposer component
- [ ] Page is accessible from the dashboard sidebar navigation
- [ ] Sidebar shows an 'Email' nav item with a mail icon
- [ ] Page title is 'Recruitment Email'
- [ ] Emails sent from this page use aliyya@liverecover.com as sender

## Non-Goals

- Sender management UI (always sends from aliyya@liverecover.com)
- Email tracking/analytics (open rates, click rates)
- Bulk/batch email sending
- Email scheduling (send later)
- HTML email template builder (plain text for recruitment emails)
- Attio/CRM BCC integration (vyg-cx has this but not needed here)

## Technical Considerations

- Uses the same Resend API key as vyg-cx (shared across VYG repos via liverecover.com domain)
- Resend domain already verified for liverecover.com — no DNS setup needed
- Pattern closely mirrors vyg-cx implementation for consistency
- Env var RESEND_API_KEY must be added to Vercel project settings for production

## Open Questions

None — implementation pattern is well-established from vyg-cx.
