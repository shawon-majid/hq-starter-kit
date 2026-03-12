# discover

Discover and extract project context from various sources.

## Arguments

`$ARGUMENTS` = `--project <name>` (required) `--mode <mode>` (optional)

Modes:
- `automatic` (default) - Analyze repo structure and extract context
- `conversational` - Interview user to gather context
- `manual` - User provides content directly

Optional:
- `--repo <path>` - Path to target repository (defaults to project's target_repo from PRD)
- `--update` - Update existing context instead of overwriting (merge new info)

## Process

### Mode: automatic (Repo Analysis)

#### Step 1: Locate Repository

```
1. Read projects/{project}/prd.json
2. Extract target_repo path
3. If --repo provided, use that instead
4. Verify path exists and is accessible
```

#### Step 2: Analyze Repository Sources

Read and analyze these files in order of priority:

**Primary Sources (read first):**
| File | What to Extract |
|------|-----------------|
| `README.md` / `README.rst` | Purpose, goals, setup instructions, architecture overview |
| `package.json` | Name, description, dependencies, scripts, engines |
| `pyproject.toml` | Name, description, dependencies, Python version |
| `Cargo.toml` | Name, description, dependencies, Rust edition |
| `go.mod` | Module name, Go version, dependencies |
| `composer.json` | PHP package info, dependencies |

**Structure Sources:**
| Source | What to Extract |
|--------|-----------------|
| Top-level directories | Architecture patterns (src/, lib/, tests/, docs/) |
| `src/` or `lib/` structure | Code organization, module boundaries |
| `docs/` | Additional context, ADRs, guides |
| `.github/` | CI/CD patterns, workflows |

**Configuration Sources:**
| File | What to Extract |
|------|-----------------|
| `.env.example` | Required environment variables, external services |
| `docker-compose.yml` | Service dependencies, infrastructure |
| `config/` directory | Configuration structure, environments |
| `*.config.js/ts` | Build tools, framework config |

**Code Sources (sample, don't read everything):**
| Source | What to Extract |
|--------|-----------------|
| Type definitions (`*.d.ts`, `types/`) | Domain models |
| API routes | Endpoints, resources |
| Database schemas/migrations | Data models |
| Test file names | Business rules, edge cases |

#### Step 3: Map Extractions to Context Files

Generate overview.md, architecture.md, and domain.md from extracted content.

#### Step 4: Generate Drafts

For each context file:
1. Copy template from `knowledge/project-context/templates/{file}.md`
2. Replace placeholders with extracted content
3. Mark uncertain content with `[NEEDS REVIEW]`
4. Set frontmatter with dates and source

#### Step 5: Present Drafts for Review

Show user each draft for approval via AskUserQuestion.

#### Step 6: Write Context Files

1. Create `projects/{project}/context/` directory if needed
2. Write approved files
3. Create optional `context.yaml` manifest

### Mode: conversational

Interview the user through guided questions covering Overview, Architecture, and Domain.

### Mode: manual

1. Present context file templates
2. User fills in content directly
3. Validate against schema
4. Write to `projects/{project}/context/`

## Output

- `projects/{project}/context/overview.md`
- `projects/{project}/context/architecture.md`
- `projects/{project}/context/domain.md`
- `projects/{project}/context/decisions.md` (if ADRs found)
- `projects/{project}/context/stakeholders.md` (if info available)

## Human Checkpoints

- Review draft context before writing
- Confirm accuracy of extracted information
- Approve any inferred content

## Verification

After completion:
1. All required files exist (overview, architecture, domain)
2. Files have valid frontmatter
3. Context can be validated if context.yaml exists
