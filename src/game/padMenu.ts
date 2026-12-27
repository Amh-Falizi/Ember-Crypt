import type { LocalMenuInputFrame } from './localInput';

/** Dialogs marked with this attribute have their own arrow-key navigation. */
const KEY_DRIVEN = '[data-pad-keys]';

function pressKey(code: 'ArrowLeft' | 'ArrowRight' | 'Enter' | 'Escape'): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: code, code, cancelable: true }));
}

function getMenuButtons(scope: ParentNode): HTMLButtonElement[] {
  return Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).filter(
    (b) => !b.disabled && b.tabIndex >= 0 && b.getClientRects().length > 0
  );
}

/**
 * Drives the React menus from a gamepad: directions move focus between the buttons
 * of the topmost dialog, confirm presses the focused one, cancel acts as Escape.
 */
export function handlePadMenuInput(input: LocalMenuInputFrame): void {
  const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"]');
  const scope: HTMLElement = dialogs[dialogs.length - 1] ?? document.body;
  const back = input.left || input.up;
  const forward = input.right || input.down;

  if (input.cancel) {
    pressKey('Escape');
    return;
  }

  if (scope.matches(KEY_DRIVEN)) {
    if (input.confirm) pressKey('Enter');
    else if (back) pressKey('ArrowLeft');
    else if (forward) pressKey('ArrowRight');
    return;
  }

  const buttons = getMenuButtons(scope);
  const current = buttons.indexOf(document.activeElement as HTMLButtonElement);

  if (input.confirm) {
    const form = scope.querySelector('form');
    if (current >= 0) buttons[current].click();
    else if (form) form.requestSubmit(); // High-score entry: save before anything else
    else pressKey('Enter');
    return;
  }

  if ((back || forward) && buttons.length > 0) {
    const step = forward ? 1 : -1;
    const start = current < 0 && back ? 0 : current;
    const next = buttons[(start + step + buttons.length) % buttons.length];
    next.focus({ focusVisible: true } as FocusOptions);
  }
}
