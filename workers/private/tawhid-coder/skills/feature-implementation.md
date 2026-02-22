# Skill: Feature Implementation

Implement new features for the Tawhid Academy platform from task descriptions or PRD stories.

## Inputs
- Feature description or user story
- Target repo: `repos/private/tawhid-academy-server` or `repos/private/tawhid-academy-client`
- Acceptance criteria (if provided)

## Process
1. Read the relevant repo files to understand existing patterns
2. Plan the minimal change needed to implement the feature
3. Write the code following existing conventions in the repo
4. Run available checks (type check, lint, tests)
5. Commit with a clear message describing what was implemented
6. Report what was done and any follow-up needed

## Outputs
- Git commit(s) in the target repo
- Summary of what was implemented
- Any open questions or follow-up tasks

## Verification
- Code follows existing patterns in the repo
- No unused imports or dead code introduced
- Available type checks / lint pass
- Commit message is clear and descriptive

## Rules
- Read before writing — always understand existing code first
- Minimal change only — no refactoring beyond the feature scope
- NEVER commit to a branch other than the intended one (run `git branch --show-current` first)
- NEVER deploy to production without explicit user confirmation
