# vyg-doc-automation-refactor

**Goal:** Clean up the AI doc automation in the vyg monorepo: replace the claude CLI subprocess with the official Anthropic TypeScript SDK, shift doc generation to PR-creation time, remove the noisy CI workflow, and add a POLICIES.md per Corey's review feedback.
**Success:** PR 2686 merges with: (1) no doc-coverage CI workflow, (2) ai-doc-update.ts uses @anthropic-ai/sdk and never blocks on missing API key, (3) docs are auto-generated when `bun run pr:create` is used, (4) POLICIES.md covers team conventions for stories/projects/PRs/deployments/libraries.
**Repo:** repos/private/vyg
**Branch:** feature/vyg-hq-enablement

## Overview

Follow-up refinements to PR 2686 (vyg-hq-enablement). Addresses reviewer feedback (Corey's policies.md request) and replaces the claude CLI subprocess approach with the official Anthropic TypeScript SDK. Shifts the doc generation trigger from pre-commit (every commit) to PR-creation time (once per PR) for a better developer experience.

## Quality Gates

- `bun run precommit`
- `bun run test`

## User Stories

### US-001: Remove doc-coverage GitHub Actions workflow
**Description:** As a developer, I want the doc-coverage CI workflow removed so that PRs are no longer spammed with advisory comments about missing READMEs.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `.github/workflows/doc-coverage.yml` is deleted
- [ ] `scripts/check-doc-coverage.ts` is kept — the local `bun run check:doc-coverage` script remains useful
- [ ] CONTRIBUTING.md updated to remove CI check reference; manual `bun run check:doc-coverage` still documented

---

### US-002: Rewrite ai-doc-update.ts using @anthropic-ai/sdk
**Description:** As a developer, I want the AI doc update script to call the Anthropic API via the official TypeScript SDK instead of spawning a `claude` CLI subprocess.
**Priority:** 2
**Depends on:** None

**Acceptance Criteria:**
- [ ] `@anthropic-ai/sdk` added to `devDependencies` (`bun add -d @anthropic-ai/sdk`)
- [ ] Script rewritten: replaces `claudeAvailable()` + `spawnSync('claude', ...)` with `Anthropic` client
- [ ] Client initialized with `new Anthropic()` — reads `ANTHROPIC_API_KEY` from env automatically
- [ ] Model: `claude-haiku-4-5-20251001` for all tasks
- [ ] Single `callAnthropic(prompt)` async function, 15s timeout per call
- [ ] `RateLimitError` (429) and `AuthenticationError` (401) caught → logged → return null (non-blocking)
- [ ] All `Anthropic.APIError` subclasses caught gracefully
- [ ] If `ANTHROPIC_API_KEY` not set → logs skip + exits 0 immediately
- [ ] Complex per-task timeout budget system (`TOTAL_TIMEOUT_MS`, `remainingTime()`) removed
- [ ] 4 doc tasks remain: README, feature doc, CLAUDE.md Learned Rules, CHANGELOG
- [ ] Fully async/await (no `spawnSync`)

---

### US-003: Move doc generation trigger from pre-commit to PR creation
**Description:** As a developer creating a PR, I want AI doc generation to run automatically before the PR is created (not on every commit).
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] `bun run ai-doc-update` removed from `.husky/pre-commit`
- [ ] `scripts/create-pr.sh` created: detects changed files vs `origin/main`, runs doc update, then `gh pr create "$@"`
- [ ] Script is non-blocking — exits 0 and proceeds to `gh pr create` even if doc update fails
- [ ] `package.json` gets `"pr:create": "bash scripts/create-pr.sh"`
- [ ] Root `CLAUDE.md` updated: use `bun run pr:create` instead of `gh pr create` directly
- [ ] CONTRIBUTING.md AI section updated to describe the new PR-creation flow

---

### US-004: Add POLICIES.md at repo root
**Description:** As a developer (or AI agent), I want a POLICIES.md documenting how the team operates covering stories, projects, PRs, deployments, and library additions.
**Priority:** 4
**Depends on:** US-003

**Acceptance Criteria:**
- [ ] `POLICIES.md` at root with sections: Stories, Projects, Pull Requests, Deployments, Libraries
- [ ] Each section max 15 bullet points — no essays
- [ ] Root `CLAUDE.md` references POLICIES.md in its documentation section
- [ ] CONTRIBUTING.md has a 'See also: POLICIES.md' link

---

## Non-Goals

- Adding per-app `POLICIES.md` files (one root file is enough)
- Rewriting the qmd setup or post-commit hook
- Changing the CHANGELOG or feature doc format
- Streaming responses from the Anthropic API (not needed for doc gen)

## Technical Considerations

- `@anthropic-ai/sdk` v1.x — Bun-compatible, auto-reads `ANTHROPIC_API_KEY`
- SDK has built-in retry (2x by default for 429/5xx) — set `maxRetries: 0` for the hook to fail fast
- `git diff --name-only origin/main...HEAD` for PR-scoped diff (vs `git diff --cached` for staged-only)
- `scripts/create-pr.sh` passes `$@` to `gh pr create` so all normal flags still work

## Open Questions

- Should `maxRetries: 0` be set on the Anthropic client (fail fast) or let SDK retry (slower but more resilient)?
