# my-hq

Personal AI operating system for orchestrating workers, projects, and content.

## Quick Start

1. Run `/setup` to configure your profile and preferences
2. Use `/nexttask` to find what to work on
3. Use `/prd` to plan new projects
4. Use `/run` to execute workers

## Core Commands

| Command | Purpose |
|---------|---------|
| `/setup` | Interactive setup wizard |
| `/nexttask` | Find next task to work on |
| `/prd` | Plan a new project |
| `/run` | Execute a worker skill |
| `/checkpoint` | Save current state |
| `/handoff` | Hand off to fresh session |
| `/search` | Search across HQ |

## Structure

```
my-hq/
├── .claude/          # Claude configuration
├── agents.md         # Your profile
├── companies/        # Company-scoped resources
├── data/             # Exports, journals, raw data
├── knowledge/        # Domain knowledge
├── modules/          # Module sync system
├── projects/         # Project PRDs
├── repos/            # Git repos (public/ + private/)
├── scripts/          # Utility scripts
├── settings/         # Shared config
├── social-content/   # Content drafts
├── workers/          # Worker definitions
└── workspace/        # Session state
```

## Learn More

See USER-GUIDE.md for full documentation.
