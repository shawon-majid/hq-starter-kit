# vyg-scripts-cleanup

**Goal:** Clean up the scripts/ directory by deleting the dead check-doc-coverage.ts script and grouping AI doc scripts into scripts/ai-docs/.
**Success:** `scripts/` contains only `ai-docs/`, `ares/`, `cdp/`, and `embed-conversations.ts`. All `bun run ai-doc-update` and `bun run pr:create` commands work correctly from repo root.
**Repo:** repos/private/vyg
**Branch:** feature/vyg-hq-enablement

## Overview

Two-story cleanup continuing on the same PR 2686 branch. Deletes the dead `check-doc-coverage.ts` script and reorganizes the three AI doc scripts into a `scripts/ai-docs/` subfolder.

## Quality Gates

- `bun run precommit`
- `bun run test`

## User Stories

### US-001: Delete check-doc-coverage.ts and remove all references
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `scripts/check-doc-coverage.ts` deleted
- [ ] `package.json` `check:doc-coverage` entry removed
- [ ] `AI_GUIDELINES.md` Doc Coverage section removed
- [ ] No remaining references to `check-doc-coverage` anywhere

---

### US-002: Move AI scripts into scripts/ai-docs/ subfolder
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] `scripts/ai-docs/` directory created
- [ ] `ai-doc-update.ts` moved to `scripts/ai-docs/ai-doc-update.ts`
- [ ] `create-pr.sh` moved to `scripts/ai-docs/create-pr.sh`
- [ ] `package.json` `ai-doc-update` and `pr:create` scripts updated to new paths
- [ ] `CLAUDE.md` comment path updated
- [ ] `AI_GUIDELINES.md` path references updated
- [ ] `REPO_ROOT` in `ai-doc-update.ts` fixed: `new URL('../..', import.meta.url)` (was `..`, now needs `../..` for new depth)
- [ ] `bun run ai-doc-update libs/util/src/index.ts` runs without errors

## Non-Goals

- Moving `embed-conversations.ts`, `ares/`, or `cdp/` — untouched
- Any changes to script logic or behaviour

## Technical Considerations

- `ai-doc-update.ts` uses `new URL('..', import.meta.url)` to derive `REPO_ROOT`. Moving it from `scripts/` to `scripts/ai-docs/` means `..` now resolves to `scripts/` not the repo root — must update to `'../..'`.
- `create-pr.sh` calls `bun run ai-doc-update` (package.json script name), not the file path directly — no internal changes needed.
