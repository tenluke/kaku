/*
 * The switches with a few choices next to each other (Write | Flashcards). The red marker of the
 * chosen one is a shape of its own behind the buttons (style.css), so it can slide to another
 * choice. Here it is told where the chosen button is and how wide.
 */

function placeMarker(segment: HTMLElement, slide: boolean): void {
  const chosen = segment.querySelector<HTMLElement>('.c.on');
  if (!chosen || !chosen.offsetWidth) return; // on a screen that isn't shown: placed once it is
  const wasPlaced = segment.style.getPropertyValue('--marker-width') !== '';
  segment.classList.toggle('sliding', slide && wasPlaced);
  segment.style.setProperty('--marker-left', `${chosen.offsetLeft}px`);
  segment.style.setProperty('--marker-width', `${chosen.offsetWidth}px`);
}

export function initSegments(): void {
  document.querySelectorAll<HTMLElement>('.seg').forEach((segment) => {
    // Another choice was made, wherever in the app that happened: slide there.
    new MutationObserver(() => placeMarker(segment, true)).observe(segment, {
      attributeFilter: ['aria-pressed'],
      subtree: true,
    });
    // Shown for the first time, or its size changed: put it there without sliding.
    new ResizeObserver(() => placeMarker(segment, false)).observe(segment);
  });
}
