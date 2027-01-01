import { ALL_KANJI } from '../practice/kanjiData';
import {
  KANA_SCRIPTS,
  KANA_SETS,
  kanaItems,
  kanjiItem,
  sessionItems,
  shuffled,
  type JlptLevel,
  type KanaSet,
  type PracticeItem,
} from '../practice/items';
import {
  JLPT_LEVELS,
  pickerGroups,
  practicePool,
  toggleExcluded,
  type KanaScript,
  selectOnlyList,
  selectionFromSettings,
  type Selection,
  type SetupTab,
} from '../practice/selection';
import { editTabFor, idsOutsideTab, saveSublist } from '../practice/customLists';
import { loadedWords, loadWords } from '../practice/wordData';
import { BOOK_GROUPS, initBooks, renderBooks } from './bookLists';
import {
  chooseCount,
  COUNT_STEP,
  sessionCount,
  steppedCount,
  type CountChoice,
} from '../practice/sessionCount';
import { kanjiWordItem, kanjiWordsUsing } from '../practice/kanjiWords';
import { pickWords, wordItem, wordsUsing, type Word } from '../practice/words';
import type { AskFor, Exercise, SavedSettings, SubList } from '../storage/savedData';
import { store } from './appStore';
import { byId, escapeHtml, flashMessage, flashPress, showLastingMessage } from './dom';
import { initSavedLists, renderSavedLists } from './savedLists';
import { highlightTab, showScreen } from './screens';
import {
  availableText,
  editingListText,
  listSavedText,
  pickerGroupTitle,
  pickerToggleLabel,
  setupSentence,
  TEXT,
  type PractisedKind,
} from './text';

/*
 * The setup screen: Kana, Kanji and Lists tabs, what to practise (characters, or words on the
 * Kana and Kanji tabs) and how many, the character picker, and saving the picked characters as a
 * sublist of a main list.
 */

const kanji = ALL_KANJI;
// The setup starts the way it was left last time (saved settings), or with the defaults.
const saved = store.data.settings;
const selection: Selection = selectionFromSettings(saved);
let tab: SetupTab = saved.tab;
let wantsWords = saved.mode === 'words';
// Characters and words share the number, but "all" is chosen for each: all 46 kana is a normal
// session, all words with them is hundreds.
let wantedCount = saved.count;
const takeAll = { ...saved.takeAll };
let exercise: Exercise = saved.exercise;
let askFor: AskFor = saved.askFor;
let wordsFailed = false; // the word list could not be loaded

const countInput = byId<HTMLInputElement>('session-count');
const picker = byId('character-picker');
const pickerToggle = byId('picker-toggle');
const startButton = byId<HTMLButtonElement>('start-button');

// Read fresh each time: Progress can add a list ("Save weakest as list").
const sources = () => ({
  kanji,
  lists: store.data.lists,
  books: BOOK_GROUPS,
});
// The Kanji tab only has the JLPT kanji; editing a list there keeps its other kanji.
const jlptKanjiIds = new Set(kanji.filter((r) => r.jlpt).map((r) => `kanji:${r.character}`));
const kanjiTabShows = (id: string) => jlptKanjiIds.has(id);
const pool = (): PracticeItem[] => practicePool(tab, selection, sources());

/** Words are on the Kana and Kanji tabs; the Lists tab only practises characters. */
const hasWords = (): boolean => tab === 'kana' || tab === 'kanji';
const practisesWords = (): boolean => wantsWords && hasWords();

const countKind = (): 'characters' | 'words' => (practisesWords() ? 'words' : 'characters');
const countChoice = (): CountChoice => ({ wanted: wantedCount, all: takeAll[countKind()] });
function setCountChoice(choice: CountChoice): void {
  wantedCount = choice.wanted;
  takeAll[countKind()] = choice.all;
}

/** Flashcards are on the Kana tab for now; the Kanji and Lists tabs only write. */
const currentExercise = (): Exercise => exercise;
/**
 * Meaning or reading is a choice for words and kanji. A single kana is always asked by its
 * reading, so the choice is hidden when only kana are selected.
 */
const asksForChoice = (): boolean =>
  currentExercise() === 'flashcards' &&
  (practisesWords() || pool().some((item) => item.script === 'kanji'));

/** What the start button starts: writing, or flashcards asking for a meaning or reading. */
export interface SessionKind {
  exercise: Exercise;
  askFor: AskFor;
}
export const currentSessionKind = (): SessionKind => ({
  exercise: currentExercise(),
  askFor: asksForChoice() ? askFor : 'reading',
});

const startLabel = (): string =>
  currentExercise() === 'flashcards' ? TEXT.startFlashcards : TEXT.startPractice;

/**
 * The hardest JLPT level among these kanji (N1 is the hardest), or null if one has no level:
 * Kanji-tab words must be at this level or easier.
 */
function hardestLevel(items: readonly PracticeItem[]): JlptLevel | null {
  const levels = items.map((item) => item.jlpt);
  if (!levels.length || levels.some((level) => level === undefined)) return null;
  return Math.min(...(levels as JlptLevel[])) as JlptLevel;
}

/**
 * The words the selection allows, or null while the word list is loading: on the Kana tab
 * words made of the selected kana, on the Kanji tab words written with the selected kanji.
 */
function availableWords(): Word[] | null {
  const words = loadedWords();
  if (!words) return null;
  if (tab === 'kanji') {
    const chosen = pool();
    return kanjiWordsUsing(
      words,
      new Set(chosen.flatMap((item) => item.characters)),
      hardestLevel(chosen),
    );
  }
  return wordsUsing(words, new Set(pool().map((item) => item.id)));
}

/** What a session can be made of: characters, or the words they allow. */
const availableCount = (): number =>
  practisesWords() ? (availableWords()?.length ?? 0) : pool().length;

/** Loads the word list the first time Words mode is used, then redraws. */
function ensureWordsLoaded(): void {
  if (!practisesWords() || loadedWords()) return;
  wordsFailed = false;
  loadWords()
    .catch(() => (wordsFailed = true))
    .finally(() => render(false));
}

function setPressed(button: HTMLElement, isOn: boolean): void {
  button.classList.toggle('on', isOn);
  button.setAttribute('aria-pressed', String(isOn));
}

/** Folds a setting away while it does nothing; what is below it moves along (style.css). */
const foldRow = (id: string, isFolded: boolean): void => {
  byId(id).classList.toggle('folded', isFolded);
};

function renderToggles(): void {
  document.querySelectorAll<HTMLElement>('[data-script-toggle]').forEach((button) => {
    const script = button.dataset.scriptToggle as KanaScript;
    setPressed(button, selection.scripts[script]);
    // The sets below a script slide away when the script is off.
    button.closest('.col')?.classList.toggle('off', !selection.scripts[script]);
  });
  document.querySelectorAll<HTMLElement>('[data-set-toggle]').forEach((button) => {
    const [script, set] = (button.dataset.setToggle as string).split(' ') as [KanaScript, KanaSet];
    setPressed(button, selection.kanaSets[script][set]);
  });
  document.querySelectorAll<HTMLElement>('[data-level-toggle]').forEach((button) => {
    setPressed(button, selection.levels[Number(button.dataset.levelToggle) as JlptLevel]);
  });
  document.querySelectorAll<HTMLElement>('[data-practise]').forEach((button) => {
    setPressed(button, (button.dataset.practise === 'words') === practisesWords());
  });
  foldRow('practise-row', !hasWords());
  document.querySelectorAll<HTMLElement>('[data-exercise]').forEach((button) => {
    setPressed(button, button.dataset.exercise === currentExercise());
  });
  document.querySelectorAll<HTMLElement>('[data-ask-for]').forEach((button) => {
    setPressed(button, button.dataset.askFor === askFor);
  });
  // Each setting is only shown where it does something.
  foldRow('ask-for-row', !asksForChoice());
  startButton.textContent = startLabel();
}

/** One button of the character picker; a pressed button means the character is practised. */
function pickerTile(item: PracticeItem, isOn: boolean): string {
  return `<button class="tl${isOn ? '' : ' off'}" data-item="${escapeHtml(item.id)}" aria-pressed="${isOn}"><b>${escapeHtml(item.characters.join(''))}</b><small>${escapeHtml(item.prompt)}</small></button>`;
}

function renderPicker(): void {
  const groups = pickerGroups(tab, selection, sources());
  const excluded = selection.excluded[tab];
  const tilesOf = (items: readonly PracticeItem[]) =>
    items.map((item) => pickerTile(item, !excluded.has(item.id))).join('');
  picker.innerHTML =
    groups
      .map((group) => {
        const chosen = group.items.filter((item) => !excluded.has(item.id)).length;
        // Kana: one block per row of the kana table; the blocks sit side by side when there is
        // room (see .kana-rows in style.css). Kanji: one grid that fills every line.
        const tiles = group.rows
          ? `<div class="kana-rows">${group.rows.map((row) => `<div class="kana-row">${tilesOf(row)}</div>`).join('')}</div>`
          : `<div class="tiles">${tilesOf(group.items)}</div>`;
        return `<div class="pg"><div class="ph"><b>${escapeHtml(pickerGroupTitle(group))}</b><span>${chosen} / ${group.items.length}</span><button class="c sm" data-group="${group.key}" data-include="1">${TEXT.all}</button><button class="c sm" data-group="${group.key}" data-include="0">${TEXT.none}</button></div>${tiles}</div>`;
      })
      .join('') ||
    `<p class="note">${tab === 'custom' ? TEXT.chooseList : TEXT.nothingSelected}</p>`;
}

/** Redraws the setup screen. `save` is false when only showing data another tab saved. */
function render(save = true): void {
  const selected = pool().length;
  const total = groupsItemCount();
  const available = availableCount();
  renderToggles();
  if (tab === 'custom') {
    renderBooks();
    renderSavedLists();
  }
  renderMainListMenu();
  if (!picker.hidden) renderPicker();
  pickerToggle.textContent = pickerToggleLabel(selected, total);
  byId('words-status').textContent = wordsProblem();
  byId('setup-sentence').textContent = selected
    ? setupSentence(exercise, practisedKind(), currentSessionKind().askFor)
    : TEXT.nothingSelected;
  renderCount(available);
  startButton.disabled = available === 0;
  renderStorageNote();
  if (save) saveSettings();
}

/** The number (never above what there is), what it is out of, and whether that is all. */
function renderCount(available: number): void {
  const count = sessionCount(countChoice(), available);
  countInput.value = String(count);
  countInput.max = String(available);
  countInput.disabled = available === 0;
  byId('count-available').textContent = availableText(available);
  setPressed(byId('count-all'), available > 0 && count === available);
  byId<HTMLButtonElement>('count-minus').disabled = count <= COUNT_STEP;
  byId<HTMLButtonElement>('count-plus').disabled = count >= available;
}

/** What the sentence above Start talks about. */
function practisedKind(): PractisedKind {
  if (practisesWords()) return tab === 'kanji' ? 'kanjiWord' : 'kanaWord';
  const items = pool();
  const hasKanji = items.some((item) => item.script === 'kanji');
  const hasKana = items.some((item) => item.script !== 'kanji');
  if (hasKanji && hasKana) return 'mixed';
  return hasKanji ? 'kanji' : 'kana';
}

/** Why there are no words to practise (yet); nothing when there are some. */
function wordsProblem(): string {
  if (!practisesWords()) return '';
  if (wordsFailed) return TEXT.wordsLoadFailed;
  const words = availableWords();
  if (!words) return TEXT.loadingWords;
  return words.length || !pool().length ? '' : TEXT.noWords;
}

/** Remembers the current choices, so the app opens the same way next time. */
function saveSettings(): void {
  const settings: SavedSettings = {
    tab,
    scripts: { ...selection.scripts },
    kanaSets: {
      hiragana: { ...selection.kanaSets.hiragana },
      katakana: { ...selection.kanaSets.katakana },
    },
    levels: { ...selection.levels },
    listChoices: structuredClone(selection.listChoices),
    excluded: {
      kana: [...selection.excluded.kana],
      kanji: [...selection.excluded.kanji],
      custom: [...selection.excluded.custom],
    },
    mode: wantsWords ? 'words' : takeAll.characters ? 'all' : 'random',
    exercise,
    askFor,
    count: wantedCount,
    takeAll: { ...takeAll },
    bookChoices: structuredClone(selection.bookChoices),
    theme: store.data.settings.theme, // changed by the theme switch, not here
  };
  // Only write when something changed: fewer writes, and no needless "saved" events for
  // other open tabs of the app.
  if (JSON.stringify(settings) === JSON.stringify(store.data.settings)) return;
  store.data.settings = settings;
  store.save();
}

/** Says when progress can't be saved, so it doesn't get lost by surprise. */
function renderStorageNote(): void {
  const note = byId('storage-note');
  const problem = store.problem();
  note.hidden = problem === 'none';
  note.textContent = problem === 'none' ? '' : TEXT.storageProblem[problem];
}

const groupsItemCount = (): number =>
  pickerGroups(tab, selection, sources()).reduce((sum, group) => sum + group.items.length, 0);

function renderLevelToggles(): void {
  byId('level-toggles').innerHTML = JLPT_LEVELS.map(
    (level) =>
      `<button class="c st tg" data-level-toggle="${level}"><em>N${level}</em><span>Kanji</span><small>${kanji.filter((record) => record.jlpt === level).length}</small></button>`,
  ).join('');
}

// ----- "Save as list": a sublist name, saved into an existing or a new main list -----

const mainMenu = byId<HTMLSelectElement>('list-main');
const newMainInput = byId<HTMLInputElement>('list-main-name');
const NEW_MAIN = ''; // the menu's "New main list…" option

/** Fills the main list menu, keeping the chosen main list if it still exists. */
function renderMainListMenu(): void {
  const names = store.data.lists.map((list) => list.name);
  const chosen = names.includes(mainMenu.value) ? mainMenu.value : (names[0] ?? NEW_MAIN);
  mainMenu.innerHTML =
    names
      .map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
      .join('') + `<option value="${NEW_MAIN}">${escapeHtml(TEXT.newMainList)}</option>`;
  mainMenu.value = chosen;
  newMainInput.hidden = mainMenu.value !== NEW_MAIN;
}

const chosenMainName = (): string =>
  mainMenu.value === NEW_MAIN ? newMainInput.value : mainMenu.value;

/**
 * "Edit" on a sublist: opens the Kana or Kanji tab with exactly its characters selected, and
 * its main list and name filled in, so pressing "Save as list" updates it.
 */
function editSublist(main: string, sub: SubList): void {
  const editTab = editTabFor(sub.itemIds);
  selectOnlyList(selection, editTab, sub.itemIds, sources());
  showSetup(editTab);
  setPickerOpen(true);
  mainMenu.value = main;
  newMainInput.hidden = true;
  byId<HTMLInputElement>('list-name').value = sub.name;
  const kept = idsOutsideTab(sub.itemIds, editTab, kanjiTabShows).length;
  const otherTab = editTab === 'kana' ? TEXT.scriptLabel.kanji : 'Kana';
  showLastingMessage(byId('list-status'), editingListText(sub.name, kept, otherTab));
}

/** Saves the characters picked on this tab as a sublist (one with the same name is updated). */
function saveCurrentAsList(): void {
  const nameInput = byId<HTMLInputElement>('list-name');
  const status = byId('list-status');
  const mainName = chosenMainName().trim();
  // Updating a sublist from the Kana tab keeps its kanji (and the other way round).
  const existing = store.data.lists
    .find((list) => list.name === mainName)
    ?.sublists.find((sub) => sub.name === nameInput.value.trim());
  const kept = existing ? idsOutsideTab(existing.itemIds, tab, kanjiTabShows) : [];
  const outcome = saveSublist(store.data.lists, mainName, nameInput.value, [
    ...pool().map((item) => item.id),
    ...kept,
  ]);
  if (outcome.kind === 'added' || outcome.kind === 'replaced') {
    store.data.lists = outcome.lists;
    const saved = store.save();
    nameInput.value = '';
    newMainInput.value = '';
    mainMenu.value = outcome.main;
    flashMessage(
      status,
      listSavedText(outcome.main, outcome.name, outcome.count, outcome.kind === 'replaced') +
        (saved ? '' : TEXT.notSavedWarning),
    );
    render();
    return;
  }
  const problems: Partial<Record<typeof outcome.kind, string>> = {
    noName: TEXT.listNameFirst,
    noMainName: TEXT.mainListNameFirst,
    noCharacters: TEXT.selectCharactersFirst,
    tooManyMainLists: TEXT.tooManyMainLists,
    tooManySublists: TEXT.tooManySublists,
  };
  flashMessage(status, problems[outcome.kind] ?? '');
}

function showTabBoxes(): void {
  document.querySelectorAll<HTMLElement>('[data-tab-box]').forEach((box) => {
    box.hidden = box.dataset.tabBox !== tab;
  });
  highlightTab(`[data-tab="${tab}"]`);
}

/** Opens the Kana, Kanji or Custom tab. Each tab keeps its own choices. */
export function showSetup(newTab: SetupTab = tab): void {
  if (newTab !== tab) showLastingMessage(byId('list-status'), ''); // messages belong to one tab
  tab = newTab;
  showTabBoxes();
  showScreen('setup-screen');
  render();
  ensureWordsLoaded();
}

/**
 * After another tab saved: re-read the settings and, if the setup screen is open, redraw it
 * without saving (saving here would make the other tab refresh again, and so on).
 */
export function refreshSetupFromStorage(): void {
  reloadSettings();
  if (byId('setup-screen').hidden) return;
  showTabBoxes();
  render(false);
}

function setPickerOpen(isOpen: boolean): void {
  picker.hidden = !isOpen;
  byId('save-list-row').hidden = !isOpen;
  pickerToggle.setAttribute('aria-expanded', String(isOpen));
  render();
}

function askForCount(count: number): void {
  setCountChoice(chooseCount(countChoice(), count, availableCount()));
  render();
}

/** − and +: to the next multiple of 5. The button flashes, as the number alone is easy to miss. */
function stepCount(button: HTMLElement, direction: -1 | 1): void {
  const available = availableCount();
  flashPress(button);
  askForCount(steppedCount(sessionCount(countChoice(), available), direction, available));
}

/** "All" takes everything; pressed again, it goes back to the number. */
function toggleAll(): void {
  flashPress(byId('count-all'));
  const choice = countChoice();
  setCountChoice({ ...choice, all: !choice.all });
  render();
}

function onPickerClick(event: MouseEvent): void {
  const button = (event.target as Element).closest<HTMLElement>('button');
  if (!button) return;
  if (button.dataset.item) {
    const id = button.dataset.item;
    toggleExcluded(selection, tab, [id], selection.excluded[tab].has(id));
  } else if (button.dataset.group) {
    const group = pickerGroups(tab, selection, sources()).find(
      (g) => g.key === button.dataset.group,
    );
    const ids = group ? group.items.map((item) => item.id) : [];
    toggleExcluded(selection, tab, ids, button.dataset.include === '1');
  }
  render();
}

export function initSetup(onStart: (items: PracticeItem[]) => void): void {
  renderLevelToggles();
  initBooks(selection, () => render());
  document
    .querySelectorAll<HTMLElement>('[data-tab]')
    .forEach((button) =>
      button.addEventListener('click', () => showSetup(button.dataset.tab as SetupTab)),
    );
  byId('setup-screen').addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('button');
    if (!button) return;
    if (button.dataset.scriptToggle) {
      const script = button.dataset.scriptToggle as KanaScript;
      selection.scripts[script] = !selection.scripts[script];
    } else if (button.dataset.setToggle) {
      const [script, set] = button.dataset.setToggle.split(' ') as [KanaScript, KanaSet];
      selection.kanaSets[script][set] = !selection.kanaSets[script][set];
    } else if (button.dataset.levelToggle) {
      const level = Number(button.dataset.levelToggle) as JlptLevel;
      selection.levels[level] = !selection.levels[level];
    } else if (button.dataset.practise) {
      wantsWords = button.dataset.practise === 'words';
    } else if (button.dataset.exercise) {
      exercise = button.dataset.exercise as Exercise;
    } else if (button.dataset.askFor) {
      askFor = button.dataset.askFor as AskFor;
    } else return;
    render();
    ensureWordsLoaded();
  });
  const minus = byId('count-minus');
  const plus = byId('count-plus');
  minus.addEventListener('click', () => stepCount(minus, -1));
  plus.addEventListener('click', () => stepCount(plus, 1));
  byId('count-all').addEventListener('click', toggleAll);
  pickerToggle.addEventListener('click', () => setPickerOpen(picker.hidden !== false));
  picker.addEventListener('click', onPickerClick);
  initSavedLists(selection, () => render(), editSublist);
  mainMenu.addEventListener('change', () => {
    newMainInput.hidden = mainMenu.value !== NEW_MAIN;
    if (!newMainInput.hidden) newMainInput.focus();
  });
  byId('save-list').addEventListener('click', saveCurrentAsList);
  newMainInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') saveCurrentAsList();
  });
  byId('list-name').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') saveCurrentAsList();
  });
  startButton.addEventListener('click', () => {
    const items = newSessionItems();
    if (items.length) onStart(items);
  });
  countInput.addEventListener('change', () => askForCount(Number(countInput.value)));
  showSetup(tab);
}

/**
 * Re-reads the saved settings into the setup screen: after "Backup & transfer" imported
 * settings or deleted all data, or after another tab saved. The screen is redrawn the next
 * time it is shown.
 */
export function reloadSettings(): void {
  const settings = store.data.settings;
  Object.assign(selection, selectionFromSettings(settings));
  tab = settings.tab;
  wantsWords = settings.mode === 'words';
  wantedCount = settings.count;
  Object.assign(takeAll, settings.takeAll);
  exercise = settings.exercise;
  askFor = settings.askFor;
  showLastingMessage(byId('list-status'), '');
}

/** A new, freshly shuffled session with the current settings (also used by "Again"). */
export function newSessionItems(): PracticeItem[] {
  const count = sessionCount(countChoice(), availableCount());
  if (practisesWords()) {
    const words = pickWords(availableWords() ?? [], count);
    return words.map(tab === 'kanji' ? kanjiWordItem : wordItem);
  }
  return sessionItems(pool(), count);
}

// Enough words to find plausible wrong answers, without building cards from thousands.
const WORD_POOL_SIZE = 200;

/** Every kanji word in the word list, for wrong answers when the selection has too few. */
const allKanjiWords = (words: readonly Word[]): Word[] =>
  kanjiWordsUsing(words, new Set(kanji.map((record) => record.character)));

/** Kanji of the same JLPT levels as the selected ones, for wrong answers of a similar kind. */
function kanjiOfSameLevels(items: readonly PracticeItem[]): PracticeItem[] {
  if (!items.some((item) => item.script === 'kanji')) return [];
  const levels = new Set(items.flatMap((item) => (item.jlpt ? [item.jlpt] : [])));
  // Kanji outside the JLPT lists (RTK) have no level: then any JLPT kanji will do.
  return kanji
    .filter((record) => record.jlpt !== null && (levels.size === 0 || levels.has(record.jlpt)))
    .map(kanjiItem);
}

/**
 * Items that lend flashcards their wrong answers: other words of the selection (or any words if
 * there are too few), or the selected characters plus every kana (so look-alikes are there
 * even if they aren't selected) and the kanji of the same JLPT levels.
 */
export function flashcardPool(): PracticeItem[] {
  if (practisesWords()) {
    const chosen = availableWords() ?? [];
    const toItem = tab === 'kanji' ? kanjiWordItem : wordItem;
    const all = loadedWords() ?? [];
    const words = chosen.length >= 4 ? chosen : tab === 'kanji' ? allKanjiWords(all) : all;
    return shuffled(words).slice(0, WORD_POOL_SIZE).map(toItem);
  }
  const selected = pool();
  return [
    ...selected,
    ...KANA_SCRIPTS.flatMap((script) => KANA_SETS.flatMap((set) => kanaItems(script, set))),
    ...kanjiOfSameLevels(selected),
  ];
}

/** Shows "Loading…" on the start button while kanji stroke data downloads. */
export function setStartLoading(isLoading: boolean): void {
  startButton.disabled = isLoading || availableCount() === 0;
  startButton.textContent = isLoading ? TEXT.loading : startLabel();
}
