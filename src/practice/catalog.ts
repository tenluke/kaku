import {
  JLPT_LEVELS,
  KANA_SETS,
  kanaItems,
  kanjiItem,
  type JlptLevel,
  type KanjiRecord,
  type PracticeItem,
} from './items';

/* Every character the app teaches, in the groups the Progress page shows. */

export type ProgressGroup = 'all' | 'hiragana' | 'katakana' | `n${JlptLevel}` | 'other';

export const PROGRESS_GROUPS: readonly ProgressGroup[] = [
  'all',
  'hiragana',
  'katakana',
  ...JLPT_LEVELS.map((level) => `n${level}` as const),
  'other', // RTK Book 1 kanji outside the JLPT lists
];

/** The types a user can choose, next to "All". */
export type ProgressType = Exclude<ProgressGroup, 'all'>;
export const PROGRESS_TYPES = PROGRESS_GROUPS.filter((g): g is ProgressType => g !== 'all');

/**
 * The chosen types after pressing one. None chosen means all of them, so pressing a type then
 * shows only that one, and switching off the last one (or switching on every one) shows all.
 */
export function toggleType(
  chosen: ReadonlySet<ProgressType>,
  type: ProgressType,
): Set<ProgressType> {
  const next = new Set(chosen);
  if (!next.delete(type)) next.add(type);
  return next.size === PROGRESS_TYPES.length ? new Set() : next;
}

const allKana = (script: 'hiragana' | 'katakana'): PracticeItem[] =>
  KANA_SETS.flatMap((set) => kanaItems(script, set));

export function itemsInGroup(group: ProgressGroup, kanji: readonly KanjiRecord[]): PracticeItem[] {
  if (group === 'hiragana' || group === 'katakana') return allKana(group);
  if (group === 'all')
    return [...allKana('hiragana'), ...allKana('katakana'), ...kanji.map(kanjiItem)];
  if (group === 'other') return kanji.filter((record) => record.jlpt === null).map(kanjiItem);
  const level = Number(group.slice(1)) as JlptLevel;
  return kanji.filter((record) => record.jlpt === level).map(kanjiItem);
}

/** The characters of the chosen types in the app's own order; of all types when none is chosen. */
export const itemsOfTypes = (
  chosen: ReadonlySet<ProgressType>,
  kanji: readonly KanjiRecord[],
): PracticeItem[] =>
  chosen.size
    ? PROGRESS_TYPES.filter((type) => chosen.has(type)).flatMap((type) => itemsInGroup(type, kanji))
    : itemsInGroup('all', kanji);
