// A 60% (GH60) layout. Each key: [label, units, KeyboardEvent.code, isModifier]
// Rows are laid out left-to-right; widths accumulate to 15u.

const M = true

export const ROWS = [
  [
    ['Esc', 1, 'Escape', M],
    ['1', 1, 'Digit1'],
    ['2', 1, 'Digit2'],
    ['3', 1, 'Digit3'],
    ['4', 1, 'Digit4'],
    ['5', 1, 'Digit5'],
    ['6', 1, 'Digit6'],
    ['7', 1, 'Digit7'],
    ['8', 1, 'Digit8'],
    ['9', 1, 'Digit9'],
    ['0', 1, 'Digit0'],
    ['-', 1, 'Minus'],
    ['=', 1, 'Equal'],
    ['Bksp', 2, 'Backspace', M],
  ],
  [
    ['Tab', 1.5, 'Tab', M],
    ['Q', 1, 'KeyQ'],
    ['W', 1, 'KeyW'],
    ['E', 1, 'KeyE'],
    ['R', 1, 'KeyR'],
    ['T', 1, 'KeyT'],
    ['Y', 1, 'KeyY'],
    ['U', 1, 'KeyU'],
    ['I', 1, 'KeyI'],
    ['O', 1, 'KeyO'],
    ['P', 1, 'KeyP'],
    ['[', 1, 'BracketLeft'],
    [']', 1, 'BracketRight'],
    ['\\', 1.5, 'Backslash', M],
  ],
  [
    ['Caps', 1.75, 'CapsLock', M],
    ['A', 1, 'KeyA'],
    ['S', 1, 'KeyS'],
    ['D', 1, 'KeyD'],
    ['F', 1, 'KeyF'],
    ['G', 1, 'KeyG'],
    ['H', 1, 'KeyH'],
    ['J', 1, 'KeyJ'],
    ['K', 1, 'KeyK'],
    ['L', 1, 'KeyL'],
    [';', 1, 'Semicolon'],
    ["'", 1, 'Quote'],
    ['Enter', 2.25, 'Enter', M],
  ],
  [
    ['Shift', 2.25, 'ShiftLeft', M],
    ['Z', 1, 'KeyZ'],
    ['X', 1, 'KeyX'],
    ['C', 1, 'KeyC'],
    ['V', 1, 'KeyV'],
    ['B', 1, 'KeyB'],
    ['N', 1, 'KeyN'],
    ['M', 1, 'KeyM'],
    [',', 1, 'Comma'],
    ['.', 1, 'Period'],
    ['/', 1, 'Slash'],
    ['Shift', 2.75, 'ShiftRight', M],
  ],
  [
    ['Ctrl', 1.25, 'ControlLeft', M],
    ['Cmd', 1.25, 'MetaLeft', M],
    ['Alt', 1.25, 'AltLeft', M],
    ['', 6.25, 'Space'],
    ['Alt', 1.25, 'AltRight', M],
    ['Fn', 1.25, 'Fn', M],
    ['Menu', 1.25, 'ContextMenu', M],
    ['Ctrl', 1.25, 'ControlRight', M],
  ],
]

export const ROW_WIDTH = 15
export const ROW_COUNT = ROWS.length

/** Flattened keys with world-space x/z offsets baked in. */
export const KEYS = ROWS.flatMap((row, r) => {
  let cursor = 0
  return row.map(([label, units, code, mod]) => {
    const x = cursor + units / 2 - ROW_WIDTH / 2
    cursor += units
    return {
      id: `${r}-${code}`,
      label,
      units,
      code,
      mod: !!mod,
      row: r,
      x,
      z: r - (ROW_COUNT - 1) / 2,
    }
  })
})

export const KEY_BY_CODE = new Map(KEYS.map((k) => [k.code, k]))
