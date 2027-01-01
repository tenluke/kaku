import type { JlptLevel, PracticeItem } from './items';
import { shuffled } from './items';
import { kanjiWordItem, kanjiWordsUsing } from './kanjiWords';
import { pickWords, wordItem, wordsUsing, type Word } from './words';

/*
 * Words mode, for any selection: the kana in it give words written in kana, the kanji give words
 * written in kanji. The Kana and Kanji tabs have only one of the two; a list can have both.
 */

export interface SelectedWords {
  kana: Word[];
  kanji: Word[];
}

/**
 * The hardest JLPT level among these kanji (N1 is the hardest), or null if one has no level:
 * kanji words must be at this level or easier.
 */
function hardestLevel(kanji: readonly PracticeItem[]): JlptLevel | null {
  const levels = kanji.map((item) => item.jlpt);
  if (!levels.length || levels.some((level) => level === undefined)) return null;
  return Math.min(...(levels as JlptLevel[])) as JlptLevel;
}

/** The words that the selected characters can write. */
export function selectedWords(
  words: readonly Word[],
  selected: readonly PracticeItem[],
): SelectedWords {
  const kanji = selected.filter((item) => item.script === 'kanji');
  const kana = selected.filter((item) => item.script !== 'kanji');
  return {
    kana: kana.length ? wordsUsing(words, new Set(kana.map((item) => item.id))) : [],
    kanji: kanji.length
      ? kanjiWordsUsing(
          words,
          new Set(kanji.flatMap((item) => item.characters)),
          hardestLevel(kanji),
        )
      : [],
  };
}

export const wordCount = (words: SelectedWords): number => words.kana.length + words.kanji.length;

/**
 * Picks the words of a session. With both kinds, half are in kanji, or as near as there are
 * enough of each: all 46 kana write thousands of words, which would crowd out the kanji words.
 */
export function pickWordItems(
  words: SelectedWords,
  count: number,
  random: () => number = Math.random,
): PracticeItem[] {
  const fromKanji = Math.min(
    words.kanji.length,
    Math.max(Math.ceil(count / 2), count - words.kana.length),
  );
  return shuffled(
    [
      ...pickWords(words.kanji, fromKanji, random).map(kanjiWordItem),
      ...pickWords(words.kana, count - fromKanji, random).map(wordItem),
    ],
    random,
  );
}
