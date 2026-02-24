# vyg-cube-integration

**Goal:** Make the vyg Cube analytics client available in liverecover-gtm-hq, agent-ops-hq, and vyg-cx by extracting a clean, self-contained Cube client package and copying it into each repo.
**Success:** All 3 repos have a working cube client directory that developers can import, configure with env vars, and use to query any of the 42 Cube data models against the shared Cube instance.
**Source Repo:** `repos/private/vyg`
**Target Repos:** `repos/private/liverecover-gtm-hq`, `repos/private/agent-ops-hq`, `repos/private/vyg-cx`
**Branch:** `feature/cube-integration` (in each target repo)

## Overview

The vyg monorepo has a Cube.js analytics layer with 42 YAML data models (brands, conversations, orders, contacts, subscriptions, workflows, etc.) exposed via a GraphQL API. This project extracts the Cube client utilities from the monorepo into a self-contained package and copies it into the 3 sibling repositories so they can all query the same Cube instance.

## Cube Architecture (from vyg monorepo)

- **GraphQL endpoint:** `{CUBE_URL}/cubejs-api/graphql`
- **Auth:** Short-lived JWTs signed with `AUTH_JWT_SECRET` — claims: `sub` (user_id), `bid` (brand_id), `tid` (tenant_id), `typ: "at"`, 5m expiry
- **Source client:** `libs/web/src/utils/cube-graph-client.ts`
- **Source utilities:** `libs/revibe/cube/src/` (parser, types, constants)
- **42 Cube schemas:** `apps/cube/schema/cubes/*.yml`

## Quality Gates

- `liverecover-gtm-hq`: `bun run lint`
- `agent-ops-hq`: `pnpm typecheck && pnpm lint`
- `vyg-cx`: `npx tsc --noEmit`

## User Stories

### US-001: Update HQ Manifest with New Repos
**Description:** Register liverecover-gtm-hq, agent-ops-hq, and vyg-cx in the vyg company manifest.
**Priority:** 1
**Depends on:** None

**Acceptance Criteria:**
- [ ] `companies/manifest.yaml` vyg entry lists all 3 repos
- [ ] All 3 repos confirmed cloned at listed paths
- [ ] `qmd update` runs without error
- [ ] No null values in vyg manifest entry

---

### US-002: Extract Cube Client Package from vyg Monorepo
**Description:** Create a clean, drop-in Cube client package from vyg source files, with no internal monorepo dependencies.
**Priority:** 2
**Depends on:** None (can run in parallel with US-001)

**Acceptance Criteria:**
- [ ] `projects/vyg-cube-integration/cube-client/` directory created with: `cube-graph-client.ts`, `jwt-helper.ts`, `utils.ts`, `constants.ts`, `types.ts`, `cube-schemas.ts`, `index.ts`, `README.md`
- [ ] All imports use only external npm packages (no vyg monorepo paths)
- [ ] TypeScript compiles without errors
- [ ] README documents all env vars and has a usage example

---

### US-003: Integrate Cube Client into liverecover-gtm-hq
**Description:** Copy cube client into liverecover-gtm-hq so developers can query Cube analytics.
**Priority:** 3
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] `src/lib/cube/` directory in repo with all cube client files
- [ ] `.env.example` includes `CUBE_URL` and `AUTH_JWT_SECRET`
- [ ] Example file demonstrates querying a Cube model with typed response
- [ ] No breaking changes to existing code
- [ ] TypeScript compiles without errors

---

### US-004: Integrate Cube Client into agent-ops-hq
**Description:** Copy cube client into agent-ops-hq so developers can query Cube for operational stats.
**Priority:** 4
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] `src/lib/cube/` directory in repo with all cube client files
- [ ] `.env.example` includes `CUBE_URL` and `AUTH_JWT_SECRET`
- [ ] Example file demonstrates querying a Cube model with typed response
- [ ] No breaking changes to existing code
- [ ] `pnpm typecheck` passes

---

### US-005: Integrate Cube Client into vyg-cx
**Description:** Copy cube client into vyg-cx so CX team dashboards can query conversation, order, and contact metrics from Cube.
**Priority:** 5
**Depends on:** US-002

**Acceptance Criteria:**
- [ ] `lib/cube/` directory in repo with all cube client files
- [ ] `.env.example` includes `CUBE_URL` and `AUTH_JWT_SECRET`
- [ ] Example demonstrates querying conversations or orders model
- [ ] No breaking changes to existing CX dashboard functionality
- [ ] Existing `CLAUDE.md` and `PRD.md` not modified
- [ ] TypeScript compiles without errors

## Non-Goals

- Publishing the Cube client as an npm package
- Modifying the Cube server or YAML schema files
- Setting up actual Cube queries or dashboards in the target repos (just the client infra)
- Changing the Cube authentication model
- CI/CD pipeline changes in any repo

## Technical Considerations

- **Dependencies to add to each repo:** `jsonwebtoken`, `@types/jsonwebtoken` (for JWT generation)
- **Env vars:** `CUBE_URL` (the Cube GraphQL server URL), `AUTH_JWT_SECRET` (shared secret for JWT signing)
- **Type generation:** TypeScript interfaces for 42 Cube schemas will be hand-authored from the YAML files (no code-gen tooling required)
- **Package managers:** bun (liverecover-gtm-hq), pnpm (agent-ops-hq), npm (vyg-cx)
- **vyg-cx note:** Has existing `CLAUDE.md` with strict data integrity rules — cube client is additive, does not replace MCP tools

## Open Questions

- What `CUBE_URL` value should be used in each repo's `.env.example`? (user to provide — staging vs prod URL)
- What `AUTH_JWT_SECRET` is shared with these external repos? (user to provide)
- Should the JWT token generator accept dynamic brand/user IDs, or use service-level fixed values for ops repos?
