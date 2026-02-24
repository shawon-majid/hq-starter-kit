/**
 * Cube GraphQL HTTP client with retry logic.
 * Adapted from repos/private/vyg/libs/web/src/utils/cube-graph-client.ts
 * and repos/private/vyg/libs/core/mcp/src/tools/dashboard-stats.ts
 *
 * Changes from original:
 * - Removed monorepo imports (@voyage-lab/cube, graphql print dependency)
 * - Added explicit retry counter to prevent infinite loops
 * - Inlined GraphQlClientType from types.ts
 */

import type { GraphQlClientType, GraphQlQueryResult } from './types';

// ---------------------------------------------------------------------------
// Internal HTTP client
// ---------------------------------------------------------------------------

/**
 * Sends a GraphQL request to Cube's HTTP endpoint with retry on "Continue wait".
 */
export async function createCubeGraphClient(
  request: { query: string; variables?: unknown },
  options: {
    token?: string;
    apiUrl: string;
    signal?: AbortSignal;
  },
  retries = 10
): Promise<GraphQlQueryResult> {
  const endpoint = `${options.apiUrl}/cubejs-api/graphql`;

  const res = await fetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(request),
    signal: options.signal,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: options.token } : {}),
    },
  });

  const json = await res.json();

  // Filter known benign null errors that Cube emits when a time dimension has
  // no data for a granularity period.
  json.errors = json.errors?.filter(
    (e: Error) =>
      e?.message !== 'Cannot return null for non-nullable field TimeDimension.value.' &&
      e?.message !== 'Cannot return null for non-nullable field TimeDimension.month.'
  );

  const hasContinueWait = json.errors?.some((e: Error) => e?.message?.includes('Continue wait'));

  if (hasContinueWait) {
    if (retries <= 0) {
      throw new Error('Cube API timeout: max retries exceeded');
    }
    // Wait 1 second then retry (Cube pre-aggregation is building)
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return createCubeGraphClient(request, options, retries - 1);
  } else if (json.errors?.length) {
    console.error('Cube GraphQL errors:', json.errors);
  }

  return json;
}

// ---------------------------------------------------------------------------
// Public factory
// ---------------------------------------------------------------------------

/**
 * Creates a typed GraphQL client pointed at a Cube instance.
 *
 * @param apiUrl   - Base Cube URL (e.g. process.env.CUBE_URL). Do NOT include /cubejs-api/graphql.
 * @param jwtToken - Optional pre-generated JWT. Generate one with `generateCubeToken()`.
 * @returns A callable that accepts `{ operation, variables?, signal? }` and returns the Cube response.
 *
 * @example
 * ```ts
 * import { createGqlClient } from './cube-graph-client';
 * import { generateCubeToken } from './jwt-helper';
 *
 * const token = generateCubeToken({ userId: 'u1', brandId: 'b1', tenantId: 't1' });
 * const client = createGqlClient(process.env.CUBE_URL!, token);
 *
 * const result = await client({
 *   operation: `{ cube { conversations { id } } }`,
 * });
 * ```
 */
export const createGqlClient = (
  apiUrl: string,
  jwtToken?: string
): GraphQlClientType => {
  return async <TData = unknown, TVariables = unknown>(
    props: Parameters<GraphQlClientType>[0]
  ): Promise<GraphQlQueryResult<TData>> => {
    const result = await createCubeGraphClient(
      {
        query: props.operation,
        variables: props.variables,
      },
      { token: jwtToken, apiUrl, signal: props.signal }
    );
    return result as GraphQlQueryResult<TData>;
  };
};
