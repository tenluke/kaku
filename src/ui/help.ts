import { byId, escapeHtml } from './dom';
import { TEXT } from './text';

/*
 * The box that explains every setting of the setup page, opened with its "?" button. The texts
 * are TEXT.help in text.ts: a new setting adds its own section there.
 */

const overlay = byId('help-overlay');
const closeButton = byId<HTMLButtonElement>('help-close');
const openButton = byId<HTMLButtonElement>('open-help');

export const isHelpOpen = (): boolean => !overlay.hidden;

function openHelp(): void {
  overlay.hidden = false;
  byId('help-title').focus(); // the top: focusing Close would scroll past the text
}

export function closeHelp(): void {
  overlay.hidden = true;
  openButton.focus(); // back to where the keyboard was
}

export function initHelp(): void {
  byId('help-title').textContent = TEXT.help.title;
  byId('help-text').innerHTML = TEXT.help.sections
    .map(
      ({ title, lines }) =>
        `<h3>${escapeHtml(title)}</h3><ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`,
    )
    .join('');
  openButton.addEventListener('click', openHelp);
  closeButton.addEventListener('click', closeHelp);
  // A click beside the box closes it too.
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeHelp();
  });
}
