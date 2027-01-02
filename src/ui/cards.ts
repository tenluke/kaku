import { buildCard, lookAlikes, type AskFor, type Card } from '../flashcards/cards';
import { afterAnswer } from '../flashcards/queue';
import { shuffled, type PracticeItem } from '../practice/items';
import { askConfirmation } from './dialog';
import { byId, escapeHtml, pressesFocusedButton } from './dom';
import { scriptBadge, type SessionResult } from './practice';
import { showScreen } from './screens';
import { cardProgressText, cardVerdictText, readingsText, TEXT } from './text';

/*
 * A flashcard session: a character or word is shown, you pick its meaning or reading from four
 * answers. A card answered wrong comes back a few cards later until it is answered right or
 * the session ends (src/flashcards/queue.ts). Only the first answer counts for the results.
 */

/** A card's first answer, as it is saved, e.g. { id: "reading:hiragana:あ", passed: true }. */
export interface CardRate {
  id: string;
  passed: boolean;
}

let queue: Card[] = [];
let total = 0;
let done = 0; // cards answered right, so out of the queue
let firstAnswers = new Map<string, { card: Card; right: boolean }>();
let answered = false;
let lastRight = false;
let askFor: AskFor = 'reading';
let onFirstAnswer: (rate: CardRate) => void = () => {};
let onEnd: (results: SessionResult[]) => void = () => {};

const options = byId('card-options');
const verdict = byId('card-verdict');
const info = byId('card-info');
const nextButton = byId<HTMLButtonElement>('card-next');

const currentCard = (): Card => queue[0] as Card;

/** What is worth knowing after answering, besides the answer itself. */
function infoHtml(card: Card): string {
  const { item } = card;
  const word = item.word;
  if (word) return `<span lang="ja">${escapeHtml(word.kana)}</span> · ${escapeHtml(word.meaning)}`;
  if (item.script === 'kanji') {
    // All its readings, not only the main ones the answers show.
    const readings = readingsText(item.onReadings ?? [], item.kunReadings ?? []);
    return `${escapeHtml(item.prompt)}<br><span lang="ja">${escapeHtml(readings)}</span>`;
  }
  const alike = lookAlikes(card.face)
    .map(({ kana, romaji }) => `<span lang="ja">${escapeHtml(kana)}</span> ${escapeHtml(romaji)}`)
    .join(', ');
  return alike ? `${escapeHtml(TEXT.cards.looksLike)}: ${alike}` : '';
}

function showCard(): void {
  const card = currentCard();
  answered = false;
  const screen = byId('cards-screen');
  screen.dataset.script = card.item.script;
  byId('cards-script-label').textContent = scriptBadge(card.item);
  byId('cards-progress-text').textContent = cardProgressText(done, total);
  byId('cards-mode-text').textContent = TEXT.cards.mode[askFor];
  byId('cards-progress-fill').style.width = `${(done / total) * 100}%`;
  const face = byId('card-face');
  face.textContent = card.face;
  face.classList.toggle('word', [...card.face].length > 1);
  face.style.setProperty('--chars', String([...card.face].length));
  const isRepeat = firstAnswers.has(card.id);
  byId('card-question').innerHTML =
    escapeHtml(TEXT.cards.question[card.askFor]) +
    (isRepeat ? `<small>${escapeHtml(TEXT.cards.once)}</small>` : '');
  // Shuffled again for a repeat, so the right answer isn't remembered by its place.
  const choices = isRepeat ? shuffled(card.choices) : card.choices;
  // A kanji's readings ("ショク, ジキ · く(う), く(らう)") are too long for two columns.
  const isKanjiReading =
    card.item.script === 'kanji' && !card.item.word && card.askFor === 'reading';
  options.classList.toggle('long', isKanjiReading);
  options.innerHTML = choices
    .map(
      (choice, index) =>
        `<button class="card-option" data-choice="${escapeHtml(choice)}"><kbd>${index + 1}</kbd><span>${escapeHtml(choice)}</span></button>`,
    )
    .join('');
  verdict.textContent = '';
  verdict.className = 'card-verdict';
  info.hidden = true;
  nextButton.hidden = true;
}

function answer(choice: string): void {
  if (answered) return;
  answered = true;
  const card = currentCard();
  lastRight = choice === card.answer;
  if (!firstAnswers.has(card.id)) {
    firstAnswers.set(card.id, { card, right: lastRight });
    onFirstAnswer({ id: card.id, passed: lastRight });
  }
  options.querySelectorAll<HTMLElement>('.card-option').forEach((button) => {
    const value = button.dataset.choice;
    button.classList.toggle('right', value === card.answer);
    button.classList.toggle('wrong', value === choice && !lastRight);
    button.classList.toggle('faded', value !== card.answer && value !== choice);
  });
  verdict.textContent = cardVerdictText(lastRight, card.face, card.answer);
  verdict.className = `card-verdict ${lastRight ? 'right' : 'wrong'}`;
  const details = infoHtml(card);
  info.innerHTML = details;
  info.hidden = !details;
  nextButton.hidden = false;
  nextButton.focus();
}

function finish(): void {
  const answers = [...firstAnswers.values()];
  onEnd(
    answers.map(({ card, right }) => ({
      item: card.item,
      result: {
        percent: right ? 100 : 0,
        passed: right,
        skipped: false,
        usedHint: false,
        markedCorrect: false,
      },
    })),
  );
}

function next(): void {
  if (!answered) return;
  if (lastRight) done++;
  queue = afterAnswer(queue, lastRight);
  if (queue.length) showCard();
  else finish();
}

function leave(): void {
  askConfirmation(TEXT.cards.leaveQuestion, TEXT.cards.end, finish);
}

/**
 * Starts flashcards for these items. `pool` lends the wrong answers: the more items, the better
 * the choice of plausible ones.
 */
export function startCards(
  items: readonly PracticeItem[],
  ask: AskFor,
  pool: readonly PracticeItem[],
): void {
  askFor = ask;
  queue = items.map((item) => buildCard(item, ask, [...items, ...pool]));
  total = queue.length;
  done = 0;
  firstAnswers = new Map();
  showScreen('cards-screen');
  showCard();
}

/** 1–4 answer; Enter or Space goes on once answered; Escape ends the session. */
export function handleCardsKey(event: KeyboardEvent): void {
  if (event.key === 'Escape') return leave();
  if (pressesFocusedButton(event)) return;
  const number = Number(event.key);
  if (Number.isInteger(number) && number >= 1 && number <= 4) {
    const button = options.querySelectorAll<HTMLElement>('.card-option')[number - 1];
    if (button?.dataset.choice !== undefined) answer(button.dataset.choice);
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    next();
  }
}

/** `whenFirstAnswer` gets each card's first answer at once, `whenEnded` all of them at the end. */
export function initCards(
  whenFirstAnswer: (rate: CardRate) => void,
  whenEnded: (results: SessionResult[]) => void,
): void {
  onFirstAnswer = whenFirstAnswer;
  onEnd = whenEnded;
  options.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('.card-option');
    if (button?.dataset.choice !== undefined) answer(button.dataset.choice);
  });
  nextButton.addEventListener('click', next);
  byId('end-cards-button').addEventListener('click', leave);
}
