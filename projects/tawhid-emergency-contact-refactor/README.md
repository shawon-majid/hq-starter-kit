# tawhid-emergency-contact-refactor

**Goal:** Fix the emergency contact schema so the FK lives on emergency_contact.student_id instead of student.emergency_contact_id, enabling student-centric upsert in a single API call.
**Success:** A single POST /students/:studentId/emergency-contact creates or updates an emergency contact. No two-step flow required. npm run build and npm test pass.
**Repo:** repos/private/tawhid-academy-server
**Branch:** feature/tawhid-emergency-contact-refactor

## Overview

Currently, `student` holds `emergency_contact_id` (FK → emergency_contact). This forces a two-step flow to set or update a student's emergency contact:
1. POST /emergency-contacts → get ID
2. PATCH /students/:id → set emergency_contact_id

The fix moves the FK to `emergency_contact.student_id`, making emergency contact a child of student. This enables a single upsert call: `POST /students/:studentId/emergency-contact`.

## Quality Gates

- `npm run build`
- `npm test`

## User Stories

### US-001: Write DB migration to move FK to emergency_contact table
**Description:** As a developer, I want a Drizzle migration that adds student_id to emergency_contact and drops emergency_contact_id from student.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] New migration SQL file under supabase/migrations/
- [ ] Adds student_id UUID (nullable, UNIQUE, FK → student.id ON DELETE CASCADE) to emergency_contact
- [ ] Migrates existing data: sets emergency_contact.student_id from student.emergency_contact_id
- [ ] Drops emergency_contact_id from student table
- [ ] npm run db:generate runs without errors

---

### US-002: Update Drizzle schema files for new FK location
**Description:** As a developer, I want the Drizzle schema TypeScript files updated to reflect student_id on emergency_contact and the removal of emergency_contact_id from student.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] src/schema/emergencyContact.ts adds studentId with FK to student
- [ ] src/schema/student.ts removes emergencyContactId field
- [ ] emergencyContactCreateSchema includes studentId as required
- [ ] emergencyContactUpdateSchema omits studentId
- [ ] npm run build passes

---

### US-003: Update EmergencyContactService to use student_id
**Description:** As a developer, I want the EmergencyContactService updated so all operations use student_id as lookup key, enabling upsert by student.
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] createEmergencyContact accepts and stores studentId
- [ ] getEmergencyContactByStudentId(studentId) method added
- [ ] updateEmergencyContactByStudentId(studentId, data) method added
- [ ] deleteEmergencyContactByStudentId(studentId) method added
- [ ] upsertEmergencyContact(studentId, data) method added
- [ ] Existing methods by emergencyContactId preserved for backward compatibility

---

### US-004: Add student-centric emergency contact routes and update controller
**Description:** As a developer, I want new routes under /students/:studentId/emergency-contact for single-call management.
**Priority:** 4
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] POST /students/:studentId/emergency-contact (upsert)
- [ ] GET /students/:studentId/emergency-contact
- [ ] DELETE /students/:studentId/emergency-contact
- [ ] All routes registered and validated
- [ ] Returns 404 if not found on GET/DELETE
- [ ] All endpoints have @swagger JSDoc annotations

---

### US-005: Fix JOIN queries in application and enrollment services
**Description:** As a developer, I want all JOIN queries updated to use the new FK direction.
**Priority:** 5
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] application.service.ts leftJoin uses eq(emergencyContact.studentId, student.id)
- [ ] enrollment.service.ts leftJoin uses eq(emergencyContact.studentId, student.id)
- [ ] student.service.ts removes emergencyContactId reference
- [ ] getApplication and getEnrollmentDetails return emergency contact data correctly
- [ ] npm run build passes

---

### US-006: Fix registration service apply() transaction order
**Description:** As a developer, I want the registration service apply() transaction updated so student is created before emergency contact, removing the old two-step pattern.
**Priority:** 6
**Depends on:** US-002, US-003

**Acceptance Criteria:**
- [ ] Emergency contact inserted AFTER student in the transaction
- [ ] emergencyContactData includes studentId = newly created student's ID
- [ ] emergencyContactId removed from studentData (field no longer exists)
- [ ] Transaction order: guardian → student → emergency contact → application
- [ ] Full registration flow still completes without errors
- [ ] npm run build passes

---

## Non-Goals

- Migrating to a different emergency contact data model (fields stay the same)
- Removing old /emergency-contacts/:id routes (deprecate later after confirming no clients)
- Adding multiple emergency contacts per student

## Technical Considerations

- **Circular import risk:** emergencyContact.ts will import student schema for FK ref. Resolve with Drizzle's lazy reference pattern if needed.
- **Data migration:** Existing rows must have student_id backfilled before the student column is dropped.
- **Unique constraint:** student_id on emergency_contact must be UNIQUE (one-to-one).
- **Swagger docs:** All new endpoints must have @swagger JSDoc (mandatory rule in CLAUDE.md).

## Open Questions

- None — scope is clear.
