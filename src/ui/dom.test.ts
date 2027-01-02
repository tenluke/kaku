import { describe, expect, it } from 'vitest';
import { escapeHtml, pressesFocusedButton } from './dom';

describe('escapeHtml', () => {
  it('escapes every character that could start markup', () => {
    expect(escapeHtml(`<img src=x onerror="a('b')"> & co`)).toBe(
      '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt; &amp; co',
    );
  });
});

describe('pressesFocusedButton', () => {
  const inside = { closest: () => ({}) } as unknown as Element;
  const outside = { closest: () => null } as unknown as Element;

  it('leaves Enter on a focused button to the browser', () => {
    expect(pressesFocusedButton({ key: 'Enter', target: inside })).toBe(true);
  });

  it('keeps Enter elsewhere, and Space everywhere, as shortcuts', () => {
    expect(pressesFocusedButton({ key: 'Enter', target: outside })).toBe(false);
    expect(pressesFocusedButton({ key: 'Enter', target: null })).toBe(false);
    expect(pressesFocusedButton({ key: ' ', target: inside })).toBe(false);
  });
});
