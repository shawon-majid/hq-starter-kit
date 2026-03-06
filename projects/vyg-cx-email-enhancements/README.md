# vyg-cx-email-enhancements

**Goal:** Make the vyg-cx email composer flexible: any team member can send, multiple recipients supported, test emails configurable.
**Success:** Aleena can send emails as Steve (or any added sender), send to multiple recipients without errors, and send test emails to additional people.
**Repo:** repos/private/vyg-cx
**Branch:** main (direct deploy)

## Overview
Three enhancements to the email composer requested by Aleena: configurable senders (add/remove team members), multiple recipients in the To field, and flexible test email recipients.

## Quality Gates
- `npm run build`

## User Stories

### US-001: Configurable sender management with persistent storage
**Description:** As Aleena, I want to manage a list of senders so that any team member's email can be used as the 'from' address without code changes.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] Senders config with default entries (Aleena, Steve Lequerica)
- [ ] Senders persisted to Upstash KV
- [ ] GET/POST/DELETE /api/email/senders routes with Clerk auth
- [ ] sendEmail accepts optional 'from' parameter

### US-002: Sender dropdown and management UI in email composer
**Description:** As Aleena, I want a sender dropdown in the email composer so that I can pick who to send as and add/remove team members.
**Priority:** 1
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] From dropdown above To field
- [ ] Dynamic footer signature
- [ ] Manage senders inline UI (add/remove)
- [ ] @liverecover.com domain validation

### US-003: Multiple recipients support in To field
**Description:** As Aleena, I want to enter multiple email addresses in the To field (comma-separated) so that I can send one email to multiple people.
**Priority:** 1
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] Comma-separated email parsing and validation
- [ ] Recipient count display
- [ ] Send route parses to array
- [ ] Confirmation dialog shows full recipient list

### US-004: Configurable test email recipients
**Description:** As Aleena, I want to choose who receives test emails so that I can send test emails to other team members for review.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] Test recipients input field (defaults to aleena@liverecover.com)
- [ ] Comma-separated additional recipients
- [ ] Test route accepts optional testRecipients
- [ ] Status message shows who test was sent to

## Non-Goals
- Email templates/scheduling
- Contact book / address management
- Sender domain verification (liverecover.com already verified in Resend)

## Technical Considerations
- Upstash KV already integrated (lib/kv.ts) — use for sender persistence
- Resend supports any @liverecover.com sender (domain verified)
- lib/email.ts already supports `to: string | string[]`
- All routes already use Clerk auth
