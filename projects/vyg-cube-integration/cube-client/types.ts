/**
 * TypeScript types for Cube GraphQL query/response shapes.
 * Extracted and adapted from repos/private/vyg/libs/revibe/cube/src/types/
 * These are generic structural types — not schema-specific.
 * Schema-specific interfaces are in cube-schemas.ts (US-003).
 */

// ---------------------------------------------------------------------------
// Scalar helpers
// ---------------------------------------------------------------------------

export type Maybe<T> = T | null;

// ---------------------------------------------------------------------------
// Ordering / Filtering
// ---------------------------------------------------------------------------

export type OrderBy = 'asc' | 'desc';

export type StringFilter = {
  equals?: string;
  notEquals?: string;
  in?: string[];
  notIn?: string[];
  contains?: string;
  notContains?: string;
  startsWith?: string;
  endsWith?: string;
  set?: boolean;
};

export type FloatFilter = {
  equals?: number;
  notEquals?: number;
  lt?: number;
  lte?: number;
  gt?: number;
  gte?: number;
  set?: boolean;
};

export type DateTimeFilter = {
  equals?: string;
  notEquals?: string;
  lt?: string;
  lte?: string;
  gt?: string;
  gte?: string;
  inDateRange?: [string, string];
  notInDateRange?: [string, string];
  beforeDate?: string;
  afterDate?: string;
  set?: boolean;
};

// ---------------------------------------------------------------------------
// TimeDimension
// ---------------------------------------------------------------------------

/**
 * Represents a time dimension value from Cube.
 * Fields correspond to granularity levels.
 */
export type TimeDimension = {
  hour?: string;
  day?: string;
  week?: string;
  month?: string;
  quarter?: string;
  year?: string;
  value?: string;
};

export type TimeDimensionGranularity = 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';

// ---------------------------------------------------------------------------
// Query types
// ---------------------------------------------------------------------------

export type TimeDimensionInput = {
  dimension: string;
  granularity?: TimeDimensionGranularity;
  dateRange?: [string, string] | string;
  compareDateRange?: [string, string][];
};

export type Filter = {
  member?: string;
  operator: string;
  values?: string[];
  and?: Filter[];
  or?: Filter[];
};

export type CubeQuery = {
  measures?: string[];
  dimensions?: string[];
  filters?: Filter[];
  timeDimensions?: TimeDimensionInput[];
  segments?: string[];
  limit?: number;
  offset?: number;
  order?: Record<string, OrderBy>;
  timezone?: string;
};

// ---------------------------------------------------------------------------
// Response / ResultSet
// ---------------------------------------------------------------------------

export type ResultSet<T = Record<string, unknown>> = {
  data?: {
    cube: T[];
  };
  errors?: Error[];
};

// ---------------------------------------------------------------------------
// GraphQL client types
// ---------------------------------------------------------------------------

export type GraphQlQueryResult<TData = unknown> = {
  data?: TData;
  errors?: Error[];
};

export type QueryDefaultVariables = {
  limit?: number;
  offset?: number;
  timezone?: string;
};

export type GraphQlQueryProps<TData = unknown, TVariables = unknown> = {
  operation: string;
  variables?: TVariables & QueryDefaultVariables;
  signal?: AbortSignal;
};

export type GraphQlClientType = <TData = unknown, TVariables = unknown>(
  props: GraphQlQueryProps<TData, TVariables>
) => Promise<GraphQlQueryResult<TData>>;

// ---------------------------------------------------------------------------
// Cube data wrapper
// ---------------------------------------------------------------------------

export type CubeDataT<T> = {
  data: {
    cube: T[];
  };
};
