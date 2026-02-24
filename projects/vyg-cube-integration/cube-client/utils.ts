/**
 * Date and granularity utilities for Cube queries.
 * Adapted from repos/private/vyg/libs/revibe/cube/src/utils/parser.ts
 *
 * Changes from original:
 * - Removed @voyage-lab/util (Helpers.Time) — replaced with inline date-fns calls
 * - Removed @tanstack/react-table (SortingState) — replaced with local type
 * - Removed @cubejs-client/core — TimeDimensionGranularity is in types.ts
 * - Removed lodash (merge) — replaced with inline deep merge
 * - All monorepo-specific imports removed
 *
 * Requires: npm install date-fns date-fns-tz
 */

import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import {
  addHours,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  differenceInDays,
  startOfWeek,
  startOfMonth,
  startOfYear,
  endOfMonth,
  endOfYear,
  isSameMonth,
  isSameYear,
  isToday,
  isYesterday,
  format,
} from 'date-fns';

import { DEFAULT_TIMEZONE } from './constants';
import type { TimeDimensionGranularity } from './types';

// ---------------------------------------------------------------------------
// Local types (replaces @tanstack/react-table SortingState)
// ---------------------------------------------------------------------------

export type SortingItem = { id: string; desc: boolean };

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function dottedStringToObject(str: string, value: unknown): Record<string, unknown> {
  const keys = str.split('.');
  return keys.reduceRight<Record<string, unknown>>((acc, curr) => {
    return { [curr]: acc } as Record<string, unknown>;
  }, value as Record<string, unknown>);
}

function deepMerge<T extends Record<string, unknown>>(
  target: T,
  source: Record<string, unknown>
): T {
  const result = { ...target } as T;
  for (const key of Object.keys(source)) {
    if (
      source[key] !== null &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] !== null &&
      typeof target[key] === 'object' &&
      !Array.isArray(target[key])
    ) {
      (result as Record<string, unknown>)[key] = deepMerge(
        target[key] as Record<string, unknown>,
        source[key] as Record<string, unknown>
      );
    } else {
      (result as Record<string, unknown>)[key] = source[key];
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Exported utilities
// ---------------------------------------------------------------------------

/**
 * Converts a react-table SortingState (array of {id, desc}) into a nested
 * dotted-key object suitable for Cube `order` parameter.
 *
 * @example
 * parseCubeSorting([{ id: 'conversations.count', desc: true }])
 * // => { conversations: { count: 'desc' } }
 */
export const parseCubeSorting = (sorting: SortingItem[]): Record<string, unknown> => {
  return sorting?.reduce<Record<string, unknown>>((acc, { id, desc }) => {
    const newSort = dottedStringToObject(id, desc ? 'desc' : 'asc');
    return deepMerge(acc, newSort);
  }, {});
};

/**
 * Given a date range [from, to], picks an appropriate Cube time granularity:
 * - ≤5 days      → hour
 * - ≤2 months    → day
 * - ≤4 months    → week
 * - ≤5 years     → month
 * - otherwise    → year
 */
export const generateGranularity = (range: [string, string]): TimeDimensionGranularity => {
  const from = new Date(range[0]);
  const to = new Date(range[1]);
  const diffDays = differenceInDays(to, from);

  if (diffDays <= 5) return 'hour';
  if (diffDays <= 2 * 30) return 'day';
  if (diffDays <= 4 * 30) return 'week';
  if (diffDays <= 5 * 365) return 'month';
  return 'year';
};

/**
 * Converts a date to the Cube start-of-day UTC timestamp in the
 * DEFAULT_TIMEZONE (America/Los_Angeles). Accepts 'YYYY-MM-DD' or Date/ISO.
 */
export const adjustCubeStartTime = (date: Date | string): Date => {
  let dateStr: string;
  if (date instanceof Date || (typeof date === 'string' && date.includes('T'))) {
    dateStr = new Date(date).toISOString().split('T')[0];
  } else {
    dateStr = date as string;
  }
  return fromZonedTime(dateStr, DEFAULT_TIMEZONE);
};

/**
 * Converts a date to the Cube end-of-day UTC timestamp in DEFAULT_TIMEZONE.
 * If the date is today, returns `new Date()` (current moment).
 * Otherwise returns start-of-day + 23 hours.
 */
export const adjustCubeEndTime = (date: Date | string): Date => {
  let dateStr: string;
  if (date instanceof Date || (typeof date === 'string' && date.includes('T'))) {
    dateStr = new Date(date).toISOString().split('T')[0];
  } else {
    dateStr = date as string;
  }
  const today = formatCubeDate(new Date());
  const startTime = adjustCubeStartTime(dateStr);
  if (dateStr === today) return new Date();
  return addHours(startTime, 23);
};

/**
 * Formats a Date as 'yyyy-MM-dd' in DEFAULT_TIMEZONE (America/Los_Angeles).
 * Use this when building Cube date range strings.
 */
export const formatCubeDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return formatInTimeZone(dateObj, DEFAULT_TIMEZONE, 'yyyy-MM-dd');
};

// ---------------------------------------------------------------------------
// Date range helpers
// ---------------------------------------------------------------------------

export type DateRangeType = 'daily' | 'weekly' | 'monthly' | 'yearly' | '';

export type DateRangeObj = {
  currRange: string[];
  prevRange: string[];
};

type RangeType = {
  from: string | Date;
  to: string | Date;
  compareFrom?: string | Date;
  compareTo?: string | Date;
};

/**
 * Given a current date range, computes the equivalent previous period.
 * Handles today/yesterday as single-day ranges, month boundaries, and year boundaries.
 * Custom compare ranges override the auto-calculation when provided.
 */
export const generateOppositeDateRange = (
  range: RangeType
): { currRange: Date[]; prevRange: Date[] } => {
  const dFrom = new Date(range.from);
  const dTo = new Date(range.to);

  if (range.compareFrom && range.compareTo) {
    return {
      currRange: [dFrom, dTo],
      prevRange: [new Date(range.compareFrom), new Date(range.compareTo)],
    };
  }

  const diff = differenceInDays(dTo, dFrom);
  const compareFrom = addDays(dFrom, -(diff + 1));
  const compareTo = addDays(dTo, -(diff + 1));

  const fromStr = format(dFrom, 'yyyy-MM-dd');
  const toStr = format(dTo, 'yyyy-MM-dd');

  // Single day — today
  if (fromStr === toStr && isToday(dFrom)) {
    return { currRange: [dFrom, dTo], prevRange: [compareFrom, compareFrom] };
  }

  // Single day — yesterday
  if (fromStr === toStr && isYesterday(dFrom)) {
    return { currRange: [dFrom, dTo], prevRange: [compareFrom, compareFrom] };
  }

  // Full calendar month
  const isStartMonth = dFrom.getDate() === startOfMonth(dFrom).getDate();
  const isEndMonth = dTo.getDate() === endOfMonth(dTo).getDate();
  if (isStartMonth && isEndMonth && isSameMonth(dFrom, dTo)) {
    const prevMonth = addMonths(dFrom, -1);
    return {
      currRange: [dFrom, dTo],
      prevRange: [startOfMonth(prevMonth), endOfMonth(prevMonth)],
    };
  }

  // Full calendar year
  const isStartYr = dFrom.getMonth() === 0 && dFrom.getDate() === 1;
  const isEndYr = dTo.getMonth() === 11 && dTo.getDate() === 31;
  if (isStartYr && isEndYr && isSameYear(dFrom, dTo)) {
    const prevYear = addYears(dFrom, -1);
    return {
      currRange: [dFrom, dTo],
      prevRange: [startOfYear(prevYear), endOfYear(prevYear)],
    };
  }

  return { currRange: [dFrom, dTo], prevRange: [compareFrom, compareTo] };
};

/**
 * Same as generateOppositeDateRange but returns dates formatted as Cube
 * date strings ('yyyy-MM-dd' in DEFAULT_TIMEZONE).
 */
export const generateOppositeCubeDateRange = (
  range: RangeType
): { currRange: string[]; prevRange: string[] } => {
  const { currRange, prevRange } = generateOppositeDateRange(range);
  return {
    currRange: [formatCubeDate(currRange[0]), formatCubeDate(currRange[1])],
    prevRange: [formatCubeDate(prevRange[0]), formatCubeDate(prevRange[1])],
  };
};

// Re-export date-fns helpers that callers frequently need alongside Cube utils
export {
  addHours,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  differenceInDays,
  startOfWeek,
  startOfMonth,
  startOfYear,
  endOfMonth,
  endOfYear,
};
