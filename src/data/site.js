// Everything the client is likely to change lives in this file.

export const INSTAGRAM = 'https://www.instagram.com/sugandhalondon'

// International format, digits only, e.g. '447700900123'.
// While this is empty, every Enquire button opens an Instagram message instead.
export const WHATSAPP = ''

// Shown on the Contact page once filled in. Leave empty to hide.
export const EMAIL = ''
export const PHONE = ''
export const ADDRESS = ''

// About us page. Put each photo in public/, then add a line such as:
// { name: 'Full name', role: 'Founder', photo: '/team-name.webp' },
// While the list is empty, sample cards show on localhost only and the published site hides the section.
export const TEAM = []

export const CUSTOMISED_PAGE = '/customised/'
export const PRODUCTS_PAGE = '/products/'

export const MENU = [
  { label: 'Home', href: '/' },
  { label: 'About us', href: '/about/' },
  { label: 'Products', href: PRODUCTS_PAGE },
  { label: 'Contact', href: '/contact/' },
]

export function enquireUrl(perfume) {
  if (!WHATSAPP) return 'https://ig.me/m/sugandhalondon'
  const text = perfume
    ? `Hello, I would like to know more about ${perfume}.`
    : 'Hello, I would like to know more about your perfumes.'
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`
}

// Used on the 3D label and beside each name. Confirm with the client:
// some of their posts say "Eau de Parfum".
export const CONCENTRATION = 'Extrait de Parfum'

// `glow` tints the light behind the bottle and along its edges.
export const PERFUMES = [
  {
    id: 'amara',
    name: 'Amara',
    glow: '#A9BC86',
    notes: [
      { stage: 'Top', items: ['Pineapple', 'Bergamot', 'Black currant', 'Apple'] },
      { stage: 'Heart', items: ['Birch', 'Patchouli', 'Jasmine'] },
      { stage: 'Base', items: ['Musk', 'Oakmoss', 'Ambergris'] },
    ],
  },
  {
    id: 'veda',
    name: 'Veda',
    glow: '#E8B34A',
    notes: [
      { stage: 'Top', items: ['Bergamot', 'Lemon', 'Lavender'] },
      { stage: 'Heart', items: ['Honey', 'Cinnamon', 'Jasmine sambac'] },
      { stage: 'Base', items: ['Tobacco leaf', 'Tonka bean', 'Vanilla'] },
    ],
  },
  {
    id: 'aranya',
    name: 'Aranya',
    glow: '#E08A9E',
    // TODO: the heart and base notes were cut off in the screenshot.
    // Add them here in the same shape as the two above.
    notes: [
      { stage: 'Top', items: ['Almond', 'Coffee'] },
      { stage: 'Top', items: ['Jasmine Sambac', 'Tuberose'] },
      { stage: 'Top', items: ['Tonka bean', 'Cocoa'] },
    ],
  },
]
