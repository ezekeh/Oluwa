// Built-in wording for sections added in the December 2026 revision.
// A page shows these only while the matching field in the editor is empty, so the site
// is never blank; anything typed in the editor replaces them.
// scripts/content-update.mjs copies the same text into the editor once, so it can be changed there.

/** Home → "How can I help you?": the three core commercial pathways visitors come for. */
export const HOME_PATHS = {
  eyebrow: 'Start here',
  title: 'Three ways we can work together',
  cards: [
    {
      _key: 'products',
      who: '01 · Educational Products',
      title: 'Books & growth tools for teens and parents',
      text: 'Practical books and trackers — including The Building Blocks for Teens, The Focus Tracker, and Before You Hand Over the Phone — built for homes and schools.',
      link: { label: 'Explore books & resources', to: '/books' },
    },
    {
      _key: 'mentorship',
      who: '02 · Mentorship',
      title: '365-day structured teen mentorship & parent coaching',
      text: 'A full-year guided programme helping teenagers grow in identity, confidence, and wise habits — alongside practical counselling and support for parents.',
      link: { label: 'Explore mentorship', to: '/coaching' },
    },
    {
      _key: 'speaking',
      who: '03 · Speaking Engagements',
      title: 'Keynotes, school assemblies & parent forums',
      text: 'High-impact, faith-rooted sessions for secondary schools, churches, conferences, and organisations looking to equip young people with clarity and purpose.',
      link: { label: 'Book Oluwatosin to speak', to: '/speaking' },
    },
  ],
}

/** Home → "Meet Oluwatosin": her experience at a glance. */
export const HOME_EXPERTISE = [
  'Former teacher, counsellor & Vice Principal',
  'Teen & youth development coach',
  'Speaker to young people & parents',
  'Founder, Pure & Sane Impact Foundation',
  'Author of books for teenagers',
  'Focus: identity, self-esteem & purpose',
]

/** About → "Experience & expertise". */
export const ABOUT_EXPERIENCE = {
  eyebrow: 'Experience & expertise',
  title: 'The work behind the passion',
  items: [
    {
      _key: 'education',
      icon: 'cap',
      title: 'Teacher, counsellor & Vice Principal',
      text: 'Years in the classroom, the counselling office and school leadership taught her how teenagers think, struggle and grow.',
    },
    {
      _key: 'coaching',
      icon: 'heart',
      title: 'Teen & youth development coach',
      text: 'She mentors teenagers through a personal, structured programme and guides parents through the teenage years.',
    },
    {
      _key: 'speaking',
      icon: 'mic',
      title: 'Speaker to young people & parents',
      text: 'She speaks in schools, churches and conferences, with practical sessions for students and for the parents raising them.',
    },
    {
      _key: 'foundation',
      icon: 'people',
      title: 'Pure & Sane Impact Foundation',
      text: 'Through the foundation she takes purpose-development programmes to secondary schools and communities across Nigeria.',
    },
    {
      _key: 'author',
      icon: 'book',
      title: 'Author & educational resources',
      text: 'Her books and resources give teenagers and parents tools they can keep using long after a session ends.',
    },
    {
      _key: 'approach',
      icon: 'pin',
      title: 'Her approach',
      text: 'Identity first, then self-esteem, then purpose: young people who know who they are make better choices about where they are going.',
    },
  ],
}

/** Book launch → the sales path on the home page. */
export const LAUNCH_EXTRAS = {
  forLabel: 'Who it’s for',
  learnLabel: 'What readers learn',
  learn: [
    'Who they are and why they matter',
    'How to make wise choices under pressure',
    'How to build habits for a purposeful future',
  ],
  parentsLabel: 'Why parents choose it',
  parentsWhy:
    'It opens honest conversations at home and gives your teenager a practical guide to identity, confidence and purpose, written by someone who has spent years working with young people.',
  buyLabel: 'Get now',
}

/** Books page → "Why parents should read it". */
export const BOOKS_PARENTS = {
  eyebrow: 'For parents',
  title: 'Why parents should consider it',
  text: 'Parents often know their teenager needs guidance but struggle to start the conversation. The book gives you both a shared language.',
  points: [
    'Written by a former teacher, counsellor and Vice Principal',
    'Practical chapters your teenager can read alone or with you',
    'A starting point for conversations about identity and purpose',
  ],
}

/** Speaking page → the speaker profile. */
export const SPEAKER_PROFILE = {
  eyebrow: 'Speaker profile',
  title: 'Oluwatosin David-Sat',
  text: 'Oluwatosin is a teen and youth development coach, author and founder of Pure & Sane Impact Foundation. Before coaching full time she served as a teacher, counsellor and Vice Principal, so she speaks to young people and parents from years of daily experience. Her sessions are practical, faith-rooted and built around identity, self-esteem and purpose.',
  credentials: [
    'Former teacher, counsellor & Vice Principal',
    'Teen & youth development coach and mentor',
    'Founder, Pure & Sane Impact Foundation',
    'Author, The Building Blocks for Teens',
  ],
  button: { label: 'Invite me to speak', to: '/speaking#invite' },
}

/** Speaking page → videos heading. */
export const SPEAKING_VIDEOS = { eyebrow: 'Watch', title: 'Oluwatosin on stage' }

// ── Photos ──
// Copies live in /public/seed, so the site can show them before they're uploaded to the editor.
// scripts/content-update.mjs uploads them and sets the editor fields once.
const starterPhoto = (id, width, height, alt, [x, y]) => ({
  _type: 'image',
  asset: { _type: 'reference', _ref: `image-${id}-${width}x${height}-jpg` },
  hotspot: { _type: 'sanity.imageHotspot', x, y, width: 0.2, height: 0.2 },
  crop: { _type: 'sanity.imageCrop', top: 0, bottom: 0, left: 0, right: 0 },
  alt,
})

/** The empty stage, used wherever the site talks about the stage (Site settings → Stage photo). */
export const STAGE_PHOTO = starterPhoto('stage', 2560, 1440, 'An empty stage with purple curtains, spotlights and a podium with a microphone', [0.6, 0.45])

/** Oluwatosin at the podium, Purpose Conference 2026 (Home → About Oluwatosin, and the Speaking page profile). */
export const PODIUM_PHOTO = starterPhoto('podium', 1728, 2304, 'Oluwatosin David-Sat speaking from the podium at the Purpose Conference 2026', [0.55, 0.38])
