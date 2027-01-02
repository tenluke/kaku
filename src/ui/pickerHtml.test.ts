import { describe, expect, it } from 'vitest';
import { kanaItems } from '../practice/items';
import type { PickerGroup } from '../practice/selection';
import { readSavedData } from '../storage/savedData';
import { pickerGroupHtml } from './pickerHtml';

// A name that would close the attribute and add an element, if it were not escaped. It fits in
// the 40 characters a list name may have, so it gets through an imported backup.
const HOSTILE = '"><img src=x onerror="alert(1)">';
const items = kanaItems('hiragana', 'basic').slice(0, 2);

describe('the character picker', () => {
  it('keeps a hostile list name as text: no element is made from it', () => {
    const group: PickerGroup = {
      key: `list:${HOSTILE}:${HOSTILE}`,
      title: { list: HOSTILE, sublist: HOSTILE },
      items,
    };
    const html = pickerGroupHtml(group, new Set());
    expect(html).not.toContain('<img');
    // The All / None buttons still carry the whole key, escaped, in one attribute.
    const keys = [...html.matchAll(/data-group="([^"]*)"/g)].map((match) => match[1]);
    expect(keys).toHaveLength(2);
    expect(keys[0]).toContain('&quot;&gt;&lt;img');
  });

  it('gets such a name from saved data unchanged, so the picker has to escape it', () => {
    const saved = {
      version: 2,
      lists: [{ name: HOSTILE, sublists: [{ name: 'a', itemIds: ['hiragana:あ'] }] }],
    };
    const { data } = readSavedData(JSON.stringify(saved));
    expect(data.lists[0]?.name).toBe(HOSTILE);
  });
});
