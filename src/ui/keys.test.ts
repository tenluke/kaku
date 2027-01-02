import { describe, expect, it } from 'vitest';
import { hasModifier, isConvertingText } from './keys';

describe('isConvertingText', () => {
  it('is true for the Enter that accepts a conversion, also the way Safari reports it', () => {
    expect(isConvertingText({ isComposing: true, keyCode: 13 })).toBe(true);
    expect(isConvertingText({ isComposing: false, keyCode: 229 })).toBe(true);
  });

  it('is false for a normal Enter', () => {
    expect(isConvertingText({ isComposing: false, keyCode: 13 })).toBe(false);
  });
});

describe('hasModifier', () => {
  const plain = { ctrlKey: false, altKey: false, metaKey: false };

  it('is true with Ctrl, Alt or Cmd held, and false without', () => {
    expect(hasModifier({ ...plain, ctrlKey: true })).toBe(true);
    expect(hasModifier({ ...plain, altKey: true })).toBe(true);
    expect(hasModifier({ ...plain, metaKey: true })).toBe(true);
    expect(hasModifier(plain)).toBe(false);
  });
});
