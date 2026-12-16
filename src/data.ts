// "Do. Or do not. There is no try." — Yoda

import type { ExperienceEntry, SectionId } from './models';

export const SECTION_LABELS = {
  hero: 'Home Base',
  about: 'The Force',
  skills: 'Arsenal',
  experience: 'Missions',
  clients: 'Allies',
  portfolio: 'Holocron',
  certifications: 'Jedi Trials',
  contact: 'Transmissions',
} as const;

export const SECTION_IDS: readonly SectionId[] = [
  'hero',
  'about',
  'skills',
  'experience',
  'clients',
  'portfolio',
  'certifications',
  'contact',
];

export const NAV_ITEMS = [
  { id: 'hero', label: SECTION_LABELS.hero },
  { id: 'about', label: SECTION_LABELS.about },
  { id: 'skills', label: SECTION_LABELS.skills },
  { id: 'experience', label: SECTION_LABELS.experience },
  { id: 'clients', label: SECTION_LABELS.clients },
  { id: 'portfolio', label: SECTION_LABELS.portfolio },
  { id: 'contact', label: SECTION_LABELS.contact },
] as const;

export const PERSONAL_INFO = {
  name: 'serhii vovna',
  title: 'Senior / Lead Fullstack Engineer',
  subtitle: 'AI Native Fullstack Jedi — React | Node.js | TypeScript',
  tagline: 'May the clean code be with you.',
  description:
    '7+ years wielding the Force of web development — from federated React micro-frontends to Node.js/NestJS BFFs and AI-powered tooling. Currently leads Unity Cloud dashboard development and built a Claude Code MCP plugin that takes a Jira ticket and Figma design all the way to a tested, ready pull request.',
  location: 'Kharkiv, Ukraine',
  avatar: '/images/avatar.png',
} as const;

export const CONTACT_INFO = {
  phone: '+380634953048',
  email: 'serepanvovna@gmail.com',
  skype: 'serepan-1988',
  viber: '+380634953048',
  telegram: '+380634953048',
  whatsapp: '+380634953048',
} as const;

export const SOCIAL_LINKS = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/serhii-vovna-211288191/',
    icon: 'linkedin',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/serepan',
    icon: 'facebook',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    url: 'https://t.me/+380634953048',
    icon: 'telegram',
  },
  {
    id: 'github',
    label: 'GitHub',
    url: 'https://github.com/serepanSmart',
    icon: 'github',
  },
] as const;

export const SKILL_CATEGORIES = [
  {
    id: 'core',
    title: 'Core Force Powers',
    icon: '⚡',
    skills: [
      { name: 'TypeScript', level: 95 },
      { name: 'JavaScript (ES6+)', level: 95 },
      { name: 'React 18/19', level: 95 },
      { name: 'Next.js', level: 80 },
      { name: 'Redux Toolkit', level: 90 },
      { name: 'Zustand', level: 95 },
      { name: 'TanStack Query', level: 90 },
      { name: 'React Native', level: 75 },
    ],
  },
  {
    id: 'backend',
    title: 'Dark Side of the Stack',
    icon: '🌑',
    skills: [
      { name: 'Node.js', level: 85 },
      { name: 'NestJS', level: 80 },
      { name: 'Express.js', level: 80 },
      { name: 'MongoDB', level: 75 },
      { name: 'REST APIs / BFF', level: 90 },
      { name: 'JWT Auth', level: 80 },
    ],
  },
  {
    id: 'ai',
    title: 'Force Sensitivity (AI)',
    icon: '🤖',
    skills: [
      { name: 'Claude API (Anthropic)', level: 90 },
      { name: 'Claude Code', level: 90 },
      { name: 'Model Context Protocol (MCP)', level: 85 },
      { name: 'Agent Skills & Subagents', level: 85 },
      { name: 'LLM Integration', level: 85 },
    ],
  },
  {
    id: 'styling',
    title: 'Visual Holocrons',
    icon: '🎨',
    skills: [
      { name: 'CSS3 / SASS / SCSS / LESS', level: 95 },
      { name: 'Material UI', level: 90 },
      { name: 'Styled Components / CSS-in-JS', level: 85 },
      { name: 'Bootstrap', level: 85 },
      { name: 'HTML5', level: 95 },
      { name: 'Storybook', level: 80 },
    ],
  },
  {
    id: 'tools',
    title: 'Lightsaber Tools',
    icon: '🔧',
    skills: [
      { name: 'Rspack', level: 85 },
      { name: 'Vite', level: 90 },
      { name: 'Webpack', level: 85 },
      { name: 'Module Federation', level: 85 },
      { name: 'Yarn Workspaces / Lerna', level: 85 },
      { name: 'GitHub Actions (CI/CD)', level: 80 },
      { name: 'Docker', level: 75 },
      { name: 'Git / GitHub / GitLab', level: 90 },
    ],
  },
  {
    id: 'testing',
    title: 'Defense Systems',
    icon: '🛡️',
    skills: [
      { name: 'Vitest', level: 85 },
      { name: 'Jest', level: 85 },
      { name: 'React Testing Library', level: 85 },
      { name: 'Playwright (E2E)', level: 80 },
    ],
  },
  {
    id: 'principles',
    title: 'The Jedi Code',
    icon: '📜',
    skills: [
      { name: 'Micro-frontends', level: 90 },
      { name: 'Monorepos', level: 90 },
      { name: 'SOLID / DRY / KISS / YAGNI', level: 90 },
      { name: 'Design Patterns', level: 85 },
      { name: 'Core Web Vitals / Performance', level: 85 },
      { name: 'Agile (Scrum, Kanban)', level: 90 },
    ],
  },
] as const;

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    id: 'epam-lead-2',
    company: 'EPAM Systems',
    client: 'Unity Technologies',
    role: 'Lead Fullstack Developer',
    period: 'Apr 2023 – Present',
    location: 'Remote',
    description:
      'Building Unity Cloud dashboard — a federated React/TypeScript micro-frontend app in a Yarn workspaces monorepo serving cloud services to game studios and creators worldwide.',
    achievements: [
      'Built Unity Cloud dashboard (cloud.unity.com): federated React/TS micro-frontend in Yarn workspaces monorepo',
      'Delivered Unity Asset Manager features end to end: asset grouping, side-panel redesign, comments — behind feature flags',
      'Designed Node.js/NestJS BFF with MongoDB for per-user preferences: saved views, filters, shared search configs',
      'Built REST API and MongoDB schema behind JWT auth, with Jest unit tests, Docker, and GitHub Actions CI',
      'Built a Claude Code MCP plugin: Jira ticket + Figma design → tested, ready pull request automatically',
      'Built UI component libraries from scratch, speeding up cross-product development by ~30%',
      'Code review and mentoring; raised unit test coverage by 25%',
      'Drive scope planning, requirements refinement, task decomposition and workload estimation',
    ],
    tech: [
      'React',
      'TypeScript',
      'Node.js',
      'NestJS',
      'MongoDB',
      'React Query',
      'Material UI',
      'CSS-in-JS',
      'Rspack',
      'Module Federation',
      'Yarn Workspaces',
      'Jest',
      'RTL',
      'Playwright',
      'GitHub Actions',
      'Docker',
      'Claude Code',
      'MCP',
    ],
  },
  {
    id: 'epam-lead-1',
    company: 'EPAM Systems',
    role: 'Frontend Team Lead / Key Developer',
    period: 'Jan 2023 – Apr 2023',
    location: 'Remote',
    description:
      'Stepped into leadership. Led frontend team on task delegation, sprint prioritization and estimation — consistently hitting 95%+ sprint delivery rates.',
    achievements: [
      'Led frontend team on task delegation, sprint prioritization and estimation: 95%+ delivery rate',
      'Modernized build/test infrastructure with Vite + Vitest, cutting build times by 50%+',
      'Developed a shared UI component library with strict coding standards',
      'Code review & mentoring across the team',
    ],
    tech: [
      'React',
      'Redux Toolkit',
      'React Query',
      'TypeScript',
      'Material UI',
      'SCSS',
      'Vite',
      'Vitest',
      'RTL',
    ],
  },
  {
    id: 'epam-dev',
    company: 'EPAM Systems',
    role: 'Frontend Developer',
    period: 'Aug 2021 – Dec 2022',
    location: 'Remote',
    description:
      'Refactored legacy SPA built with JS core and Java Server Pages/GWT. Modernized UI components and improved codebase quality.',
    achievements: [
      'Refactored legacy SPA (JS core + JSP/GWT)',
      'Modernized UI components',
      'Improved code maintainability with SCSS & Grunt',
    ],
    tech: ['JavaScript', 'HTML', 'SCSS', 'Grunt', 'Java Server Pages', 'GWT'],
  },
  {
    id: 'smart-ui-audienzz',
    company: 'SMART-UI',
    client: 'Audienzz',
    role: 'Frontend Developer (Outsourced)',
    period: '2019 – 2021',
    location: 'Kharkiv, Ukraine',
    description:
      'Digital advertising specialist — built home website and adconsole dashboard SPAs.',
    url: 'https://www.audienzz.ch/home',
    achievements: [
      'Migrated from SCSS to Styled Components',
      'Created UI-kit with Storybook',
      'Built new components & refactored existing ones',
    ],
    tech: [
      'React',
      'Next.js',
      'TypeScript',
      'Redux',
      'Styled Components',
      'Storybook',
      'Monorepo (Lerna)',
      'Webpack',
    ],
  },
  {
    id: 'smart-ui-icims',
    company: 'SMART-UI',
    client: 'iCIMS',
    role: 'Frontend Developer (Outsourced)',
    period: '2019 – 2021',
    location: 'Kharkiv, Ukraine',
    description:
      'Cloud-based recruiting software for commercial and global employers.',
    url: 'https://www.icims.com',
    achievements: [
      'Created MPA (Front End) for iCIMS customers',
      'Worked across two frontend teams',
    ],
    tech: [
      'HTML5',
      'CSS3',
      'SASS/SCSS/LESS',
      'JavaScript',
      'jQuery',
      '.dot templates',
      'Webpack',
    ],
  },
  {
    id: 'smart-ui-jollytech',
    company: 'SMART-UI',
    client: 'Jolly Tech',
    role: 'Frontend Developer (Outsourced)',
    period: '2019 – 2021',
    location: 'Kharkiv, Ukraine',
    description:
      'Mobile apps, software and systems for online event registration, visitor management, and printing photos.',
    url: 'https://www.jollytech.com',
    achievements: [
      'Refactored existing MPA and updated UI',
      'Modernized frontend stack',
    ],
    tech: [
      'HTML5',
      'CSS3',
      'SASS/SCSS/LESS',
      'JavaScript',
      'jQuery',
      'PHP Templates',
      'Gulp',
    ],
  },
  {
    id: 'smart-ui-weorder',
    company: 'SMART-UI',
    client: 'WeOrder / QuickOrder',
    role: 'Frontend Developer (Outsourced)',
    period: '2019 – 2021',
    location: 'Kharkiv, Ukraine',
    description: 'Food ordering application with 200+ client styling sets.',
    url: 'https://app.weorder.com/',
    achievements: [
      'Modified React/React Native app views for 200+ clients',
      'Styling customization without markup access',
    ],
    tech: ['React', 'React Native', 'CSS'],
  },
] as const;

export const CLIENTS = [
  { id: 'unity', name: 'Unity Technologies', url: 'https://cloud.unity.com' },
  { id: 'icims', name: 'iCIMS', url: 'https://www.icims.com' },
  { id: 'jollytech', name: 'JollyTech', url: 'https://www.jollytech.com' },
  { id: 'pepsico', name: 'PepsiCo', url: 'https://www.pepsicojobs.com/main/' },
  { id: 'comcast', name: 'Comcast', url: 'https://jobs.comcast.com/' },
  { id: 'fedex', name: 'FedEx', url: 'https://careers.fedex.com/' },
  {
    id: 'spirit-airlines',
    name: 'Spirit Airlines',
    url: 'https://careers.spirit.com/careers-home/',
  },
  {
    id: 'hertz',
    name: 'Hertz',
    url: 'https://jobs.hertzcareers.com/#en/sites/CX_1',
  },
  {
    id: 'statefarm',
    name: 'StateFarm',
    url: 'https://jobs.statefarm.com/main/',
  },
  {
    id: 'dr-pepper',
    name: 'Dr Pepper',
    url: 'https://careers.keurigdrpepper.com/en',
  },
  { id: 'weorder', name: 'WeOrder', url: 'https://app.weorder.com/' },
  {
    id: 'audienzz',
    name: 'Audienzz',
    url: 'https://www.audienzz.ch/home',
  },
  {
    id: 'motor-range',
    name: 'Motor Range',
    url: 'https://www.motorrange.com',
  },
  { id: 'swansway', name: 'Swansway', url: 'https://www.swansway.com' },
  { id: 'autostore', name: 'AutoStore', url: 'https://www.autostore.com' },
  {
    id: 'first-citizens',
    name: 'First Citizens Bank',
    url: 'https://jobs.firstcitizens.com/',
  },
  {
    id: 'cheesecake-factory',
    name: 'Cheesecake Factory',
    url: 'https://www.cakecareers.com/main/',
  },
  {
    id: 'ascension-health',
    name: 'Ascension Health',
    url: 'https://jobs.ascension.org/us/en/all-jobs',
  },
  {
    id: 'ardenthealth-health',
    name: 'Ardent Health',
    url: 'https://jobs.ardenthealth.com/careers/',
  },
  {
    id: 'wipro',
    name: 'Wipro',
    url: 'https://careers.wipro.com/',
  },
  {
    id: 'aloha-petroleum',
    name: 'Aloha Petroleum',
    url: 'https://www.alohagas.com/careers/careers-at-aloha-petroleum',
  },
] as const;

export const PORTFOLIO_FILTERS = [
  { id: 'all', label: 'All Missions' },
  { id: 'spa', label: 'SPA / Dashboard' },
  { id: 'mpa', label: 'MPA / Websites' },
  { id: 'mobile', label: 'Mobile' },
] as const;

export const PORTFOLIO_ITEMS = [
  {
    id: 'audienzz-home',
    title: 'Audienzz — Home',
    description:
      'Digital advertising platform home website built with Next.js & Styled Components.',
    url: 'https://www.audienzz.ch/home',
    tags: ['React', 'Next.js', 'TypeScript', 'Styled Components'],
    filter: 'spa',
    image: '/images/portfolio/audienzz.png',
  },
  {
    id: 'adconsole',
    title: 'Audienzz — AdConsole',
    description:
      'Modular advertising dashboard for comprehensive ad marketing management.',
    url: 'https://www.adconsole.ch/login',
    tags: ['React', 'Redux', 'TypeScript', 'Storybook'],
    filter: 'spa',
    image: '/images/portfolio/adconsole.png',
  },
  {
    id: 'weorder',
    title: 'WeOrder/QuickOrder',
    description:
      'Custom-themed WeOrder client application, food ordering platform with 200+ custom client styling sets.',
    url: 'https://app.weorder.com/?app=voksenaasen',
    tags: ['React', 'CSS Customization'],
    filter: 'mobile',
    image: '/images/portfolio/weorder.png',
  },
  {
    id: 'jollytech',
    title: 'JollyTech Platform',
    description:
      'Online event registration, visitor management and photo printing systems.',
    url: 'https://www.jollytech.com',
    tags: ['HTML5', 'SCSS', 'jQuery', 'Gulp'],
    filter: 'mpa',
    image: '/images/portfolio/jollytech.png',
  },
  {
    id: 'icims',
    title: 'iCIMS Recruiting Sites',
    description: 'Cloud-based recruiting software MPA for global employers.',
    url: 'https://www.icims.com',
    tags: ['HTML5', 'SCSS', 'JavaScript', 'Webpack'],
    filter: 'mpa',
    image: '/images/portfolio/icims.png',
  },
  {
    id: 'epam-dashboard',
    title: 'Enterprise AI Dashboard',
    description:
      'Custom dashboard with robust Asset Management and AI-based service integrations.',
    url: 'https://cloud.unity.com/',
    tags: ['React', 'React Query', 'TypeScript', 'Material UI'],
    filter: 'spa',
    image: '/images/portfolio/UAM.png',
  },
] as const;

export const CERTIFICATIONS = [
  {
    id: 'claude-developer',
    name: 'Claude Certified Developer',
    issuer: 'Anthropic',
  },
  {
    id: 'claude-associate',
    name: 'Claude Certified Associate',
    issuer: 'Anthropic',
  },
  {
    id: 'claude-architect',
    name: 'Claude Certified Architect',
    issuer: 'Anthropic',
  },
  {
    id: 'ai-fluency',
    name: 'AI Fluency: Framework & Foundations',
    issuer: 'Anthropic',
  },
  { id: 'claude-101', name: 'Claude 101', issuer: 'Anthropic' },
  {
    id: 'claude-code-action',
    name: 'Claude Code in Action',
    issuer: 'Anthropic',
  },
  {
    id: 'agent-skills',
    name: 'Introduction to Agent Skills',
    issuer: 'Anthropic',
  },
  {
    id: 'intro-mcp',
    name: 'Introduction to Model Context Protocol',
    issuer: 'Anthropic',
  },
  {
    id: 'intro-subagents',
    name: 'Introduction to Subagents',
    issuer: 'Anthropic',
  },
  {
    id: 'mcp-advanced',
    name: 'MCP: Advanced Topics',
    issuer: 'Anthropic',
  },
  {
    id: 'aws-practitioner',
    name: 'AWS Cloud Practitioner Essentials',
    issuer: 'AWS',
  },
  { id: 'aws-essentials', name: 'AWS Essentials', issuer: 'A Cloud Guru' },
  {
    id: 'hubspot',
    name: 'Certified HubSpot CMS Developer',
    issuer: 'HubSpot',
  },
  {
    id: 'cs-essentials',
    name: 'ContentStack: Essentials',
    issuer: 'ContentStack',
  },
  {
    id: 'cs-modeling',
    name: 'ContentStack Content Modeling',
    issuer: 'ContentStack',
  },
  {
    id: 'cs-dev',
    name: 'ContentStack Developer Onboarding',
    issuer: 'ContentStack',
  },
  {
    id: 'cs-workflow',
    name: 'ContentStack Workflow Foundations',
    issuer: 'ContentStack',
  },
] as const;

export const STATS = [
  { id: 'experience', label: 'Years of Force', value: 7, suffix: '+' },
  { id: 'projects', label: 'Missions Completed', value: 25, suffix: '+' },
  { id: 'clients', label: 'Allies Served', value: 15, suffix: '+' },
  { id: 'coffee', label: 'Cups of Caf', value: 12000, suffix: '+' },
] as const;

export const SOFT_SKILLS = [
  {
    id: 'leader',
    label: 'Team Lead / Commander',
    icon: '/icons/vader.png',
  },
  {
    id: 'teamwork',
    label: 'Team Player',
    icon: '/icons/mill.png',
  },
  {
    id: 'communication',
    label: 'Communication Skills',
    icon: '/icons/ds.png',
  },
  {
    id: 'organization',
    label: 'Organizational Skills',
    icon: '/icons/yoda.png',
  },
  {
    id: 'responsibility',
    label: 'Responsibility',
    icon: '/icons/r2.png',
  },
  {
    id: 'purpose',
    label: 'Purposefulness',
    icon: '/icons/mando.png',
  },
] as const;

export const LANGUAGES = [
  { id: 'english', name: 'English', level: 'Advanced (C1 CEFR)' },
  { id: 'ukrainian', name: 'Ukrainian', level: 'Native' },
  { id: 'russian', name: 'Russian', level: 'Native' },
] as const;

export const TESTIMONIALS = [
  {
    id: 'brett',
    name: 'Brett Changus',
    company: 'JollyTech',
    role: 'Project Manager',
    text: 'Serhii is an incredibly talented and dedicated developer. His attention to detail and ability to deliver high-quality work on tight deadlines makes him a true asset to any team.',
    avatar: '/images/testimonials/brett.webp',
  },
] as const;

export const THEME_CONFIG = {
  DARK: 'dark',
  LIGHT: 'light',
  STORAGE_KEY: 'sv-portfolio-theme',
  DEFAULT: 'dark',
} as const;

export const SW_QUOTES = [
  { text: 'Do. Or do not. There is no try.', author: 'Yoda' },
  {
    text: 'The Force will be with you. Always.',
    author: 'Obi-Wan Kenobi',
  },
  {
    text: "In my experience, there's no such thing as luck.",
    author: 'Obi-Wan Kenobi',
  },
  { text: 'Never tell me the odds.', author: 'Han Solo' },
  {
    text: 'I find your lack of faith disturbing.',
    author: 'Darth Vader',
  },
  {
    text: 'The ability to speak does not make you intelligent.',
    author: 'Qui-Gon Jinn',
  },
  {
    text: 'Your focus determines your reality.',
    author: 'Qui-Gon Jinn',
  },
  { text: "Great, kid. Don't get cocky.", author: 'Han Solo' },
  { text: 'Stay on target.', author: 'Gold Five' },
  { text: 'This is the way.', author: 'The Mandalorian' },
] as const;

export const SECTION_TITLES = {
  hero: { title: 'A New Stack Rises', subtitle: 'Fullstack Episode' },
  about: { title: 'The Force Awakens', subtitle: 'About Me' },
  skills: { title: 'The Arsenal', subtitle: 'Technical Skills' },
  experience: { title: 'Mission Logs', subtitle: 'Work Experience' },
  clients: {
    title: 'Allied Forces',
    subtitle: "Companies I've Worked With And Sites I've Contributed To",
  },
  portfolio: { title: 'Holocron Archive', subtitle: 'Featured Projects' },
  certifications: { title: 'Jedi Trials', subtitle: 'Certifications' },
  contact: { title: 'open channel', subtitle: 'Get In Touch' },
} as const;

export const ANIMATION = {
  LIGHTSABER_GLOW_DURATION: 2,
  SECTION_REVEAL_DELAY: 0.15,
  SECTION_REVEAL_DURATION: 0.6,
} as const;
