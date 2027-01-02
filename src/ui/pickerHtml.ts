import type { PracticeItem } from '../practice/items';
import type { PickerGroup } from '../practice/selection';
import { escapeHtml } from './dom';
import { pickerGroupTitle, TEXT } from './text';

/*
 * The HTML of the character picker, built without touching the page so it can be tested.
 * Everything from saved data is escaped: list names come from the user or from an imported
 * backup file, and the group key of a saved list contains them (`list:<main>:<sublist>`).
 */

/** One button of the character picker; a pressed button means the character is practised. */
export function pickerTile(item: PracticeItem, isOn: boolean): string {
  return `<button class="tl${isOn ? '' : ' off'}" data-item="${escapeHtml(item.id)}" aria-pressed="${isOn}"><b>${escapeHtml(item.characters.join(''))}</b><small>${escapeHtml(item.prompt)}</small></button>`;
}

/** One group of the picker: its title, how many are chosen, All / None, and its tiles. */
export function pickerGroupHtml(group: PickerGroup, excluded: ReadonlySet<string>): string {
  const tilesOf = (items: readonly PracticeItem[]) =>
    items.map((item) => pickerTile(item, !excluded.has(item.id))).join('');
  const chosen = group.items.filter((item) => !excluded.has(item.id)).length;
  // Kana: one block per row of the kana table; the blocks sit side by side when there is
  // room (see .kana-rows in style.css). Kanji: one grid that fills every line.
  const tiles = group.rows
    ? `<div class="kana-rows">${group.rows.map((row) => `<div class="kana-row">${tilesOf(row)}</div>`).join('')}</div>`
    : `<div class="tiles">${tilesOf(group.items)}</div>`;
  const key = escapeHtml(group.key);
  return `<div class="pg"><div class="ph"><b>${escapeHtml(pickerGroupTitle(group))}</b><span>${chosen} / ${group.items.length}</span><button class="c sm" data-group="${key}" data-include="1">${TEXT.all}</button><button class="c sm" data-group="${key}" data-include="0">${TEXT.none}</button></div>${tiles}</div>`;
}
