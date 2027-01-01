import { ALL_KANJI } from '../practice/kanjiData';
import {
  itemsOfTypes,
  PROGRESS_GROUPS,
  PROGRESS_TYPES,
  toggleType,
  type ProgressGroup,
  type ProgressType,
} from '../practice/catalog';
import type { PracticeItem } from '../practice/items';
import {
  MIN_SESSIONS_FOR_CONFIDENCE,
  passRateColor,
  progressSummary,
  rateItems,
  weakest,
  weakestFirst,
  type RatedItem,
} from '../practice/passRates';
import { saveNewSublist } from '../practice/customLists';
import { store } from './appStore';
import { byId, escapeHtml, flashMessage } from './dom';
import { highlightTab, showScreen } from './screens';
import {
  practiseWeakestLabel,
  progressSummaryText,
  progressTileLabel,
  TEXT,
  weakestListName,
  weakestListSavedText,
} from './text';

/* The Progress page: the pass rate of every character, and "Practise weakest". */

const kanji = ALL_KANJI;
let types = new Set<ProgressType>(); // none chosen: all types
let showsUnpractised = false;
let order: 'normal' | 'weakest' = 'normal';

const rated = (): RatedItem<PracticeItem>[] =>
  rateItems(itemsOfTypes(types, kanji), store.data.passRates);

function renderSummary(entries: RatedItem<PracticeItem>[]): void {
  const summary = progressSummary(entries);
  const ring = byId('progress-ring');
  if (summary.average === null) {
    ring.style.background = 'var(--ln)';
    byId('progress-ring-text').textContent = '–';
  } else {
    const percent = Math.round(summary.average * 100);
    ring.style.background = `conic-gradient(${passRateColor(summary.average)} ${percent}%, var(--ln) 0)`;
    byId('progress-ring-text').textContent = `${percent}%`;
  }
  const text = progressSummaryText(summary.practised, summary.total, summary.below50);
  byId('progress-summary').innerHTML =
    `<b>${escapeHtml(text.main)}</b><br>${escapeHtml(text.detail)}`;
}

function renderWeakestButton(entries: RatedItem<PracticeItem>[]): void {
  const weak = weakest(entries);
  const button = byId<HTMLButtonElement>('practise-weakest');
  button.textContent = weak.length ? practiseWeakestLabel(weak.length) : TEXT.practiseWeakest;
  button.disabled = weak.length === 0;
  byId<HTMLButtonElement>('save-weakest').disabled = weak.length === 0;
  const practised = entries.some((entry) => entry.rate !== null);
  byId('progress-status').textContent = weak.length
    ? ''
    : practised
      ? TEXT.nothingWeak
      : TEXT.nothingPractised;
}

function renderControls(): void {
  byId('progress-groups').innerHTML = PROGRESS_GROUPS.map((key) => {
    const isOn = key === 'all' ? types.size === 0 : types.has(key);
    const name = escapeHtml(TEXT.progressGroupLabel[key]);
    return `<button class="c${isOn ? ' on' : ''}" data-progress-group="${key}" aria-pressed="${isOn}" aria-label="${name}" title="${name}">${escapeHtml(TEXT.progressTypeShort[key])}</button>`;
  }).join('');
  const switchButton = byId('show-unpractised');
  switchButton.classList.toggle('on', showsUnpractised);
  switchButton.setAttribute('aria-pressed', String(showsUnpractised));
  document.querySelectorAll<HTMLElement>('[data-progress-order]').forEach((button) => {
    const isOn = button.dataset.progressOrder === order;
    button.classList.toggle('on', isOn);
    button.setAttribute('aria-pressed', String(isOn));
  });
}

function renderGrid(entries: RatedItem<PracticeItem>[]): void {
  const visible = showsUnpractised ? entries : entries.filter((entry) => entry.rate !== null);
  const shown = order === 'weakest' ? weakestFirst(visible) : visible;
  const grid = byId('progress-grid');
  grid.innerHTML = shown
    .map(({ item, entry, rate }, index) => {
      const characters = item.characters.join('');
      const label = escapeHtml(progressTileLabel(characters, item.prompt, entry));
      const classes = ['meter-tile'];
      if (rate === null) classes.push('none');
      else if ((entry?.seen ?? 0) < MIN_SESSIONS_FOR_CONFIDENCE) classes.push('low');
      const percent = rate === null ? '–' : `${Math.round(rate * 100)}%`;
      return `<div class="${classes.join(' ')}" data-index="${index}" role="img" title="${label}" aria-label="${label}"><b>${escapeHtml(characters)}</b><small>${percent}</small><i></i></div>`;
    })
    .join('');
  // Bar length and colour are set as CSS variables (read by .meter-tile i in style.css).
  grid.querySelectorAll<HTMLElement>('.meter-tile:not(.none)').forEach((tile) => {
    const rate = shown[Number(tile.dataset.index)]?.rate ?? 0;
    tile.style.setProperty('--rate', String(rate));
    tile.style.setProperty('--color', passRateColor(rate));
  });
}

function render(): void {
  const entries = rated();
  renderControls();
  renderSummary(entries);
  renderWeakestButton(entries);
  renderGrid(entries);
}

/** Saves the weakest characters shown as a sublist of "Weakest", named by type and date. */
function saveWeakestAsList(): void {
  const weak = weakest(rated());
  if (!weak.length) return;
  const today = new Date().toISOString().slice(0, 10);
  const chosen = PROGRESS_TYPES.filter((type) => types.has(type));
  const outcome = saveNewSublist(
    store.data.lists,
    TEXT.weakestMainList,
    weakestListName(chosen, today),
    weak.map((entry) => entry.item.id),
  );
  let message: string;
  if (outcome.kind === 'added' || outcome.kind === 'replaced') {
    store.data.lists = outcome.lists;
    message = weakestListSavedText(outcome.name) + (store.save() ? '' : TEXT.notSavedWarning);
  } else if (outcome.kind === 'tooManyMainLists') message = TEXT.tooManyMainLists;
  else if (outcome.kind === 'tooManySublists') message = TEXT.tooManySublists;
  else message = TEXT.sameListExists;
  render();
  // After render (which sets the lasting status); render again once the message has faded.
  flashMessage(byId('progress-status'), message, render);
}

export function showProgress(): void {
  render();
  showScreen('progress-screen');
  highlightTab('#open-progress');
}

export function initProgress(onPractise: (items: PracticeItem[]) => void): void {
  // The legend (in the help box) shows the same colour scale as the tiles, from 0% to 100%.
  const steps = Array.from({ length: 21 }, (_, step) => `${passRateColor(step / 20)} ${step * 5}%`);
  byId('legend-bar').style.background = `linear-gradient(90deg, ${steps.join(', ')})`;

  byId('open-progress').addEventListener('click', showProgress);
  byId('progress-screen').addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('button');
    const group = button?.dataset.progressGroup as ProgressGroup | undefined;
    if (group) types = group === 'all' ? new Set() : toggleType(types, group);
    else if (button?.id === 'show-unpractised') showsUnpractised = !showsUnpractised;
    else if (button?.dataset.progressOrder)
      order = button.dataset.progressOrder as 'normal' | 'weakest';
    else return;
    render();
    // The type buttons were drawn anew: keep the keyboard on the one just pressed.
    if (group) document.querySelector<HTMLElement>(`[data-progress-group="${group}"]`)?.focus();
  });
  byId('practise-weakest').addEventListener('click', () => {
    const weak = weakest(rated()).map((entry) => entry.item);
    if (weak.length) onPractise(weak);
  });
  byId('save-weakest').addEventListener('click', saveWeakestAsList);
}
