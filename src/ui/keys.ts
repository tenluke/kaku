/* What a key press means, apart from which key it is. Used by every keyboard shortcut. */

/** The key code browsers give to keys that a Japanese (or other) input method is handling. */
const INPUT_METHOD_KEY = 229;

/**
 * True while text is still being converted, for example にほん to 日本: Enter then accepts the
 * conversion, and must not also save the name. Safari says so only with the old `keyCode`.
 */
export const isConvertingText = (event: Pick<KeyboardEvent, 'isComposing' | 'keyCode'>): boolean =>
  event.isComposing || event.keyCode === INPUT_METHOD_KEY;

/** True for a browser or system shortcut such as Ctrl+2 or Cmd+H, which isn't meant for the app. */
export const hasModifier = (
  event: Pick<KeyboardEvent, 'ctrlKey' | 'altKey' | 'metaKey'>,
): boolean => event.ctrlKey || event.altKey || event.metaKey;
