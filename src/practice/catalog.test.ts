import { describe, expect, it } from 'vitest';
import { itemsInGroup, itemsOfTypes, PROGRESS_GROUPS, PROGRESS_TYPES, toggleType } from './catalog';
import { ALL_KANJI } from './kanjiData';

const kanji = ALL_KANJI;

describe('itemsInGroup', () => {
  it('has every kana set, every JLPT level, and the other kanji', () => {
    const counts = Object.fromEntries(
      PROGRESS_GROUPS.map((group) => [group, itemsInGroup(group, kanji).length]),
    );
    expect(counts).toEqual({
      all: 104 + 104 + 2211 + 193,
      hiragana: 104,
      katakana: 104,
      n5: 79,
      n4: 166,
      n3: 367,
      n2: 367,
      n1: 1232,
      other: 193, // RTK Book 1 kanji outside the JLPT lists
    });
  });
});

describe('choosing types on the Progress page', () => {
  it('adds and removes types; the first one pressed is shown alone', () => {
    const one = toggleType(new Set(), 'n2');
    expect([...one]).toEqual(['n2']);
    expect([...toggleType(one, 'hiragana')]).toEqual(['n2', 'hiragana']);
  });

  it('goes back to all when the last one is switched off, or all are on', () => {
    expect(toggleType(new Set(['n2']), 'n2').size).toBe(0);
    const allButOne = new Set(PROGRESS_TYPES.slice(1));
    expect(toggleType(allButOne, 'hiragana').size).toBe(0);
  });

  it('shows the characters of every chosen type, in the normal order', () => {
    const items = itemsOfTypes(new Set(['n2', 'hiragana']), kanji);
    expect(items).toHaveLength(104 + 367);
    expect(items[0]?.script).toBe('hiragana');
    expect(itemsOfTypes(new Set(), kanji)).toHaveLength(itemsInGroup('all', kanji).length);
  });
});
