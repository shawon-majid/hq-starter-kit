# Migration Log: v6.2.0 → v6.5.0

**Date:** 2026-03-06

## Summary

| Action | Count |
|--------|-------|
| Created | 23 |
| Auto-updated | 12 |
| User-updated | 0 |
| Skipped | 1 |
| Deleted | 0 |
| Failed | 0 |

## Details

### Created (23 files)
- `.claude/hooks/block-hq-glob.sh`
- `.claude/settings.json`
- `companies/_template/policies/example-policy.md`
- `.claude/commands/imessage.md`
- `workers/public/gemini-coder/worker.yaml`
- `workers/public/gemini-coder/skills/implement-feature.md`
- `workers/public/gemini-coder/skills/refactor.md`
- `workers/public/gemini-coder/skills/scaffold.md`
- `workers/public/gemini-coder/skills/write-function.md`
- `workers/public/gemini-reviewer/worker.yaml`
- `workers/public/gemini-reviewer/skills/review-file.md`
- `workers/public/gemini-reviewer/skills/review-pr.md`
- `workers/public/gemini-reviewer/skills/security-scan.md`
- `workers/public/gemini-reviewer/skills/suggest-improvements.md`
- `workers/public/gemini-frontend/worker.yaml`
- `workers/public/gemini-frontend/skills/a11y-audit.md`
- `workers/public/gemini-frontend/skills/build-component.md`
- `workers/public/gemini-frontend/skills/responsive-check.md`
- `workers/public/gemini-frontend/skills/style-component.md`
- `workers/public/knowledge-tagger/worker.yaml`
- `workers/public/site-builder/worker.yaml`
- `knowledge/public/gemini-cli/patterns.md`
- `knowledge/public/gemini-cli/setup.md`

### Auto-updated (12 files)
- `.claude/commands/execute-task.md`
- `.claude/commands/prd.md`
- `.claude/commands/run-project.md`
- `.claude/commands/newworker.md`
- `.claude/commands/checkpoint.md`
- `.claude/commands/handoff.md`
- `.claude/commands/learn.md`
- `.claude/commands/startwork.md`
- `.claude/commands/checkemail.md`
- `.claude/commands/email.md`
- `.claude/commands/update-hq.md`
- `.claude/CLAUDE.md` (section-level merge: 6 new sections added, 9 sections updated)

### Skipped (need manual merge)
- `workers/registry.yaml` — has custom workers, needs manual merge of new gemini/knowledge-tagger/site-builder entries

## Breaking Changes Acknowledged

1. `/prd` now creates projects at `companies/{co}/projects/` instead of `projects/`
2. `/prd` requires `/handoff` after creation — no implementation in same session
3. `/run-project` delegates to `scripts/run-project.sh` (falls back to in-session)
