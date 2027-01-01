/*
 * How many characters or words a session takes: a number, or all of them. The number is what
 * the user asked for; what is shown never goes above what is available. The wish itself is kept,
 * so choosing fewer characters for a moment doesn't lose it.
 */

export interface CountChoice {
  /** The number asked for. */
  wanted: number;
  /** Take everything, however much is chosen. */
  all: boolean;
}

/** − and + go to the next multiple of this, and − stops at it. */
export const COUNT_STEP = 5;

/** How many the session takes, out of `available`. */
export const sessionCount = ({ wanted, all }: CountChoice, available: number): number =>
  all ? available : Math.min(wanted, available);

/**
 * The choice after asking for `count`. Asking for everything there is (or more) means "all", and
 * keeps the earlier number for when "all" is switched off again.
 */
export function chooseCount(choice: CountChoice, count: number, available: number): CountChoice {
  const whole = Math.max(1, Math.floor(count) || 1);
  if (whole >= available) return { ...choice, all: true };
  return { wanted: whole, all: false };
}

/**
 * The number after pressing − (-1) or + (1): the nearest multiple of 5 in that direction, as
 * round numbers are easier to read: 79 → 75 → 70, 7 → 10. At most `available`, at least 5; a
 * smaller number can be typed.
 */
export function steppedCount(count: number, direction: -1 | 1, available: number): number {
  const steps = count / COUNT_STEP;
  if (direction > 0) return Math.min(available, (Math.floor(steps) + 1) * COUNT_STEP);
  return Math.min(count, Math.max(COUNT_STEP, (Math.ceil(steps) - 1) * COUNT_STEP));
}
