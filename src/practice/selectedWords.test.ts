import { describe, expect, it } from 'vitest';
import wordRows from '../data/generated/words.json';
import { kanaItems, kanjiItem } from './items';
import { ALL_KANJI } from './kanjiData';
import { pickWordItems, selectedWords, wordCount } from './selectedWords';
import { loadStrokesFor, strokesOf } from './strokeData';
import { wordFromRow, type WordRow } from './words';

const words = (wordRows as WordRow[]).map(wordFromRow);
const kana = kanaItems('hiragana', 'basic');
const kanjiOf = (characters: string) =>
  ALL_KANJI.filter((record) => characters.includes(record.character)).map(kanjiItem);

describe('selectedWords', () => {
  it('gives kana words for kana, kanji words for kanji, and both for a mix', () => {
    const onlyKana = selectedWords(words, kana);
    expect(onlyKana.kana.length).toBeGreaterThan(100);
    expect(onlyKana.kanji).toEqual([]);
    const onlyKanji = selectedWords(words, kanjiOf('今日毎'));
    expect(onlyKanji.kana).toEqual([]);
    expect(onlyKanji.kanji.map((word) => word.kanji)).toEqual(
      expect.arrayContaining(['今日', '毎日']),
    );
    expect(selectedWords(words, [...kana, ...kanjiOf('今日毎')])).toEqual({
      kana: onlyKana.kana,
      kanji: onlyKanji.kanji,
    });
  });

  it('takes the level from the hardest kanji; a kanji without a level allows any word', () => {
    const n5 = ALL_KANJI.filter((record) => record.jlpt === 5).map(kanjiItem);
    const withoutLevel = ALL_KANJI.filter((record) => !record.jlpt)
      .slice(0, 1)
      .map(kanjiItem);
    const easy = selectedWords(words, n5).kanji;
    expect(easy.every((word) => word.jlpt === 5)).toBe(true);
    expect(selectedWords(words, [...n5, ...withoutLevel]).kanji.length).toBeGreaterThan(
      easy.length,
    );
  });

  it('gives no words for an empty selection', () => {
    expect(wordCount(selectedWords(words, []))).toBe(0);
  });

  it('has the strokes of every word of a book, also for kanji outside the JLPT lists', async () => {
    const inBook = ALL_KANJI.filter((record) => record.rtkFrame).map(kanjiItem);
    const found = selectedWords(words, inBook);
    const items = pickWordItems(found, wordCount(found));
    await loadStrokesFor(items);
    for (const item of items) {
      for (const character of item.characters)
        expect(strokesOf(character).length).toBeGreaterThan(0);
    }
  });
});

describe('pickWordItems', () => {
  const mix = selectedWords(words, [...kana, ...kanjiOf('今日毎')]);
  const inKanji = (items: { script: string }[]) =>
    items.filter((item) => item.script === 'kanji').length;

  it('takes half of a mix from the kanji words, though there are far fewer', () => {
    expect(mix.kanji.length).toBeGreaterThanOrEqual(2);
    const items = pickWordItems(mix, 4);
    expect(items).toHaveLength(4);
    expect(inKanji(items)).toBe(2);
  });

  it('fills up with the other kind when one runs out', () => {
    expect(pickWordItems(mix, 100)).toHaveLength(100);
    const fewKana = { kana: mix.kana.slice(0, 1), kanji: mix.kanji.slice(0, 2) };
    expect(pickWordItems(fewKana, 3)).toHaveLength(3);
    expect(inKanji(pickWordItems(fewKana, 3))).toBe(2);
  });

  it('gives every word once when all are asked for', () => {
    const items = pickWordItems(mix, wordCount(mix));
    expect(new Set(items.map((item) => item.id)).size).toBe(wordCount(mix));
  });
});
