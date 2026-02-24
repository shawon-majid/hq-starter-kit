/**
 * JWT token generator for Cube API authentication.
 * Adapted from the pattern in repos/private/vyg/libs/core/mcp/src/tools/dashboard-stats.ts
 *
 * Requires: npm install jsonwebtoken
 * Types:    npm install -D @types/jsonwebtoken
 *
 * Env vars:
 *   AUTH_JWT_SECRET - shared secret used to sign Cube JWTs (same secret Cube is configured with)
 */

import * as jwt from 'jsonwebtoken';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CubeAuthContext {
  /** User ID — maps to `sub` claim */
  userId: string;
  /** Brand ID — maps to `bid` claim */
  brandId?: string;
  /** Tenant ID — maps to `tid` claim */
  tenantId?: string;
}

// ---------------------------------------------------------------------------
// Token generator
// ---------------------------------------------------------------------------

/**
 * Generates a short-lived JWT (5 minutes) for Cube API authentication.
 *
 * Claims:
 *   - `sub`  — user_id (required by Cube's queryRewrite security check)
 *   - `bid`  — brand_id (used by Cube to filter brand-scoped resources)
 *   - `tid`  — tenant_id (used by Cube to filter tenant-scoped resources)
 *   - `typ`  — "at" (access token type, required by Cube auth)
 *   - `exp`  — 5 minutes from now
 *
 * @param authContext - Identifiers for the requesting user/brand/tenant.
 * @param secret      - JWT signing secret. Defaults to process.env.AUTH_JWT_SECRET.
 * @returns Signed JWT string.
 *
 * @example
 * ```ts
 * const token = generateCubeToken({
 *   userId: 'user-uuid',
 *   brandId: 'brand-uuid',
 *   tenantId: 'tenant-uuid',
 * });
 * ```
 */
export function generateCubeToken(
  authContext: CubeAuthContext,
  secret?: string
): string {
  const signingSecret = secret ?? process.env.AUTH_JWT_SECRET;
  if (!signingSecret) {
    throw new Error(
      'AUTH_JWT_SECRET is not set. Provide it via env or pass secret explicitly.'
    );
  }

  const payload: Record<string, string | undefined> = {
    sub: authContext.userId,
    bid: authContext.brandId,
    tid: authContext.tenantId,
    typ: 'at',
  };

  // Remove undefined fields so the JWT payload stays clean
  for (const key of Object.keys(payload)) {
    if (payload[key] === undefined) {
      delete payload[key];
    }
  }

  return jwt.sign(payload, signingSecret, { expiresIn: '5m' });
}
