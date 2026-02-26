# vyg-hq-enablement

**Goal:** Establish continuous AI learning infrastructure in the vyg monorepo — documentation structure, AI-generated doc updates on commit, qmd semantic search, and CLAUDE.md context files so AI agents always have accurate, searchable knowledge of the codebase.

**Success:** Any fresh Claude Code session in the vyg repo can: (1) read CLAUDE.md and know how the monorepo is structured without exploring, (2) run qmd vsearch to find relevant code semantically, (3) after a commit, have updated docs reflecting what changed — without any developer manually writing documentation.

**Repo:** repos/private/vyg
**Branch:** feature/vyg-hq-enablement

## Overview

This project sets up the infrastructure for AI-powered continuous learning in the vyg monorepo. The goal is NOT to write documentation — it's to build the system that keeps documentation alive and in sync automatically. Every commit becomes a learning event.

**Key principle:** Non-blocking at every step. If the AI or qmd is unavailable, developers commit normally and a skip-log records what was missed.

## Quality Gates
- `bun run precommit`
- `bun run test`

## Architecture

```
vyg/
├── CLAUDE.md                    # Root AI context file (HQ-style, auto-updated)
├── CHANGELOG.md                 # Auto-updated by pre-commit hook
├── docs/
│   ├── README.md                # Index + what goes where
│   ├── architecture/            # System design, ADRs
│   ├── features/                # Per-feature docs (auto-generated on commit)
│   ├── adr/                     # Architecture Decision Records
│   └── _templates/              # Templates for module READMEs, feature docs
├── .qmd/
│   └── config.yaml              # In-repo qmd collection config
├── scripts/
│   ├── ai-doc-update.ts         # Pre-commit AI doc generation (non-blocking)
│   ├── check-doc-coverage.ts    # Lists apps/libs missing README
│   └── setup-ai-infra.sh        # One-command developer setup
├── apps/*/CLAUDE.md             # Per-app AI context
├── libs/*/CLAUDE.md             # Per-lib AI context
└── .github/workflows/
    └── doc-coverage.yml         # Advisory PR check for doc coverage
```

## User Stories

### US-001: Documentation Structure & Guidelines
**Description:** As a developer or AI agent working in the vyg monorepo, I want a clear, consistent documentation structure so I know exactly where to find and write docs for any part of the codebase.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] Root docs/ has subdirectories: docs/architecture/, docs/features/, docs/adr/
- [ ] Each directory has a README.md explaining what belongs there and the required format
- [ ] README template exists at docs/_templates/module-readme.md
- [ ] README template exists at docs/_templates/feature-doc.md
- [ ] CONTRIBUTING.md updated with 'Documentation Standards' section
- [ ] scripts/check-doc-coverage.ts lists apps/libs missing README.md

---

### US-002: CLAUDE.md — AI Agent Context File
**Description:** As an AI agent working in the vyg repo, I want a root CLAUDE.md that gives me immediate, accurate context about the monorepo structure, code location rules, worker pointers, and search commands.
**Priority:** 2
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] Root CLAUDE.md with sections: Monorepo Structure, Code Location Rules, Quality Gates, Workers, Search, Learned Rules, Documentation
- [ ] All apps/* and libs/* listed with one-line descriptions
- [ ] Code location rules documented (Lambda, UI, DB, etc.)
- [ ] Workers section lists all vyg HQ workers with purpose
- [ ] Learned Rules section exists with initial patterns from codebase
- [ ] Per-module CLAUDE.md stubs for key dirs: apps/function/, libs/core/, libs/ui/, libs/db/, apps/web-client/, apps/web-admin/

---

### US-003: In-Repo qmd Setup
**Description:** As a developer using Claude Code in the vyg repo, I want qmd configured directly in the repo so I can run semantic search over code and docs without needing HQ setup.
**Priority:** 3
**Depends on:** US-001

**Acceptance Criteria:**
- [ ] .qmd/config.yaml with two collections: 'code' and 'docs'
- [ ] Collection 'code' indexes apps/**/src/, libs/**/src/, packages/**/src/
- [ ] Collection 'docs' indexes docs/, all README.md and CLAUDE.md files
- [ ] .qmd/ committed (config), index files gitignored
- [ ] `bun run qmd:update` script in package.json
- [ ] README.md has 'AI Search' section with setup instructions

---

### US-004: Pre-Commit AI Documentation Hook
**Description:** As a developer committing code changes, I want the pre-commit hook to automatically generate/update documentation for changed modules using Claude — non-blocking, with graceful degradation.
**Priority:** 4
**Depends on:** US-001, US-002

**Acceptance Criteria:**
- [ ] scripts/ai-doc-update.ts maps staged files to parent app/lib
- [ ] For each changed module: updates README, writes docs/features/ entry, appends CLAUDE.md Learned Rules, writes CHANGELOG entry
- [ ] If claude CLI unavailable: exits 0, writes '[AI-DOC-SKIPPED: claude unavailable]' to .ai-doc-skip-log
- [ ] Generated docs are git add'd (included in the commit)
- [ ] Existing `bun run precommit` extended to call this script
- [ ] Completes in under 30 seconds for 1-3 changed modules
- [ ] .ai-doc-skip-log is gitignored

---

### US-005: qmd Auto-Reindex on Commit
**Description:** As an AI agent running qmd searches, I want the qmd index to stay in sync automatically after commits.
**Priority:** 5
**Depends on:** US-003, US-004

**Acceptance Criteria:**
- [ ] Post-commit hook calls `qmd update` after commit finalizes
- [ ] Reindex is incremental (only changed paths)
- [ ] If qmd not installed: skips silently, exits 0
- [ ] qmd update runs after AI doc generation so new docs are indexed

---

### US-006: Developer Setup & Validation
**Description:** As a developer joining the vyg repo, I want a single setup command for the full AI-infra stack and a CI check that validates doc coverage.
**Priority:** 6
**Depends on:** US-003, US-004, US-005

**Acceptance Criteria:**
- [ ] scripts/setup-ai-infra.sh checks claude CLI, installs qmd, runs qmd update, validates CLAUDE.md
- [ ] `bun run setup:ai-infra` in package.json
- [ ] GitHub Actions doc-coverage.yml on PRs (advisory, non-blocking)
- [ ] CI posts a PR comment listing modules missing README.md
- [ ] README.md has 'AI-Ready' callout section
- [ ] CONTRIBUTING.md explains the full AI-doc flow

---

## Non-Goals
- Writing documentation manually (the infrastructure should do that)
- Blocking developer workflow (all AI/qmd steps are non-blocking)
- Generating full API docs or Storybook (separate concern)
- Enforcing doc completeness in CI (advisory only, never a gate)

## Technical Considerations
- Existing Husky pre-commit runs `bun run precommit` — we extend the precommit script, not replace it
- Claude CLI must be available on the developer's machine (claude.ai/download); if not, graceful skip
- qmd is a separate binary install (cargo or brew); not bundled in bun deps
- The AI prompt strategy: minimal context (diff + existing doc) — not full file contents — to keep latency low
- CHANGELOG.md format: `| date | domain | what changed |` table rows, auto-appended

## Open Questions
- Should the CLAUDE.md Learned Rules section be append-only or allow the hook to edit/deduplicate existing rules? (Recommended: append-only, dedup on a periodic `/garden` run)
- Should feature docs in docs/features/ be one file per commit or one file per feature (merged by slug)? (Recommended: one file per feature slug, hook upserts)
