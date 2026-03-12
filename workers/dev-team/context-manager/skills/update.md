# update

Update specific context files with new information.

## Arguments

`$ARGUMENTS` = `--project <name>` (required) `--file <context-file>` (required)

Context files: overview, architecture, domain, decisions, stakeholders, learnings

Optional:
- `--section <name>` - Update only a specific section
- `--from-source <path>` - Extract updates from a source file
- `--add-decision` - Add a new ADR to decisions.md
- `--verify-only` - Only update verification date, not content

## Process

### Standard Update

1. Read existing context file
2. Gather new information (user input, source file, or repo analysis)
3. Merge with existing content preserving structure
4. Update frontmatter dates
5. Present diff to user for approval
6. Write updated file

### Add Decision (ADR)

1. Gather decision information (title, context, decision, consequences)
2. Assign next ADR number
3. Add to decisions.md index
4. Create decision entry

### Verify Only

1. Read existing context file
2. Confirm content is still accurate with user
3. Update `last_verified` date only

## Output

- Updated context file at `projects/{project}/context/{file}.md`

## Human Checkpoints

- Review proposed changes before writing
- Confirm accuracy of merged content
- Approve any inferred updates

## Verification

After completion:
1. File has updated frontmatter dates
2. All required sections still present
3. No content was accidentally removed
