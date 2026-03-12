# learn

Append learnings to project context as workers discover insights.

## Arguments

`$ARGUMENTS` = `--project <name>` (required)

Required (one of):
- `--learning <text>` - Brief description of the learning
- `--from-task <task-id>` - Extract learnings from a completed task

Optional:
- `--category <type>` - Category: pattern, gotcha, tip, question, performance, testing, integration, security (default: inferred)
- `--worker <name>` - Worker who discovered this (default: context-manager)
- `--section <name>` - Target section: patterns, gotchas, tips, questions (default: inferred from category)

## Process

### Add Single Learning

1. Parse the learning input
2. Infer category if not specified
3. Map category to section
4. Check if learnings.md exists (create from template if not)
5. Format the learning entry
6. Add to appropriate section
7. Update frontmatter dates
8. Write file

### Extract from Task

1. Read task output/summary
2. Identify potential learnings (unexpected behaviors, solutions, failures, questions)
3. Format and add each learning
4. Present extracted learnings to user for approval

## Output

- Updated `projects/{project}/context/learnings.md`
- If new file: Created from template with first learning

## Human Checkpoints

- Review inferred category (allow override)
- Approve learning text before writing
- Confirm extracted learnings from task output

## Verification

After completion:
1. Learning added to correct section
2. Frontmatter dates updated
3. No duplicate learnings
4. Category tag present
