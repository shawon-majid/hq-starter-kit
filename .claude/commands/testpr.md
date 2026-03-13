---
description: Test a VYG PR — checkout, analyze changes, run tests, provide manual testing guide
allowed-tools: Task, Read, Glob, Grep, Bash, Edit, Write, AskUserQuestion
argument-hint: <PR_NUMBER>
visibility: public
---

# /testpr - VYG PR Testing Guide

Checkout a VYG PR, analyze what changed, run automated tests, and provide a step-by-step manual testing guide.

**Usage:** `/testpr 123`

**User's input:** $ARGUMENTS

## Prerequisites

Extract the PR number from `$ARGUMENTS`. If no number provided, ask the user.

Set working directory:
```
cd ~/hq/repos/private/vyg
```

All commands below run from the VYG repo root.

---

## Phase 1: Checkout & Understand

### 1.1 Save current branch
```bash
ORIGINAL_BRANCH=$(git branch --show-current)
```

### 1.2 Fetch and checkout the PR
```bash
gh pr checkout {PR_NUMBER}
```

### 1.3 Get PR metadata
```bash
gh pr view {PR_NUMBER} --json title,body,author,baseRefName,headRefName,labels,url,additions,deletions,changedFiles
```

### 1.4 Get the diff summary and full diff
```bash
gh pr diff {PR_NUMBER} --stat
gh pr diff {PR_NUMBER}
```

### 1.5 Categorize changed files

Map each changed file to its project/lib using this directory structure:

**Web Apps:**
| App | Path | Serve Command | Port | Purpose |
|-----|------|---------------|------|---------|
| web-client | `apps/web-client/` | `nx serve web-client` | 4200 | Customer-facing LiveRecover app |
| web-admin | `apps/web-admin/` | `nx serve web-admin` | 3200 | Staff/admin dashboard |
| web-front | `apps/web-front/` | `nx serve web-front` | 3200 | Marketing site (vyg.app) |
| web-app | `apps/web-app/` | `nx serve web-app` | — | Web app |

**Backend / Infra:**
| Service | Path | Command | Purpose |
|---------|------|---------|---------|
| SST Lambda + Messaging | `apps/function/` | `bun run sst:dev` | Lambda handlers + messaging. Messaging at `apps/function/messaging-app/`, legacy lambdas at `legacy.ts` |
| Docker services | — | `bun nx run voyage:up` | Local Postgres, CDP API, CubeJS via docker compose |
| SST Deploy (dev) | — | `bun sst deploy --stage development` | Deploy to hosted development environment |

**Shared Libs:**
| Lib | Path | Package |
|-----|------|---------|
| Core domains | `libs/core/{domain}/` | `@voyage-lab/core-{domain}` (account, auth, ai, billing, brand, conversation, email, file, integration, kb, mcp, messaging, ml, tracking, workflow) |
| Database | `libs/db/` | `@voyage-lab/db` (Prisma client, types, integration constants) |
| UI components | `libs/ui/` | `@voyage-lab/ui` |
| Web providers | `libs/web/` | `@voyage-lab/web` (Next.js providers) |
| Schemas | `libs/schema/` | `@voyage-lab/schema` (Zod) |
| Utilities | `libs/util/` | `@voyage-lab/util` |
| Shopify API | `libs/api/shopify/` | `@voyage-lab/shopify-api` |
| CDP | `libs/cdp/` | `@voyage-lab/analytics`, `@voyage-lab/cdp-unomi` |
| Cube | `libs/revibe/` | `@voyage-lab/cube` |
| Infra | `libs/infra/` | Shared infra helpers |
| Tags | `libs/tag/` | `@voyage-lab/tag` |

**Other notable paths:**
- `apps/function/infra/` — SST infrastructure definitions
- `prisma/` or `libs/db/prisma/` — Database migrations
- `docs/` — Documentation
- Root config files (`nx.json`, `tsconfig.base.json`, `package.json`, etc.)

Group files by project and note which apps/libs are affected.

---

## Phase 2: Change Report

Generate a structured report for the user:

### Report Format

```
## PR #{number}: {title}
**Author:** {author} | **Branch:** {head} → {base} | **URL:** {url}

### Summary
{1-3 sentence summary of what this PR does and why}

### Changed Areas
| Area | Files Changed | What Changed |
|------|--------------|--------------|
| {project/lib} | {count} | {brief description} |

### Key Changes
For each affected area, explain:
- **What was there before** (read the base version if needed via `git diff origin/{base}...HEAD -- {file}`)
- **What is there now** (read the current file)
- **Why it matters** (impact on the system)

### Impact Analysis
- Which apps are directly affected
- Which libs changed (and which apps consume them)
- Any DB migration changes
- Any infra/config changes
```

To understand before/after for key files, read the changed files and use the diff. For large PRs, focus on the most significant changes (new files, deleted files, files with the most changes).

---

## Phase 3: Run Automated Tests (if applicable)

### 3.1 Find affected projects
```bash
npx nx show projects --affected --base=origin/main 2>/dev/null || echo "nx affected failed"
```

### 3.2 Run quality checks

Run these sequentially and report results:

**TypeScript check:**
```bash
bun check 2>&1 | tail -20
```

**Unit tests:**
```bash
bun run test 2>&1 | tail -30
```

**Lint:**
```bash
bun run lint 2>&1 | tail -20
```

### 3.3 Report results

```
### Automated Test Results
| Check | Status | Notes |
|-------|--------|-------|
| TypeScript | PASS/FAIL | {details if failed} |
| Unit Tests | PASS/FAIL | {X passed, Y failed} |
| Lint | PASS/FAIL | {details if failed} |
```

If ALL checks pass, note that. If any fail, show the relevant error output.

**Important:** Only run tests if the PR touches code files (`.ts`, `.tsx`, `.js`, `.jsx`). Skip for docs-only or config-only PRs.

---

## Phase 4: Manual Testing Guide

Based on the affected areas, generate a step-by-step guide.

### 4.1 Determine what to run

Use this decision tree:

- **If `apps/web-client/` or libs consumed by web-client changed:**
  → Run `nx serve web-client` (port 4200)
  → Needs docker services: `bun nx run voyage:up`

- **If `apps/web-admin/` or libs consumed by web-admin changed:**
  → Run `nx serve web-admin` (port 3200)
  → Needs docker services: `bun nx run voyage:up`

- **If `apps/web-front/` changed:**
  → Run `nx serve web-front` (port 3200)
  → Mostly static, may not need docker

- **If `apps/web-app/` changed:**
  → Run `nx serve web-app`
  → Needs docker services: `bun nx run voyage:up`

- **If `apps/function/` changed (Lambda/SST):**
  → For local: `bun run sst:dev`
  → For hosted dev: `bun sst deploy --stage development`
  → Needs docker services if touching DB: `bun nx run voyage:up`

- **If only `libs/` changed:**
  → Identify which apps import the changed lib
  → Run those apps (check imports in each app)

- **If `libs/db/` or `prisma/` changed (DB migrations):**
  → Run docker services: `bun nx run voyage:up`
  → May need: `npx prisma migrate dev` or `npx prisma db push`
  → Then run affected apps

- **If infra-only (`apps/function/infra/`, `sst.config.ts`):**
  → Deploy to dev: `bun sst deploy --stage development`
  → No local app needed

### 4.2 Generate the guide

```
## Manual Testing Guide

### Prerequisites
1. Ensure you're on the PR branch: `git branch --show-current` should show `{branch_name}`
2. Install dependencies: `bun install`
{3. Start docker services: `bun nx run voyage:up` — if needed}
{4. Run DB migrations: `npx prisma migrate dev` — if DB changes}

### Start the app(s)
{For each affected app, list the exact command and URL}

### What to test
{Based on the PR changes, describe specific things to verify:}
1. {Step 1 — what to do and what to expect}
2. {Step 2 — what to do and what to expect}
...

### Things to watch for
- {Any edge cases or regressions to check}
- {Areas where the change might have side effects}
```

### 4.3 Lib → App dependency hints

When a lib changes but no app directly changed, use these common dependency chains:
- `libs/ui/` → web-client, web-admin, web-app (all frontends)
- `libs/web/` → web-client, web-admin, web-app (Next.js apps)
- `libs/db/` → function, web-client, web-admin (anything touching DB)
- `libs/schema/` → function, web-client, web-admin (validation)
- `libs/core/messaging/` → function (messaging-app)
- `libs/core/billing/` → function, web-admin
- `libs/core/auth/` → web-client, web-admin, function
- `libs/core/integration/` → function, web-admin
- `libs/core/ai/` → function
- `libs/api/shopify/` → function

---

## Cleanup

After presenting all results, remind the user:
```
To return to your previous branch: git checkout {ORIGINAL_BRANCH}
```

---

## Output Structure

Present everything in this order:
1. **PR Overview** (Phase 2 report)
2. **Automated Test Results** (Phase 3 — only if code changes)
3. **Manual Testing Guide** (Phase 4)
4. **Cleanup reminder**
