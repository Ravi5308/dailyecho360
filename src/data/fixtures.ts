// Sample newsroom data. Every screen reads from this module through the
// helpers in `src/lib/news.ts`, so swapping in Netlify Database later only
// means replacing those helpers. See PLAN.md.

export type ArticleStatus = 'published' | 'scheduled' | 'draft' | 'review'

export type Section = {
  slug: string
  name: string
  description: string
}

export type Author = {
  id: string
  name: string
  role: string
  initials: string
}

export type ArticleBlock =
  | { type: 'rich'; html: string }
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'image'; file: string; alt?: string; caption?: string }
  | { type: 'video'; url: string }
  | { type: 'social'; platform: 'x' | 'instagram'; url: string }
  | { type: 'ad'; slotId: string }

export type Article = {
  id: string
  slug: string
  title: string
  dek: string
  section: string
  authorId: string
  image: string
  imageCaption: string
  status: ArticleStatus
  publishedAt: string
  updatedAt: string
  breaking?: boolean
  featured?: boolean
  live?: boolean
  tags: string[]
  views: number
  body: ArticleBlock[]
}

export type StaticPage = {
  id: string
  slug: string
  title: string
  content: string
  status: 'published' | 'draft'
  updatedAt: string
  inFooter: boolean
}

export type MediaAsset = {
  id: string
  file: string
  alt: string
  credit: string
  width: number
  height: number
  sizeKb: number
  uploadedAt: string
  usedIn: number
}

export const sections: Section[] = [
  { slug: 'world', name: 'World', description: 'International affairs, diplomacy and conflict.' },
  { slug: 'politics', name: 'Politics', description: 'Elections, policy and power.' },
  { slug: 'business', name: 'Business', description: 'Markets, companies and the economy.' },
  { slug: 'technology', name: 'Technology', description: 'The industry, the products and their consequences.' },
  { slug: 'science', name: 'Science', description: 'Discovery, space and the natural world.' },
  { slug: 'climate', name: 'Climate', description: 'The planet, weather and the energy transition.' },
  { slug: 'health', name: 'Health', description: 'Medicine, research and public health.' },
  { slug: 'sport', name: 'Sport', description: 'Results, analysis and the stories behind the game.' },
  { slug: 'culture', name: 'Culture', description: 'Arts, books, film and ideas.' },
  { slug: 'opinion', name: 'Opinion', description: 'Argument and analysis from our columnists.' },
]

export const authors: Author[] = [
  { id: 'a1', name: 'Helena Okafor', role: 'Diplomatic Correspondent', initials: 'HO' },
  { id: 'a2', name: 'Marcus Lindqvist', role: 'Economics Editor', initials: 'ML' },
  { id: 'a3', name: 'Priya Raman', role: 'Technology Reporter', initials: 'PR' },
  { id: 'a4', name: 'Tomás Herrera', role: 'Climate Correspondent', initials: 'TH' },
  { id: 'a5', name: 'Grace Whitfield', role: 'Political Editor', initials: 'GW' },
  { id: 'a6', name: 'Daniel Abara', role: 'Sports Writer', initials: 'DA' },
  { id: 'a7', name: 'Yuki Tanaka', role: 'Science Editor', initials: 'YT' },
  { id: 'a8', name: 'Ines Moreau', role: 'Culture Critic', initials: 'IM' },
  { id: 'a9', name: 'DailyEcho360', role: 'Admin', initials: 'TMP' },
]

const genericBody = (lead: string): ArticleBlock[] => [
  { type: 'p', text: lead },
  {
    type: 'p',
    text: 'Officials familiar with the discussions said the outcome had been far from certain even in the final hours, with negotiators trading drafts late into the night. Several described an atmosphere that shifted repeatedly between optimism and frustration.',
  },
  {
    type: 'p',
    text: 'The development follows months of quiet preparation, much of it conducted away from public view. Analysts said the timing reflected both domestic pressures and a narrowing window for agreement before the end of the year.',
  },
  { type: 'h2', text: 'What happens next' },
  {
    type: 'p',
    text: 'Implementation will now fall to a working group expected to report back within ninety days. Critics warn that the most difficult questions — on funding, oversight and enforcement — have been deferred rather than resolved.',
  },
  {
    type: 'quote',
    text: 'This is a beginning, not an ending. The hard work starts on Monday morning.',
    cite: 'A senior official involved in the talks',
  },
  {
    type: 'p',
    text: 'For those most directly affected, the details will matter more than the headlines. Community groups said they would be watching closely to see whether commitments made this week translate into change on the ground.',
  },
  {
    type: 'p',
    text: 'DailyEcho360 will continue to follow the story as it develops. Readers can find our full coverage, including explainers and analysis, in the related section below.',
  },
]

export const articles: Article[] = [
  {
    id: 'n1',
    slug: 'coastal-nations-sign-landmark-ocean-accord',
    title: 'Coastal nations sign landmark accord to protect a third of the world’s oceans',
    dek: 'After a marathon final session in Lisbon, 61 governments commit to binding targets, a shared enforcement fund and the first independent monitoring body for the high seas.',
    section: 'world',
    authorId: 'a1',
    image: 'summit.png',
    imageCaption: 'Delegates arrive for the closing session of the summit on Saturday. Photograph: DailyEcho360',
    status: 'published',
    publishedAt: '2026-11-02T07:40:00Z',
    updatedAt: '2026-11-02T09:15:00Z',
    featured: true,
    breaking: true,
    live: true,
    tags: ['Oceans', 'Diplomacy', 'Climate'],
    views: 184320,
    body: genericBody(
      'Sixty-one coastal nations on Saturday signed what negotiators described as the most ambitious ocean protection agreement in a generation, committing to place 30 percent of their territorial waters and a share of the high seas under binding protection by 2035.',
    ),
  },
  {
    id: 'n2',
    slug: 'markets-slide-as-rate-fears-return',
    title: 'Global markets slide as rate fears return to trading floors',
    dek: 'Bond yields climbed for a fourth straight session as investors priced in fewer cuts next year.',
    section: 'business',
    authorId: 'a2',
    image: 'markets.png',
    imageCaption: 'Traders on the exchange floor on Friday afternoon.',
    status: 'published',
    publishedAt: '2026-11-02T06:10:00Z',
    updatedAt: '2026-11-02T06:10:00Z',
    breaking: true,
    tags: ['Markets', 'Interest rates'],
    views: 96211,
    body: genericBody(
      'Stock markets fell sharply across Europe and Asia on Monday as a fresh run of strong economic data revived fears that central banks will keep interest rates higher for longer than investors had hoped.',
    ),
  },
  {
    id: 'n3',
    slug: 'storm-surge-leaves-thousands-displaced',
    title: 'Storm surge leaves thousands displaced along the southern coast',
    dek: 'Rescue crews worked through the night as flood waters reached record levels in three provinces.',
    section: 'climate',
    authorId: 'a4',
    image: 'storm.png',
    imageCaption: 'Emergency workers wade through a flooded street at dusk.',
    status: 'published',
    publishedAt: '2026-11-01T22:30:00Z',
    updatedAt: '2026-11-02T05:00:00Z',
    featured: true,
    tags: ['Extreme weather', 'Flooding'],
    views: 142087,
    body: genericBody(
      'Thousands of residents spent the night in temporary shelters after a powerful storm surge swept through low-lying towns along the southern coast, flooding homes and cutting power to more than 200,000 households.',
    ),
  },
  {
    id: 'n4',
    slug: 'chipmakers-race-to-build-new-fabs',
    title: 'Inside the race to build the next generation of chip factories',
    dek: 'A $40bn wave of construction is reshaping towns that never expected to be at the centre of the global economy.',
    section: 'technology',
    authorId: 'a3',
    image: 'tech.png',
    imageCaption: 'Engineers inside a semiconductor cleanroom.',
    status: 'published',
    publishedAt: '2026-11-01T15:00:00Z',
    updatedAt: '2026-11-01T15:00:00Z',
    featured: true,
    tags: ['Semiconductors', 'Industry'],
    views: 58734,
    body: genericBody(
      'On a stretch of former farmland two hours from the nearest major city, cranes now outnumber trees. The site will soon house one of the most advanced semiconductor fabrication plants ever built.',
    ),
  },
  {
    id: 'n5',
    slug: 'turnout-surges-in-early-voting',
    title: 'Turnout surges in early voting as campaign enters final week',
    dek: 'Record numbers cast ballots on the first weekend, with younger voters showing up in force.',
    section: 'politics',
    authorId: 'a5',
    image: 'election.png',
    imageCaption: 'Voters queue outside a polling station on Sunday morning.',
    status: 'published',
    publishedAt: '2026-11-01T12:20:00Z',
    updatedAt: '2026-11-01T18:45:00Z',
    tags: ['Elections'],
    views: 77420,
    body: genericBody(
      'More than four million people cast early ballots over the weekend, election officials said on Sunday, a record that both main parties claimed as evidence of momentum heading into the final week of the campaign.',
    ),
  },
  {
    id: 'n6',
    slug: 'late-winner-sends-city-top-of-the-table',
    title: 'Stoppage-time winner sends City to the top of the table',
    dek: 'A breathless finale under the lights ends a run of three matches without a win.',
    section: 'sport',
    authorId: 'a6',
    image: 'football.png',
    imageCaption: 'The decisive moment in the 94th minute.',
    status: 'published',
    publishedAt: '2026-11-01T21:55:00Z',
    updatedAt: '2026-11-01T21:55:00Z',
    tags: ['Football'],
    views: 65302,
    body: genericBody(
      'For ninety minutes it looked as though City’s wait for a win would stretch to a fourth match. Then, with the clock showing 93:41, the ball fell kindly in the area and the stadium erupted.',
    ),
  },
  {
    id: 'n7',
    slug: 'new-blood-test-detects-cancers-earlier',
    title: 'New blood test detects several cancers years earlier, trial finds',
    dek: 'Researchers caution that wider studies are needed before the test can be used routinely.',
    section: 'health',
    authorId: 'a7',
    image: 'health.png',
    imageCaption: 'A researcher examines a sample in the laboratory.',
    status: 'published',
    publishedAt: '2026-10-31T09:00:00Z',
    updatedAt: '2026-10-31T09:00:00Z',
    tags: ['Cancer', 'Research'],
    views: 88912,
    body: genericBody(
      'A simple blood test was able to detect signs of eleven types of cancer up to four years before diagnosis in a large clinical trial, researchers reported on Friday.',
    ),
  },
  {
    id: 'n8',
    slug: 'retrospective-redefines-abstract-painting',
    title: 'The retrospective that asks us to look at abstract painting again',
    dek: 'Six decades of work, one vast room and an argument about what we owe to difficult art.',
    section: 'culture',
    authorId: 'a8',
    image: 'culture.png',
    imageCaption: 'Visitors at the opening night of the exhibition.',
    status: 'published',
    publishedAt: '2026-10-31T17:30:00Z',
    updatedAt: '2026-10-31T17:30:00Z',
    tags: ['Art', 'Exhibitions'],
    views: 21455,
    body: genericBody(
      'The first thing you notice is the scale. The second is the silence — the way a room full of people falls quiet in front of a canvas that, at first glance, appears to contain almost nothing at all.',
    ),
  },
  {
    id: 'n9',
    slug: 'private-rocket-reaches-orbit-on-first-try',
    title: 'Private rocket reaches orbit on its first attempt',
    dek: 'The launch marks the first orbital success for a European start-up.',
    section: 'science',
    authorId: 'a7',
    image: 'science.png',
    imageCaption: 'The rocket lifts off at dawn.',
    status: 'published',
    publishedAt: '2026-10-30T06:45:00Z',
    updatedAt: '2026-10-30T06:45:00Z',
    tags: ['Space'],
    views: 47009,
    body: genericBody(
      'A rocket built by a company that did not exist six years ago reached orbit on its maiden flight early on Thursday, a rare first-attempt success in an industry where early failures are expected.',
    ),
  },
  {
    id: 'n10',
    slug: 'new-rail-line-transforms-commutes',
    title: 'A new rail line is quietly transforming how a city gets to work',
    dek: 'Six months in, journey times have halved for some of the capital’s poorest districts.',
    section: 'business',
    authorId: 'a2',
    image: 'city.png',
    imageCaption: 'The new elevated line crosses the eastern districts.',
    status: 'published',
    publishedAt: '2026-10-29T08:00:00Z',
    updatedAt: '2026-10-29T08:00:00Z',
    tags: ['Infrastructure', 'Cities'],
    views: 33190,
    body: genericBody(
      'Six months after its opening, the city’s newest rail line is carrying more passengers than planners projected for its fifth year — and changing daily life in neighbourhoods long cut off from the centre.',
    ),
  },
  {
    id: 'n11',
    slug: 'drought-forces-hard-choices-for-farmers',
    title: 'Third year of drought forces hard choices for grain farmers',
    dek: 'Yields are down by a quarter and many families are weighing whether to plant at all.',
    section: 'climate',
    authorId: 'a4',
    image: 'farm.png',
    imageCaption: 'Cracked soil in a wheat field in the central plains.',
    status: 'published',
    publishedAt: '2026-10-28T10:15:00Z',
    updatedAt: '2026-10-28T10:15:00Z',
    tags: ['Agriculture', 'Drought'],
    views: 29871,
    body: genericBody(
      'Standing at the edge of a field that should, by now, be green, the farmer crouches and runs a hand across ground split into plates by the sun.',
    ),
  },
  {
    id: 'n12',
    slug: 'parliament-needs-to-rediscover-the-art-of-compromise',
    title: 'Parliament needs to rediscover the lost art of compromise',
    dek: 'The chamber has never been louder. It has rarely achieved less.',
    section: 'opinion',
    authorId: 'a5',
    image: 'opinion.png',
    imageCaption: 'The empty chamber before Tuesday’s session.',
    status: 'published',
    publishedAt: '2026-11-01T07:00:00Z',
    updatedAt: '2026-11-01T07:00:00Z',
    tags: ['Opinion', 'Parliament'],
    views: 41200,
    body: genericBody(
      'There was a time, not so long ago, when a good day in parliament was one in which both sides left the chamber slightly disappointed. That was the sign that something had been agreed.',
    ),
  },
  {
    id: 'n13',
    slug: 'budget-preview-what-to-expect',
    title: 'Budget preview: the five numbers that will define the week',
    dek: 'From the deficit to the defence pledge, what to watch for on Wednesday.',
    section: 'politics',
    authorId: 'a2',
    image: 'markets.png',
    imageCaption: 'Treasury officials prepare the documents.',
    status: 'scheduled',
    publishedAt: '2026-11-04T06:00:00Z',
    updatedAt: '2026-11-02T08:20:00Z',
    tags: ['Budget'],
    views: 0,
    body: genericBody('Wednesday’s budget will be judged on five numbers.'),
  },
  {
    id: 'n14',
    slug: 'ai-regulation-draft-leaked',
    title: 'Leaked draft shows sweeping new rules for AI developers',
    dek: 'Companies would face audits before releasing their most capable systems.',
    section: 'technology',
    authorId: 'a3',
    image: 'tech.png',
    imageCaption: 'Server racks in a data centre.',
    status: 'review',
    publishedAt: '2026-11-02T12:00:00Z',
    updatedAt: '2026-11-02T09:02:00Z',
    tags: ['AI', 'Regulation'],
    views: 0,
    body: genericBody('A leaked draft of the regulation, seen by DailyEcho360, would require audits.'),
  },
  {
    id: 'n15',
    slug: 'derby-day-preview',
    title: 'Derby day: five battles that will decide Sunday’s clash',
    dek: 'Form, fitness and a little history.',
    section: 'sport',
    authorId: 'a6',
    image: 'football.png',
    imageCaption: 'Training ahead of the derby.',
    status: 'draft',
    publishedAt: '2026-11-07T10:00:00Z',
    updatedAt: '2026-11-01T16:40:00Z',
    tags: ['Football'],
    views: 0,
    body: genericBody('Few fixtures carry the weight of this one.'),
  },
  {
    id: 'n16',
    slug: 'reef-survey-results',
    title: 'Reef survey finds unexpected signs of recovery',
    dek: 'Divers recorded coral regrowth at sites written off a decade ago.',
    section: 'science',
    authorId: 'a7',
    image: 'storm.png',
    imageCaption: 'The survey team prepares to dive.',
    status: 'scheduled',
    publishedAt: '2026-11-03T05:30:00Z',
    updatedAt: '2026-11-01T11:00:00Z',
    tags: ['Oceans'],
    views: 0,
    body: genericBody('Divers returned from the outer reef with unexpected news.'),
  },
]


export const pages: StaticPage[] = [
  {
    id: 'p1',
    slug: 'about',
    title: 'About us',
    content: `
      <p>DailyEcho360 is an independent digital news publication committed to delivering accurate, reliable and meaningful journalism.</p>

      <p>Our aim is to keep readers informed about the events, developments and ideas shaping the world around them. We cover a wide range of subjects, including world affairs, politics, business, technology, science, climate, health, sport and culture.</p>

      <h2>Our mission</h2>
      <p>Our mission is to provide clear, responsible and accessible reporting that helps readers understand the news and make sense of a changing world.</p>

      <h2>Our approach</h2>
      <p>We value accuracy, fairness, transparency and accountability. We aim to distinguish fact from opinion, provide context where it matters and correct errors when they occur.</p>

      <p>Thank you for reading DailyEcho360.</p>
    `,
    status: 'published',
    updatedAt: '2026-09-12T10:00:00Z',
    inFooter: true,
  },
  {
    id: 'p2',
    slug: 'editorial-standards',
    title: 'Editorial standards',
    content: `
      <p>DailyEcho360 is committed to responsible journalism. Our editorial standards guide how we research, report, write, edit and publish our content.</p>

      <h2>Accuracy and verification</h2>
      <p>We aim to verify information before publication and rely on credible sources, supporting evidence and relevant documentation. Where information cannot be independently confirmed, we seek to make that clear to readers.</p>

      <h2>Fairness and independence</h2>
      <p>We aim to represent relevant perspectives fairly and provide appropriate context. Editorial decisions should be guided by the public interest and not by personal or commercial pressure.</p>

      <h2>Sources and attribution</h2>
      <p>We seek to identify sources wherever appropriate and give proper attribution to information, quotations, images and other material obtained from third parties.</p>

      <h2>Separating news and opinion</h2>
      <p>News reporting should be presented fairly and factually. Opinion and commentary should be recognisable as such and should not be confused with straight news reporting.</p>

      <h2>Privacy and sensitivity</h2>
      <p>We aim to respect individual privacy and exercise care when reporting on children, vulnerable people, personal tragedies and other sensitive matters.</p>

      <h2>Accountability</h2>
      <p>When we identify an error, we aim to review it promptly and make appropriate corrections or clarifications. Readers are encouraged to bring potential errors to our attention.</p>
    `,
    status: 'published',
    updatedAt: '2026-08-03T10:00:00Z',
    inFooter: true,
  },
  {
    id: 'p3',
    slug: 'contact',
    title: 'Contact the newsroom',
    content: `
      <p>We welcome feedback, questions, story suggestions and information from our readers.</p>

      <h2>General enquiries</h2>
      <p>For general questions or feedback about DailyEcho360, please use the contact details provided on our website.</p>

      <h2>News tips and story suggestions</h2>
      <p>If you have information about a story, a news tip or a suggestion for our newsroom, please include the relevant details and any supporting information when contacting us.</p>

      <h2>Corrections and clarifications</h2>
      <p>If you believe an article contains an error or requires clarification, please include the article title or link and explain the issue. Our team will review your feedback.</p>

      <p>We appreciate your interest in DailyEcho360 and thank you for helping us improve our journalism.</p>
    `,
    status: 'published',
    updatedAt: '2026-10-01T10:00:00Z',
    inFooter: true,
  },
  {
    id: 'p4',
    slug: 'corrections',
    title: 'Corrections & clarifications',
    content: `
      <p>Accuracy matters to DailyEcho360. We take errors seriously and aim to correct factual inaccuracies and clarify information when necessary.</p>

      <h2>How to report an error</h2>
      <p>Readers who identify a possible error are encouraged to contact our newsroom. Please provide the article title or URL, describe the issue and include any supporting information that may help us investigate.</p>

      <h2>How we review corrections</h2>
      <p>We review correction requests and assess the information available. Where an error is confirmed, we aim to make the necessary correction as promptly as possible.</p>

      <h2>Transparency</h2>
      <p>Where appropriate, significant corrections or clarifications will be identified in the relevant article so readers can understand what has changed.</p>

      <h2>Clarifications</h2>
      <p>If an article is factually accurate but may be unclear or incomplete, we may add further context or clarification to help readers understand the subject.</p>

      <p>Our commitment is to maintain the accuracy and integrity of our published content.</p>
    `,
    status: 'published',
    updatedAt: '2026-10-28T10:00:00Z',
    inFooter: true,
  },
  {
    id: 'p5',
    slug: 'privacy',
    title: 'Privacy policy',
    content: `
      <p>This Privacy Policy explains how DailyEcho360 may collect, use and protect information when visitors access or interact with this website.</p>

      <h2>Information you provide</h2>
      <p>If you contact us through a website form or other communication channel, you may provide information such as your name, email address and the contents of your message.</p>

      <h2>How information may be used</h2>
      <p>Information submitted to us may be used to respond to enquiries, review feedback, consider news tips, address correction requests and maintain the operation and security of our website.</p>

      <h2>Cookies and technical information</h2>
      <p>Websites may use cookies and similar technologies to support essential functionality and understand how visitors use their services. The technologies used on this website and their purposes should be described in accordance with the services actually enabled.</p>

      <h2>Sharing of information</h2>
      <p>Personal information should only be shared where necessary to operate the website, provide a requested service, meet a legal obligation or protect legitimate rights and security.</p>

      <h2>Data security and retention</h2>
      <p>We take reasonable steps to protect information against unauthorised access, loss or misuse. Information should be retained only for as long as necessary for its intended purpose or as required by applicable law.</p>

      <h2>Your privacy rights</h2>
      <p>Depending on applicable law, you may have rights to request access to, correction of or deletion of personal information held about you.</p>

      <h2>Changes to this policy</h2>
      <p>This policy may be updated when our website, services or legal requirements change. Any revised version will be published on this page.</p>

      <h2>Privacy enquiries</h2>
      <p>For privacy-related questions or requests, please contact DailyEcho360 using the contact details provided on this website.</p>
    `,
    status: 'published',
    updatedAt: '2026-06-20T10:00:00Z',
    inFooter: true,
  },
  {
    id: 'p6',
    slug: 'careers',
    title: 'Work with us',
    content: `
      <p>We are interested in hearing from people who are passionate about journalism, storytelling and keeping audiences informed.</p>
      <p>Information about opportunities to work with DailyEcho360 will be published here when positions become available.</p>
    `,
    status: 'draft',
    updatedAt: '2026-10-30T10:00:00Z',
    inFooter: false,
  },
  {
    id: 'p7',
    slug: 'terms',
    title: 'Terms & Conditions',

    content: `
      <h2>Terms & Conditions</h2>
      <p>Welcome to DailyEcho360. By accessing or using this website, you agree to these terms and conditions.</p>

      <h3>Use of this website</h3>
      <p>You may access and read content for personal, non-commercial use. You must not misuse this website or interfere with its operation.</p>

      <h3>Content and intellectual property</h3>
      <p>Unless otherwise stated, articles, text, images and other materials published on DailyEcho360 are protected by applicable intellectual property laws. You may not reproduce or republish material without permission.</p>

      <h3>Accuracy of information</h3>
      <p>We aim to publish accurate and reliable information. However, we do not guarantee that all content is complete or free from errors.</p>

      <h3>External links</h3>
      <p>This website may contain links to third-party websites. DailyEcho360 is not responsible for their content or privacy practices.</p>

      <h3>Changes to these terms</h3>
      <p>We may update these terms from time to time. Updated terms will be published on this page.</p>

      <h3>Contact</h3>
      <p>For questions about these terms, please contact us through our Contact Us page.</p>
    `,
    status: 'published',
    updatedAt: "",
    inFooter: false
  },
]


export const media: MediaAsset[] = [
  { id: 'm1', file: 'summit.png', alt: 'Delegates walk through a colonnade as photographers look on', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 1946, uploadedAt: '2026-11-02T07:12:00Z', usedIn: 1 },
  { id: 'm2', file: 'markets.png', alt: 'Traders watch market screens', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 1894, uploadedAt: '2026-11-02T05:50:00Z', usedIn: 2 },
  { id: 'm3', file: 'storm.png', alt: 'Rescue workers in a flooded street', credit: 'Agency pool', width: 1376, height: 768, sizeKb: 2003, uploadedAt: '2026-11-01T22:05:00Z', usedIn: 2 },
  { id: 'm4', file: 'tech.png', alt: 'Engineers inside a chip cleanroom', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 1863, uploadedAt: '2026-11-01T13:40:00Z', usedIn: 2 },
  { id: 'm5', file: 'election.png', alt: 'Voters queue outside a polling station', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 2142, uploadedAt: '2026-11-01T11:00:00Z', usedIn: 1 },
  { id: 'm6', file: 'football.png', alt: 'Player celebrates a goal in a floodlit stadium', credit: 'Sports desk', width: 1376, height: 768, sizeKb: 1897, uploadedAt: '2026-11-01T21:50:00Z', usedIn: 2 },
  { id: 'm7', file: 'health.png', alt: 'Researcher holds a vial to the light', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 1642, uploadedAt: '2026-10-31T08:30:00Z', usedIn: 1 },
  { id: 'm8', file: 'culture.png', alt: 'Visitors in front of a large abstract painting', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 1697, uploadedAt: '2026-10-31T16:00:00Z', usedIn: 1 },
  { id: 'm9', file: 'science.png', alt: 'Rocket launch at dawn', credit: 'Agency pool', width: 1376, height: 768, sizeKb: 1624, uploadedAt: '2026-10-30T06:00:00Z', usedIn: 1 },
  { id: 'm10', file: 'city.png', alt: 'Aerial view of a city with a new rail line', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 2326, uploadedAt: '2026-10-29T07:30:00Z', usedIn: 1 },
  { id: 'm11', file: 'farm.png', alt: 'Farmer inspects cracked soil', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 2152, uploadedAt: '2026-10-28T09:50:00Z', usedIn: 1 },
  { id: 'm12', file: 'opinion.png', alt: 'Empty parliamentary chamber', credit: 'DailyEcho360', width: 1376, height: 768, sizeKb: 1975, uploadedAt: '2026-10-31T19:00:00Z', usedIn: 1 },
]
