# Skill: Code Review

Review code quality, correctness, and consistency for Tawhid Academy repos.

## Inputs
- Files or PR diff to review
- Target repo: `repos/private/tawhid-academy-server` or `repos/private/tawhid-academy-client`
- Review focus (optional): security, performance, correctness, style

## Process
1. Read the files or diff to understand the change
2. Check against the repo's existing patterns and conventions
3. Identify issues by category: bugs, security, performance, style, maintainability
4. Provide specific, actionable feedback with line references
5. Note what's done well (not just problems)

## Outputs
- Review report in markdown with sections:
  - **Summary** — overall assessment
  - **Issues** — bugs, security, performance concerns (with severity: critical/major/minor)
  - **Suggestions** — style and maintainability improvements
  - **Positives** — what's done well

## Verification
- Every issue cited includes a specific file/line reference
- Critical issues are clearly distinguished from minor suggestions
- Feedback is actionable (not vague)

## Rules
- Be specific — cite exact lines, not general impressions
- Distinguish must-fix (bugs/security) from nice-to-have (style)
- Do not rewrite code in the review — flag issues for the author to fix
- Security issues always severity: critical
