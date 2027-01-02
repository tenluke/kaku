/*
 * Which finger, pen or mouse may draw. One stroke follows one pointer: a second finger or the
 * side of the hand must not add its own points to the line.
 */

export interface DrawingPointer {
  pointerId: number;
  pointerType: string;
}

/**
 * What a new press on the drawing area does. `active` is the pointer that is drawing now.
 * - A pen takes over from a touch: that is the hand resting on the screen before the pen lands.
 * - The same pointer pressing again means its release was missed (for example outside the
 *   window): a new stroke starts, or the two would be joined by a line.
 * - Only the main mouse button draws; the right one is for the browser's menu.
 */
export function pressAction(
  active: DrawingPointer | null,
  pressed: DrawingPointer & { button: number },
): 'draw' | 'takeOver' | 'ignore' {
  if (pressed.pointerType === 'mouse' && pressed.button !== 0) return 'ignore';
  if (!active || active.pointerId === pressed.pointerId) return 'draw';
  return pressed.pointerType === 'pen' && active.pointerType === 'touch' ? 'takeOver' : 'ignore';
}
