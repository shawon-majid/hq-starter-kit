# Cube Client

Self-contained TypeScript utilities for querying the shared vyg Cube analytics instance via its GraphQL API.

Extracted from the vyg monorepo. Copy this directory into any TypeScript repo — no monorepo dependencies required.

---

## Required Environment Variables

| Variable | Description |
|---|---|
| `CUBE_URL` | Base URL of the Cube instance (e.g. `https://cube.example.com`). Do NOT include `/cubejs-api/graphql`. |
| `AUTH_JWT_SECRET` | Shared JWT signing secret. Must match the secret Cube is configured with. |

---

## Installation

### 1. Copy the directory

```bash
cp -r projects/vyg-cube-integration/cube-client src/lib/cube
```

### 2. Install dependencies

**bun:**
```bash
bun add jsonwebtoken date-fns date-fns-tz
bun add -D @types/jsonwebtoken
```

**pnpm:**
```bash
pnpm add jsonwebtoken date-fns date-fns-tz
pnpm add -D @types/jsonwebtoken
```

**npm:**
```bash
npm install jsonwebtoken date-fns date-fns-tz
npm install -D @types/jsonwebtoken
```

---

## Minimal Usage Example

```typescript
import { createGqlClient, generateCubeToken } from './cube';

// 1. Generate a short-lived JWT (5 min expiry)
const token = generateCubeToken({
  userId: 'user-uuid',
  brandId: 'brand-uuid',
  tenantId: 'tenant-uuid',
  // secret read from process.env.AUTH_JWT_SECRET by default
});

// 2. Create a GraphQL client
const client = createGqlClient(process.env.CUBE_URL!, token);

// 3. Run a query
const result = await client({
  operation: `{
    cube {
      conversations {
        count
        brandId
        createdAt {
          day
        }
      }
    }
  }`,
  variables: { limit: 100, timezone: 'America/Los_Angeles' },
});

console.log(result.data?.cube);
```

---

## File Overview

| File | Purpose |
|---|---|
| `constants.ts` | `DEFAULT_TIMEZONE` and other shared constants |
| `types.ts` | TypeScript types for Cube query/response shapes |
| `cube-graph-client.ts` | `createGqlClient` — HTTP client with "Continue wait" retry |
| `jwt-helper.ts` | `generateCubeToken` — JWT generator with `sub/bid/tid/typ:at` claims |
| `utils.ts` | Date/granularity utilities (`formatCubeDate`, `adjustCubeStartTime`, etc.) |
| `index.ts` | Barrel export — import everything from here |
| `cube-schemas.ts` | *(US-003)* TypeScript interfaces for all 42 Cube schema models |

---

## JWT Claims

Cube's `queryRewrite` function enforces these claims:

| Claim | Value | Required |
|---|---|---|
| `sub` | user_id (UUID) | Yes — Cube throws if missing |
| `bid` | brand_id (UUID) | Yes for brand-scoped queries |
| `tid` | tenant_id (UUID) | Yes for tenant-scoped queries |
| `typ` | `"at"` (access token) | Yes |
| `exp` | 5 minutes from now | Yes |

---

## Notes

- The client handles Cube's "Continue wait" response automatically (retries up to 10 times with 1 s delay).
- Benign `TimeDimension.value` / `TimeDimension.month` null errors are filtered out silently.
- Schema-specific TypeScript interfaces (all 42 models) are in `cube-schemas.ts` — generated in US-003.
