import { byId, escapeHtml } from './dom';
import { TEXT } from './text';

/*
 * The box that explains a page, opened with the "?" button on it. The texts are in text.ts:
 * TEXT.help for the setup page (a new setting adds its own section there) and TEXT.progressHelp.
 */

interface HelpText {
  title: string;
  sections: readonly { title: string; lines: readonly string[] }[];
}

const overlay = byId('help-overlay');
let openedWith: HTMLElement | null = null;

export const isHelpOpen = (): boolean => !overlay.hidden;

function openHelp(button: HTMLElement, help: HelpText, showsColours: boolean): void {
  byId('help-title').textContent = help.title;
  byId('help-text').innerHTML = help.sections
    .map(
      ({ title, lines }) =>
        `<h3>${escapeHtml(title)}</h3><ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`,
    )
    .join('');
  byId('help-legend').hidden = !showsColours;
  openedWith = button;
  overlay.hidden = false;
  byId('help-title').focus(); // the top: focusing Close would scroll past the text
}

export function closeHelp(): void {
  overlay.hidden = true;
  openedWith?.focus(); // back to where the keyboard was
}

export function initHelp(): void {
  const setupButton = byId('open-help');
  const progressButton = byId('open-progress-help');
  setupButton.addEventListener('click', () => openHelp(setupButton, TEXT.help, false));
  progressButton.addEventListener('click', () => openHelp(progressButton, TEXT.progressHelp, true));
  byId('help-close').addEventListener('click', closeHelp);
  // A click beside the box closes it too.
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeHelp();
  });
}
