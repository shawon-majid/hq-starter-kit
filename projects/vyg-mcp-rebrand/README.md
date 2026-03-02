# vyg-mcp-rebrand

**Goal:** Rebrand the VYG MCP server and its documentation site from 'Voyage' to 'LiveRecover', including the server identity string and all doc site content.
**Success:** Zero remaining 'Voyage MCP' or 'voyage data' references in the codebase; doc site title, logo, and all content reflect 'LiveRecover MCP'; all quality gates pass.
**Repo:** repos/private/vyg
**Branch:** feature/vyg-mcp-rebrand

## Overview

Rename the MCP server from 'voyage-mcp' to 'liverecover-mcp' and update the doc site to use the VYG.AI logo with all 'Voyage'/'voyage' references replaced by 'LiveRecover'/'liverecover'.

## Quality Gates

- `bun check` (TypeScript) in `libs/core/mcp`
- `astro check` in `apps/docs/mcp-docs`

## Files in Scope

| File | Change |
|------|--------|
| `libs/core/mcp/src/server.ts` | `name: 'voyage-mcp'` → `'liverecover-mcp'` |
| `libs/core/mcp/package.json` | Package name rebrand |
| `apps/docs/mcp-docs/astro.config.mjs` | `title: 'Voyage MCP'` → `'LiveRecover MCP'` |
| `apps/docs/mcp-docs/src/assets/logo.svg` | VYG.AI logo (confirm asset) |
| `apps/docs/mcp-docs/src/content/docs/**/*.mdx` | All 'Voyage' → 'LiveRecover' text replacements |
| `apps/docs/mcp-docs/src/styles/custom.css` | Comment header update |

## User Stories

### US-001: Rename MCP server name from voyage-mcp to liverecover-mcp
**Description:** As a developer integrating the MCP server, I want the server to identify itself as 'liverecover-mcp' so that it aligns with the LiveRecover brand.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `libs/core/mcp/src/server.ts` server name changed from `'voyage-mcp'` to `'liverecover-mcp'`
- [ ] Package name in `libs/core/mcp/package.json` updated
- [ ] `bun check` passes with no TypeScript errors in the mcp lib
- [ ] `bun lint` passes for the mcp lib

---

### US-002: Replace VYG.AI logo SVG in the doc site
**Description:** As a user viewing the MCP docs, I want to see the VYG.AI logo in the header so that the doc site looks on-brand.
**Priority:** 2
**Depends on:** None

**Acceptance Criteria:**
- [ ] `apps/docs/mcp-docs/src/assets/logo.svg` updated with VYG.AI logo
- [ ] Logo renders correctly in the Starlight header (white paths, correct proportions)
- [ ] `astro.config.mjs` logo config unchanged (still `./src/assets/logo.svg`, `replacesTitle: true`)
- [ ] `astro check` passes

**Note:** The current logo.svg is already a VYG.AI-style wordmark. Confirm with user if a different asset is needed.

---

### US-003: Replace all 'Voyage MCP' and 'Voyage data' references in doc site content
**Description:** As a user reading the MCP docs, I want all product references to say 'LiveRecover MCP' and 'LiveRecover data' so that the docs reflect the current brand name.
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] `astro.config.mjs`: title `'Voyage MCP'` → `'LiveRecover MCP'`
- [ ] `index.mdx`: all Voyage product references replaced
- [ ] `introduction.mdx`: all Voyage references replaced
- [ ] `faq.mdx`: all Voyage/voyage references replaced
- [ ] `authentication.mdx`: all Voyage references replaced
- [ ] `tools/overview.mdx`: 'Voyage MCP' replaced
- [ ] `quickstart/claude-code.mdx`: brand + JSON key `'voyage'` → `'liverecover'`
- [ ] `quickstart/claude-desktop.mdx`: same replacements
- [ ] `quickstart/cursor.mdx`: same replacements
- [ ] `src/styles/custom.css`: comment header updated
- [ ] Zero occurrences of 'Voyage MCP' or 'Voyage data' remain in `apps/docs/mcp-docs/src/`
- [ ] `astro check` passes

**Replacement map:**
- `Voyage MCP` → `LiveRecover MCP`
- `Voyage data` / `Voyage Data` → `LiveRecover data` / `LiveRecover Data`
- `Voyage account` → `LiveRecover account`
- `Voyage login` → `LiveRecover login`
- `Voyage credentials` → `LiveRecover credentials`
- `Voyage tool` → `LiveRecover tool`
- JSON key `"voyage"` in MCP configs → `"liverecover"`
- Keep `github.com/voyagemobile/vyg` URL unchanged

## Non-Goals

- Renaming the `@voyage-lab/*` package scope across the entire monorepo (only `core-mcp` package name is in scope)
- Changing the Starlight theme colors or layout
- Updating the deployed Vercel project name or domain

## Technical Considerations

- The doc site uses Astro + Starlight — changes are straightforward find-and-replace in `.mdx` files
- MCP server name change is a single string in `server.ts`
- The current `logo.svg` already appears to be a VYG.AI wordmark — may be a no-op if confirmed correct
- Package name change in `package.json` requires checking if any other workspace packages import `@voyage-lab/core-mcp` by name

## Open Questions

1. Is the existing `logo.svg` (white VYG.AI wordmark paths) the correct VYG.AI logo, or does a different asset need to be used?
2. Should the `@voyage-lab/core-mcp` package name be changed to `@liverecover/core-mcp` or `@vyg/core-mcp`? (Only the package's own name, not its imported dependencies)
