# tawhid-enrollment-integrity

**Goal:** Make the confirmApplication endpoint atomic, prevent partial enrollments on failure, automatically link application payments to the new enrollment, and add missing auth + Swagger documentation.

**Success:** confirmApplication is fully transactional (any failure rolls back cleanly), application payments are linked to enrollment on confirmation, the route requires BranchAdmin auth, npm run build passes.

**Repo:** repos/private/tawhid-academy-server
**Branch:** feature/tawhid-enrollment-integrity

## Overview

The `POST /application/:applicationId/confirm` endpoint currently runs 9+ sequential DB operations with no transaction wrapper. If anything fails midway (e.g. duplicate email unique constraint when updating the guardian), the DB is left in a partial state:

- Enrollment row exists
- Student has a registrationId assigned
- classStudent row exists
- But application status is still not "Admitted"

This is a silent data integrity bug. Additionally, the route has no auth middleware — anyone can call it.

This project fixes both issues and also implements the agreed payment-linking design: when an application is confirmed, existing book fee and registration fee payments (stored with `applicationId`) are automatically linked to the new `enrollmentId` inside the same transaction.

## The Bug (Current Flow)

```
confirmApplication():
  1. validateApplicationForConfirmation()      ← no DB writes
  2. paymentConfirmation()                     ← reads only
  3. studentService.updateStudent(branchId)    ← WRITE ✗ no tx
  4. studentService.generateRegistrationId()   ← WRITE ✗ no tx
  5. studentService.updateStudent(regId)       ← WRITE ✗ no tx
  6. db.insert(enrollment)                     ← WRITE ✗ no tx
  7. db.insert(classStudent)                   ← WRITE ✗ no tx
  8. guardianService.updateGuardian(email)     ← WRITE ✗ no tx  ← FAILS HERE (duplicate email)
  9. applicationService.updateApplication()    ← WRITE ✗ no tx  ← NEVER REACHED
 10. sendMail()                                ← side effect
```

Steps 3-7 are committed. Step 8 throws. Application remains "Verified" but enrollment exists.

## The Fix (Target Flow)

```
confirmApplication():
  1. validateApplicationForConfirmation()      ← guard, no DB
  2. paymentConfirmation()                     ← reads only
  3. db.transaction(async (tx) => {
       tx.update(student, branchId/status)     ← atomic
       tx.update(student, registrationId)      ← atomic
       tx.insert(enrollment)                   ← atomic
       tx.insert(classStudent)                 ← atomic
       tx.update(guardian, email/status)       ← atomic
       tx.update(application, Admitted)        ← atomic
       tx.update(studentPayment, enrollmentId) ← atomic (NEW — payment linking)
     })                                        ← all or nothing
  4. sendMail()                                ← AFTER tx, outside
```

## Quality Gates

- `npm run build`

## User Stories

### US-001: Wrap confirmApplication in a DB transaction to prevent partial enrollment
**Description:** As a branch admin, I want the confirm-application operation to be fully atomic so that if any step fails, no partial data is left in the DB.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] All DB writes inside a single `db.transaction(async (tx) => { ... })` block
- [ ] `sendMail` is called OUTSIDE and AFTER the transaction — never inside
- [ ] If any DB step throws, entire transaction rolls back (no orphaned enrollment, no registrationId, no classStudent)
- [ ] `npm run build` passes

---

### US-002: Link application payments to enrollment inside confirmApplication transaction
**Description:** As a branch admin, when I confirm an application, book fee and registration fee payments are automatically linked to the new enrollmentId.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] Inside the transaction, after enrollment insert: `UPDATE student_payment SET enrollment_id = newId WHERE application_id = appId AND enrollment_id IS NULL`
- [ ] Uses `tx` object (participates in the same atomic transaction)
- [ ] Zero rows affected (no prior payments) is not an error
- [ ] After confirm, `student_payment WHERE enrollment_id = newId` returns book + reg fee records
- [ ] `npm run build` passes

---

### US-003: Add auth middleware and Swagger doc to confirmApplication route
**Description:** As a system admin, I want the confirm-application route secured and documented.
**Priority:** 3
**Depends on:** None

**Acceptance Criteria:**
- [ ] Route has `authChecker` + `authRole([USER_ROLE.BranchAdmin])` middleware
- [ ] @swagger JSDoc annotation added covering path param, request body, responses 200/400/401/404
- [ ] `/api-docs` shows the endpoint under the Application tag
- [ ] `npm run build` passes

---

## Non-Goals

- Frontend changes
- Changing the overall enrollment flow (apply → verify → confirm)
- Adding retry logic for failed email delivery
- Migrating existing orphaned data (manual cleanup if needed)

## Technical Considerations

- Drizzle `db.transaction()` gives a `tx` object — use `tx.update()`, `tx.insert()` inside the block
- None of the current service classes accept a `tx` param — inline the DB operations directly using `tx` rather than threading `tx` through service classes
- `generateRegistrationId` reads the max registrationId for a branch — must run inside the transaction to prevent race conditions on concurrent confirmations
- `sendMail` must be outside the transaction — if email fails, enrollment should NOT roll back

## Open Questions

- None — scope is clear
