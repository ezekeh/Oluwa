// Built-in wording for sections added in the December 2026 revision.
// A page shows these only while the matching field in the editor is empty, so the site
// is never blank; anything typed in the editor replaces them.
// scripts/content-update.mjs copies the same text into the editor once, so it can be changed there.

/** Home → "How can I help you?": one card per kind of visitor. */
export const HOME_PATHS = {
  eyebrow: 'Start here',
  title: 'How can I help you?',
  cards: [
    {
      _key: 'parents',
      who: 'Parents',
      title: 'Enrol your teenager',
      text: 'Personal, structured mentorship that helps your teenager grow in identity, confidence and purpose.',
      link: { label: 'Apply for mentorship', to: '/coaching#apply' },
    },
    {
      _key: 'schools',
      who: 'Schools',
      title: 'Bring a programme to your school',
      text: 'Talks, assemblies and workshops for students, teachers and parents’ forums.',
      link: { label: 'See school programmes', to: '/coaching#schools' },
    },
    {
      _key: 'organisers',
      who: 'Conference organisers',
      title: 'Book Oluwatosin to speak',
      text: 'Keynotes and workshops on identity, self-esteem and purpose for youth and parent audiences.',
      link: { label: 'Invite me to speak', to: '/speaking#invite' },
    },
    {
      _key: 'organisations',
      who: 'Organisations & NGOs',
      title: 'Partner with us',
      text: 'Work with Pure & Sane Impact Foundation to reach more young people.',
      link: { label: 'Discuss a partnership', to: '/partnership' },
    },
    {
      _key: 'teens',
      who: 'Teenagers',
      title: 'Find books & resources',
      text: 'Practical books that help you understand who you are and where you are going.',
      link: { label: 'Explore the books', to: '/books' },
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
  buyLabel: 'Buy online',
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
