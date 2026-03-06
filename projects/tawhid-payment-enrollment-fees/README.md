# tawhid-payment-enrollment-fees

**Goal:** Extend the payment system with enrollment-based fee collection (multiple payments allowed), a student fee summary API, and updated frontend docs.

**Success:** Enrollment-based pay-book-fee and pay-registration-fee endpoints accept multiple payments; fee-summary returns collected totals + outstanding course balance; docs updated; `npm run build` passes.

**Repo:** repos/private/tawhid-academy-server
**Branch:** feature/tawhid-payment-enrollment-fees

## Overview

Three additions to the payment system:

1. **Enrollment-based book/reg fee endpoints** — pay fees after enrollment, multiple times (instalments, corrections, etc.)
2. **Student fee summary API** — totals by fee type + outstanding course fee balance
3. **Updated frontend docs** — `payment-api.md` with all new endpoints documented

## Key Design Decision: Application vs Enrollment endpoints

| | Application-based | Enrollment-based |
|---|---|---|
| Route | `/pay-book-fee/:applicationId` | `/pay-book-fee/enrollment/:enrollmentId` |
| When used | Before or during enrollment | After enrollment |
| Duplicate guard | Yes — 400 if already paid once | None — multiple payments always accepted |
| `student_payment` link | `applicationId` set, `enrollmentId` null | `enrollmentId` set, `applicationId` null |
| After `confirmApplication` | `enrollmentId` gets linked automatically | Already linked from creation |

## Quality Gates

- `npm run build`

## User Stories

### US-001: Pay book fee and registration fee by enrollment ID (multiple payments allowed)
**Description:** As a branch admin, I want to collect book/reg fees against an enrollment ID with no duplicate restriction.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `POST /payment/pay-book-fee/enrollment/:enrollmentId` exists
- [ ] `POST /payment/pay-registration-fee/enrollment/:enrollmentId` exists
- [ ] Both protected with `authChecker + authRole([BranchAdmin])`
- [ ] Body: `{ paymentDate, amountPaid, paymentMethod, discountPercentage?, note? }`
- [ ] New `payEnrollmentFee(enrollmentId, paymentData)` service method — inserts `student_payment` with `enrollmentId` set, `applicationId: null`
- [ ] No duplicate guard — multiple payments accepted
- [ ] Returns 404 if `enrollmentId` not found
- [ ] Swagger JSDoc on both endpoints
- [ ] `npm run build` passes

---

### US-002: Student fee summary API with totals and outstanding balance
**Description:** As a branch admin, I want a summary endpoint showing collected totals by fee type and outstanding course balance.
**Priority:** 2
**Depends on:** None

**Endpoint:** `GET /payment/student/:registrationId/fee-summary`

**Query params:** `fromDate?`, `toDate?` (filter collected totals only; outstanding always from current state)

**Response shape:**
```json
{
  "student": { "registrationId": "...", "name": "..." },
  "enrollment": { "id": "...", "courseName": "...", "monthlyFee": 450, "active": true },
  "collected": {
    "totalCourseFee": 2700,
    "totalBookFee": 500,
    "totalRegistrationFee": 1000,
    "totalOther": 0,
    "grandTotal": 4200,
    "coursePaymentsCount": 6,
    "bookPaymentsCount": 1,
    "registrationPaymentsCount": 1
  },
  "outstanding": {
    "lastPaidMonth": "2026-02",
    "nextDueMonth": "2026-03",
    "unpaidMonthsCount": 1,
    "outstandingCourseFee": 450
  }
}
```

**Acceptance Criteria:**
- [ ] Endpoint exists, protected with `authChecker`
- [ ] Collected totals aggregated across all enrollments for the student
- [ ] Date range filter applies to collected totals only
- [ ] Outstanding calculated from current real-time state
- [ ] 404 if student not found or not enrolled
- [ ] Swagger JSDoc added
- [ ] `npm run build` passes

---

### US-003: Update frontend API documentation
**Description:** Update `docs/payment-api.md` with all new endpoints and the application vs enrollment distinction.
**Priority:** 3
**Depends on:** US-001, US-002

**Acceptance Criteria:**
- [ ] New sections for both enrollment-based payment endpoints
- [ ] New section for fee-summary endpoint with full response shape
- [ ] Clear note on application-based vs enrollment-based endpoints
- [ ] Existing sections unchanged

---

## Non-Goals

- Frontend UI changes
- Changing existing application-based endpoints
- Branch-level fee aggregation (future scope)
- Refunds or payment reversal

## Technical Considerations

- Route ordering matters in Express: `/pay-book-fee/enrollment/:enrollmentId` must be registered BEFORE `/pay-book-fee/:applicationId` to avoid Express matching `enrollment` as an `applicationId` value
- `payEnrollmentFee` is a new service method parallel to `payApplicationFee` — do not modify `payApplicationFee`
- Fee summary: aggregate via Drizzle `.sum()` or raw `sql` for grouping by paymentType
- Outstanding months: use the same logic as `getStudentPaymentInfo` — compare `lastPaidMonth` to current month

## Open Questions

- None — scope confirmed by user
