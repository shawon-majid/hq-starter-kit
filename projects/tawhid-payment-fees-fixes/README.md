# tawhid-payment-fees-fixes

**Goal:** Fix the payment list filter bug that excludes application-based BookFee/RegistrationFee payments, and simplify the Book & Reg Fees collection UI to use registration ID search
**Success:** GET /payments?paymentType=RegistrationFee returns all registration fee payments; the Book & Reg Fees tab accepts a student registration ID and resolves enrollment internally
**Repos:** repos/private/tawhid-academy-server, repos/private/tawhid-academy-client
**Branch:** feature/tawhid-payment-fees-fixes

## Overview

Two bugs/issues from the tawhid-payment-client-integration rollout:

1. **Server bug**: `GET /api/payment?paymentType=RegistrationFee` returns an empty array. Root cause: `getPaymentsWithDetails` uses `INNER JOIN` on `enrollment` via `studentPayment.enrollmentId`. Application-based payments (via `pay-book-fee/:applicationId` etc.) store `enrollmentId = null`, so the INNER JOIN excludes them entirely. Fix: switch to LEFT JOINs + add LEFT JOIN on `application` table + use COALESCE for student/course resolution.

2. **Frontend UX**: The Book & Reg Fees tab requires admins to manually enter an Enrollment ID or toggle between Application/Enrollment modes. Simplify to: enter registration ID (e.g. `TA-2024-001`) → auto-lookup enrollment → pay.

## Quality Gates

- `npm run build` (server)
- `npm run build` (client)

## User Stories

### US-001: Fix GET /payments returning empty for RegistrationFee and BookFee payment types
**Description:** As a branch admin, I want the payment list to show all fee payments regardless of whether they were collected via application or enrollment, so that filtering by BookFee or RegistrationFee returns the correct results.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] GET /api/payment?paymentType=RegistrationFee returns all RegistrationFee payments including application-based ones
- [ ] GET /api/payment?paymentType=BookFee returns all BookFee payments including application-based ones
- [ ] GET /api/payment with no filter returns ALL payments
- [ ] Fix in `getPaymentsWithDetails`: change INNER JOIN on enrollment → LEFT JOIN; add LEFT JOIN on application; use COALESCE for student/course joins
- [ ] Both SELECT and COUNT queries updated identically
- [ ] `application` schema imported in payment service
- [ ] npm run build passes

---

### US-002: Refactor Book & Reg Fees tab to search by student registration ID
**Description:** As a branch admin, I want to collect book/reg fee payments by entering a student registration ID rather than an enrollment/application ID, so the flow is simpler.
**Priority:** 2
**Depends on:** None

**Acceptance Criteria:**
- [ ] No Application-based / Enrollment-based toggle on the tab
- [ ] Search input accepts Student Registration ID (e.g. TA-2024-001)
- [ ] On search, call GET /payments/student/:registrationId/info; display student name + course; store enrollment.id internally
- [ ] 404 shows error toast, clears student info
- [ ] Fee type (Book/Reg), payment form fields unchanged
- [ ] On submit, call POST /payments/pay-book-fee/enrollment/:enrollmentId or POST /payments/pay-registration-fee/enrollment/:enrollmentId using stored enrollmentId
- [ ] Check Status button, status badges, and Already Paid warning removed
- [ ] Success: toast + full form reset including student info
- [ ] All calls use axios_client from @/lib/axios
- [ ] npm run build passes

## Non-Goals

- No changes to the existing application-based payment endpoints (they still work for the enrollment page)
- No new API endpoints needed on the server
- No changes to the fee summary page or course fee tab

## Technical Considerations

- `student_payment` table: `enrollmentId` and `applicationId` are mutually exclusive — exactly one is set per row
- Application schema has `studentId` and `courseId` — both available for COALESCE joins
- The `GET /payment/student/:registrationId/info` response includes `enrollment.id` — use this as the enrollmentId for the payment POST
- NEVER use raw axios — always `axios_client` from `@/lib/axios`
