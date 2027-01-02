import { describe, expect, it } from 'vitest';
import { KANA_SCRIPTS, KANA_SETS, kanaItems } from '../practice/items';
import packageJson from '../../package.json' with { type: 'json' };
import {
  replaceListQuestion,
  setupSentence,
  summaryText,
  versionLabel,
  weakestListName,
  writingPrompt,
} from './text';
import { APP_VERSION } from './version';

describe('the app version', () => {
  it('is the version written in package.json', () => {
    expect(APP_VERSION).toBe(packageJson.version);
  });

  it('is shown after the app name, in the footer and as the title of the About box', () => {
    expect(versionLabel('1.2.3')).toBe('書く (Kaku) 1.2.3');
  });
});

describe('the question before a list is replaced', () => {
  it('names the list and says how many characters it has and will have', () => {
    expect(replaceListQuestion('My lists', 'Hard ones', 30, 2)).toBe(
      '“My lists” already has a sublist “Hard ones”. Replace it? It has 30 characters now and will have 2.',
    );
  });
});

describe('the sentence that explains the chosen settings', () => {
  it('says what you see and what you do', () => {
    expect(setupSentence('write', 'kana', 'reading')).toBe(
      'You see the reading of a kana and draw it from memory. 3 tries; a hint counts as failed.',
    );
    expect(setupSentence('flashcards', 'kanjiWord', 'meaning')).toBe(
      'You see a word in kanji and pick its meaning from 4 answers. Wrong cards come back.',
    );
  });

  it('says that the words of a mixed list are in kana or kanji', () => {
    expect(setupSentence('write', 'mixedWord', 'reading')).toContain('draw it in kana or kanji.');
  });

  it('tells that kana ask for their reading in a mix that asks for meanings', () => {
    expect(setupSentence('flashcards', 'mixed', 'meaning')).toContain(
      'pick its meaning (kana: its reading)',
    );
    expect(setupSentence('flashcards', 'mixed', 'reading')).toContain('pick its reading from');
  });
});

describe('the results summary', () => {
  const summary = { total: 5, passed: 3, passedPercent: 60, averagePercent: 72, markedCorrect: 0 };

  it('shows the average accuracy of a writing session', () => {
    expect(summaryText(summary)).toBe('3 of 5 passed · average accuracy 72%');
  });

  it('leaves it out for flashcards, where it would only repeat the score', () => {
    expect(summaryText(summary, true)).toBe('3 of 5 passed');
  });
});

describe('the name of a list with the weakest characters', () => {
  const date = '2027-01-01';

  it('is the chosen types and the date', () => {
    expect(weakestListName(['hiragana', 'n2'], date)).toBe('Hiragana, N2 · 2027-01-01');
    expect(weakestListName([], date)).toBe('All · 2027-01-01');
  });

  it('counts the types that do not fit, and always keeps the date', () => {
    const name = weakestListName(['hiragana', 'katakana', 'n5', 'n4', 'n3', 'n2'], date);
    expect(name).toBe('Hiragana, Katakana +4 · 2027-01-01');
  });
});

describe('the prompt when writing a kana', () => {
  it('is different for every kana of a script, so there is only one right answer', () => {
    for (const script of KANA_SCRIPTS) {
      const prompts = KANA_SETS.flatMap((set) => kanaItems(script, set)).map(writingPrompt);
      expect(new Set(prompts).size).toBe(prompts.length);
    }
  });

  it('only says more for the rare ones', () => {
    const voiced = kanaItems('katakana', 'voiced');
    const promptOf = (kana: string) =>
      voiced.filter((item) => item.characters[0] === kana).map(writingPrompt);
    expect(promptOf('ジ')).toEqual(['ji']);
    expect(promptOf('ヂ')).toEqual(['ji (from chi)']);
    expect(promptOf('ヅ')).toEqual(['zu (from tsu)']);
  });
});
