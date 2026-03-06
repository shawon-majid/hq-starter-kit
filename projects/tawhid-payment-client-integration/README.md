# tawhid-payment-client-integration

**Goal:** Integrate all remaining payment APIs into the tawhid-academy-client admin UI
**Success:** All 6 remaining payment API endpoints are integrated: note field on course fees, book/reg fee collection tab with 4 endpoints + payment status check, and standalone fee summary page
**Repo:** repos/private/tawhid-academy-client
**Branch:** feature/tawhid-payment-client-integration

## Overview

The tawhid-academy-client already integrates course fee collection and the payment reports list. This project completes the payment integration by adding:

1. A note field to the existing course fee payment form
2. A "Book & Reg Fees" tab on the fees collection page for collecting book fee and registration fee payments (both application-based and enrollment-based)
3. A standalone student fee summary page showing collected totals and outstanding balance

**APIs being integrated:**
- `POST /api/payment/pay-book-fee/:applicationId`
- `POST /api/payment/pay-registration-fee/:applicationId`
- `POST /api/payment/pay-book-fee/enrollment/:enrollmentId`
- `POST /api/payment/pay-registration-fee/enrollment/:enrollmentId`
- `GET /api/payment/student/:registrationId/fee-summary`
- `GET /api/payment/check-application-payment-status`

## Quality Gates

- `npm run lint`
- `npm run build`

## User Stories

### US-001: Add note field to course fee payment form
**Description:** As a branch admin, I want to add an optional note when collecting course fees so that I can record remarks like outstanding balances or payment arrangements alongside the payment.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] An optional 'Note' textarea is added to the payment configuration section in /app/admin/students/fees/page.tsx
- [ ] The note value is included in the paymentData object sent to POST /payments/student/:id/pay-multiple-months
- [ ] The textarea is uncontrolled until typed — note defaults to empty string (not required)
- [ ] After successful payment, note field is cleared alongside other form fields
- [ ] npm run lint passes
- [ ] npm run build passes

---

### US-002: Book & Reg Fees tab on the fees collection page
**Description:** As a branch admin, I want a second tab on the fees collection page for collecting book fee and registration fee payments (both application-based and enrollment-based) so that I can record all fee types from one place.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] The fees/page.tsx has two tabs: 'Course Fee' (existing content, unchanged) and 'Book & Reg Fees' (new tab)
- [ ] Tab 2 has a student/enrollment search section with toggle for Application-based vs Enrollment-based
- [ ] When Application-based: call GET /payments/check-application-payment-status and show paid status badges
- [ ] Tab 2 has fee type selector: Book Fee or Registration Fee
- [ ] Payment form: paymentDate (defaults today), amountPaid, paymentMethod, discountPercentage (optional), note (optional)
- [ ] On submit: calls correct endpoint based on source + fee type combination
- [ ] Application-based paid warning shown but submission still allowed
- [ ] Success toast + form reset on success
- [ ] All API calls use axios_client from @/lib/axios
- [ ] Controller file at /app/admin/students/fees/controllers/bookRegFees.ts exports all 5 service functions
- [ ] npm run lint passes
- [ ] npm run build passes

---

### US-003: Student fee summary standalone page
**Description:** As a branch admin, I want a dedicated student fee summary page where I can look up a student's full financial picture so that I can quickly assess what a student owes.
**Priority:** 3
**Depends on:** None

**Acceptance Criteria:**
- [ ] New page at /app/admin/students/fees/summary/page.tsx
- [ ] Student search by registrationId + optional fromDate/toDate filters
- [ ] Calls GET /payments/student/:registrationId/fee-summary
- [ ] Displays: student info, collected totals by fee type, payment counts, outstanding info
- [ ] Error handling for 404 (student not found)
- [ ] Controller function in /app/admin/students/fees/controllers/feeSummary.ts using axios_client
- [ ] Linked from fees page header or nearby navigation
- [ ] npm run lint passes
- [ ] npm run build passes

## Non-Goals

- No changes to the payment reports list (already complete)
- No changes to the server — all 9 API endpoints already exist
- No new admin sidebar entries required (link from fees page is sufficient)
- No PDF receipt generation for book/reg fees in this project

## Technical Considerations

- All API calls MUST use `axios_client` from `@/lib/axios` — its request interceptor auto-attaches Bearer token. Raw axios causes 401s.
- Payment method string values: `"Cash"`, `"Bank Transfer"`, `"Card"` (match server expectations)
- Follow existing visual style: `bg-[#F2EDC9]` cards, `text-primary` accents, lucide-react icons
- API base path is `/payments/` (note: client uses `/payments`, server routes at `/api/payment`)

## Open Questions

- None — all APIs exist on the server and all UX decisions confirmed.
