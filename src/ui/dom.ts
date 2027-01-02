// Small helpers for working with the page.

/** The element with this id. Throws early if index.html and the code disagree. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

const fadeTimers = new WeakMap<HTMLElement, number>();
const SHOW_MESSAGE_MS = 4000;

/**
 * Shows a short confirmation (like "Saved …") that fades away after a few seconds, so it
 * doesn't stay around after it stops being news. `afterFade` can put back a lasting text.
 */
export function flashMessage(element: HTMLElement, text: string, afterFade?: () => void): void {
  window.clearTimeout(fadeTimers.get(element));
  element.classList.remove('faded');
  element.textContent = text;
  const timer = window.setTimeout(() => {
    element.classList.add('faded');
    // Wait for the fade (style.css) to finish before removing the text.
    fadeTimers.set(
      element,
      window.setTimeout(() => {
        element.textContent = '';
        element.classList.remove('faded');
        afterFade?.();
      }, 600),
    );
  }, SHOW_MESSAGE_MS);
  fadeTimers.set(element, timer);
}

/** Lights a button up for a moment (style.css), also when it is pressed again quickly. */
export function flashPress(button: HTMLElement): void {
  button.classList.remove('pressed');
  void button.offsetWidth; // makes the browser notice, so the animation starts over
  button.classList.add('pressed');
}

/** Shows a message that stays (and stops any fade in progress). */
export function showLastingMessage(element: HTMLElement, text: string): void {
  window.clearTimeout(fadeTimers.get(element));
  element.classList.remove('faded');
  element.textContent = text;
}

/** Makes text safe to put inside HTML, so data can never turn into markup. */
export const escapeHtml = (text: string): string =>
  text.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ] as string,
  );

/**
 * True for Enter on a focused button: the browser presses that button, so a screen's own Enter
 * shortcut must not run as well. (Buttons lose focus after a click, so the focus is only on one
 * after moving there with Tab, or when the app put it there.)
 */
export const pressesFocusedButton = (event: Pick<KeyboardEvent, 'key' | 'target'>): boolean =>
  event.key === 'Enter' && Boolean((event.target as Element | null)?.closest?.('button'));

/**
 * Sets the CSS variable --i from each `data-i` inside `container` (tiles use it to roll out
 * one after another). Done from code, not as a style="…" attribute in the HTML, because the
 * Content-Security-Policy (scripts/csp.ts) blocks style attributes written into the page.
 */
export function applyTileIndexes(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>('[data-i]').forEach((element) => {
    element.style.setProperty('--i', element.dataset.i ?? '0');
  });
}
