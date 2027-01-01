import { describe, expect, it } from 'vitest';
import { chooseCount, sessionCount, steppedCount } from './sessionCount';

const twenty = { wanted: 20, all: false };

describe('sessionCount', () => {
  it('never takes more than there is, and keeps what was asked for', () => {
    expect(sessionCount(twenty, 79)).toBe(20);
    expect(sessionCount(twenty, 5)).toBe(5);
    expect(sessionCount(twenty, 79)).toBe(20);
    expect(sessionCount(twenty, 0)).toBe(0);
  });

  it('takes everything with "all", also when more is chosen later', () => {
    expect(sessionCount({ wanted: 20, all: true }, 79)).toBe(79);
    expect(sessionCount({ wanted: 20, all: true }, 245)).toBe(245);
  });
});

describe('chooseCount', () => {
  it('takes a number below the limit as it is', () => {
    expect(chooseCount(twenty, 30, 79)).toEqual({ wanted: 30, all: false });
    expect(chooseCount({ wanted: 20, all: true }, 74, 79)).toEqual({ wanted: 74, all: false });
  });

  it('reads the limit or anything above it as "all"', () => {
    expect(chooseCount(twenty, 79, 79)).toEqual({ wanted: 20, all: true });
    expect(chooseCount(twenty, 500, 79)).toEqual({ wanted: 20, all: true });
  });

  it('makes anything that is not a whole number from 1 into one', () => {
    for (const odd of [0, -5, Number.NaN]) {
      expect(chooseCount(twenty, odd, 79)).toEqual({ wanted: 1, all: false });
    }
    expect(chooseCount(twenty, 7.9, 79).wanted).toBe(7);
  });
});

describe('steppedCount', () => {
  it('goes to the nearest multiple of 5 in that direction', () => {
    expect([79, 75, 72, 7].map((count) => steppedCount(count, -1, 79))).toEqual([75, 70, 70, 5]);
    expect([1, 5, 7, 70].map((count) => steppedCount(count, 1, 79))).toEqual([5, 10, 10, 75]);
  });

  it('stops at 5 and at what is available', () => {
    expect(steppedCount(5, -1, 79)).toBe(5);
    expect(steppedCount(75, 1, 79)).toBe(79);
    expect(steppedCount(79, 1, 79)).toBe(79);
  });

  it('never goes up with −, when a smaller number was typed or less is available', () => {
    expect(steppedCount(3, -1, 79)).toBe(3);
    expect(steppedCount(2, -1, 2)).toBe(2);
    expect(steppedCount(2, 1, 3)).toBe(3);
  });
});
