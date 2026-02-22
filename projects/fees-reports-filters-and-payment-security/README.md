# fees-reports-filters-and-payment-security

**Goal:** Secure all payment APIs with auth middleware and input validation, and add full filter/search/sort to the fees reports admin page.
**Success:** All payment routes return 401 for unauthenticated requests; fees reports page supports filtering by name, guardian email, branch, level, payment type, and date range; table is sortable.
**Repos:** `repos/private/tawhid-academy-server`, `repos/private/tawhid-academy-client`
**Branch:** `feature/fees-reports-filters-and-payment-security`

## Overview

Two goals in one project:

1. **Security** — Payment APIs are currently completely unauthenticated. Any user can hit `/api/v1/payments/*` and access or write payment data without a token. This must be fixed before shipping new features.

2. **Filter & Sort** — The `/admin/students/fees/reports` page only has a basic text search. Admins need to filter by guardian email, branch, level, payment type, and date range, and sort the table.

## Quality Gates

- `npm run lint` (client)
- `npm run build` (client — must pass TypeScript)

## User Stories

### US-001: Add auth middleware to all payment routes
**Description:** As an admin, I want all payment API endpoints to be protected so that unauthenticated users cannot access or manipulate payment data.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] All routes in payment.route.ts are protected with authChecker middleware
- [ ] Admin-only routes (pay-application-fee, pay-multiple-months) also require authRole(['Admin', 'BranchAdmin'])
- [ ] GET /payments (fees report list) requires at minimum authChecker
- [ ] Unauthenticated request to any /api/v1/payments/* returns 401
- [ ] Remove console.log('count:', count) from payment.service.ts

---

### US-002: Validate and sanitize payment query parameters
**Description:** As a developer, I want all query parameters passed to getPaymentsWithDetails to be validated with Zod so that invalid or malicious input is rejected.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] Zod schema validates all query params: limit, offset, q, order, paymentType, branchId, fromDate, toDate, levelId, guardianEmail
- [ ] limit capped at 100, offset min 0
- [ ] order enum(['asc','desc'])
- [ ] paymentType enum(['CourseFee','BookFee','RegistrationFee','Other'])
- [ ] fromDate/toDate validated as YYYY-MM-DD if provided
- [ ] Controller returns 400 with validation errors on invalid input
- [ ] Raw req.query no longer passed directly to service layer

---

### US-003: Extend payment API with full filter and sort support
**Description:** As an admin, I want to filter the payments list by branch, level, payment type, guardian email, and date range.
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] GET /api/v1/payments accepts: paymentType, branchId, fromDate, toDate, levelId, guardianEmail
- [ ] paymentType, branchId conditions applied to query
- [ ] fromDate/toDate range filter on payment.paymentDate
- [ ] levelId filter via enrollment.levelId (enrollment already joined)
- [ ] guardianEmail joins guardian table via student.guardianId
- [ ] All conditions also applied to count query for correct pagination
- [ ] Existing q search continues to work alongside new filters

---

### US-004: Build filter panel UI on fees reports page
**Description:** As an admin, I want a filter panel with name, guardian email, branch, level, payment type, and date range fields.
**Priority:** 4
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] Filter panel visible above table with all 7 fields
- [ ] Branch and level dropdowns populated from API
- [ ] All filters reflected as URL search params on apply
- [ ] useFeeReports hook reads and passes all filter params
- [ ] Clear Filters button resets to base URL
- [ ] Page resets to 1 on any filter change
- [ ] Responsive layout (stacks on mobile)

---

### US-005: Add sortable columns to fees reports table
**Description:** As an admin, I want to sort the table by clicking column headers.
**Priority:** 5
**Depends on:** US-004

**Acceptance Criteria:**
- [ ] Student Name, Fee Amount, Fee Month headers are clickable with sort indicators
- [ ] sortBy and sortOrder reflected in URL params
- [ ] useFeeReports passes sort to API
- [ ] Default sort: paymentDate descending
- [ ] Active sort column visually highlighted

---

## Non-Goals

- Editing or deleting payments from the reports page
- Export to CSV/Excel (beyond existing PDF receipt)
- Guardian-level filtering on other admin pages

## Technical Considerations

- Guardian join needed for email filter: `student.guardianId → guardian.id`
- `enrollment.levelId` already exists — just needs to be included in the WHERE condition
- Count query in `getPaymentsWithDetails` must mirror the exact same WHERE conditions as the data query
- Client uses Next.js App Router with URL-driven state (searchParams)
- Use existing shadcn/ui components; brand color `#721915`

## Security Notes

- US-001 must be deployed before US-003+ to avoid exposing new filter capabilities on an unprotected endpoint
- After adding auth, verify the client sends the auth token in the Authorization header when calling `/payments`
