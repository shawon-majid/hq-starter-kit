# tawhid-payment-notes

**Goal:** Add an optional note/comment field to all payment operations in the Tawhid Academy server, and introduce dedicated REST endpoints for book fee and registration fee collection.

**Success:** All payment APIs accept an optional note field stored in DB and returned in responses; dedicated `/pay-book-fee` and `/pay-registration-fee` endpoints exist; Swagger UI reflects all changes; `npm run build` passes.

**Repo:** repos/private/tawhid-academy-server
**Branch:** feature/tawhid-payment-notes

## Overview

Currently the payment table has no note/comment field, so admins cannot record remarks like outstanding balances, discount reasons, or other context when collecting fees. This project adds:

1. A `note` column to the `payment` DB table
2. `note` field support across all payment schemas and service methods
3. Dedicated `/pay-book-fee/:applicationId` and `/pay-registration-fee/:applicationId` endpoints (currently both go through one shared endpoint with a `paymentType` body param)
4. Full Swagger documentation for all new/changed endpoints

## Quality Gates

- `npm run build`

## User Stories

### US-001: Add note column to payment table (DB migration)
**Description:** As a backend developer, I want the payment table to have an optional note/comment column so that all payment records can store contextual remarks.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `src/schema/payment.ts` has `note: text('note')` nullable column
- [ ] `paymentCreateSchema` includes `note: z.string().optional()`
- [ ] `paymentUpdateSchema` includes `note: z.string().optional()`
- [ ] `npm run db:generate` produces a migration with the new column
- [ ] TypeScript types reflect the new field

---

### US-002: Add dedicated pay-book-fee and pay-registration-fee endpoints with note support
**Description:** As a branch admin, I want explicit POST endpoints for each fee type with an optional note field.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `POST /payment/pay-book-fee/:applicationId` exists
- [ ] `POST /payment/pay-registration-fee/:applicationId` exists
- [ ] Both protected with `authChecker + authRole([BranchAdmin])`
- [ ] Both accept `{ paymentDate, amountPaid, paymentMethod, discountPercentage?, note? }`
- [ ] Hardcoded paymentType per endpoint (no paymentType in request body)
- [ ] Returns 400 if fee already paid
- [ ] Existing `/pay-application-fee/:applicationId` unchanged
- [ ] Swagger @swagger JSDoc on both new endpoints
- [ ] `npm run build` passes

---

### US-003: Add note field to pay-multiple-months endpoint
**Description:** As a branch admin, I want to include an optional note when paying multiple months of course fees.
**Priority:** 3
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `multipleMonthPaymentSchema` has `note: z.string().optional()`
- [ ] `MultipleMonthPaymentRequest` type includes `note?: string`
- [ ] Controller passes `note` through to service
- [ ] Service stores `note` on each created payment record in the month loop
- [ ] Swagger docs for the endpoint updated with note field
- [ ] `npm run build` passes

---

### US-004: Update Swagger docs for existing payment endpoints to document note field
**Description:** As a frontend developer, I want /api-docs to show note field on all payment request bodies.
**Priority:** 4
**Depends on:** US-001, US-002, US-003

**Acceptance Criteria:**
- [ ] `/pay-application-fee` @swagger updated to include optional note
- [ ] `/pay-multiple-months` @swagger updated (if not done in US-003)
- [ ] GET /payment response schema shows note in payment objects
- [ ] /api-docs loads without errors

---

## Non-Goals

- UI changes on the frontend client
- Making note a required field
- Removing or deprecating the existing `/pay-application-fee/:applicationId` endpoint

## Technical Considerations

- Drizzle ORM is used — schema change → `npm run db:generate` → `npm run db:migrate`
- `paymentCreateSchema` is derived from the Drizzle table via `drizzle-zod`, so adding the column automatically includes it in the base schema; just ensure `.optional()` is set correctly
- `multipleMonthPaymentSchema` is hand-written in `src/utils/types.ts` — must add `note` manually
- Each new controller function should live in `src/controllers/payment.controller.ts`
- Routes go in `src/routes/payment.route.ts`
- Per HQ learned rule: ALWAYS update @swagger JSDoc when modifying any API endpoint in tawhid-academy-server

## Open Questions

- None — scope is clear
