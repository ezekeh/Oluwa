// Boxes that ask for a number only take numbers: letters typed or pasted in are dropped at once.
//  • 'phone' (WhatsApp numbers): digits and spaces, and a + only at the very start
//    (0803 123 4567, +234 803 123 4567, +44 7700 900123 all still work)
//  • 'digits' (copies, how many people, ages): digits only
// The server checks every answer again (lib/forms.js), so this is about comfort, not safety.

const FILTERS = {
  phone: (v) => String(v ?? '').replace(/[^\d+ ]/g, '').replace(/^ +/, '').replace(/(?!^)\+/g, ''),
  digits: (v) => String(v ?? '').replace(/\D/g, ''),
}
const NOT_ALLOWED = { phone: /[^\d+ ]/, digits: /\D/ }

/** The value with anything that isn't allowed taken out. */
export const keepNumber = (kind, value) => FILTERS[kind](value)

// Cleans the box in place, keeping the cursor where the person was typing.
function clean(input, filter) {
  const before = input.value
  const after = filter(before)
  if (after === before) return
  const at = input.selectionStart
  input.value = after
  if (at != null && input === document.activeElement) {
    const caret = filter(before.slice(0, at)).length
    try { input.setSelectionRange(caret, caret) } catch {}
  }
}

/**
 * Props for an <input>: a letter never appears when typed, and anything that still gets in
 * (pasting, autofill) is cleaned straight away.
 *   <input type="tel" {...numberOnly('phone')} />
 */
export function numberOnly(kind) {
  return {
    // One key at a time: refuse a letter. Pasted text gets through and is cleaned below,
    // so "(0803) 123-4567" still pastes in as "0803 1234567".
    onBeforeInput: (e) => {
      if (e.data?.length === 1 && NOT_ALLOWED[kind].test(e.data)) e.preventDefault()
    },
    onInput: (e) => clean(e.currentTarget, FILTERS[kind]),
  }
}
