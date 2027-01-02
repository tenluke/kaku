import { TEXT } from './text';
import { byId } from './dom';

// An in-page confirmation box (the browser's own confirm/alert are blocked in some views).
// Without `onConfirm` it is a plain notice with a single button.
//
// A question opens with no button focused, so an Enter pressed by accident or a moment too late
// deletes nothing. Tab reaches the buttons (Cancel first), and Enter presses the focused one.

const overlay = byId('confirm-overlay');
const box = byId('confirm-box');
const okButton = byId<HTMLButtonElement>('confirm-ok');
const cancelButton = byId<HTMLButtonElement>('confirm-cancel');
const input = byId<HTMLInputElement>('confirm-input');

export const isDialogOpen = (): boolean => !overlay.hidden;

export function askConfirmation(
  question: string,
  confirmLabel: string,
  onConfirm?: () => void,
): void {
  input.hidden = true;
  byId('confirm-text').textContent = question;
  okButton.textContent = confirmLabel;
  cancelButton.textContent = TEXT.cancel;
  cancelButton.hidden = !onConfirm;
  const close = () => (overlay.hidden = true);
  okButton.onclick = () => {
    close();
    onConfirm?.();
  };
  cancelButton.onclick = close;
  overlay.hidden = false;
  if (onConfirm) box.focus();
  else okButton.focus();
}

/** Asks for a short text, e.g. a new name; `onConfirm` gets what was typed. */
export function askForText(
  question: string,
  confirmLabel: string,
  initialText: string,
  onConfirm: (text: string) => void,
): void {
  askConfirmation(question, confirmLabel, () => onConfirm(input.value));
  input.hidden = false;
  input.value = initialText;
  input.focus();
  input.select();
}

/** Escape cancels a question, or acknowledges a notice. */
function closeWithEscape(): void {
  if (cancelButton.hidden) okButton.click();
  else cancelButton.click();
}

/** Tab stays inside the box: the page behind it can't be used while it is open. */
function moveFocus(event: KeyboardEvent): void {
  event.preventDefault();
  const stops = [input, cancelButton, okButton].filter((element) => !element.hidden);
  const current = stops.findIndex((element) => element === document.activeElement);
  const first = event.shiftKey ? stops.length - 1 : 0;
  const step = event.shiftKey ? stops.length - 1 : 1;
  stops[current < 0 ? first : (current + step) % stops.length]?.focus();
}

/** The keys of an open box. Enter on a button isn't handled here: the browser presses it. */
export function handleDialogKey(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeWithEscape();
  else if (event.key === 'Tab') moveFocus(event);
  else if (event.key === 'Enter') {
    // A held-down Enter, for example from the button that opened the box, answers nothing.
    if (event.repeat) event.preventDefault();
    // After typing a name, Enter saves it, as in any form.
    else if (event.target === input) okButton.click();
  }
}
