// Single source of truth for every word and link on the site.
// Sourced from Nafiz_Imtiaz_Projects.md and Nafiz_Imtiaz_UI_UX_Designer_Resume.pdf.

export const person = {
  name: 'Nafiz Imtiaz',
  fullName: 'MD. Nafiz Imtiaz',
  role: 'UI/UX Designer',
  location: 'Gazipur, Dhaka, Bangladesh',
  timezone: 'Asia/Dhaka',
  email: 'nafiz5627@gmail.com',
  phone: '+880 1781-719178',
  phoneHref: 'tel:+8801781719178',
  resume: 'Nafiz_Imtiaz_UI_UX_Designer_Resume.pdf',
  intro:
    'Research-driven UI/UX designer with almost two years of freelance and full-time experience. I turn real user behaviour into clear, conversion-focused products, designing in Figma and building live front-end prototypes in React, so ideas are tested in the browser, not just on the canvas.',
  summary:
    'I specialise in travel, e-commerce and booking experiences, turning business goals and real user behaviour into low-friction journeys from search to confirmation. A Computer Science Engineering background lets me design feasible, scalable systems and work closely with product and engineering teams.',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nafiz-imtiaz-70715b33b/' },
    { label: 'Behance', href: 'https://www.behance.net/mdnafizimtiaz2' },
    { label: 'GitHub', href: 'https://github.com/Nafiz-75' },
  ],
}

export const stats = [
  { value: '~2', unit: 'yrs', label: 'Freelance + full-time' },
  { value: '4', unit: '', label: 'OTA products designed' },
  { value: '5', unit: '', label: 'Published UX case studies' },
  { value: '6', unit: '', label: 'Industries designed for' },
]

export const sections = [
  { id: 'top', num: '00', label: 'Intro' },
  { id: 'work', num: '01', label: 'Now shipping' },
  { id: 'case-studies', num: '02', label: 'Case studies' },
  { id: 'projects', num: '03', label: 'Projects' },
  { id: 'about', num: '04', label: 'About' },
  { id: 'contact', num: '05', label: 'Contact' },
]

/* ---------- Hero: the three stages of how I work ---------- */
export const hero = {
  headline: 'I look closer.',
  role: 'UI/UX & Product Designer',
  stages: [
    { id: 'research', label: 'Research', lead: 'I research', rest: 'how people use products and design clearer ways through them.' },
    { id: 'interface', label: 'Interface', lead: 'I design', rest: 'interfaces that remove steps, from first search to confirmation.' },
    { id: 'product', label: 'Product', lead: 'I ship', rest: 'products end to end, from Figma files to live React prototypes.' },
  ],
}

/* ---------- 01 · Professional work — Obaknil OTA ---------- */
export const obaknil = {
  company: 'Obaknil OTA',
  kicker: 'Professional work · April 2026 – Present',
  title: 'One booking ecosystem, four products.',
  lede:
    'As the UI/UX designer of an OTA hotel-booking startup, I designed the whole platform end to end: the journey a traveller takes, and the tools hoteliers and operators run it with.',
  products: [
    {
      id: 'engine',
      image: 'obaknil-engine', kind: 'desktop',
      name: 'Booking Engine',
      status: 'Live',
      tags: ['Figma', 'UI/UX'],
      summary: 'Customer-facing hotel booking flow: search, room selection and checkout.',
      detail: 'Designed the full journey from search to payment, focused on reducing drop-off at every step.',
      links: [{ kind: 'live', label: 'Visit obaknil.com', href: 'https://obaknil.com/' }],
    },
    {
      id: 'mobile',
      image: 'obaknil-app', image2: 'obaknil-splash', kind: 'phone',
      name: 'Mobile Application',
      status: 'Live',
      tags: ['Figma', 'UI/UX'],
      summary: 'Companion mobile app mirroring the web booking experience.',
      detail: 'Designed search, booking and account flows adapted to mobile while keeping parity with web.',
      links: [
        { kind: 'live', label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.obaknil.app' },
      ],
    },
    {
      id: 'super',
      image: 'obaknil-super', kind: 'desktop',
      name: 'Super Admin Dashboard',
      status: 'Live',
      tags: ['Figma', 'UI/UX'],
      summary: 'Platform control panel for hotels, users, pricing, promotions and operations.',
      detail: 'Designed data-dense screens with clear hierarchy and role-based navigation.',
      links: [
        {
          kind: 'figma',
          label: 'Open Figma',
          href: 'https://www.figma.com/design/gJL7r5wJzkO6uTentPakwG/Super-Admin-Dashboard?node-id=0-1&t=G1JEb4X2Vm9qOeIb-1',
        },
      ],
    },
    {
      id: 'hotelier',
      image: 'obaknil-hotelier', kind: 'desktop',
      name: 'Hotelier Admin Dashboard',
      status: 'Live',
      tags: ['Figma', 'UI/UX'],
      summary: 'Property-level dashboard for room availability, rates and bookings.',
      detail: 'Designed fast, low-friction screens for the tasks hoteliers repeat every day.',
      links: [
        {
          kind: 'figma',
          label: 'Open Figma',
          href: 'https://www.figma.com/design/fpJbJJ0WgL1G6fRj19glit/%E0%A6%85%E0%A6%AC%E0%A6%BE%E0%A6%95-%E0%A6%A8%E0%A7%80%E0%A6%B2?node-id=249-8123&t=AirzH3Pl3ub2zkEy-1',
        },
      ],
    },
  ],
}

/* ---------- 02 · UX case studies ---------- */
export const caseStudies = [
  {
    id: 'egp',
    num: '01',
    layout: 'cinema',
    image: 'egp',
    alt: "e-GP Bangladesh case study cover, 'The footnote that mattered': a magnifying glass over a tender notice footnote reading 'Pay at least one day before submission.'",
    title: 'e-GP Bangladesh',
    subtitle: 'Independent UX Audit & Redesign',
    category: 'UX Case Study · Behance · December 2026',
    summary: "Independent UX audit and redesign of Bangladesh's national e-procurement portal.",
    highlight: 'A tender notice puts the submission deadline in a table, but the advice to pay a day early sits in a footnote. That finding shaped five concepts that help suppliers find tenders, check eligibility, read deadlines and register on the right portal.',
    role: 'UX Researcher, Product Designer',
    methods: ['Heuristic evaluation', 'Content audit', 'Responsive review'],
    metrics: [
      { to: 38, label: 'Public screens, records & documents reviewed' },
      { to: 9, label: 'Key pages checked on desktop, tablet & mobile' },
      { to: 5, label: 'Redesign concepts' },
    ],
    links: [
      { kind: 'case', label: 'Read case study', href: 'https://www.behance.net/gallery/259534597/e-GP-Bangladesh-Independent-UX-Audit-Redesign' },
    ],
  },
  {
    id: 'dominos',
    num: '02',
    layout: 'cinema',
    image: 'dominos-case',
    alt: "Domino's Bangladesh case study cover: 'Ordering pizza in Dhaka, without the friction', showing the redesigned site on a laptop and phone.",
    title: "Domino's Bangladesh",
    subtitle: 'Online Ordering Experience Redesign',
    category: 'UX Case Study · Behance · November 2026',
    status: 'Live',
    summary: 'Research-driven redesign of the online ordering journey across desktop and mobile.',
    highlight: 'Designed 57 screens and a design system, and cut first-visit prototype requests from 85 to 19.',
    role: 'UX Researcher, Product Designer, UI Designer, Front-end Developer',
    methods: ['Heuristic evaluation', 'Journey walkthroughs', 'Usability analysis', 'Performance benchmarking'],
    tools: ['Figma', 'React 19', 'Vite', 'Tailwind CSS 4', 'Motion'],
    metrics: [
      { from: null, to: 57, label: 'Screens designed' },
      { from: 85, to: 19, label: 'First-visit network requests' },
      { from: 6.8, to: 1.3, unit: 'MB', label: 'Data transferred' },
      { from: null, to: 80, label: 'Figma variables · 40 text styles · 28 component sets' },
    ],
    links: [
      { kind: 'case', label: 'Read case study', href: 'https://www.behance.net/gallery/259061887/Ordering-Pizza-in-Dhaka-Without-the-Friction' },
      { kind: 'live', label: 'Live prototype', href: 'https://dominos-pizza-website-redesign.vercel.app/' },
      { kind: 'figma', label: 'Figma', href: 'https://www.figma.com/design/ZNidQ1mzt7OPnoZhzWEYOv/Domino%E2%80%99s-Bangladesh-%7C-Conceptual-Redesign?node-id=2-125&t=zVmogwKo3b9xQp2H-1' },
    ],
  },
  {
    id: 'epassport',
    num: '03',
    layout: 'split',
    image: 'epassport',
    alt: 'Bangladesh e-Passport Portal UX case study cover comparing the original portal with the mobile-first redesign.',
    title: 'Bangladesh e-Passport',
    subtitle: 'UX Audit & Redesign',
    category: 'UX Case Study · Behance',
    summary: 'UX audit and mobile-first concept redesign of a government passport portal.',
    highlight: 'Audited 30 screens, documented 24 issues and designed 6 concept screens.',
    metrics: [
      { to: 30, label: 'Screens audited' },
      { to: 24, label: 'Issues identified' },
      { to: 6, label: 'Concept screens' },
    ],
    links: [
      { kind: 'case', label: 'Read case study', href: 'https://www.behance.net/gallery/258922125/Bangladesh-e-Passport-UX-Audit-Redesign' },
    ],
  },
  {
    id: 'homeward',
    num: '04',
    layout: 'editorial',
    image: 'homeward',
    alt: 'Homeward case study cover: an older woman and her caregiver using the recovery app at home.',
    title: 'Homeward',
    subtitle: 'Post-Discharge Recovery',
    category: 'UX Case Study · Behance',
    summary: 'Concept helping older adults and caregivers manage recovery at home.',
    highlight: 'Built a risk framework from WHO, AHRQ and WCAG 2.2 guidance, then designed patient and caregiver views.',
    quote: 'One next action. Today.',
    points: ['Patient-controlled sharing', 'Medication self-report states', 'Offline & revoked-access edge cases', 'WCAG 2.2 AA target'],
    links: [
      { kind: 'case', label: 'Read case study', href: 'https://www.behance.net/gallery/257639369/Homeward-Post-Discharge-Recovery-UX-Case-Study' },
    ],
  },
  {
    id: 'gozayaan',
    num: '05',
    layout: 'tilt',
    image: 'gozayaan',
    alt: "GoZayaan case study cover: 'Booking with confidence', showing a redesigned hotel card with a coastal resort photo.",
    title: 'Booking with Confidence',
    subtitle: 'GoZayaan Hotel Booking',
    category: 'UX Case Study · Behance',
    summary: 'Research-led redesign of an online hotel booking experience focused on user trust.',
    highlight: 'Analysed pain points and redesigned key screens to reduce booking friction.',
    points: ['Problem statements & design goals', 'Trust signals from search to confirmation', 'Full process documented'],
    links: [
      { kind: 'case', label: 'Read case study', href: 'https://www.behance.net/gallery/256921951/GoZayaan-Hotel-Booking-UX-Case-Study-Redesign' },
    ],
  },
]

/* ---------- 03 · Independent design projects ---------- */
const F = 'https://www.figma.com/design/'
export const projects = [
  {
    id: 'walton', image: 'walton', title: 'Walton Plaza', type: 'E-commerce Website Redesign', live: true,
    tags: ['Figma', 'React', 'UI/UX'], accent: '#2f6df6',
    summary: 'Concept redesign for clearer product discovery and purchase.',
    detail: 'Delivered high-fidelity Figma designs and a live demo deployed on Vercel.',
    links: [
      { kind: 'live', label: 'Live site', href: 'https://walton-plaza-sigma.vercel.app/' },
      { kind: 'figma', label: 'Figma', href: F + 'jnlRHNO8vEhxesbyBtFP4d/Walton-Plaza-%7C-E-commerce-Website-Redesign?node-id=1-65&t=Zwc5YtWQfunLCLzG-1' },
    ],
  },
  {
    id: 'dominos-web', image: 'dominos-site', title: "Domino's Bangladesh", type: 'Online Ordering Redesign', live: true,
    tags: ['Figma', 'React', 'UI/UX'], accent: '#0b64a8',
    summary: 'Responsive redesign for faster, clearer online ordering.',
    detail: 'Designed the menu-to-tracking flow and built the live demo with React, Vite and Tailwind CSS.',
    links: [
      { kind: 'live', label: 'Live site', href: 'https://dominos-pizza-website-redesign.vercel.app/' },
      { kind: 'figma', label: 'Figma', href: F + 'ZNidQ1mzt7OPnoZhzWEYOv/Domino%E2%80%99s-Bangladesh-%7C-Conceptual-Redesign?node-id=2-125&t=zVmogwKo3b9xQp2H-1' },
    ],
  },
  {
    id: 'minister', image: 'minister', title: 'MINISTER', type: 'Home Appliance Shopping Experience', live: true,
    tags: ['Figma', 'UI/UX'], accent: '#1f7a4a',
    summary: 'Concept redesign of online home-appliance discovery and purchase.',
    detail: 'Designed discovery, category and product screens with scannable specs and prices.',
    links: [
      { kind: 'live', label: 'Live site', href: 'https://minister-home-appliance-shopping-ex.vercel.app/' },
      { kind: 'figma', label: 'Figma', href: F + 'N4hNRjiuA29OcyUtoUoMWx/MINISTER-%E2%80%94-Reimagining-the-Digital-Home-Appliance-Shopping-Experience?node-id=1-7&t=OpxJbcyYf5ltbqOy-1' },
    ],
  },
  {
    id: 'bombay', image: 'bombay', title: 'Bombay Sweets', type: 'Website Redesign Concept', live: true,
    tags: ['Figma', 'UI/UX'], accent: '#c5281c',
    summary: "Concept redesign of a traditional sweets brand's website.",
    detail: 'Designed clear categories and a simple path from browsing to order.',
    links: [
      { kind: 'live', label: 'Live site', href: 'https://bombay-sweets-three.vercel.app' },
      { kind: 'figma', label: 'Figma', href: F + 'beiFmN5KFwuPutRd5HcrK2/Bombay-Sweets---Website-Redesign-Concept?node-id=14-429&t=fjCvpqIjHPKDzUXa-1' },
    ],
  },
  {
    id: 'courier', image: 'courier', title: 'Courier', type: 'Logistics & Delivery Website',
    tags: ['Figma', 'UI/UX'], accent: '#ef7d22',
    summary: 'Responsive website for a courier and parcel delivery service.',
    detail: 'Designed landing, services, tracking and contact pages.',
    links: [{ kind: 'figma', label: 'Figma', href: F + 'gQGq918Dj4P247pSUlU3LZ/Courier-Website-Design?node-id=0-1&t=XDN5Hsq1SqyHPPFX-1' }],
  },
  {
    id: 'rithos', image: 'rithos', title: 'RITHOS', type: 'AI-Powered Wellness Platform',
    tags: ['Figma', 'UI/UX'], accent: '#3fb6a8',
    summary: 'Mobile app for AI-powered mood tracking and mental wellness.',
    detail: 'Designed onboarding to premium flows with a scalable component library.',
    links: [{ kind: 'figma', label: 'Figma', href: F + 'bITsq4ke22CeKo6vpQV2rJ/RITHOS' }],
  },
  {
    id: 'aurum', image: 'aurum', title: 'AURUM STAYS', type: 'Luxury Hotel Booking App',
    tags: ['Figma', 'UI/UX'], accent: '#b8954a',
    summary: 'Premium accommodation booking app with a high-end visual identity.',
    detail: 'Designed search, room detail, filtering and booking confirmation screens.',
    links: [{ kind: 'figma', label: 'Figma', href: F + 'jWjGBdXpdPanlW2mmAd2Ei/AURUM-STAYS' }],
  },
  {
    id: 'ecostay', image: 'ecostay', title: 'EcoStay', type: 'Sustainable Lifestyle App',
    tags: ['Figma', 'UI/UX'], accent: '#5c8a4a',
    summary: 'Platform for sustainable product discovery and impact tracking.',
    detail: 'Designed an accessible, nature-inspired UI for browsing and impact tracking.',
    links: [{ kind: 'figma', label: 'Figma', href: F + 'f79X8TvGXpX0zqYyRMg7tB/EcoStsy' }],
  },
  {
    id: 'picknear', image: 'picknear', title: 'PickNear', type: 'Hyperlocal Pickup & Delivery App',
    tags: ['Figma', 'UI/UX'], accent: '#1d5e5f',
    summary: 'Location-based app connecting people with nearby stores for fast local pickup.',
    detail: 'Designed store discovery, order placement and live pickup tracking on a reusable component system.',
    links: [{ kind: 'figma', label: 'Figma', href: F + 'wwH4TcYit22rPflBHlRoO9/PickNear' }],
  },
]

/* ---------- 04 · Profile ---------- */
export const experience = [
  {
    role: 'UI/UX Designer',
    org: 'OTA Startup (Obaknil) · Travel Technology',
    period: 'Apr 2026 — Present',
    current: true,
    points: [
      'End-to-end UI/UX for a complete hotel-booking ecosystem: Booking Engine, Admin, Super Admin and mobile app.',
      'Designed the Booking Engine from the ground up with a focus on usability, accessibility and conversion.',
      'Run user research and behaviour analysis to find friction before high fidelity; hand off with product and engineering.',
    ],
  },
  {
    role: 'Freelance UI/UX Designer',
    org: 'Local clients · Bangladesh',
    period: 'Dec 2024 — Mar 2026',
    points: [
      'Websites and app interfaces taken from requirements and wireframes to high-fidelity Figma.',
      'Worked directly with clients on goals, design rationale and revisions; delivered organised handoff files.',
    ],
  },
  {
    role: 'IT Support & Systems Assistance',
    org: 'Daffodil International University · Part-time',
    period: '3 months · 2023',
    points: ['Software, connectivity and authentication support; documented incidents; LAN, DNS and DHCP setup.'],
  },
]

export const competencies = [
  'UX Research & User Flows', 'UX Strategy', 'Wireframing & High-Fidelity UI', 'Interactive Prototyping', 'Front-end Prototyping (React)',
  'Design Systems', 'Information Architecture', 'Usability Evaluation', 'Conversion-Focused UX',
  'Mobile-First & Responsive', 'Accessibility', 'UX Case Studies', 'Developer Handoff',
]

export const tools = [
  { group: 'Design', items: ['Figma: Auto Layout, Components, Variables, Prototyping', 'FigJam'] },
  { group: 'Front-end', items: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Vite', 'Tailwind CSS', 'Motion'] },
  { group: 'Programming', items: ['C', 'Java', 'Python (Pandas, NumPy, TensorFlow)', 'SQL, SQLite3'] },
  { group: 'Other', items: ['Git', 'Windows & Linux', 'Technical documentation'] },
]

export const process = [
  { step: 'Research', text: 'Behaviour analysis, heuristic audits and journey walkthroughs to find where people stall.' },
  { step: 'Structure', text: 'Information architecture and user flows that remove steps before pixels exist.' },
  { step: 'Design', text: 'High-fidelity UI on a token-based design system, prototyped end to end.' },
  { step: 'Handoff', text: 'Developer-ready specs, and front-end builds when proving feasibility matters.' },
]

export const education = {
  degree: 'BSc in Computer Science and Engineering',
  school: 'Daffodil International University',
  year: 'Graduated December 2025',
  focus: 'Human-Computer Interaction, Web Technologies, Data Analysis, Machine Learning',
}

export const publications = [
  { title: 'Burmese Grape Leaf Disease Dataset for Computer Vision-Based Plant Diagnosis', venue: 'Data in Brief' },
  { title: 'Diagnosing Jujube Leaf Diseases via Image Classification', venue: 'Varendra University Conference' },
]

export const certifications = [
  { title: 'AI+ Prompt Engineer Level 1', by: 'AI Certs' },
  { title: 'Microsoft 365 Copilot', by: 'Microsoft' },
  { title: 'Agent X', by: 'NetCom Learning' },
]

export const volunteering = {
  title: 'Volunteer, I2I Fresh Graduate Program',
  by: 'Skill Jobs · September 2025',
  text: 'Coordinated logistics for 200+ participants.',
}

export const languages = ['Bangla (Native)', 'English (Fluent)', 'Hindi (Conversational)']
