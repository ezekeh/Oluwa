// Starter content: everything on the site today, in the shape Sanity stores it.
//  • Before Sanity is connected, the website shows this.
//  • "npm run seed" uploads it (and the photos in /public/seed) to Sanity once.
// After that, edit in the Studio, not here.

const CLD = 'https://res.cloudinary.com/dytz7qmuv'
const V = {
  hero: `${CLD}/video/upload/v1797036158/instagram_1796922906144_720p_admgt9.mp4`,
  speaking: `${CLD}/video/upload/v1797041324/instagram_1797040841936_720p_vofpb5.mp4`,
  conference: `${CLD}/video/upload/v1797036219/instagram_1796923091732_720p_oojuen.mp4`,
  books: `${CLD}/video/upload/v1797041548/gemini_generated_video_7b7b859c_pfkc2n.mp4`,
  parents: `${CLD}/image/upload/v1797039599/Gemini_Generated_Gif_dh8zpkdh8zpkdh8z_jqyqqp.gif`,
}

// ── helpers ──
let n = 0
const key = () => `k${(n++).toString(36)}`
const keyed = (items) => items.map((item) => (typeof item === 'object' ? { _key: key(), ...item } : item))

const img = (id, w, h, ext, alt, spot) => ({
  _type: 'image',
  asset: { _type: 'reference', _ref: `image-${id}-${w}x${h}-${ext}` },
  ...(alt ? { alt } : {}),
  ...(spot
    ? {
        hotspot: { _type: 'sanity.imageHotspot', x: spot[0], y: spot[1], width: 0.2, height: 0.2 },
        crop: { _type: 'sanity.imageCrop', top: 0, bottom: 0, left: 0, right: 0 },
      }
    : {}),
})
const IMG = {
  hero: (alt) => img('hero', 2560, 1440, 'jpg', alt, [0.5, 0.14]),
  heroPortrait: (alt) => img('hero_portrait', 1193, 1530, 'jpg', alt, [0.5, 0.12]),
  meet: (alt) => img('podium', 1728, 2304, 'jpg', alt, [0.55, 0.38]),
  stage: (alt) => img('stage', 2560, 1440, 'jpg', alt, [0.6, 0.45]),
  story: (alt) => img('story', 1080, 720, 'jpg', alt, [0.5, 0.15]),
  mentorship: (alt) => img('mentorship', 1530, 2720, 'jpg', alt, [0.45, 0.55]),
  foundation: (alt) => img('foundation', 1530, 2720, 'jpg', alt, [0.6, 0.5]),
}

const link = (label, to, extra = {}) => ({ _type: 'link', label, to, ...extra })
const clip = (url, previewStart = 0, previewLength = 8, focus = 50, zoom = 1) => ({
  _type: 'videoClip',
  url,
  previewStart,
  ...(previewLength ? { previewLength } : {}),
  focus,
  zoom,
})
const asVideo = (c) => ({ _type: 'media', kind: 'video', video: c })
const asImage = (i) => ({ _type: 'media', kind: 'image', image: i })

// Paragraphs for rich text. *word* becomes italic.
const rich = (...paragraphs) =>
  paragraphs.map((text) => ({
    _type: 'block',
    _key: key(),
    style: 'normal',
    markDefs: [],
    children: text
      .split(/(\*[^*]+\*)/)
      .filter(Boolean)
      .map((part) => ({
        _type: 'span',
        _key: key(),
        text: part.startsWith('*') ? part.slice(1, -1) : part,
        marks: part.startsWith('*') ? ['em'] : [],
      })),
  }))

const ref = (id) => ({ _type: 'reference', _ref: id })

// ── documents ──
export const documents = [
  {
    _id: 'siteSettings',
    _type: 'siteSettings',
    siteTheme: 'dark',
    siteName: 'Oluwatosin David-Sat',
    tagline: 'Teen & Youth Development Coach, Mentor, Speaker, Author',
    description:
      'Teen & youth development, mentorship, purpose and social impact. Helping teenagers discover who they are, why they matter and where they are going.',
    shareImage: IMG.hero('Oluwatosin David-Sat'),
    stagePhoto: IMG.stage('An empty stage with purple curtains, spotlights and a podium with a microphone'),
    announcement: {
      show: true,
      tag: 'New book',
      boldText: 'The Building Blocks for Teens',
      text: 'is out now',
      link: link('Order your copy', '/books'),
    },
    email: 'tosindavidsat@gmail.com',
    whatsapp: '2348106817785',
    phone: '+234 810 681 7785',
    location: 'Abuja, Nigeria · available worldwide',
    socials: {
      instagram: 'https://www.instagram.com/tosindavidsat/',
      facebook: 'https://www.facebook.com/tosindavidsat',
      x: 'https://x.com/tosindavidsat',
      tiktok: 'https://www.tiktok.com/@tosindavidsat',
      youtube: 'https://www.youtube.com/@officialtosindavidsat',
      linkedin: 'https://linkedin.com/in/tosindavidsat',
    },
    stats: keyed([
      { number: '5,000+', label: 'Students reached across schools & events (2023–2026)' },
      { number: '27', label: 'Secondary schools visited across Nigeria' },
      { number: '200+', label: 'Young people gathered at Purpose Conference' },
      { number: '365', label: 'Days in the structured annual teen mentorship programme' },
    ]),
    newsletter: {
      eyebrow: 'Monthly letter',
      title: 'Get practical tools for raising purposeful teenagers',
      text: 'A short read each month. No spam, just wisdom for parents and teens.',
    },
    footerQuote: 'I see godly children everywhere.',
    footerNote: 'Founder, Pure & Sane Impact Foundation',
  },

  // ── Books ──
  {
    _id: 'book-building-blocks',
    _type: 'book',
    title: 'The Building Blocks for Teens',
    slug: { _type: 'slug', current: 'building-blocks' },
    isNew: true,
    audience: 'For teenagers',
    subtitle: 'A manual for teenagers and what to expect from them',
    description:
      'A practical, faith-rooted guide that helps teenagers discover their identity, understand their worth and chart a path to purposeful living.',
    cover: img('book_building_blocks', 1200, 1771, 'webp',
      'The Building Blocks for Teens by Oluwatosin David-Sat: a teenager walking a winding path towards a red sunset'),
    tile: 'crimson',
    order: 1,
    price: '₦5,000',
    hardCopyPrice: '₦5,000',
    softCopyPrice: '₦3,500',
    available: true,
  },
  {
    _id: 'book-focus-tracker',
    _type: 'book',
    title: 'The Focus Tracker',
    slug: { _type: 'slug', current: 'focus-tracker' },
    isNew: false,
    audience: 'For children',
    subtitle: 'Designed to train your attention',
    description:
      'A simple, child-friendly tool that helps children develop focus, build good habits, manage their daily activities and become more responsible.',
    cover: img('book_focus_tracker', 1200, 1768, 'webp', 'Cover of The Focus Tracker'),
    tile: 'magenta',
    order: 2,
    price: '₦1,000',
    hardCopyPrice: '₦0',
    softCopyPrice: '₦1,000',
    available: true,
  },
  {
    _id: 'book-before-you-hand-over-the-phone',
    _type: 'book',
    title: 'Before You Hand Over the Phone',
    slug: { _type: 'slug', current: 'before-you-hand-over-the-phone' },
    isNew: false,
    audience: 'For parents',
    subtitle: 'A parent’s guide to preparing children for the digital world',
    description: 'Read it before the first phone, not after. A practical guide to help parents prepare their children for life online.',
    cover: img('book_before_you_hand_over_the_phone', 1200, 1771, 'webp', 'Cover of Before You Hand Over the Phone'),
    tile: 'purple',
    order: 3,
    price: 'Free',
    hardCopyPrice: '₦0',
    softCopyPrice: '₦0',
    available: true,
  },

  {
    _id: 'bookLaunch',
    _type: 'bookLaunch',
    book: ref('book-building-blocks'),
    showOnHome: true,
    eyebrow: 'New book · Just released',
    shopEyebrow: 'New release · Out now',
    titleTop: 'The',
    titleMain: 'Building Blocks',
    titleItalic: 'for Teens',
    subtitle: 'A manual for teenagers, and what to expect from them.',
    text: 'A practical, faith-rooted guide that helps teenagers discover their identity, understand their worth and chart a path to purposeful living through the formative teenage years.',
    chips: ['For teenagers', 'For parents', 'For teachers & mentors'],
    orderLabel: 'Order your copy',
    insideLabel: 'Inside the book',
    sealText: 'NEW RELEASE • OUT NOW',
    marquee: ['The Building Blocks for Teens', 'Out now', 'A manual for teenagers', 'Order your copy'],
  },

  // ── Home ──
  {
    _id: 'homePage',
    _type: 'homePage',
    hero: {
      headline: 'Every teenager\ncarries an\nassignment',
      subtitle: 'Helping young people discover who they are, why they matter and where they’re going.',
      button: link('Join the mentorship', '/coaching#apply'),
      image: IMG.hero('Oluwatosin David-Sat seated, smiling, in a softly lit purple room'),
      phoneImage: IMG.heroPortrait('Oluwatosin David-Sat seated, smiling, in a softly lit purple room'),
    },
    event: {
      label: 'Next event',
      kicker: 'Oluwatosin David-Sat',
      name: 'Purpose',
      sub: 'Conference',
      subItalic: 'every year',
      video: clip(V.hero, 3, 0, 0),
    },
    work: {
      title: 'Raising a purposeful generation',
      more: link('Explore my work', '/coaching'),
      cards: keyed([
        {
          kicker: 'Oluwatosin David-Sat', title: 'Speaking', subItalic: '& training',
          line: 'For schools, churches and youth events', to: '/speaking',
          media: asVideo(clip(V.speaking, 6, 10, 75)),
        },
        {
          kicker: 'Oluwatosin David-Sat', title: 'Purpose', sub: 'Conference', subItalic: 'every year',
          line: 'Clarity on identity and purpose for young people', to: '/events#purpose-conference',
          media: asVideo(clip(V.conference, 5, 8, 40)),
        },
        {
          kicker: 'Oluwatosin David-Sat', title: 'Books', subItalic: 'for teens & parents',
          line: 'Practical guides for the teenage years', to: '/books',
          media: asVideo(clip(V.books, 0, 0, 85)),
        },
        {
          kicker: 'Oluwatosin David-Sat', title: 'Mentorship', subItalic: '365 days',
          line: 'A year of personal mentorship for your teenager', to: '/coaching#mentorship',
          media: asImage(IMG.mentorship('A mentor talking with a small circle of teenagers')),
        },
        {
          kicker: 'Pure & Sane Foundation', title: '5,000+', sub: 'Students reached',
          line: 'Outreach in 27 secondary schools across Nigeria', to: '/about#impact',
          media: asImage(IMG.foundation('Oluwatosin David-Sat speaking to students at a school outreach')),
        },
        {
          kicker: 'Oluwatosin David-Sat', title: 'Parent', subItalic: 'counselling',
          line: 'Guidance for raising purposeful teenagers', to: '/coaching#parents',
          media: asVideo(clip(V.parents, 0, 0, 40)),
        },
      ]),
    },
    meet: {
      eyebrow: 'About Oluwatosin',
      title: 'I have dedicated my life to helping teenagers know who they are.',
      text: 'I’m a teenage and youth development coach, mentor, speaker and author, and the founder of Pure & Sane Impact Foundation. Before this became my full-time assignment, I spent years in schools as a teacher, counsellor and Vice Principal, and I kept meeting brilliant young people who didn’t yet know who they were.',
      photo: IMG.meet('Oluwatosin David-Sat speaking from the podium at the Purpose Conference 2026'),
      caption: 'On stage at Purpose Conference 2026',
      primary: link('Meet Oluwatosin', '/about#story'),
      secondary: link('See our impact', '/about#impact'),
    },
    shelf: {
      eyebrow: 'Shop books',
      title: 'Practical books for teens, children and parents',
      button: link('Visit the bookshop', '/books#shop'),
    },
    cta: {
      eyebrow: 'Get started',
      title: 'Ready to help a young person thrive?',
      text: 'Whether it’s mentorship for your teenager, a speaking invitation, a school programme or a partnership, let’s talk.',
      primary: link('Join the mentorship', '/coaching#apply'),
      secondary: link('Invite me to speak', '/speaking#invite'),
    },
  },

  // ── About ──
  {
    _id: 'aboutPage',
    _type: 'aboutPage',
    hero: {
      eyebrow: 'About Oluwatosin',
      title: 'Helping teenagers know who they are',
      text: 'I’m a teenage and youth development coach, mentor, speaker and author, and the founder of Pure & Sane Impact Foundation, dedicated to raising a healthier, wiser and more purposeful generation.',
      primary: link('Read my story', '/about#story'),
      secondary: link('Our impact', '/about#impact'),
      image: IMG.heroPortrait('Portrait of Oluwatosin David-Sat, smiling, wearing pearls'),
    },
    facts: keyed([
      { icon: 'pin', text: 'Based in Abuja, Nigeria' },
      { icon: 'heart', text: 'Founder, Pure & Sane Impact Foundation' },
      { icon: 'cap', text: 'Former teacher, counsellor & Vice Principal' },
      { icon: 'book', text: 'Author of three books for families' },
    ]),
    story: {
      eyebrow: 'Meet Oluwatosin',
      title: 'My full story',
      intro: 'From the classroom to a movement for teenagers across Nigeria.',
      chapters: keyed([
        {
          title: 'Why teenagers matter to me',
          body: rich(
            'The teenage years are the most formative season of a person’s life. It is where identity is questioned, confidence is built or broken, and life-shaping decisions are made.',
            'Yet so many young people walk through this season alone. Filling that gap is what I have dedicated my life to.',
          ),
        },
        {
          title: 'What I saw in the classroom',
          body: rich(
            'For years I served in schools as a teacher, a school counsellor and a Vice Principal. Again and again I met brilliant students who could excel in science and pass their WAEC exams, yet carried deep insecurity, confusion about who they were and, for some, wounds that no one had helped them heal.',
            'I watched teenagers face peer pressure, curiosity and harmful habits on their own, while schools focused on grades and busy or hesitant parents didn’t know where to begin. I couldn’t treat those struggles as less important than results.',
          ),
        },
        {
          title: 'How the work started',
          body: rich(
            'Through my direct work with secondary-school students, I kept meeting young people who didn’t know who they were, didn’t believe in themselves and didn’t know what to do with their lives.',
            'That gave birth to Pure & Sane Impact Foundation, and to the outreach, education and mentorship that has now reached more than 5,000 students in 27 secondary schools across Nigeria.',
          ),
        },
        {
          title: 'Stepping out',
          body: rich(
            'At the end of 2023 I stepped out of school administration to give myself fully to the foundation and to the young people it serves. It wasn’t the easy choice, but it was the right one.',
          ),
        },
        {
          title: 'Building through closed doors',
          body: rich(
            'Building a youth-focused non-profit in Nigeria has not been easy. There have been seasons when expected help didn’t arrive, doors stayed closed and I had to build with very little.',
            'My faith in God, and my partnership with my husband, David-Sat Taiwo, who also speaks at our youth events, have carried the vision through the lean seasons.',
          ),
        },
        {
          title: 'What I believe',
          body: rich(
            'Every teenager carries an assignment worth discovering. I don’t believe in raising young people on a list of don’ts. When a young person knows who they are and where they are going, peer pressure loses its grip, discipline becomes natural and healthy choices follow.',
            'Watching teenagers move from self-doubt to conviction, as so many did at Purpose Conference 2.0, is my greatest reward.',
          ),
        },
      ]),
      quote: { text: 'I see godly children everywhere.', by: 'Oluwatosin David-Sat', afterChapter: 2 },
      photo: {
        image: IMG.story('Young people listening closely at the Purpose Conference'),
        caption: 'Young people at the Purpose Conference',
        afterChapter: 3,
      },
      signoff: 'Oluwatosin',
    },
    journey: {
      eyebrow: 'The journey',
      title: 'From the classroom to a movement',
      items: keyed([
        { label: 'Where it began', title: 'Teacher', text: 'In the classroom with secondary-school students, every day.' },
        { label: 'Listening', title: 'Counsellor', text: 'Hearing what students weren’t saying out loud.' },
        { label: 'Leading', title: 'Vice Principal', text: 'Seeing the gap that good grades alone can’t fill.' },
        { label: 'Founded', title: 'Pure & Sane', text: 'Impact Foundation, reaching teenagers through outreach, education and mentorship.' },
        { label: 'All in', title: '2023', text: 'Stepped out of school administration to focus fully on the foundation.' },
        { label: 'Gathering', title: '2025', text: '200+ young people at the Purpose Conference.' },
        { label: 'Growing', title: '2026', text: 'Purpose Conference 2.0, and more than 5,000 students reached in 18 months.' },
        {
          label: 'New book', title: 'Out now', highlight: true,
          text: 'The Building Blocks for Teens, a manual for teenagers and what to expect from them.',
          link: link('See the book', 'custom', { url: '/books#building-blocks' }),
        },
      ]),
    },
    beliefs: {
      eyebrow: 'What I believe',
      title: 'Purpose is the best protection',
      items: keyed([
        { title: 'Every teenager carries an assignment.', text: 'No young person is an accident. Each one carries a purpose worth discovering, and our job is to help them find it.' },
        { title: 'Identity before rules.', text: 'A list of don’ts rarely changes a heart. When a teenager knows who they are, discipline becomes natural and peer pressure loses its grip.' },
        { title: 'No teenager should walk alone.', text: 'These years are too important to navigate in isolation. Every young person deserves someone who walks with them.' },
      ]),
    },
    impact: {
      eyebrow: 'Pure & Sane Impact Foundation',
      title: 'Taking purpose into schools across Nigeria',
      body: rich(
        'Pure & Sane Impact Foundation takes the message of identity, purpose and healthy choices into secondary schools through outreach, education and mentorship.',
        'Every visit is a chance for a young person to hear, often for the first time, that they matter and that their life has a purpose. Schools, churches, companies and individuals can partner with us to reach more of them.',
      ),
      image: IMG.foundation('Students gathered at a Pure & Sane school outreach'),
      primary: link('Partner with us', 'email', { message: 'Partnering with Pure & Sane Impact Foundation' }),
      secondary: link('Bring us to your school', '/coaching#schools'),
    },
    cta: {
      eyebrow: 'Walk with us',
      title: 'Help a teenager discover their assignment',
      text: 'Enrol your teenager in the 365-day mentorship, or invite me to speak to your school, church or youth group.',
      primary: link('Join the mentorship', '/coaching#apply'),
      secondary: link('Invite me to speak', '/speaking#invite'),
    },
    seo: {
      title: 'About Oluwatosin David-Sat | My Story',
      description:
        'Teacher, counsellor and Vice Principal turned youth development coach, speaker, author and founder of Pure & Sane Impact Foundation. Read her story.',
    },
  },

  // ── Shop Books ──
  {
    _id: 'booksPage',
    _type: 'booksPage',
    inside: {
      eyebrow: 'Inside the book',
      title: 'Who you are. Why you matter. Where you’re going.',
      text: rich(
        'The teenage years are where identity is questioned, confidence is built or broken, and life-shaping decisions are made. *The Building Blocks for Teens* gives young people solid ground to build on, and gives the adults around them a clear picture of what to expect.',
      ),
      buttonLabel: 'Order your copy',
      pillars: keyed([
        { title: 'Identity', italic: 'who you are', text: 'Helping teenagers discover who they are, so peer pressure loses its grip.' },
        { title: 'Worth', italic: 'why you matter', text: 'Helping them understand their worth and build confidence that lasts.' },
        { title: 'Purpose', italic: 'where you’re going', text: 'Helping them chart a path to purposeful living and make healthy choices along the way.' },
      ]),
      audiences: keyed([
        { title: 'For teenagers', text: 'A practical manual for navigating the most formative season of life.' },
        { title: 'For parents', text: 'Understand what to expect from your teenager, and how to walk with them through it.' },
        { title: 'For teachers & mentors', text: 'A shared language for the conversations that shape young lives.' },
      ]),
    },
    shop: {
      eyebrow: 'The bookshop',
      title: 'Three books for every stage of growing up',
      text: 'Practical, faith-rooted guides for teenagers, children and the parents raising them.',
    },
    order: {
      eyebrow: 'How to order',
      title: 'Get your copy in three steps',
      steps: keyed([
        { title: 'Choose your books', text: 'Pick a title and how many copies you need.' },
        { title: 'Send your order on WhatsApp', text: 'The form fills in the message for you.' },
        { title: 'We confirm the details', text: 'Price, payment and delivery are confirmed with you directly.' },
      ]),
      formTitle: 'Order form',
      whatsappIntro: 'Hello Oluwatosin, I’d like to place a book order.',
    },
    bulk: {
      eyebrow: 'Schools, churches & youth groups',
      title: 'Put the book in every student’s hands',
      text: 'Order copies for your students, youth group or staff, and invite Oluwatosin to speak at your book event or school assembly.',
      primary: link('Ask about bulk orders', 'email', { message: 'Bulk order: The Building Blocks for Teens' }),
      secondary: link('Invite her to speak', '/speaking#invite'),
    },
    seo: {
      title: 'Shop Books | The Building Blocks for Teens | Oluwatosin David-Sat',
      description:
        'New: The Building Blocks for Teens, a manual for teenagers and what to expect from them. Plus The Focus Tracker and Before You Hand Over the Phone.',
    },
  },

  // ── Coaching ──
  {
    _id: 'coachingPage',
    _type: 'coachingPage',
    hero: {
      eyebrow: 'Coaching & mentorship',
      title: 'Walk with your teenager through their most formative years',
      text: 'Personal mentorship for teenagers, guidance for parents, and programmes for schools, all rooted in one belief: every teenager carries an assignment.',
      primary: link('Apply for mentorship', '/coaching#apply'),
      secondary: link('Parent counselling', '/coaching#parents'),
      image: IMG.mentorship('A mentor talking with a small circle of teenagers'),
    },
    mentorship: {
      eyebrow: 'The mentorship programme',
      title: '365 days of walking with your teenager',
      text: 'A paid annual programme that gives teenagers a full year of personal, structured mentorship, helping them become more self-aware, confident, purposeful and equipped to make healthy life choices.',
      points: [
        'Identity and self-awareness: knowing who they are',
        'Confidence and self-worth that doesn’t depend on the crowd',
        'Purpose and direction for their future',
        'Healthy choices about peer pressure, relationships and life online',
        'Discipline, focus and good daily habits',
      ],
      buttonLabel: 'Apply now',
      image: IMG.mentorship('Teenagers in a small mentoring group'),
      tagNumber: '365',
      tagText: 'days of mentorship',
      steps: keyed([
        { title: 'Apply', text: 'Tell us about your teenager using the form on this page.' },
        { title: 'Meet', text: 'A first conversation with you and your teenager.' },
        { title: 'Mentor', text: 'A full year of personal, structured mentorship.' },
        { title: 'Grow', text: 'Watch them grow in confidence, clarity and character.' },
      ]),
    },
    parents: {
      eyebrow: 'Parent counselling',
      title: 'You don’t have to figure out your teenager alone',
      text: 'Raising a teenager today isn’t easy. Parent counselling gives you a safe space to talk through what you’re seeing at home, and practical guidance for raising purposeful teenagers.',
      points: [
        'Understanding your teenager’s world',
        'Communication that keeps the door open',
        'Preparing your child for the digital world',
        'Navigating identity, peer pressure and difficult conversations',
      ],
      buttonLabel: 'Book a session',
      media: asVideo(clip(V.parents, 0, 0, 40)),
      tag: 'Guidance for parents',
      book: ref('book-before-you-hand-over-the-phone'),
      bookLabel: 'Read alongside',
    },
    schools: {
      eyebrow: 'Schools & organisations',
      title: 'Bring the message of purpose to your students',
      text: 'Through Pure & Sane Impact Foundation, we’ve reached more than 5,000 students in 27 secondary schools across Nigeria.',
      button: link('Invite Oluwatosin', '/speaking#invite'),
      offers: keyed([
        { icon: 'mic', title: 'Talks & assemblies', text: 'High-energy sessions on identity, purpose, confidence and healthy choices for students of every age.' },
        { icon: 'people', title: 'Workshops & training', text: 'Practical sessions for students, teachers and parents’ forums that keep the conversation going after the talk.' },
        { icon: 'heart', title: 'Foundation outreach', text: 'Partner with Pure & Sane Impact Foundation to bring outreach, education and mentorship to your school.' },
      ]),
    },
    apply: {
      eyebrow: 'Get started',
      title: 'Apply or book a session',
      text: 'Tell us a little about your family and what you’re hoping for. Oluwatosin’s team will get back to you to arrange a first conversation.',
      programmes: ['365-day mentorship programme', 'Parent counselling', 'School or organisation programme'],
    },
    seo: {
      title: 'Coaching & Mentorship | Oluwatosin David-Sat',
      description:
        'The 365-day mentorship programme for teenagers, parent counselling, and programmes for schools and organisations with Oluwatosin David-Sat.',
    },
  },

  // ── Events ──
  {
    _id: 'eventsPage',
    _type: 'eventsPage',
    hero: {
      eyebrow: 'Annual event',
      kicker: 'Oluwatosin David-Sat',
      name: 'Purpose',
      sub: 'Conference',
      subItalic: 'every year',
      text: 'An annual gathering that helps young people gain clarity about identity, purpose and their future.',
      button: link('Register your interest', '/events#register'),
      videoLabel: 'Watch highlights',
      video: clip(V.conference, 5, 8, 40),
      reels: keyed([clip(V.conference, 18, 8, 40), clip(V.speaking, 38, 10, 85, 1.32), clip(V.conference, 50, 8, 40)]),
    },
    conference: {
      eyebrow: 'The Purpose Conference',
      title: '200+ young people. One gathering. A growing movement.',
      body: rich(
        'The Purpose Conference is a yearly gathering where teenagers and young people hear, often for the first time, that their lives carry an assignment worth discovering.',
        'Through talks, honest conversations and moments of real breakthrough, young people leave with more clarity about who they are, why they matter and where they’re going. And it’s only just beginning.',
      ),
      editions: keyed([
        { year: '2025', name: 'Purpose Conference', text: '200+ young people gathered.' },
        { year: '2026', name: 'Purpose Conference 2.0', text: 'Breakthroughs in self-worth, generosity and purpose.' },
        { year: 'Next', name: 'The next edition', text: 'Dates will be announced soon. Register your interest to hear first.', highlight: true },
      ]),
      expect: keyed([
        { title: 'Talks that speak to identity', text: 'Messages that help young people see who they are and why they matter.' },
        { title: 'Honest conversations', text: 'Real talk about the issues teenagers face, from peer pressure to life online.' },
        { title: 'Moments of breakthrough', text: 'Space for young people to move from self-doubt to conviction.' },
        { title: 'A purposeful community', text: 'Friendships with other young people who want more from their lives.' },
      ]),
    },
    highlights: {
      eyebrow: 'Highlights',
      title: 'Inside the room',
      items: keyed([
        { kicker: 'Purpose Conference 2.0', title: 'Highlights', line: 'Music, talks and breakthroughs', video: clip(V.conference, 18, 8, 40) },
        { kicker: 'In the audience', title: 'Listening', line: 'Young people leaning in', video: clip(V.hero, 8, 8, 25) },
        { kicker: 'Oluwatosin David-Sat', title: 'The message', line: '“What are you confessing?”', video: clip(V.speaking, 38, 10, 75) },
      ]),
    },
    register: {
      eyebrow: 'The next Purpose Conference',
      title: 'Be the first to know',
      text: 'Dates for the next edition will be announced soon. Register your interest and we’ll let you know as soon as registration opens. Schools, churches and sponsors are welcome too.',
      options: ['A teenager or young person', 'A parent', 'A school', 'A church or youth group', 'A sponsor or partner'],
    },
    speaking: {
      eyebrow: 'Speaking & engagements',
      title: 'Invite Oluwatosin to speak',
      text: 'High-energy, faith-rooted sessions for schools, churches, conferences and youth organisations, shaped by years in schools as a teacher, counsellor and Vice Principal.',
      topics: [
        'Identity & purpose',
        'Confidence & self-worth',
        'Peer pressure & healthy choices',
        'Focus, discipline & habits',
        'Raising teens in a digital world',
        'Parenting teenagers',
      ],
      audiences: 'students, youth groups, parents’ forums, teachers and conference delegates.',
      button: link('Send an invitation', '/speaking#invite'),
      video: clip(V.speaking, 26, 10, 75),
      cardKicker: 'Watch',
      cardTitle: 'Oluwatosin',
      cardItalic: 'on stage',
    },
    invite: {
      eyebrow: 'Speaking invitation',
      title: 'Tell us about your event',
      text: 'Share a few details and Oluwatosin’s team will get back to you about availability.',
      audiences: ['Students', 'Teenagers & youth', 'Parents', 'Teachers', 'Mixed audience'],
    },
    seo: {
      title: 'Events | Purpose Conference & Speaking | Oluwatosin David-Sat',
      description:
        'The annual Purpose Conference helps young people find clarity on identity and purpose. Invite Oluwatosin David-Sat to speak at your school or church.',
    },
  },
  {
    _id: 'contactPage',
    _type: 'contactPage',
    eyebrow: 'Get in touch',
    title: 'Let’s talk',
    text: 'Questions about mentorship, books, events or partnering with the foundation? Send a message and Oluwatosin’s team will get back to you on WhatsApp or email.',
    formTitle: 'Send a message',
    subjects: [
      'A general question',
      'Mentorship or parent counselling',
      'Books and orders',
      'Events and speaking',
      'Partnering with the foundation',
      'Media and interviews',
      'Something else',
    ],
    seo: {
      title: 'Contact | Oluwatosin David-Sat',
      description: 'Send Oluwatosin David-Sat a message about mentorship, parent counselling, books, events or speaking. Her team replies on WhatsApp or email.',
    },
  },
  {
    _id: 'privacyPage',
    _type: 'privacyPage',
    title: 'Privacy Policy',
    intro: 'This page explains, in plain words, what happens to the details you share through the forms on this website.',
    updated: '2026-12-14',
    sections: keyed([
      {
        _type: 'policySection',
        heading: 'What we collect',
        body: rich(
          'When you fill in a form, we collect your full name, email address and WhatsApp number, plus what you type into that form. For example: your teenager’s first name and age, your event details, your book order or your message.',
          'We also note which form you used, the page it was on, and the date and time you sent it.',
        ),
      },
      {
        _type: 'policySection',
        heading: 'Why we collect it',
        body: rich(
          'Only to reply to you and do what you asked: register your interest in the Purpose Conference, arrange mentorship or parent counselling, answer a speaking invitation, confirm a book order, reply to your message, or send the monthly letter if you signed up.',
          'We contact you by email and WhatsApp, as you agreed when you sent the form.',
        ),
      },
      {
        _type: 'policySection',
        heading: 'Who can see it',
        body: rich(
          'Your details are stored securely with Sanity, the service that holds this website’s content. Only Oluwatosin and her team can see them.',
          'We never sell your details, and we don’t share them with anyone for advertising.',
        ),
      },
      {
        _type: 'policySection',
        heading: 'How long we keep it',
        body: rich(
          'We keep form submissions for up to two years after we were last in touch with you, then delete them. If you signed up for the monthly letter, we keep your details until you unsubscribe.',
        ),
      },
      {
        _type: 'policySection',
        heading: 'Children and teenagers',
        body: rich(
          'If you’re under 18, please fill in our forms with a parent’s or guardian’s permission. Parents and guardians can ask us at any time what we hold about their child, and ask us to delete it.',
        ),
      },
      {
        _type: 'policySection',
        heading: 'Seeing, changing or deleting your details',
        body: rich(
          'You can ask to see the details we hold about you, correct them or have them deleted, and you can ask us to stop contacting you at any time.',
          'Email tosindavidsat@gmail.com or send a WhatsApp message to +234 810 681 7785. We’ll do it within 30 days.',
        ),
      },
    ]),
    seo: {
      title: 'Privacy Policy | Oluwatosin David-Sat',
      description: 'What we collect through the forms on this website, why, how long we keep it, and how to ask us to delete it.',
    },
  },

  // ── Mentorship pricing (used by online applications & instalments) ──
  {
    _id: 'mentorshipProgramme',
    _type: 'mentorshipProgramme',
    title: 'Teen Mentorship Programme',
    pricing: {
      amount: 100000,
      installments: [
        { _key: 'inst1', amount: 50000, dueAfterMonths: 0, label: 'First instalment' },
        { _key: 'inst2', amount: 50000, dueAfterMonths: 6, label: 'Second instalment' },
      ],
      note: 'Covers all sessions, resources and community access. Pay in full or split into two instalments.',
    },
  },

  // ── Editorial pages & collections (v1 parity) ──
  {
    _id: 'blogPage', _type: 'blogPage',
    seo: { title: 'Blog | Oluwatosin David-Sat', description: 'Practical articles on purpose, identity, mentoring and raising strong young people.' },
  },
  {
    _id: 'speakingPage', _type: 'speakingPage',
    hero: {
      eyebrow: 'Speaking',
      title: 'Invite Oluwatosin to speak to your audience',
      text: 'High-energy, faith-rooted, practical sessions for schools, churches, conferences and youth organisations — shaped by years as a teacher, counsellor and Vice Principal.',
    },
    topics: [
      { title: 'Purpose & Identity', text: 'Helping young people discover who they are and why they matter.' },
      { title: 'Self-Esteem', text: 'Building a healthy sense of worth that isn’t swayed by others.' },
      { title: 'Peer Pressure', text: 'Empowering teenagers to stand firm under social pressure.' },
      { title: 'Healthy Relationships', text: 'Building friendships and relationships rooted in respect and values.' },
      { title: 'Raising Children with Purpose', text: 'Practical guidance for parents raising intentional, godly children.' },
      { title: 'Teenage Choices & Consequences', text: 'How the choices of today shape the future, and how to choose well.' },
    ],
    invite: { eyebrow: 'Speaking invitation', title: 'Tell us about your event', text: 'Share a few details and the team will get back to you about availability, topics and fit.' },
    seo: { title: 'Speaking | Oluwatosin David-Sat', description: 'Book Oluwatosin David-Sat as a youth-development speaker for schools, churches and conferences.' },
  },
  {
    _id: 'conferencePage', _type: 'conferencePage',
    hero: {
      eyebrow: 'The annual gathering',
      title: 'Purpose Conference',
      text: 'An annual youth purpose-development conference helping young people gain clarity about identity, purpose and their future.',
    },
    whyCreated: 'Purpose Conference exists because too many talented young people are drifting through their teenage years without clarity, direction or a plan. The conference gathers them in one room to change that.',
    seo: { title: 'Purpose Conference | Oluwatosin David-Sat', description: 'The annual youth purpose-development conference helping young people find clarity on identity and purpose.' },
  },
  {
    _id: 'impactPage', _type: 'impactPage',
    hero: {
      eyebrow: 'Impact',
      title: 'A growing movement for purposeful young people',
      text: 'Every number is a young person who heard, maybe for the first time, that their life carries an assignment worth discovering.',
    },
    initiatives: [
      { title: 'School Outreach', body: 'Through Pure & Sane Impact Foundation, we take purpose education directly into secondary schools.', points: ['Identity & self-esteem sessions', 'Peer pressure & healthy choices', 'Free resources for students'] },
      { title: 'Purpose Conference', body: 'An annual gathering giving teenagers clarity about identity, purpose and their future.', points: ['Annual youth conference', '200+ young people gathered', 'A growing movement'] },
      { title: 'Mentorship Programme', body: 'A structured year-long journey for teenagers who want to grow into who they were made to be.', points: ['365-day structured programme', 'Small groups & personal guidance', 'Parents included'] },
    ],
    testimonialForm: { eyebrow: 'Share your story', title: 'Has this work touched your life?', text: 'Share a few words. With your permission we may feature it to encourage other families.' },
    seo: { title: 'Impact | Oluwatosin David-Sat', description: '5,000+ students reached, 27 secondary schools, Purpose Conference and a growing movement for purposeful young people.' },
  },
  {
    _id: 'mediaPage', _type: 'mediaPage',
    hero: { eyebrow: 'Media & Press', title: 'Interviews, features & the work in the news', text: 'Press about the work, talks and appearances — plus how to book Oluwatosin for your platform.' },
    pressKit: { title: 'Media enquiries', text: 'For podcasts, TV, radio, print, panels or collaborations, share a few details and the team will respond.' },
    seo: { title: 'Media & Press | Oluwatosin David-Sat', description: 'Interviews, features and news about Oluwatosin David-Sat and Pure & Sane Impact Foundation.' },
  },
  {
    _id: 'partnershipPage', _type: 'partnershipPage',
    hero: {
      eyebrow: 'Partnerships',
      title: 'Partner with the work. Change a young person’s story.',
      text: 'This work grows through people and organisations who believe young people deserve clarity, confidence and purpose.',
    },
    paths: [
      { id: 'conference', title: 'Conference Partnership', body: 'Sponsor a student to attend, underwrite an edition of Purpose Conference, provide a venue or resources, or support our speaker line-up.', points: ['Sponsor student attendance', 'Theme or stage sponsorship', 'Venue & logistics support'] },
      { id: 'books', title: 'Book Sponsorship & Bulk Orders', body: 'Schools, churches and organisations can buy our books in bulk — or sponsor copies so teenagers who can’t afford them still get to read.', points: ['Bulk school / church orders', 'Sponsor copies for students', 'Author visits on purchase'] },
      { id: 'outreach', title: 'Outreach & Foundation Support', body: 'Partner with Pure & Sane Impact Foundation to take purpose education into more secondary schools and communities.', points: ['School programme sponsorship', 'Grants & in-kind support', 'Volunteer & resource support'] },
    ],
    seo: { title: 'Partnership | Oluwatosin David-Sat', description: 'Partner with Oluwatosin David-Sat and Pure & Sane Impact Foundation: conference sponsorship, book bulk orders and outreach.' },
  },
  {
    _id: 'workWithMePage', _type: 'workWithMePage',
    seo: { title: 'Work With Me | Oluwatosin David-Sat', description: 'Speaking, mentorship, conferences, books and partnerships — ways to build purposeful young people together.' },
  },
  {
    _id: 'category-purpose', _type: 'category', title: 'Purpose & Identity', slug: { _type: 'slug', current: 'purpose-identity' } },
  {
    _id: 'category-parenting', _type: 'category', title: 'Parenting Teens', slug: { _type: 'slug', current: 'parenting-teens' } },
  {
    _id: 'post-purpose-and-identity', _type: 'post', title: 'Purpose is the best protection', slug: { _type: 'slug', current: 'purpose-is-the-best-protection' },
    excerpt: 'A list of don’ts rarely changes a heart. When a teenager knows who they are, peer pressure loses its grip.',
    publishedAt: '2026-10-12T10:00:00.000Z',
    category: ref('category-purpose'),
    cover: IMG.story('Young people listening closely at the Purpose Conference'),
    body: rich(
      'Every teenager carries an assignment worth discovering. I don’t believe in raising young people on a list of don’ts. When a young person knows who they are and where they are going, peer pressure loses its grip, discipline becomes natural and healthy choices follow.',
      'That is why our work begins with identity, not rules. A teenager who is convinced of their worth does not need to chase approval in the wrong places. They can recognise the voice of their own calling above the noise of the crowd.',
      'If you are raising or mentoring a teenager, start with the conversation about who they are, not only about what they should avoid. It changes everything.',
    ),
  },
  {
    _id: 'post-hand-over-the-phone', _type: 'post', title: 'Before you hand over the phone', slug: { _type: 'slug', current: 'before-you-hand-over-the-phone' },
    excerpt: 'Practical questions for parents before giving a teenager a smartphone, and how to walk with them after.',
    publishedAt: '2026-09-20T10:00:00.000Z',
    category: ref('category-parenting'),
    body: rich(
      'A phone is not just a device; it is a doorway into a world our teenagers will navigate with or without us. The goal is not fear, but preparation.',
      'Before you hand one over, talk about character, boundaries, privacy and who they can come to when something feels wrong. Then keep the conversation going — the first conversation is the beginning, not the finish line.',
    ),
  },
  {
    _id: 'testimonial-1', _type: 'testimonial',
    name: 'A parent', role: 'Parent of a teenager in the mentorship programme',
    quote: 'I have watched my child grow in confidence and clarity. The conversations at home are different now — calmer, more honest, and full of purpose.',
    relatesTo: 'mentorship', featured: true, approved: true,
  },
  {
    _id: 'testimonial-2', _type: 'testimonial',
    name: 'A school leader', role: 'Secondary school administrator',
    quote: 'The talk spoke to our students where they actually are. They left talking about identity and purpose, not just about rules.',
    relatesTo: 'speaking', featured: true, approved: true,
  },
  {
    _id: 'conference-edition-2026', _type: 'conferenceEdition',
    name: 'Purpose Conference 2.0', year: '2026', theme: 'Identity, purpose and a generation that knows why they matter',
    description: 'A gathering of young people for talks, honest conversations and moments of breakthrough.',
    impactStats: keyed([{ value: '200+', label: 'Young people gathered' }, { value: '27', label: 'Secondary schools represented' }]),
    featured: true,
  },
  {
    _id: 'speaking-engagement-1', _type: 'speakingEngagement',
    title: 'Identity & Purpose Assembly', organiser: 'Secondary school outreach', location: 'Abuja, Nigeria',
    description: 'A session with students on identity, confidence and healthy choices.', featured: true,
  },
]
