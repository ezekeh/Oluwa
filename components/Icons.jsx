// Small line icons used around the site.
const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const ArrowRight = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.4" {...stroke}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)
export const ArrowDown = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.4" {...stroke}><path d="M12 5v14M6 13l6 6 6-6" /></svg>
)
export const ChevronDown = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.4" {...stroke}><path d="m6 9 6 6 6-6" /></svg>
)
export const ChevronRight = ({ width = 2.4 }) => (
  <svg viewBox="0 0 24 24" strokeWidth={width} {...stroke}><path d="m9 6 6 6-6 6" /></svg>
)
export const ChevronLeft = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.4" {...stroke}><path d="m15 6-6 6 6 6" /></svg>
)
export const Burger = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...stroke}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
)
export const Close = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.2" {...stroke}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const Play = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
  </svg>
)
export const Mail = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></svg>
)
export const WhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
  </svg>
)

// Icons the editor can choose for "Quick facts" and "What she offers".
const pick = {
  pin: (
    <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>
  ),
  heart: <path d="M12 20.5s-8-4.6-8-10.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 3.1c0 5.8-8 10.4-8 10.4Z" />,
  cap: (
    <><path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11v5c3 2.5 9 2.5 12 0v-5" /></>
  ),
  book: (
    <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" /></>
  ),
  mic: (
    <><rect x="9" y="2.5" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" /></>
  ),
  people: (
    <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17.5" cy="9" r="2.5" /><path d="M15.5 14.4c.6-.2 1.3-.4 2-.4 2.5 0 4.5 2 4.5 4.5" /></>
  ),
}
export const PickIcon = ({ name, width = 1.8 }) => (
  <svg viewBox="0 0 24 24" strokeWidth={width} {...stroke}>{pick[name] || pick.heart}</svg>
)

export const SOCIAL_ICONS = {
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4 1.9-4 4.5V11H7v4h3v7h4v-7h3l1-4h-4V8.8c0-.5.3-.8 1-.8Z" /></svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" /></svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3c.4 2.4 1.9 4 4.5 4.2v3.3c-1.7 0-3.2-.5-4.5-1.4v6.6a6.2 6.2 0 1 1-6.2-6.2c.3 0 .7 0 1 .1v3.4a2.9 2.9 0 1 0 2 2.7V3h3.2Z" /></svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 8.2c-.2-1.6-1-2.7-2.6-2.9C17 5 12 5 12 5s-5 0-7.4.3C3 5.5 2.2 6.6 2 8.2 1.8 9.4 1.8 12 1.8 12s0 2.6.2 3.8c.2 1.6 1 2.7 2.6 2.9C7 19 12 19 12 19s5 0 7.4-.3c1.6-.2 2.4-1.3 2.6-2.9.2-1.2.2-3.8.2-3.8s0-2.6-.2-3.8ZM10 15V9l5.2 3L10 15Z" /></svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 8.5h-3V20h3V8.5ZM5 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM20.5 13.4c0-3-1.6-5.1-4.4-5.1-1.5 0-2.6.8-3.1 1.6V8.5H10V20h3v-6.1c0-1.5.7-2.6 2.1-2.6s2.1 1 2.1 2.6V20h3.3v-6.6Z" /></svg>
  ),
}
