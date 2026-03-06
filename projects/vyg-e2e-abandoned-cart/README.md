# vyg-e2e-abandoned-cart

**Goal:** Establish a fully documented and partially automated E2E testing process for LiveRecover's abandoned cart recovery workflow, from Shopify store creation through SMS delivery and discount verification
**Success:** A developer can follow the runbook to trigger an abandoned cart on a test Shopify store, verify each pipeline step, see the conversation in the agents UI, receive an SMS with a working discount/link, and run automated test scripts
**Repo:** repos/private/vyg
**Branch:** vyg-e2e-test-flow

## Overview

Full end-to-end testing of LiveRecover's abandoned cart recovery flow: Shopify store creation, onboarding, Pro plan subscription, workflow setup, cart abandonment, cron triggers, messaging app verification, and discount/link validation. Includes a runbook, technical code trace, and automated test scripts.

## Quality Gates

- Manual verification per story
- `bun run test`
- `bun check`
- `bun lint`

## User Stories

### US-001: Technical code trace of the abandoned cart flow
**Description:** As a developer, I want a document mapping each step of the abandoned cart recovery flow to the exact files, functions, and DB tables in the codebase so that I can understand and debug the full pipeline.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] Document covers the full flow: Shopify webhook -> DB -> cron-mark-checkout -> EventBridge -> process-checkout -> cron-send-message -> agents UI
- [ ] Each step maps to specific file paths
- [ ] DB tables and key columns documented
- [ ] Key environment variables listed
- [ ] SST infra wiring documented
- [ ] Document stored in projects/vyg-e2e-abandoned-cart/code-trace.md

### US-002: Create and configure test Shopify development store
**Description:** As a developer, I want a Shopify Partners development store with products and checkout enabled.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] Dev store created via Shopify Partners dashboard
- [ ] At least one product with a price published
- [ ] Checkout enabled
- [ ] Store URL and admin credentials documented

### US-003: Onboard test Shopify store to LiveRecover
**Description:** As a developer, I want to connect the test Shopify store to LiveRecover via web-client onboarding.
**Priority:** 2
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] Brand record created in DB
- [ ] Shopify OAuth flow completes
- [ ] Shopify webhooks registered
- [ ] Brand visible in web-admin

### US-004: Subscribe brand to Pro plan and configure workflow
**Description:** As a developer, I want the test brand on Pro plan with an active abandoned cart workflow.
**Priority:** 2
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] Brand on Pro plan in DB
- [ ] Abandoned cart workflow created and active
- [ ] Message template with discount placeholder
- [ ] Short abandoned_cart_period for testing

### US-005: Trigger abandoned cart and verify cron-mark-checkout
**Description:** As a developer, I want to abandon a cart and confirm cron-mark-checkout processes it.
**Priority:** 3
**Depends on:** US-004

**Acceptance Criteria:**
- [ ] Cart created with product and phone number
- [ ] Checkout abandoned (not completed)
- [ ] Shopify webhook fires to SST dev stage
- [ ] cron-mark-checkout marks checkout as abandoned
- [ ] abandoned_checkout event emitted to EventBridge

### US-006: Verify process-checkout creates discount, URL, and message
**Description:** As a developer, I want process-checkout to create a Shopify discount, shortened URL, and queued message.
**Priority:** 3
**Depends on:** US-005

**Acceptance Criteria:**
- [ ] process-checkout receives EventBridge event
- [ ] Shopify discount code created
- [ ] Shortened URL stored in DynamoDB
- [ ] Message queued in conversations table with discount code and link

### US-007: Verify cron-send-message delivers SMS
**Description:** As a developer, I want cron-send-message to send the queued message via messaging API.
**Priority:** 3
**Depends on:** US-006

**Acceptance Criteria:**
- [ ] cron-send-message picks up queued messages
- [ ] SMS delivered to test phone
- [ ] Message status updated to 'sent'
- [ ] SMS contains correct discount code and recovery link

### US-008: Verify conversation in messaging app (agents UI)
**Description:** As a developer, I want to see the conversation in the web-front agents UI and reply from it.
**Priority:** 3
**Depends on:** US-007

**Acceptance Criteria:**
- [ ] Conversation appears in agents home queue
- [ ] Full message history visible
- [ ] Correct workflow/brand/customer info
- [ ] Agent can reply from conversation view

### US-009: Verify discount code and recovery link on Shopify
**Description:** As a developer, I want to click the recovery link and apply the discount on Shopify checkout.
**Priority:** 3
**Depends on:** US-007

**Acceptance Criteria:**
- [ ] Recovery link resolves to Shopify checkout
- [ ] Cart items pre-populated
- [ ] Discount code applies correctly
- [ ] Order completable with discount

### US-010: Automated E2E test script
**Description:** As a developer, I want automated test scripts that exercise the abandoned cart flow via APIs.
**Priority:** 4
**Depends on:** US-001, US-009

**Acceptance Criteria:**
- [ ] Script creates checkout via Shopify API
- [ ] Script triggers/waits for cron-mark-checkout and verifies DB state
- [ ] Script verifies discount, short URL, and queued message via DB
- [ ] Script verifies message sent status
- [ ] Script validates shortened URL resolves correctly
- [ ] Runnable via single command (e.g. bun run test:e2e-cart)

### US-011: E2E testing runbook
**Description:** As a team member, I want a step-by-step runbook for the full E2E test.
**Priority:** 4
**Depends on:** US-009

**Acceptance Criteria:**
- [ ] All prerequisites documented
- [ ] Step-by-step from Shopify setup to SMS verification
- [ ] References code trace document
- [ ] Troubleshooting section
- [ ] Stored at projects/vyg-e2e-abandoned-cart/runbook.md

## Non-Goals

- Fixing SST stage corruption issues (already resolved)
- Deploying to production or staging environments
- Building a CI/CD pipeline for E2E tests (future work)
- Testing other workflow types (order, cart — only abandoned checkout)
- web-client conversation dashboard verification (nice-to-have, not required)

## Technical Considerations

- SST dev stage is already working on personal stage (shawonmajid)
- Legacy Lambda functions at apps/liverecover/lambda/src/ (cron-mark-checkout, process-checkout, cron-send-message)
- SST infra wiring in apps/function/infra/legacy.ts (stage-gated to development)
- Messaging app UI at apps/web-front/app/agents/
- PostgREST JWT secret must match between Lambda env and PostgREST container
- Link shortener uses DynamoDB (d.lvrcvr.io)
- Shopify 2026 auth: Dev Dashboard + client_credentials grant for API access

## Open Questions

- Can Shopify Admin API create an abandonable checkout programmatically, or is Playwright needed for the storefront?
- Which messaging provider (Twilio vs Infobip) is configured for the dev stage?
- Does the link shortener (d.lvrcvr.io) work against the dev stage or only production?
