// Every button in the editor has a "Goes to" dropdown. This is that list.
// The website and the editor both read it, so they always agree.
export const DESTINATIONS = [
  { title: 'Home', value: '/' },
  { title: 'About', value: '/about' },
  { title: 'About → My story', value: '/about#story' },
  { title: 'About → Experience & expertise', value: '/about#experience' },
  { title: 'About → What I believe', value: '/about#beliefs' },
  { title: 'About → Impact & foundation', value: '/about#impact' },
  { title: 'Shop Books', value: '/books' },
  { title: 'Shop Books → Inside the new book', value: '/books#inside' },
  { title: 'Shop Books → All books', value: '/books#shop' },
  { title: 'Shop Books → Order form', value: '/books#order' },
  { title: 'Shop Books → Bulk orders', value: '/books#bulk' },
  { title: 'Coaching', value: '/coaching' },
  { title: 'Coaching → 365-day mentorship', value: '/coaching#mentorship' },
  { title: 'Coaching → Parent counselling', value: '/coaching#parents' },
  { title: 'Coaching → Schools & organisations', value: '/coaching#schools' },
  { title: 'Coaching → Application form', value: '/coaching#apply' },
  { title: 'Events', value: '/events' },
  { title: 'Events → Purpose Conference', value: '/events#purpose-conference' },
  { title: 'Events → Highlights', value: '/events#highlights' },
  { title: 'Events → Register interest form', value: '/events#register' },
  { title: 'Events → Speaking', value: '/events#speaking' },
  { title: 'Events → Speaking invitation form', value: '/events#invite' },
  { title: 'Speaking', value: '/speaking' },
  { title: 'Speaking → Keynote topics', value: '/speaking#topics' },
  { title: 'Speaking → Videos', value: '/speaking#videos' },
  { title: 'Speaking → Booking form', value: '/speaking#invite' },
  { title: 'Purpose Conference', value: '/purpose-conference' },
  { title: 'Impact', value: '/impact' },
  { title: 'Partnerships', value: '/partnership' },
  { title: 'Work with me', value: '/work-with-me' },
  { title: 'Media & press', value: '/media' },
  { title: 'Blog', value: '/blog' },
  { title: 'Contact page (message form)', value: '/contact' },
  { title: 'Privacy Policy', value: '/privacy' },
  { title: 'Send Oluwatosin an email', value: 'email' },
  { title: 'Open a WhatsApp chat with Oluwatosin', value: 'whatsapp' },
  { title: 'Another page or web address (type it below)', value: 'custom' },
]

export const mailto = (email, subject) =>
  'mailto:' + email + (subject ? '?subject=' + encodeURIComponent(subject) : '')

export const whatsappLink = (number, text) =>
  'https://wa.me/' + String(number || '').replace(/\D/g, '') + (text ? '?text=' + encodeURIComponent(text) : '')

// Turns a button from the editor into a real address.
// `contact` is { email, whatsapp } from Site settings.
export function hrefOf(link, contact = {}) {
  if (!link) return null
  switch (link.to) {
    case 'email':
      return contact.email ? mailto(contact.email, link.message) : null
    case 'whatsapp':
      return contact.whatsapp ? whatsappLink(contact.whatsapp, link.message) : null
    case 'custom':
      return link.url || null
    default:
      return link.to || null
  }
}
