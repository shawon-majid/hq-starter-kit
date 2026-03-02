# vyg-mcp-rebrand — Model Usage Report

**Generated:** 2026-03-02T00:30:00Z
**Total phases:** 4

## By Model Tier

| Model   | Phases | % of Total | Cost Tier |
|---------|--------|------------|-----------|
| sonnet  | 3      | 75%        | $$        |
| skipped | 1      | 25%        | —         |

## Per-Task Breakdown

| Task   | Workers (model)                                                           | Phases |
|--------|---------------------------------------------------------------------------|--------|
| US-001 | vyg-ai (sonnet)                                                           | 1      |
| US-002 | frontend-dev (sonnet), code-reviewer (sonnet), codex-reviewer (skipped)   | 3      |

## Per-Worker Summary

| Worker        | Total Runs | sonnet | skipped |
|---------------|-----------|--------|---------|
| vyg-ai        | 1         | 1      | —       |
| frontend-dev  | 1         | 1      | —       |
| code-reviewer | 1         | 1      | —       |
| codex-reviewer| 1         | —      | 1       |

## Notes

- Token counts unavailable (Task tool does not surface API token usage)
- Model tier as cost proxy: opus ($$$) > sonnet ($$) > haiku ($)
- Phase count = number of worker sub-agent invocations, not API calls
- codex-reviewer skipped (no back-pressure failures warranting escalation)
