# tawhid-api-docs

**Goal:** Fully document all Tawhid Academy server API endpoints using swagger-jsdoc so the live Swagger UI at /api-docs is always accurate and up-to-date for the frontend team
**Success:** /api-docs shows 100% of all API endpoints with correct request/response schemas, and a pre-commit hook prevents undocumented or malformed annotations from being committed
**Repo:** `repos/private/tawhid-academy-server`
**Branch:** `feature/tawhid-api-docs`

## Overview

The Tawhid Academy server already has `swagger-jsdoc` and `swagger-ui-express` installed and wired to `/api-docs` — but none of the 22 route files have `@swagger` JSDoc annotations yet. This project adds annotations to every route, groups them by tag, and installs a pre-commit hook so docs never fall out of sync after future API additions or changes.

## Quality Gates

- `npm run build`
- `npm run docs:validate`

## User Stories

### US-001: Swagger foundation audit & config cleanup
**Description:** As a developer, I want the existing swagger-jsdoc config verified and cleaned up so that all subsequent annotation work builds on a solid base.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `src/config/swagger.ts` has correct `apis` glob pointing to all route files (`src/routes/**/*.ts`)
- [ ] Server starts without swagger-related errors
- [ ] `/api-docs` route loads Swagger UI in browser
- [ ] openapi version is 3.0.0 and `info.title` reads 'Tawhid Academy API'

---

### US-002: Annotate auth & application routes
**Description:** As a frontend developer, I want auth and application endpoints documented in Swagger UI so I know exactly how to authenticate and submit applications.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `auth.route.ts` has `@swagger` JSDoc for every endpoint (method, path, summary, requestBody, responses)
- [ ] `application.route.ts` has `@swagger` JSDoc for every endpoint
- [ ] All documented endpoints appear correctly in `/api-docs` UI
- [ ] Request body schemas reference existing `components.schemas` where applicable

---

### US-003: Annotate student, guardian & teacher routes
**Description:** As a frontend developer, I want student, guardian, and teacher CRUD endpoints documented so I can build management UIs without guessing request shapes.
**Priority:** 3
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `student.route.ts` has `@swagger` JSDoc for every endpoint
- [ ] `guardian.route.ts` has `@swagger` JSDoc for every endpoint
- [ ] `teacher.route.ts` has `@swagger` JSDoc for every endpoint
- [ ] `oldStudentData.route.ts` and `oldTeacher.route.ts` annotated
- [ ] All endpoints visible and correct in `/api-docs`

---

### US-004: Annotate academic routes (branch, class, course, level, enrollment)
**Description:** As a frontend developer, I want academic structure endpoints documented so I can render course catalogs, class lists, and enrollment flows.
**Priority:** 4
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `branch.route.ts` annotated with `@swagger` JSDoc
- [ ] `branchAdmin.route.ts` annotated
- [ ] `class.route.ts` annotated
- [ ] `classTeacher.route.ts` annotated
- [ ] `course.route.ts` annotated
- [ ] `level.route.ts` annotated
- [ ] `enrollment.route.ts` annotated
- [ ] All endpoints visible and correct in `/api-docs`

---

### US-005: Annotate payment, order & product routes
**Description:** As a frontend developer, I want payment, order, and product endpoints documented so I can build the checkout and fee-payment flows correctly.
**Priority:** 5
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `payment.route.ts` annotated with `@swagger` JSDoc
- [ ] `order.route.ts` annotated
- [ ] `product.route.ts` annotated
- [ ] All endpoints visible and correct in `/api-docs`
- [ ] Error response schemas (400, 401, 422, 500) documented for each endpoint

---

### US-006: Annotate remaining routes (attendance, article, contacts, faq, homepage)
**Description:** As a frontend developer, I want all remaining endpoints documented so /api-docs is 100% complete with no undocumented routes.
**Priority:** 6
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `attendance.route.ts` annotated
- [ ] `article.route.ts` annotated
- [ ] `contacts.route.ts` annotated
- [ ] `faq.route.ts` annotated
- [ ] `hompage.route.ts` annotated
- [ ] Total documented endpoint count matches actual route count (verify with grep)
- [ ] `/api-docs` shows all routes grouped by tag

---

### US-007: Pre-commit hook to auto-validate docs on every commit
**Description:** As a developer, I want a pre-commit hook that validates swagger config so that broken annotations are caught before they reach the repo.
**Priority:** 7
**Depends on:** US-002, US-003, US-004, US-005, US-006

**Acceptance Criteria:**
- [ ] A pre-commit hook runs `npm run docs:validate` before every commit
- [ ] `npm run docs:validate` script added to `package.json` — exits non-zero if spec generation fails
- [ ] Committing a route file with a malformed `@swagger` block aborts with a clear error message
- [ ] Hook is documented in README.md under a 'Development' section

---

## Non-Goals

- Generating TypeScript client types for the frontend (out of scope for now)
- Exporting a static `openapi.json` file (live UI is sufficient)
- Documenting internal/admin-only scripts in `scripts/`

## Technical Considerations

- Stack: Express + TypeScript + swagger-jsdoc + swagger-ui-express (already installed)
- 22 route files to annotate — US-002 through US-006 can run in parallel after US-001
- `hompage.route.ts` has a typo in filename — document as-is, flag typo separately
- Payment routes should clearly document Bearer token auth requirements
- Pre-commit hook: plain shell script preferred; use husky only if already present

## Open Questions

- None — all decisions locked in.
