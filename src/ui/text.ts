// All text the app shows that is built in code. (Fixed labels live in index.html.)
// Keeping it here makes wording easy to review and, later, to translate.

import type { Mistake } from '../checking/scoring';
import type { ProgressType } from '../practice/catalog';
import type { KanaSet } from '../practice/items';
import { MAX_LIST_NAME_LENGTH } from '../storage/savedData';
import type { PickerGroup } from '../practice/selection';
import type { SessionSummary } from '../practice/summary';

export const TEXT = {
  scriptLabel: { hiragana: 'Hiragana', katakana: 'Katakana', kanji: 'Kanji' },
  // Shown above the prompt, so it is clear which script to write.
  scriptBadge: {
    hiragana: 'ひらがな · Hiragana',
    katakana: 'カタカナ · Katakana',
    kanji: '漢字 · Kanji',
  },
  kanaSetLabel: { basic: 'Basic', voiced: 'Voiced', digraph: 'Digraphs' } satisfies Record<
    KanaSet,
    string
  >,
  drawFromMemory: 'Draw it from memory.',
  drawFirst: 'Draw the symbol first.',
  loading: 'Loading…',
  loadingWords: 'Loading words…',
  wordsLoadFailed: 'The word list could not be loaded. Try again.',
  noWords: 'No words use only these characters. Select more of them.',
  wordBadge: ' · Word',
  books: {
    rtk1: { short: 'RTK 1', title: 'Remembering the Kanji 1', detail: '6th edition' },
  },
  startPractice: 'Start practice',
  loadFailed: 'Could not load the kanji data. Check your connection and try again.',
  endSessionQuestion: 'End this session now? Your results so far will be shown.',
  endSession: 'End session',
  cancel: 'Cancel',
  close: 'Close',
  hint: 'Hint',
  replayOrder: '▶ Replay order',
  skipped: 'Skipped — here is the answer.',
  outOfTries: 'Out of tries — here is the answer.',
  hintsMeanFail: ' — but hints were used, so this counts as failed.',
  markedCorrect: '✓ Marked as correct.',
  storageProblem: {
    blocked:
      'This browser doesn’t allow saving, so your progress and settings will be lost when you close the page.',
    newer:
      'Your saved progress comes from a newer version of 書く. This version leaves it untouched and saves nothing; open the newer version to keep practising with it.',
  },
  progressGroupLabel: {
    all: 'All',
    hiragana: 'Hiragana',
    katakana: 'Katakana',
    n5: 'Kanji N5',
    n4: 'Kanji N4',
    n3: 'Kanji N3',
    n2: 'Kanji N2',
    n1: 'Kanji N1',
    other: 'Other kanji',
  },
  practiseWeakest: 'Practise weakest',
  nothingWeak: 'Nothing to review here: every practised character is at 90% or better.',
  nothingPractised: 'Practise some characters first; your weakest ones will show up here.',
  // Short, so that they fit on two lines on a phone; the full name is for screen readers.
  progressTypeShort: {
    all: 'All',
    hiragana: 'あ',
    katakana: 'ア',
    n5: 'N5',
    n4: 'N4',
    n3: 'N3',
    n2: 'N2',
    n1: 'N1',
    other: 'Other',
  },
  /** The types in the name of a saved list. */
  progressTypeInName: {
    hiragana: 'Hiragana',
    katakana: 'Katakana',
    n5: 'N5',
    n4: 'N4',
    n3: 'N3',
    n2: 'N2',
    n1: 'N1',
    other: 'Other kanji',
  },
  reset: 'Reset',
  noLists:
    'Nothing saved yet. On the Kana or Kanji tab, open “Pick characters”, choose some, then press “Save as list”.',
  chooseList: 'Choose book groups or saved sublists above to practise them.',
  listNameFirst: 'Give the sublist a name first.',
  mainListNameFirst: 'Give the new main list a name first.',
  selectCharactersFirst: 'Select at least one character first.',
  tooManyMainLists: 'You can keep up to 50 main lists. Delete one first.',
  tooManySublists: 'A main list can hold up to 50 sublists. Delete one first.',
  newMainList: 'New main list…',
  weakestMainList: 'Weakest',
  rename: 'Rename',
  nameTaken: 'Another main list already has that name.',
  sublistNameTaken: 'Another sublist of this main list already has that name.',
  sameListExists: 'A list with exactly these characters already exists.',
  notSavedWarning:
    ' This browser doesn’t allow saving, so it will be lost when you close the page.',
  deleteList: 'Delete',
  replaceList: 'Replace',
  saveListHint: 'Change the characters, then press “Save as list”.',
  backup: {
    chooseExportFirst: 'Choose what to export first.',
    downloaded: 'Backup file created. If nothing was downloaded, copy the text below instead.',
    copied: 'Copied to the clipboard.',
    copyByHand: 'Select the text below and copy it.',
    chooseImportFirst: 'Choose what to import first.',
    fileUnreadable: 'That file could not be read.',
    replaceQuestion:
      'Replace your current data with the backup? What you have now in the chosen parts will be lost.',
    replace: 'Replace',
    deleteAllQuestion:
      'Delete all your saved lists, pass rates, flashcard results and settings on this device? This cannot be undone.',
    resetQuestion: {
      passRates: 'Reset all writing pass rates? This cannot be undone.',
      cardRates: 'Reset all flashcard results? This cannot be undone.',
      lists: 'Delete all your saved lists? This cannot be undone.',
      settings: 'Reset all settings, also your choices on each tab and the theme?',
    },
    resetDone: {
      passRates: 'Writing pass rates reset.',
      cardRates: 'Flashcard results reset.',
      lists: 'Saved lists deleted.',
      settings: 'Settings reset.',
    },
    deleteAll: 'Delete everything',
    deletedAll: 'All data deleted. The app is as new.',
    errors: {
      empty: 'Nothing to read. Choose a file or paste the backup text.',
      tooBig: 'This is too big to be a backup.',
      notJson: 'This is not a valid backup: it could not be read.',
      notOurs: 'This was not made by this app.',
      newer: 'This backup comes from a newer version of the app. Update the app first.',
      nothingUsable:
        'This backup has no lists, pass rates, flashcard results or settings that can be used.',
    },
  },
  startFlashcards: 'Start flashcards',
  // Flashcards
  cards: {
    question: { meaning: 'What does it mean?', reading: 'How is it read?' },
    mode: { meaning: 'Flashcards · Meaning', reading: 'Flashcards · Reading' },
    once: 'Once more: this one was wrong before.',
    right: '✓ Correct',
    wrong: '✗ Incorrect',
    leaveQuestion: 'End the flashcards? Cards you have answered count; the others don’t.',
    end: 'End',
    looksLike: 'Looks like',
  },
  /** The box behind "?" on the setup page: every setting explained. */
  help: {
    title: 'How it works',
    sections: [
      {
        title: 'Exercise',
        lines: [
          'Write: you draw from memory. Your strokes are checked for shape, count, order and direction; 70% or more passes. You get 3 tries, and a hint counts as failed.',
          'Flashcards: you see it written and pick the answer from four. A card you get wrong comes back until you get it right; only your first answer counts.',
          'The two keep separate results: flashcards never change your writing pass rates.',
        ],
      },
      {
        title: 'Practise',
        lines: [
          'Characters: the kana or kanji you selected, one at a time.',
          'Words on the Kana tab: real words written only with the kana you selected.',
          'Words on the Kanji tab: real words written only with the kanji you selected (and kana), at the hardest JLPT level you chose or easier.',
          'Words on the Lists tab: kana in your lists give words in kana, kanji give words in kanji; with both, half of each. With kanji outside the JLPT lists, words of any level can come up.',
        ],
      },
      {
        title: 'Ask for (flashcards)',
        lines: [
          'Meaning: what the kanji or word means in English.',
          'Reading: how it is read. Single kana always ask for the reading, because they have no meaning.',
        ],
      },
      {
        title: 'How many',
        lines: [
          'The session takes that many at random from your selection, in a new order each time.',
          'All takes everything you selected.',
        ],
      },
      {
        title: 'Pick characters',
        lines: [
          'Optional: leave out single characters, or save the ones you picked as a list for the Lists tab (on the Kana and Kanji tabs).',
        ],
      },
      {
        title: 'Keyboard shortcuts',
        lines: [
          'Write: Enter or Space = check, H = hint, Esc = end session.',
          'Flashcards: 1–4 = answer, Enter or Space = next, Esc = end session.',
        ],
      },
    ],
  },
  /** The box behind "?" on the Progress page, below the colour bar. */
  progressHelp: {
    title: 'How progress works',
    sections: [
      {
        title: 'Each character',
        lines: [
          'The percentage is how many of its last 10 writing sessions it passed, from red (50% or less) to green (90% or more).',
          'A dashed border means fewer than 3 sessions.',
          'Characters you have not practised are hidden.',
        ],
      },
      {
        title: 'Types',
        lines: [
          'Choose one or more: あ hiragana, ア katakana, N5 to N1 kanji, and Other for kanji outside the JLPT lists.',
        ],
      },
      {
        title: 'Weakest',
        lines: [
          'Practise weakest starts with up to 20 characters below 90%, the weakest first.',
          'Save as list keeps them on the Lists tab, in “Weakest”.',
          'To reset your pass rates, open ⋯ and then Backup & transfer.',
        ],
      },
    ],
  },
  noFailed: 'No failed symbols — excellent! 🎉',
  nothingSelected: 'Nothing selected yet.',
  allCharacters: 'All characters',
  all: 'All',
  none: 'None',
  passedWithHints: 'passed with hints',
  skippedShort: 'skipped',
} as const;

/** The app's name and version, in the footer and as the title of the About box. */
export const versionLabel = (version: string): string => `書く (Kaku) ${version}`;

export const pickerGroupTitle = (group: PickerGroup): string =>
  group.title
    ? 'book' in group.title
      ? `${TEXT.books[group.title.book].short} · ${group.title.group}`
      : `${group.title.list} · ${group.title.sublist}`
    : TEXT.progressGroupLabel[
        group.key as Exclude<PickerGroup['key'], `book:${string}` | `list:${string}`>
      ];

export const pickerToggleLabel = (selected: number, total: number): string =>
  (selected === total ? TEXT.allCharacters : `${selected} of ${total} characters`) + ' ▾';

export const practiseWeakestLabel = (count: number): string => `Practise weakest ${count}`;

export const progressSummaryText = (practised: number, total: number, below50: number) => ({
  main: `${practised} of ${total} practised`,
  detail: `${below50} below 50%`,
});

/** What a progress tile says to screen readers and on hover. */
export function progressTileLabel(
  characters: string,
  prompt: string,
  entry: { seen: number; recent: string } | undefined,
): string {
  if (!entry) return `${characters} (${prompt}): not practised yet`;
  const passed = [...entry.recent].filter((result) => result === '1').length;
  return `${characters} (${prompt}): ${passed} of the last ${entry.recent.length} passed, practised ${entry.seen} times`;
}

export const listSavedText = (
  main: string,
  name: string,
  count: number,
  replaced: boolean,
): string => `${replaced ? 'Updated' : 'Saved'} “${name}” in “${main}” (${count} characters).`;

const characterCount = (count: number): string =>
  `${count} ${count === 1 ? 'character' : 'characters'}`;

/**
 * Asked before "Save as list" replaces a sublist that isn't the one being edited. `newCount` can
 * be more than was picked: saving from the Kana tab keeps the list's kanji, and the other way round.
 */
export const replaceListQuestion = (
  main: string,
  name: string,
  oldCount: number,
  newCount: number,
): string =>
  `“${main}” already has a sublist “${name}”. Replace it? It has ${characterCount(oldCount)} now and will have ${newCount}.`;

export const sublistCountText = (count: number): string =>
  `${count} ${count === 1 ? 'sublist' : 'sublists'}`;

export const deleteMainListQuestion = (name: string, sublists: number): string =>
  sublists
    ? `Delete the main list “${name}” and its ${sublistCountText(sublists)}?`
    : `Delete the main list “${name}”?`;

export const renameQuestion = (name: string): string => `New name for “${name}”:`;

export const editingListText = (name: string, keptCount: number, otherTab: string): string =>
  `Editing “${name}”. ${TEXT.saveListHint}` +
  (keptCount
    ? ` Its ${keptCount} other characters stay in the list; edit them on the ${otherTab} tab.`
    : '');

export const editListLabel = (name: string): string => `Edit ${name}`;

export const renameListLabel = (name: string): string => `Rename “${name}”`;

export const deleteListLabel = (name: string): string => `Delete ${name}`;

export const deleteListQuestion = (main: string, name: string): string =>
  `Delete the sublist “${name}” from “${main}”?`;

// Below the longest allowed name, so " (2)" still fits behind it.
const WEAKEST_NAME_LENGTH = MAX_LIST_NAME_LENGTH - 4;

/**
 * The sublist name for "Save weakest as list": the chosen types and the date, like
 * "Hiragana, N2 · 2026-11-12". Types that don't fit are counted: "Hiragana, Katakana +3 · …".
 */
export function weakestListName(types: readonly ProgressType[], date: string): string {
  const names = types.map((type) => TEXT.progressTypeInName[type]);
  if (!names.length) return `${TEXT.all} · ${date}`;
  for (let shown = names.length; shown > 1; shown--) {
    const more = shown < names.length ? ` +${names.length - shown}` : '';
    const name = `${names.slice(0, shown).join(', ')}${more} · ${date}`;
    if (name.length <= WEAKEST_NAME_LENGTH) return name;
  }
  return `${names[0]}${names.length > 1 ? ` +${names.length - 1}` : ''} · ${date}`;
}

export const weakestListSavedText = (name: string): string =>
  `Saved “${name}” in Lists → Saved lists → ${TEXT.weakestMainList}.`;

export function backupSummary(
  exportedAt: string,
  lists: number,
  rates: number,
  cardRates: number,
  hasSettings: boolean,
  skipped: number,
): string {
  // Only what the backup contains, e.g. "2 list(s), settings".
  const parts: string[] = [];
  if (lists) parts.push(`${lists} list(s)`);
  if (rates) parts.push(`${rates} character(s) with pass rates`);
  if (cardRates) parts.push(`${cardRates} flashcard result(s)`);
  if (hasSettings) parts.push('settings');
  return (
    `Backup${exportedAt ? ` from ${exportedAt}` : ''}: ${parts.join(', ')}.` +
    (skipped ? ` ${skipped} unusable entries were left out.` : '')
  );
}

export const importedText = (parts: readonly string[]): string => `Imported ${parts.join(', ')}.`;

/** What is practised: one kind of character, a mix of kana and kanji, or words. */
export type PractisedKind = 'kana' | 'kanji' | 'mixed' | 'kanaWord' | 'kanjiWord' | 'mixedWord';

const WRITE_SENTENCE: Record<PractisedKind, string> = {
  kana: 'You see the reading of a kana and draw it from memory.',
  kanji: 'You see the meaning of a kanji and draw it from memory.',
  mixed: 'You see the reading of a kana or the meaning of a kanji and draw it from memory.',
  kanaWord: 'You see the reading and meaning of a word and draw it in kana.',
  kanjiWord: 'You see the reading and meaning of a word and draw it in kanji.',
  mixedWord: 'You see the reading and meaning of a word and draw it in kana or kanji.',
};

const CARD_FACE: Record<PractisedKind, string> = {
  kana: 'a kana',
  kanji: 'a kanji',
  mixed: 'a kana or kanji',
  kanaWord: 'a word in kana',
  kanjiWord: 'a word in kanji',
  mixedWord: 'a word in kana or kanji',
};

/** What the chosen settings do, in plain words; shown on the setup page above Start. */
export function setupSentence(
  exercise: 'write' | 'flashcards',
  kind: PractisedKind,
  askFor: 'meaning' | 'reading',
): string {
  if (exercise === 'write') return `${WRITE_SENTENCE[kind]} 3 tries; a hint counts as failed.`;
  const asked = kind === 'mixed' && askFor === 'meaning' ? 'meaning (kana: its reading)' : askFor;
  return `You see ${CARD_FACE[kind]} and pick its ${asked} from 4 answers. Wrong cards come back.`;
}

export const availableText = (available: number): string => `of ${available}`;

/** The stroke count told by the first press of Hint; digraphs list each character. */
export const strokeCountText = (counts: readonly number[]): string => {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const strokes = total === 1 ? 'stroke' : 'strokes';
  if (counts.length === 1) return `This character has ${total} ${strokes}.`;
  return `These characters have ${counts.join(' + ')} = ${total} ${strokes}.`;
};

export const hintLabel = (used: number, total: number): string => `Hint (${used}/${total})`;

/** What to write, e.g. "ka" or "day, sun"; for ぢ "ji (from chi)", as "ji" alone is also じ. */
export const writingPrompt = (item: { prompt: string; madeFrom?: string }): string =>
  item.madeFrom ? `${item.prompt} (from ${item.madeFrom})` : item.prompt;

export const attemptLabel = (attempt: number, max: number): string => `Attempt ${attempt} / ${max}`;

export const progressLabel = (index: number, total: number): string => `${index + 1} / ${total}`;

export function mistakeText(mistake: Mistake): string {
  switch (mistake.kind) {
    case 'nothingDrawn':
      return 'Nothing drawn in one box.';
    case 'strokeCount':
      return `You drew ${mistake.drawn} strokes, expected ${mistake.expected}.`;
    case 'strokeOrder':
      return 'Stroke order looks wrong.';
    case 'strokeDirection':
      return 'Check stroke direction.';
    case 'none':
      return '';
  }
}

export const wrongBoxesText = (wrong: number, total: number): string =>
  `${wrong} of ${total} boxes need another try (marked red); the others are kept.`;

export const triesLeftText = (left: number): string =>
  `${left} ${left === 1 ? 'try' : 'tries'} left.`;

export const notQuiteText = (percent: number): string => `${percent}% — not quite.`;

export const readingsText = (
  onReadings: readonly string[],
  kunReadings: readonly string[],
): string => `On: ${onReadings.join(', ') || '–'} · Kun: ${kunReadings.join(', ') || '–'}`;

/** Flashcards are only right or wrong, so their average accuracy would just repeat the score. */
export function summaryText(summary: SessionSummary, cards = false): string {
  let text = `${summary.passed} of ${summary.total} passed`;
  if (!cards) text += ` · average accuracy ${summary.averagePercent}%`;
  if (summary.markedCorrect) text += ` · ${summary.markedCorrect} marked correct by you`;
  return text;
}

// ----- Flashcards -----

export const cardProgressText = (done: number, total: number): string =>
  `${Math.min(done + 1, total)} / ${total}`;

/** After answering, e.g. "✗ Not this time: シ is “shi”." */
export const cardVerdictText = (right: boolean, face: string, answer: string): string =>
  `${right ? TEXT.cards.right : TEXT.cards.wrong}: ${face} is “${answer}”.`;
