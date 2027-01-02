import { describe, expect, it } from 'vitest';
import { pressAction } from './pointers';

const finger = { pointerId: 1, pointerType: 'touch', button: 0 };
const secondFinger = { pointerId: 2, pointerType: 'touch', button: 0 };
const pen = { pointerId: 3, pointerType: 'pen', button: 0 };
const mouse = { pointerId: 4, pointerType: 'mouse', button: 0 };

describe('pressAction', () => {
  it('draws with a finger, a pen or the main mouse button', () => {
    expect(pressAction(null, finger)).toBe('draw');
    expect(pressAction(null, pen)).toBe('draw');
    expect(pressAction(null, mouse)).toBe('draw');
  });

  it('ignores a second finger, and a hand that touches while the pen draws', () => {
    expect(pressAction(finger, secondFinger)).toBe('ignore');
    expect(pressAction(pen, finger)).toBe('ignore');
  });

  it('lets a pen take over from the hand that was already resting there', () => {
    expect(pressAction(finger, pen)).toBe('takeOver');
  });

  it('starts a new stroke when the same pointer presses again: its release was missed', () => {
    expect(pressAction(mouse, mouse)).toBe('draw');
  });

  it('ignores the other mouse buttons', () => {
    expect(pressAction(null, { ...mouse, button: 2 })).toBe('ignore');
  });
});
