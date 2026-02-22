# Skill: Bug Fix

Identify root cause and fix bugs in the Tawhid Academy codebase.

## Inputs
- Bug description or error message
- Steps to reproduce (if provided)
- Target repo: `repos/private/tawhid-academy-server` or `repos/private/tawhid-academy-client`

## Process
1. Read the relevant files to understand the context
2. Identify the root cause (do not guess — trace the code path)
3. Implement the minimal fix that addresses the root cause
4. Verify the fix doesn't break adjacent functionality
5. Run available checks (type check, lint, tests)
6. Commit with a message referencing the bug

## Outputs
- Git commit(s) with the fix
- Root cause explanation
- Summary of what was changed and why

## Verification
- Fix addresses root cause, not just symptoms
- No new issues introduced
- Available checks pass

## Rules
- Trace before fixing — find the actual root cause first
- Do not add error handling to hide bugs — fix the underlying issue
- If the root cause is unclear, report findings and ask rather than guessing
- NEVER use `--no-verify` to skip hooks unless explicitly instructed
