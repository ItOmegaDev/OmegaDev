import profile from '../../api/data/profile.json';

export type Localized = { uk: string; en: string };

export type Project = {
  id: string;
  index: string;
  name: string;
  year: string;
  status: Localized;
  summary: Localized;
  role: Localized;
  stack: string[];
  url?: string;
  visual: 'monolith' | 'protocol' | 'ledger' | 'network';
  /** Real captures only. Empty means the case shows a structural plate instead. */
  images: string[];
  /** Data path through the system, drawn as a plate when there is no capture. */
  chain?: string[];
};

export type InfraNode = {
  id: string;
  title: string;
  role: Localized;
  body: Localized;
  tech: string[];
  link?: { label: string; url: string };
};

export type CVEntry = {
  year: string;
  role: Localized;
  org: Localized;
  description: Localized;
  stack: string[];
};

export type Service = {
  id: string;
  name: Localized;
  description: Localized;
  /** A range is from-to, a single number is the floor ("від $300"). */
  price: { from: number; to?: number };
  term: Localized;
  includes: Localized[];
  monthly?: boolean;
};

export type CaseRow = { key: string; value: Localized };

/** A deep technical frame of a case film strip. No screenshots are invented. */
export type CaseDetail = {
  title: Localized;
  body: Localized;
  rows: CaseRow[];
};

export type CaseStudy = {
  id: string;
  problem: Localized;
  approach: Localized;
  result: Localized;
  metrics: { label: Localized; value: string }[];
  /** Only real captures live here; entries without a src are skipped. */
  gallery: { src: string; alt: Localized }[];
  details: CaseDetail[];
};

export const brand = profile.brand;
export const age = profile.age;
export const contacts = profile.contacts;

export const ui = {
  work: { uk: 'Роботи', en: 'Work' },
  system: { uk: 'Система', en: 'System' },
  engineering: { uk: 'Інженерія', en: 'Engineering' },
  about: { uk: 'Про мене', en: 'About' },
  cv: { uk: 'Резюме', en: 'CV' },
  services: { uk: 'Послуги', en: 'Services' },
  contact: { uk: 'Контакт', en: 'Contact' },
  menu: { uk: 'Меню', en: 'Menu' },
  close: { uk: 'Закрити', en: 'Close' },
  theme: { uk: 'Змінити тему', en: 'Switch theme' },
  language: { uk: 'Змінити мову', en: 'Switch language' },
  skip: { uk: 'Перейти до контенту', en: 'Skip to content' },
  available: { uk: 'Відкритий до проєктів', en: 'Available for projects' },
  scroll: { uk: 'Скрольте', en: 'Scroll' },
  local: { uk: 'Харків, UA', en: 'Kharkiv, UA' },
};

export const nav = [
  { href: '#work', label: ui.work, index: '01' },
  { href: '#system', label: ui.system, index: '02' },
  { href: '#engineering', label: ui.engineering, index: '03' },
  { href: '#services', label: ui.services, index: '04' },
  { href: '#about', label: ui.about, index: '05' },
  { href: '#cv', label: ui.cv, index: '06' },
  { href: '#contact', label: ui.contact, index: '07' },
];

export const hero = {
  titleLines: [
    { uk: 'Софт,', en: 'Software,' },
    { uk: 'і все,', en: 'and everything' },
    { uk: 'що під ним.', en: 'under it.' },
  ],
  lead: {
    uk: 'Незалежний інженер. Backend, інтерфейси й інфраструктура - від першого рядка до production.',
    en: 'Independent engineer. Backend, interfaces and infrastructure - from the first line to production.',
  },
  primary: { uk: 'Дивитись роботи', en: 'See the work' },
  secondary: { uk: 'Написати', en: 'Get in touch' },
  index: '00',
};

export const manifesto = {
  line: {
    uk: 'Проєктую системи, а не екрани. Кожен шар має причину існування - від схеми даних до останнього пікселя.',
    en: 'I design systems, not screens. Every layer has a reason to exist - from the data model to the last pixel.',
  },
  ticker: ['BUILD', 'DEPLOY', 'OBSERVE', 'OPERATE', 'REPEAT'],
  facts: [
    { value: '05', label: { uk: 'шарів системи', en: 'system layers' } },
    { value: '04', label: { uk: 'власні проєкти', en: 'own projects' } },
    { value: '01', label: { uk: 'людина від початку до кінця', en: 'person end to end' } },
  ],
};

export const workCopy = {
  title: { uk: 'Системи', en: 'Systems' },
  note: {
    uk: 'Не галерея скріншотів. Кожен проєкт - окремий шар інфраструктури, який працює або свідомо зупинений.',
    en: 'Not a screenshot gallery. Every project is a layer of infrastructure that runs, or was deliberately stopped.',
  },
  problem: { uk: 'Задача', en: 'Problem' },
  role: { uk: 'Роль', en: 'Role' },
  stack: { uk: 'Стек', en: 'Stack' },
  open: { uk: 'Відкрити репозиторій', en: 'Open repository' },
  featured: { uk: 'Провідний проєкт', en: 'Lead project' },
  viewCase: { uk: 'Кейс', en: 'Case study' },
};

export const projects: Project[] = [
  {
    id: 'signalgate',
    index: '01',
    name: 'SignalGate',
    year: '2026',
    status: { uk: 'Референс-реалізація', en: 'Reference build' },
    summary: {
      uk: 'Self-hosted edge reverse proxy: Go-шлюз із бінарним мультиплексованим тунелем, Go CLI-агент, Node.js control plane і React-дашборд. SNI-TLS, per-IP rate limiting і маршрутизація за субдоменом.',
      en: 'Self-hosted edge reverse proxy: a Go gateway with a binary multiplexed tunnel, a Go CLI agent, a Node.js control plane and a React dashboard. SNI TLS, per-IP rate limiting and subdomain routing.',
    },
    role: {
      uk: 'Архітектура, Go-шлюз, протокол тунелю, control plane',
      en: 'Architecture, Go gateway, tunnel protocol, control plane',
    },
    stack: ['Go', 'Node.js', 'React', 'Firestore', 'Docker'],
    url: 'https://github.com/ItOmegaDev/SignalGate',
    visual: 'monolith',
    images: ['/work/signalgate/dashboard.png'],
    chain: ['INTERNET', 'GO GATEWAY :443', 'TUNNEL :4242', 'AGENT', 'LOCAL SERVICE'],
  },
  {
    id: 'discordauth',
    index: '02',
    name: 'DiscordAuth',
    year: '2025-2026',
    status: { uk: 'Працює', en: 'Live' },
    summary: {
      uk: "Один jar для Velocity і Paper/Purpur: зв'язує Minecraft-акаунт із Discord і вимагає пароль до входу. BCrypt, сесії, захист від повторного підключення.",
      en: 'One jar for Velocity and Paper/Purpur: links a Minecraft account to Discord and requires a password before joining. BCrypt, sessions, reconnect protection.',
    },
    role: {
      uk: 'Плагін, протокол авторизації, безпека сесій',
      en: 'Plugin, auth protocol, session security',
    },
    stack: ['Java 25', 'Velocity', 'JDA', 'BCrypt', 'PlaceholderAPI'],
    url: 'https://github.com/ItOmegaDev/DiscordAuth',
    visual: 'protocol',
    images: [],
    chain: ['JOIN', 'LIMBO', 'DISCORD /verify', 'PASSWORD', 'WORLD'],
  },
  {
    id: 'adminmc',
    index: '03',
    name: 'AdminMC',
    year: '2025-2026',
    status: { uk: 'Працює', en: 'Live' },
    summary: {
      uk: 'Адміністрування Survival-серверів із рольовою моделлю доступу: блокування команд, бани з тривалістю, vanish і аудит-лог.',
      en: 'Survival server administration with role-based access: command blocking, timed bans, vanish mode and an audit log.',
    },
    role: {
      uk: 'Модель дозволів, команди, аудит',
      en: 'Permission model, commands, audit trail',
    },
    stack: ['Java', 'Paper/Purpur', 'YAML'],
    url: 'https://github.com/ItOmegaDev/AdminMC',
    visual: 'ledger',
    images: [],
    chain: ['PLAYER', 'ROLE by UUID', 'COMMAND GATE', 'AUDIT LOG'],
  },
  {
    id: 'omegamc',
    index: '04',
    name: 'OmegaMC',
    year: '2025-2026',
    status: { uk: 'Працює', en: 'Live' },
    summary: {
      uk: 'Minecraft-мережа на Velocity + Purpur: проксі, бекенди, крос-платформа Java і Bedrock в одному світі, безпека та щоденна експлуатація.',
      en: 'A Minecraft network on Velocity + Purpur: proxy, backends, cross-platform Java and Bedrock in one world, security and daily operations.',
    },
    role: {
      uk: 'Мережева архітектура та експлуатація',
      en: 'Network architecture and operations',
    },
    stack: ['Velocity', 'Purpur', 'Geyser', 'Docker', 'Linux'],
    url: 'https://github.com/ItOmegaDev/OmegaMC',
    visual: 'network',
    images: [],
    chain: ['CLIENT', 'VELOCITY', 'GEYSER / FLOODGATE', 'PURPUR BACKENDS'],
  },
];

export const infra = {
  title: { uk: 'Один edge. Уся система.', en: 'One edge. The whole system.' },
  note: {
    uk: 'Логічна схема, не точна топологія. Без приватних адрес і вигаданих метрик: живі дані є тільки в health-вузлі.',
    en: 'A logical map, not the exact topology. No private addresses and no invented metrics: live data exists only in the health node.',
  },
  hint: { uk: 'Оберіть вузол', en: 'Select a node' },
  roleLabel: { uk: 'Роль', en: 'Role' },
  techLabel: { uk: 'Технології', en: 'Technology' },
  open: { uk: 'Детальніше', en: 'Open' },
  statusLabel: { uk: 'API', en: 'API' },
  dbLabel: { uk: 'База', en: 'Database' },
  live: { uk: 'живі дані', en: 'live data' },
  status: {
    checking: { uk: 'перевірка', en: 'checking' },
    ok: { uk: 'працює', en: 'online' },
    down: { uk: 'недоступний', en: 'unavailable' },
  },
  nodes: [
    {
      id: 'internet',
      title: 'Internet',
      role: { uk: 'Вхідний трафік', en: 'Incoming traffic' },
      body: {
        uk: 'Публічний трафік приходить на один edge. DNS вказує на нього, TLS завершується тут, HTTP перенаправляється на HTTPS.',
        en: 'Public traffic lands on a single edge. DNS points at it, TLS terminates here, and HTTP redirects to HTTPS.',
      },
      tech: ['DNS', 'TLS', 'HTTP/2'],
    },
    {
      id: 'edge',
      title: 'SignalGate',
      role: { uk: 'Маршрутизація · reverse proxy', en: 'Routing · reverse proxy' },
      body: {
        uk: 'Власний reverse proxy на Go: маршрутизація за субдоменом, SNI-термінація TLS, per-IP token bucket і TLS-тунель до внутрішніх сервісів.',
        en: 'A Go reverse proxy: subdomain routing, SNI TLS termination, per-IP token bucket and a TLS tunnel to internal services.',
      },
      tech: ['Go', 'TLS', 'Rate limiting', 'Docker'],
      link: { label: 'SignalGate', url: 'https://github.com/ItOmegaDev/SignalGate' },
    },
    {
      id: 'services',
      title: 'Services',
      role: { uk: 'Застосунки · API', en: 'Applications · APIs' },
      body: {
        uk: 'Сервіси за edge: цей сайт і його API, плагіни авторизації, ігрова мережа та клієнтські інструменти. Кожен у власному контейнері.',
        en: 'Services behind the edge: this site and its API, authentication plugins, the game network and client tools. Each in its own container.',
      },
      tech: ['Node.js', 'Express', 'Java', 'Docker'],
    },
    {
      id: 'data',
      title: 'Data',
      role: { uk: 'Сховище · стан', en: 'Storage · state' },
      body: {
        uk: 'MongoDB для контенту й лічильників, PostgreSQL для реляційних задач, Firestore там, де він справді доречний. Жодного опублікованого назовні порту.',
        en: 'MongoDB for content and counters, PostgreSQL for relational work, Firestore where it actually fits. No port published to the outside.',
      },
      tech: ['MongoDB', 'PostgreSQL', 'Firestore'],
    },
    {
      id: 'monitoring',
      title: 'Monitoring',
      role: { uk: 'Health · логи', en: 'Health · logs' },
      body: {
        uk: 'Health-endpoint, контейнерні healthchecks і серверні логи. На сторінці показано тільки те, що реально вимірюється.',
        en: 'A health endpoint, container healthchecks and server logs. The page shows only what is actually measured.',
      },
      tech: ['Health checks', 'Logs', 'Uptime'],
    },
  ] satisfies InfraNode[],
};

export const engineering = {
  title: { uk: 'Інструменти - це наслідок.', en: 'Tools are a consequence.' },
  note: {
    uk: 'Не відсотки й не логотипи. Рядок нижче - те, з чим я працюю щодня, і де саме це застосовується.',
    en: 'No percentages and no logos. The ledger below is what I work with daily, and where it is actually used.',
  },
  groups: [
    {
      index: '01',
      name: { uk: 'Мови', en: 'Languages' },
      items: ['Go', 'TypeScript', 'JavaScript', 'Python', 'Java', 'Bash'],
      note: { uk: 'Системи, сервіси, плагіни', en: 'Systems, services, plugins' },
    },
    {
      index: '02',
      name: { uk: 'Backend', en: 'Backend' },
      items: ['Node.js', 'Express', 'REST', 'JWT', 'JDA', 'Telegram Bot API'],
      note: { uk: 'API, авторизація, інтеграції', en: 'APIs, auth, integrations' },
    },
    {
      index: '03',
      name: { uk: 'Frontend', en: 'Frontend' },
      items: ['React 19', 'Next.js', 'Vite', 'Tailwind', 'Three.js', 'View Transitions'],
      note: { uk: 'Інтерфейси, motion, 3D', en: 'Interfaces, motion, 3D' },
    },
    {
      index: '04',
      name: { uk: 'Інфраструктура', en: 'Infrastructure' },
      items: ['Linux', 'Docker', 'Caddy', 'Nginx', 'TLS', 'SSH'],
      note: { uk: 'Деплой, мережа, edge', en: 'Deploys, networking, edge' },
    },
    {
      index: '05',
      name: { uk: 'Дані', en: 'Data' },
      items: ['MongoDB', 'PostgreSQL', 'Firestore', 'Redis'],
      note: { uk: 'Схеми, індекси, запити', en: 'Schemas, indexes, queries' },
    },
    {
      index: '06',
      name: { uk: 'Експлуатація', en: 'Operations' },
      items: ['Git', 'GitHub Actions', 'Docker Compose', 'Healthchecks', 'Backups'],
      note: { uk: 'Повторюваність замість героїзму', en: 'Repetition over heroics' },
    },
  ],
  ticker: [
    'GO',
    'TYPESCRIPT',
    'NODE.JS',
    'REACT',
    'DOCKER',
    'LINUX',
    'POSTGRESQL',
    'MONGODB',
    'THREE.JS',
    'CADDY',
  ],
};

export const cv = {
  title: { uk: 'Резюме', en: 'CV' },
  note: {
    uk: 'Шлях від першого рядка коду до production-систем. Без зайвих деталей - тільки факти.',
    en: 'The path from the first line of code to production systems. No fluff - just facts.',
  },
  identity: {
    name: 'Omega',
    title: { uk: 'Software Engineer', en: 'Software Engineer' },
    subtitle: { uk: 'Full-Stack & Infrastructure', en: 'Full-Stack & Infrastructure' },
    location: { uk: 'Харків, Україна · віддалено', en: 'Kharkiv, Ukraine · remote' },
    age: age,
    status: { uk: 'Відкритий до проєктів', en: 'Available for projects' },
  },
  timeline: [
    {
      year: '2025-2026',
      role: { uk: 'Software Engineer (Full-Stack)', en: 'Software Engineer (Full-Stack)' },
      org: { uk: 'Omega Web Workshop', en: 'Omega Web Workshop' },
      description: {
        uk: 'Кастомні сайти та REST API під замовлення. Повний цикл: архітектура, верстка, бекенд, деплой, супровід.',
        en: 'Custom websites and REST APIs for clients. Full cycle: architecture, layout, backend, deploy, maintenance.',
      },
      stack: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Docker', 'Caddy'],
    },
    {
      year: '2025-2026',
      role: { uk: 'Backend Engineer / Systems', en: 'Backend Engineer / Systems' },
      org: { uk: 'OmegaMC (публічна Minecraft-мережа)', en: 'OmegaMC (public Minecraft network)' },
      description: {
        uk: 'Мережева архітектура: Velocity проксі, Purpur бекенди, Geyser/Floodgate крос-платформа. Плагіни авторизації (DiscordAuth), адміністрування (AdminMC). Експлуатація, логування, бекапи, безпека.',
        en: 'Network architecture: Velocity proxy, Purpur backends, Geyser/Floodgate cross-platform. Auth plugins (DiscordAuth), administration (AdminMC). Operations, logging, backups, security.',
      },
      stack: ['Java', 'Velocity', 'Purpur', 'Paper', 'Docker', 'Linux', 'Geyser', 'PostgreSQL'],
    },
    {
      year: '2026',
      role: { uk: 'Systems Engineer (Go)', en: 'Systems Engineer (Go)' },
      org: { uk: 'SignalGate (self-hosted edge reverse proxy)', en: 'SignalGate (self-hosted edge reverse proxy)' },
      description: {
        uk: 'Go data plane: SNI-термінація TLS, маршрутизація за субдоменом, per-IP token bucket. Власний бінарний протокол тунелю (SYN/DATA/FIN/PING/RST/ACK/METRICS) поверх TLS. Go CLI-агент, Node.js control plane + React-дашборд, Firestore через Admin SDK або стан у пам\'яті.',
        en: 'Go data plane: SNI TLS termination, subdomain routing, per-IP token bucket. Custom binary tunnel protocol (SYN/DATA/FIN/PING/RST/ACK/METRICS) over TLS. Go CLI agent, Node.js control plane + React dashboard, Firestore via Admin SDK or in-memory state.',
      },
      stack: ['Go', 'Node.js', 'React', 'Firestore', 'Docker', 'TLS'],
    },
    {
      year: '2025',
      role: { uk: 'Full-Stack Developer', en: 'Full-Stack Developer' },
      org: { uk: 'Нитка (e-commerce MVP)', en: 'Nytka (e-commerce MVP)' },
      description: {
        uk: 'Платформа індивідуального пошиву: каталог, конструктор мірок, замовлення, адмін-панель. Firestore + локальний кеш, Recharts/D3 аналітика, платіжний пайплайн.',
        en: 'Made-to-measure platform: catalogue, measurement builder, orders, admin panel. Firestore + local cache, Recharts/D3 analytics, payment pipeline.',
      },
      stack: ['React 18', 'Node.js', 'Express', 'Firebase', 'Firestore', 'Recharts', 'D3'],
    },
  ],
  education: {
    uk: 'Самостійне вивчення інженерії систем з 2021 року. Практика через власні проєкти та замовлення. Без формального вищого - код як портфоліо.',
    en: 'Self-taught systems engineering since 2021. Practice through own projects and client work. No formal degree - code as portfolio.',
  },
  stack: [
    'Go',
    'Node.js',
    'Next.js 15',
    'React 19',
    'TypeScript',
    'Java',
    'Docker',
    'Linux',
    'PostgreSQL',
    'MongoDB',
    'Redis',
    'Caddy',
    'Nginx',
    'TLS',
    'Git',
    'GitHub Actions',
  ],
  facts: [
    { value: '4+', label: { uk: 'років коду', en: 'years coding' } },
    { value: '12+', label: { uk: 'проєктів у продакшні', en: 'projects in production' } },
    { value: '99.9%', label: { uk: 'uptime цілі', en: 'uptime target' } },
    { value: '0', label: { uk: 'залежностей від фріланс-бірж', en: 'platform dependencies' } },
  ],
};

export const services: Service[] = [
  {
    id: 'landing',
    name: { uk: 'Лендинг', en: 'Landing page' },
    description: {
      uk: 'Односторінковий сайт із адаптивністю, SEO та деплоєм.',
      en: 'A single-page site with responsive layout, SEO and deployment.',
    },
    price: { from: 100, to: 150 },
    term: { uk: '3-5 днів', en: '3-5 days' },
    includes: [
      { uk: 'Структура і копірайт під офер', en: 'Structure and copywriting for the offer' },
      { uk: 'Адаптивна верстка (mobile-first)', en: 'Responsive layout (mobile-first)' },
      { uk: 'Базова SEO + OG/OpenGraph', en: 'Basic SEO + OG/OpenGraph' },
      { uk: 'Деплой на ваш домен (Caddy + TLS)', en: 'Deploy to your domain (Caddy + TLS)' },
    ],
  },
  {
    id: 'api',
    name: { uk: 'REST API + база', en: 'REST API + database' },
    description: {
      uk: 'API, база даних, авторизація, валідація, документація.',
      en: 'API, database, authorization, validation, documentation.',
    },
    price: { from: 150, to: 250 },
    term: { uk: '5-8 днів', en: '5-8 days' },
    includes: [
      { uk: 'Схема даних (PostgreSQL/MongoDB) + міграції', en: 'Data schema (PostgreSQL/MongoDB) + migrations' },
      { uk: 'JWT auth (access/refresh, httpOnly cookies)', en: 'JWT auth (access/refresh, httpOnly cookies)' },
      { uk: 'Zod валідація запитів, OpenAPI спека', en: 'Zod request validation, OpenAPI spec' },
      { uk: 'Docker-образ, healthchecks, логи', en: 'Docker image, healthchecks, logs' },
    ],
  },
  {
    id: 'app',
    name: { uk: 'Вебзастосунок', en: 'Web application' },
    description: {
      uk: 'Кастомний функціонал, RBAC, frontend, backend, деплой.',
      en: 'Custom functionality, RBAC, frontend, backend, deployment.',
    },
    price: { from: 300 },
    term: { uk: '10-20 днів', en: '10-20 days' },
    includes: [
      { uk: 'Архітектура + схема даних + RBAC', en: 'Architecture + data schema + RBAC' },
      { uk: 'React/Next.js фронтенд + TypeScript', en: 'React/Next.js frontend + TypeScript' },
      { uk: 'Node.js/Go бекенд, інтеграції API', en: 'Node.js/Go backend, API integrations' },
      { uk: 'CI/CD, деплой, моніторинг, бекапи', en: 'CI/CD, deploy, monitoring, backups' },
    ],
  },
  {
    id: 'support',
    name: { uk: 'Супровід', en: 'Maintenance' },
    description: {
      uk: 'Оновлення, бекапи, дрібні доробки, контроль що все працює.',
      en: 'Updates, backups, small improvements, keeping things healthy.',
    },
    price: { from: 25 },
    term: { uk: 'щомісяця', en: 'per month' },
    monthly: true,
    includes: [
      { uk: 'Оновлення залежностей + security patches', en: 'Dependency updates + security patches' },
      { uk: 'Автоматичні бекапи БД/файлів', en: 'Automated DB/file backups' },
      { uk: 'Моніторинг uptime + алерти', en: 'Uptime monitoring + alerts' },
      { uk: 'До 2 год дрібних правок/місяць', en: 'Up to 2 hrs minor edits/month' },
    ],
  },
];

export const engagement = [
  {
    uk: 'Фіксована ціна за проєкт; точний розрахунок - після обговорення ТЗ.',
    en: 'Fixed price per project; the final quote follows a scope discussion.',
  },
  {
    uk: 'Передоплата 50%, решта - після здачі та перевірки.',
    en: '50% upfront, the balance on delivery and review.',
  },
  {
    uk: 'Повний вихідний код і 3 дні безоплатних правок після здачі.',
    en: 'Full source code and 3 days of free revisions after delivery.',
  },
  {
    uk: 'Мобільна адаптація входить у вартість, якщо робиться разом із сайтом.',
    en: 'Mobile adaptation is included when built together with the site.',
  },
];

export const caseStudies: Record<string, CaseStudy> = {
  signalgate: {
    id: 'signalgate',
    problem: {
      uk: 'Потрібен власний ingress для self-hosted інфраструктури: SNI-термінація TLS, маршрутизація за субдоменом, per-IP rate limiting і мультиплексовані тунелі до внутрішніх сервісів без публічних портів. Плюс публічний репозиторій як референс-реалізація, а не приватний скрипт.',
      en: 'Need a custom ingress for self-hosted infrastructure: SNI TLS termination, subdomain routing, per-IP rate limiting, multiplexed tunnels to internal services without public ports. Plus a public repository as a reference implementation, not a private script.',
    },
    approach: {
      uk: 'Go 1.22 gateway: власний фреймований протокол тунелю (SYN/DATA/FIN/PING/RST/ACK/METRICS) поверх TLS замість HTTP-обгортки, SNI-термінація, маршрутизація за субдоменом, token bucket на IP. Go CLI-агент із per-tunnel токеном і телеметрією. Node.js/Express control plane + React-дашборд: життєвий цикл тунелів і токенів, ключі admin/viewer, опційний TOTP, метадані сертифікатів. Firestore через Admin SDK або стан у пам\'яті. Docker: шлюз публікує 80/443/4242, дашборд - тільки loopback.',
      en: 'Go 1.22 gateway: a custom framed tunnel protocol (SYN/DATA/FIN/PING/RST/ACK/METRICS) over TLS instead of an HTTP wrapper, SNI termination, subdomain routing, per-IP token bucket. Go CLI agent with a per-tunnel token and telemetry. Node.js/Express control plane + React dashboard: tunnel and token lifecycle, admin/viewer keys, optional TOTP, certificate metadata. Firestore via Admin SDK or in-memory state. Docker: the gateway publishes 80/443/4242, the dashboard stays on loopback.',
    },
    result: {
      uk: 'Робочий self-hosted edge як референс-реалізація: єдині публічні порти 80/443 плюс TLS-тунель 4242, deny-by-default реєстрація тунелів, токени зберігаються лише як SHA-256, control plane за loopback. ACME вмикається опційно збіркою -tags acme; типово шлюз видає self-signed ECDSA сертифікати, і README говорить про це прямо. CI: go vet/test, tsc, unit-тести, gitleaks і DAST (OWASP ZAP) для control plane.',
      en: 'A working self-hosted edge as a reference implementation: the only public ports are 80/443 plus the TLS tunnel on 4242, tunnel registration is deny-by-default, tokens are stored only as SHA-256, the control plane stays on loopback. ACME is opt-in via the -tags acme build; by default the gateway issues self-signed ECDSA certificates, and the README says so. CI: go vet/test, tsc, unit tests, gitleaks and DAST (OWASP ZAP) against the control plane.',
    },
    metrics: [
      { label: { uk: 'Data plane', en: 'Data plane' }, value: 'Go 1.22' },
      { label: { uk: 'Tunnel wire', en: 'Tunnel wire' }, value: 'TLS + mTLS' },
      { label: { uk: 'Agent conns', en: 'Agent conns' }, value: '1024' },
      { label: { uk: 'Rate limit', en: 'Rate limit' }, value: '100 rps / 150 burst' },
      { label: { uk: 'Token at rest', en: 'Token at rest' }, value: 'SHA-256' },
    ],
    gallery: [
      {
        src: '/work/signalgate/dashboard.png',
        alt: { uk: 'Дашборд SignalGate - огляд: RPS, затримка p50/p95/p99 і архітектура Traffic Mesh', en: 'SignalGate dashboard - overview: RPS, p50/p95/p99 latency and the Traffic Mesh architecture' },
      },
    ],
    details: [
      {
        title: { uk: 'Дріт тунелю', en: 'Tunnel wire' },
        body: {
          uk: 'Тунель - один TLS-стрім із власним кадруванням: тип кадру (SYN/DATA/FIN/PING/RST/ACK/METRICS), ідентифікатор потоку, довжина. HTTP-обгортки немає, тому один канал несе довільну кількість запитів, кожен потік закривається окремо, а ACK-кадри тримають вікно потоку. Метрики агента йдуть тим самим дротом.',
          en: 'The tunnel is one TLS stream with its own framing: frame type (SYN/DATA/FIN/PING/RST/ACK/METRICS), stream id, length. No HTTP wrapper, so a single channel carries any number of requests, each stream closes on its own, and ACK frames carry the stream window. Agent metrics travel the same wire.',
        },
        rows: [
          { key: 'FRAME', value: { uk: 'type + stream + len', en: 'type + stream + len' } },
          { key: 'AUTH', value: { uk: 'токен на тунель, SHA-256 у стані', en: 'per-tunnel token, SHA-256 at rest' } },
          { key: 'WIRE', value: { uk: 'TLS типово, mTLS через -tunnel-ca', en: 'TLS by default, mTLS via -tunnel-ca' } },
          { key: 'PORT', value: { uk: '4242', en: '4242' } },
        ],
      },
      {
        title: { uk: 'Data plane', en: 'Data plane' },
        body: {
          uk: 'Go-шлюз тримає публічні порти 80, 443 і 4242: маршрутизація за субдоменом, SNI-термінація TLS, per-IP token bucket (100 rps, burst 150). Приватний IPC для control plane слухає 8081 зі спільним секретом і не виходить за Docker-мережу. Сертифікати типово self-signed ECDSA; Let\'s Encrypt вмикається збіркою -tags acme і прапорцями -acme.',
          en: 'The Go gateway holds the public ports 80, 443 and 4242: subdomain routing, SNI TLS termination, per-IP token bucket (100 rps, burst 150). The private control-plane IPC listens on 8081 with a shared secret and stays inside the Docker network. Certificates are self-signed ECDSA by default; Let\'s Encrypt is enabled with a -tags acme build and the -acme flags.',
        },
        rows: [
          { key: 'INGRESS', value: { uk: '80 / 443 / 4242', en: '80 / 443 / 4242' } },
          { key: 'ROUTING', value: { uk: 'за субдоменом', en: 'by subdomain' } },
          { key: 'LIMITER', value: { uk: 'token bucket на IP', en: 'token bucket per IP' } },
          { key: 'CERTS', value: { uk: 'self-signed типово, ACME opt-in', en: 'self-signed by default, ACME opt-in' } },
        ],
      },
      {
        title: { uk: 'Control plane', en: 'Control plane' },
        body: {
          uk: 'Node.js/Express керує життєвим циклом тунелів і токенів, збирає телеметрію та віддає дашборд. Він не проксіює трафік: зі шлюзом спілкується через приватний IPC зі спільним секретом, слухає loopback і назовні не виставлений. Доступ - іменовані ключі admin/viewer, опційно TOTP; токен агента показується один раз, далі зберігається хеш і є ротація.',
          en: 'Node.js/Express owns the tunnel and token lifecycle, aggregates telemetry and serves the dashboard. It never proxies traffic: it talks to the gateway over private IPC with a shared secret, listens on loopback and is not exposed. Access uses named admin/viewer keys with optional TOTP; an agent token is shown once, then only its hash is kept, and rotation is available.',
        },
        rows: [
          { key: 'LISTEN', value: { uk: '127.0.0.1:3000', en: '127.0.0.1:3000' } },
          { key: 'IPC', value: { uk: '8081 + спільний секрет', en: '8081 + shared secret' } },
          { key: 'STORE', value: { uk: 'Firestore або пам\'ять', en: 'Firestore or in-memory' } },
          { key: 'AUTH', value: { uk: 'admin / viewer + TOTP', en: 'admin / viewer + TOTP' } },
        ],
      },
      {
        title: { uk: 'Поведінка при відмовах', en: 'Failure behaviour' },
        body: {
          uk: 'Авторизація deny by default: без валідного токена, з неактивним тунелем або порожнім хешем потік не реєструється взагалі. Якщо control plane впав, шлюз продовжує обслуговувати вже підключені тунелі. Якщо Firestore не налаштований - стан живе в пам\'яті, і дашборд каже про це прямо, а не вдає персистентність.',
          en: 'Authorization is deny by default: without a valid token, with an inactive tunnel or an empty hash the stream is never registered. If the control plane dies, the gateway keeps serving tunnels that are already connected. Without Firestore, state lives in memory and the dashboard says so instead of pretending to persist.',
        },
        rows: [
          { key: 'NO TOKEN', value: { uk: 'потік відхилено', en: 'stream refused' } },
          { key: 'CONTROL DOWN', value: { uk: 'живі тунелі працюють', en: 'live tunnels keep running' } },
          { key: 'NO STORE', value: { uk: 'у пам\'яті, позначено в UI', en: 'in-memory, flagged in UI' } },
          { key: 'PUBLIC PORTS', value: { uk: '80 / 443 / 4242', en: '80 / 443 / 4242' } },
        ],
      },
    ],
  },
  discordauth: {
    id: 'discordauth',
    problem: {
      uk: 'Minecraft-гравці можуть зайти на сервер без верифікації. Потрібна прив\'язка Discord-акаунту + пароль до входу у світ. Один jar для Velocity (проксі) і Paper/Purpur (бекенди). Захист від повторного підключення, IP rate limiting.',
      en: 'Minecraft players can join without verification. Need Discord account linking + password before entering the world. Single jar for Velocity (proxy) and Paper/Purpur (backends). Reconnect protection, IP rate limiting.',
    },
    approach: {
      uk: 'Velocity плагін v2.0: Discord-верифікація через код у грі + підтвердження командою в Discord. BCrypt для паролів. IP-bound сесії на 20 хв. Paper dialog UI для 1.21.6+, chat fallback для старих клієнтів. PlaceholderAPI + TAB інтеграція. Один jar через спільний API.',
      en: 'Velocity plugin v2.0: Discord verification via in-game code + Discord command confirmation. BCrypt passwords. IP-bound 20-min sessions. Paper dialog UI for 1.21.6+, chat fallback for older clients. PlaceholderAPI + TAB integration. Single jar via shared API.',
    },
    result: {
      uk: 'Працює на OmegaMC (100+ гравців/день). Нуль несанкціонованих входів. Гравці входять через Discord-код раз, далі - пароль. Адміни мають повний аудит. Сумісний з Velocity 3.x і Paper/Purpur 1.21+.',
      en: 'Running on OmegaMC (100+ players/day). Zero unauthorized entries. Players enter via Discord code once, then password. Full admin audit. Compatible with Velocity 3.x and Paper/Purpur 1.21+.',
    },
    metrics: [
      { label: { uk: 'Platform', en: 'Platform' }, value: 'Velocity + Paper/Purpur' },
      { label: { uk: 'Auth method', en: 'Auth method' }, value: 'Discord + BCrypt' },
      { label: { uk: 'Session TTL', en: 'Session TTL' }, value: '20 min' },
      { label: { uk: 'Daily players', en: 'Daily players' }, value: '100+' },
      { label: { uk: 'Unauthorized', en: 'Unauthorized' }, value: '0' },
    ],
    gallery: [],
    details: [
      {
        title: { uk: 'Потік входу', en: 'Auth flow' },
        body: {
          uk: 'Гравець отримує код у грі, вводить /verify <code> у Discord, і акаунт зв\'язується. До цього моменту він стоїть у limbo: заморожений світ, де не можна рухатись, писати в чат або взаємодіяти зі світом - але й не можна втекти повз авторизацію.',
          en: 'A player gets a code in game, types /verify <code> in Discord, and the account is linked. Until then the player sits in limbo: a frozen world where movement, chat and world interaction are blocked - and auth cannot be walked around.',
        },
        rows: [
          { key: 'PLATFORM', value: { uk: 'Velocity + Paper/Purpur', en: 'Velocity + Paper/Purpur' } },
          { key: 'LINK', value: { uk: 'код у грі -> /verify у Discord', en: 'in-game code -> /verify in Discord' } },
          { key: 'HOLD', value: { uk: 'limbo, заморожений', en: 'limbo, frozen' } },
          { key: 'ARTEFACT', value: { uk: 'один jar, платформа авто', en: 'one jar, platform auto-detect' } },
        ],
      },
      {
        title: { uk: 'Пароль', en: 'Password path' },
        body: {
          uk: 'BCrypt-хеш перевіряється поза головним потоком сервера, тому вхід не зупиняє тік. Успішна перевірка створює сесію, прив\'язану до IP, на 20 хвилин: повторний вхід із тієї ж адреси пароль уже не питає, а з нової - питає знову.',
          en: 'The BCrypt hash is verified off the server main thread, so a login never stops the tick. A successful check creates an IP-bound session for 20 minutes: a reconnect from the same address skips the password, a new address does not.',
        },
        rows: [
          { key: 'HASH', value: { uk: 'BCrypt, сіль на пароль', en: 'BCrypt, per-password salt' } },
          { key: 'VERIFY', value: { uk: 'поза головним потоком', en: 'off the main thread' } },
          { key: 'SESSION', value: { uk: 'прив\'язка до IP, 20 хв', en: 'IP-bound, 20 min' } },
          { key: 'UI', value: { uk: 'dialog 1.21.6+ / chat fallback', en: 'dialog 1.21.6+ / chat fallback' } },
        ],
      },
      {
        title: { uk: 'Міст ідентичності', en: 'Identity bridge' },
        body: {
          uk: 'На Paper-бекенді той самий jar працює в bridge-режимі: не авторизує, а лише приймає ідентичність із проксі каналом discordauth:identity. Токен бота лишається на проксі - на бекендах його немає взагалі, тому компрометація бекенду не дає доступу до Discord.',
          en: 'On a Paper backend the same jar runs in bridge mode: it does not authenticate, it only takes the identity from the proxy over the discordauth:identity channel. The bot token stays on the proxy - backends never hold it, so a compromised backend cannot reach Discord.',
        },
        rows: [
          { key: 'MODE', value: { uk: 'bridge', en: 'bridge' } },
          { key: 'CHANNEL', value: { uk: 'discordauth:identity', en: 'discordauth:identity' } },
          { key: 'TOKEN', value: { uk: 'тільки на проксі', en: 'proxy only' } },
          { key: 'PLACEHOLDERS', value: { uk: '%discordauth_nick%, _id, _linked%', en: '%discordauth_nick%, _id, _linked%' } },
        ],
      },
      {
        title: { uk: 'Поверхня зловживань', en: 'Abuse surface' },
        body: {
          uk: 'Ліміт підключень на IP відсікає флуд ще до логіну. Вхід із нової адреси надсилає гравцеві повідомлення в Discord із кнопкою "This wasn\'t me", яка блокує акаунт. Модерація - /ban, /tempban, /unban, /kick - доступна і з гри, і з Discord.',
          en: 'A per-IP connection limit cuts flooding before login. A login from a new address sends the player a Discord message with a "This wasn\'t me" button that blocks the account. Moderation - /ban, /tempban, /unban, /kick - works from game and from Discord.',
        },
        rows: [
          { key: 'RATE LIMIT', value: { uk: 'з\'єднання на IP', en: 'connections per IP' } },
          { key: 'NEW IP', value: { uk: 'алерт у Discord + кнопка блоку', en: 'Discord alert + block button' } },
          { key: 'MODERATION', value: { uk: '/ban /tempban /unban /kick', en: '/ban /tempban /unban /kick' } },
          { key: 'SECRET', value: { uk: 'secrets.yml або DISCORD_TOKEN', en: 'secrets.yml or DISCORD_TOKEN' } },
        ],
      },
    ],
  },
  adminmc: {
    id: 'adminmc',
    problem: {
      uk: 'Survival-сервери потребують гнучкого адміністрування: ролі з спадкуванням, блокування команд (з захистом від обходу), бани з тривалістю, vanish-режим, аудит-лог. Все це в одному плагіні без залежностей.',
      en: 'Survival servers need flexible administration: roles with inheritance, command blocking (bypass-proof), timed bans, vanish mode, audit log. All in one plugin without dependencies.',
    },
    approach: {
      uk: 'RBAC на UUID (стійке до зміни ніків). Спадкування прав: user → staff → owner. Блокування команд з namespace/alias захистом + фільтрація автодоповнення. Бани з тривалістю та причиною. Vanish з приховуванням з TAB/player list. Атомарний запис YAML-конфігу та логів. 15+ адмін-команд.',
      en: 'RBAC on UUID (immune to name changes). Permission inheritance: user → staff → owner. Command blocking with namespace/alias protection + tab-completion filtering. Timed bans with reasons. Vanish with TAB/player list hiding. Atomic YAML config and log writes. 15+ admin commands.',
    },
    result: {
      uk: 'Використовується на OmegaMC Survival. Адміни керують сервером без консолі. Аудит-лог пише кожну дію. Команди не обходять namespace фільтр. Конфіг гаряче перезавантажується. Сумісний з Paper/Purpur/Spigot 1.20+.',
      en: 'Used on OmegaMC Survival. Admins manage server without console. Audit log writes every action. Commands cannot bypass namespace filter. Config hot-reloads. Compatible with Paper/Purpur/Spigot 1.20+.',
    },
    metrics: [
      { label: { uk: 'Roles', en: 'Roles' }, value: '3 (inherit)' },
      { label: { uk: 'Commands', en: 'Commands' }, value: '15+' },
      { label: { uk: 'Ban types', en: 'Ban types' }, value: 'temp/perm' },
      { label: { uk: 'Config', en: 'Config' }, value: 'YAML hot-reload' },
      { label: { uk: 'Audit events', en: 'Audit events' }, value: 'all actions' },
    ],
    gallery: [],
    details: [
      {
        title: { uk: 'Модель дозволів', en: 'Permission model' },
        body: {
          uk: 'Роль зберігається за UUID, а не за ніком: зміна ніка або спуфінг нічого не дає. Ролі успадковуються лінійно - user -> staff -> owner - і кожна дія має власний вузол на кшталт survivaladmin.ban, тому "стафф" не означає "все".',
          en: 'A role is stored by UUID, not by nickname: a name change or spoofing gains nothing. Roles inherit linearly - user -> staff -> owner - and every action has its own node such as survivaladmin.ban, so staff does not mean everything.',
        },
        rows: [
          { key: 'STORAGE', value: { uk: 'UUID, не нік', en: 'UUID, not nickname' } },
          { key: 'ROLES', value: { uk: 'user / staff / owner', en: 'user / staff / owner' } },
          { key: 'INHERIT', value: { uk: 'лінійне спадкування', en: 'linear inheritance' } },
          { key: 'NODES', value: { uk: 'survivaladmin.*', en: 'survivaladmin.*' } },
        ],
      },
      {
        title: { uk: 'Фільтр команд', en: 'Command gate' },
        body: {
          uk: 'Звичайний гравець бачить лише whitelisted команди, решта відсікається до виконання. Обхід через namespace і alias - /bukkit:plugins, /minecraft:gamemode - закритий, а заблоковані команди не з\'являються в автодоповненні, щоб не підказувати, що взагалі існує.',
          en: 'A regular player sees only whitelisted commands; everything else is rejected before execution. Namespace and alias bypass - /bukkit:plugins, /minecraft:gamemode - is closed, and blocked commands never appear in tab completion, so the plugin does not advertise what exists.',
        },
        rows: [
          { key: 'DEFAULT', value: { uk: 'whitelist', en: 'whitelist' } },
          { key: 'BYPASS', value: { uk: 'namespace + alias закриті', en: 'namespace + alias blocked' } },
          { key: 'TAB', value: { uk: 'фільтрується', en: 'filtered' } },
          { key: 'CHECK', value: { uk: 'до виконання', en: 'before execution' } },
        ],
      },
      {
        title: { uk: 'Стан і стійкість до падінь', en: 'State and crash safety' },
        body: {
          uk: 'Ролі й конфіг пишуться атомарно: спершу тимчасовий файл, потім заміна. Якщо сервер упаде посеред запису, попередній файл лишиться цілим - краще втратити одну зміну, ніж увесь список ролей. Ніки зі staff/owner мігрують у UUID при першому вході гравця.',
          en: 'Roles and config are written atomically: a temp file first, then a replace. If the server dies mid-write, the previous file stays intact - better to lose one change than the whole role list. Names in staff/owner migrate to UUID the first time a player joins.',
        },
        rows: [
          { key: 'WRITE', value: { uk: 'temp file + replace', en: 'temp file + replace' } },
          { key: 'FORMAT', value: { uk: 'YAML', en: 'YAML' } },
          { key: 'MIGRATION', value: { uk: 'ніки -> UUID при вході', en: 'names -> UUID on first join' } },
          { key: 'RELOAD', value: { uk: 'без рестарту', en: 'no restart needed' } },
        ],
      },
      {
        title: { uk: 'Аудит і покарання', en: 'Audit and moderation' },
        body: {
          uk: 'Кожна адмін-дія лишає рядок із часом і виконавцем - це єдине джерело правди, коли треба з\'ясувати, хто що зробив. Покарання приймають тривалість у людському форматі: 30m, 1h, 1d, permanent. Vanish ховає адміна і з TAB, і зі світу.',
          en: 'Every admin action leaves a line with a timestamp and an actor - the only source of truth when you need to know who did what. Punishments take a human duration: 30m, 1h, 1d, permanent. Vanish hides an admin from both TAB and the world.',
        },
        rows: [
          { key: 'LOG', value: { uk: 'час + виконавець + дія', en: 'timestamp + actor + action' } },
          { key: 'BANS', value: { uk: '30m / 1h / 1d / permanent', en: '30m / 1h / 1d / permanent' } },
          { key: 'VANISH', value: { uk: 'TAB + світ', en: 'TAB + world' } },
          { key: 'COMMANDS', value: { uk: '15+', en: '15+' } },
        ],
      },
    ],
  },
  omegamc: {
    id: 'omegamc',
    problem: {
      uk: 'Потрібна публічна Minecraft-мережа: Velocity проксі + кілька Purpur бекендів. Крос-платформа Java + Bedrock в одному світі. Авторизація до входу (DiscordAuth), адміністрування (AdminMC). Вся інфраструктура за edge, жодного публічного порту окрім проксі.',
      en: 'Need a public Minecraft network: Velocity proxy + multiple Purpur backends. Cross-platform Java + Bedrock in one world. Pre-world auth (DiscordAuth), administration (AdminMC). All infrastructure behind edge, zero public ports except proxy.',
    },
    approach: {
      uk: 'Velocity 3.x проксі з Geyser/Floodgate для Bedrock. Purpur 1.21 бекенди з оптимізованими yaml. DiscordAuth для пре-ворлд авторизації. AdminMC для RBAC/аудиту. Docker Compose оркестрація. PostgreSQL для логів/стату. Healthchecks + авто-рестарт. Бекапи світів щодня. Caddy на edge для TLS термінації веб-панелі.',
      en: 'Velocity 3.x proxy with Geyser/Floodgate for Bedrock. Purpur 1.21 backends with optimized yaml. DiscordAuth for pre-world auth. AdminMC for RBAC/audit. Docker Compose orchestration. PostgreSQL for logs/state. Healthchecks + auto-restart. Daily world backups. Caddy at edge for web panel TLS.',
    },
    result: {
      uk: 'Стабільна мережа 2025-2026. Java + Bedrock гравці в одному світі під однаковими правилами. 99.9% uptime. Авторизація перед входом у світ - нуль альт-акаунтів. Адмін-панель у браузері. Логи централізовані. Готово до масштабування новими бекендами.',
      en: 'Stable network 2025-2026. Java + Bedrock players in one world under same rules. 99.9% uptime. Pre-world auth - zero alt accounts. Browser admin panel. Centralized logs. Ready to scale with new backends.',
    },
    metrics: [
      { label: { uk: 'Proxy', en: 'Proxy' }, value: 'Velocity 3.x' },
      { label: { uk: 'Backends', en: 'Backends' }, value: 'Purpur 1.21' },
      { label: { uk: 'Cross-play', en: 'Cross-play' }, value: 'Geyser/Floodgate' },
      { label: { uk: 'Uptime', en: 'Uptime' }, value: '99.9%' },
      { label: { uk: 'Daily players', en: 'Daily players' }, value: '100+' },
    ],
    gallery: [],
    details: [
      {
        title: { uk: 'Топологія проксі', en: 'Proxy topology' },
        body: {
          uk: 'Velocity стоїть перед бекендами і є єдиною публічною точкою входу. Гравці ніколи не з\'єднуються з Purpur напряму: форвардинг довіряє лише проксі, тому підмінити UUID або нік у пакеті входу неможливо - бекенд просто не прийме з\'єднання не від свого проксі.',
          en: 'Velocity sits in front of the backends and is the only public entry point. Players never connect to Purpur directly: forwarding trusts the proxy alone, so swapping a UUID or nickname in the login packet is impossible - the backend refuses connections that do not come from its proxy.',
        },
        rows: [
          { key: 'ENTRY', value: { uk: 'тільки Velocity', en: 'Velocity only' } },
          { key: 'BACKENDS', value: { uk: 'Purpur, приватні порти', en: 'Purpur, private ports' } },
          { key: 'FORWARDING', value: { uk: 'довіра лише проксі', en: 'proxy-only trust' } },
          { key: 'LINKS', value: { uk: 'lobby / survival', en: 'lobby / survival' } },
        ],
      },
      {
        title: { uk: 'Крос-платформа', en: 'Cross-play' },
        body: {
          uk: 'Geyser перекладає Bedrock-протокол у Java, Floodgate видає Bedrock-гравцям ідентичність без Java-акаунта. Обидві платформи грають в одному світі під тими самими правилами й проходять той самий шлях авторизації - окремої "спрощеної" гілки для Bedrock немає.',
          en: 'Geyser translates the Bedrock protocol into Java, Floodgate gives Bedrock players an identity without a Java account. Both platforms play in the same world under the same rules and walk the same auth path - there is no simplified side door for Bedrock.',
        },
        rows: [
          { key: 'BEDROCK', value: { uk: 'Geyser + Floodgate', en: 'Geyser + Floodgate' } },
          { key: 'WORLD', value: { uk: 'спільний, один набір правил', en: 'shared, one ruleset' } },
          { key: 'AUTH', value: { uk: 'той самий DiscordAuth', en: 'the same DiscordAuth path' } },
          { key: 'VERSIONS', value: { uk: 'ViaVersion міст', en: 'ViaVersion bridge' } },
        ],
      },
      {
        title: { uk: 'Середовище виконання', en: 'Runtime' },
        body: {
          uk: 'Бекенди на Purpur із відредагованими yaml: дальність симуляції, спавн-ліміти, view-distance. Кожен сервіс у Docker з healthcheck і авто-рестартом, тому завислий бекенд не тягне за собою всю мережу - проксі просто перестає надсилати туди гравців.',
          en: 'Backends run Purpur with tuned yaml: simulation distance, spawn limits, view distance. Every service lives in Docker with a healthcheck and auto-restart, so one stuck backend does not drag the network down - the proxy simply stops sending players there.',
        },
        rows: [
          { key: 'BACKEND', value: { uk: 'Purpur', en: 'Purpur' } },
          { key: 'ISOLATION', value: { uk: 'Docker, сервіс на контейнер', en: 'Docker, one service per container' } },
          { key: 'HEALTH', value: { uk: 'healthcheck + авто-рестарт', en: 'healthcheck + auto-restart' } },
          { key: 'TUNING', value: { uk: 'view-distance, спавн-ліміти', en: 'view distance, spawn limits' } },
        ],
      },
      {
        title: { uk: 'Експлуатація', en: 'Operations' },
        body: {
          uk: 'Щоденні бекапи світів, оновлення плагінів у заплановані вікна, централізовані логи. Адмін-панель стоїть за edge і не має власного публічного порту: назовні відкритий лише проксі, усе інше - внутрішня мережа.',
          en: 'Daily world backups, plugin updates inside planned windows, centralised logs. The admin panel sits behind the edge and has no public port of its own: only the proxy is reachable from outside, everything else stays on the internal network.',
        },
        rows: [
          { key: 'BACKUPS', value: { uk: 'світи, щодня', en: 'worlds, daily' } },
          { key: 'UPDATES', value: { uk: 'вікна обслуговування', en: 'maintenance windows' } },
          { key: 'LOGS', value: { uk: 'централізовані', en: 'centralised' } },
          { key: 'PANEL', value: { uk: 'за edge, loopback', en: 'behind edge, loopback' } },
        ],
      },
    ],
  },
};

export const about = {
  title: { uk: 'Хто це будує.', en: 'Who builds this.' },
  statement: {
    uk: 'Мені цікаві системи, які ламаються о третій ночі - і те, як зробити так, щоб вони не ламалися.',
    en: 'I care about systems that break at 3 a.m. - and about making sure they do not.',
  },
  paragraphs: profile.about.paragraphs,
  facts: [
    { value: `${age}`, label: { uk: 'років', en: 'years old' } },
    { value: 'UA', label: { uk: 'Харків · віддалено', en: 'Kharkiv · remote' } },
    { value: '9', label: { uk: 'проєктів у роботі', en: 'projects in progress' } },
  ],
  principles: [
    {
      index: '01',
      title: { uk: 'Передбачувані деплої', en: 'Predictable deploys' },
      text: {
        uk: 'Краще нудний і повторюваний процес, ніж героїчний реліз о третій ночі.',
        en: 'A boring, repeatable process beats a heroic release at 3 a.m.',
      },
    },
    {
      index: '02',
      title: { uk: 'Зрозумілі логи', en: 'Readable logs' },
      text: {
        uk: 'Якщо систему неможливо діагностувати, вона не готова до production.',
        en: 'If a system cannot be diagnosed, it is not ready for production.',
      },
    },
    {
      index: '03',
      title: { uk: 'Чесні обмеження', en: 'Honest limits' },
      text: {
        uk: 'Краще написати, чого система не робить, ніж обіцяти зайве.',
        en: 'Better to state what a system does not do than to promise too much.',
      },
    },
  ],
  experience: profile.about.experience,
};

export const contact = {
  lines: [
    { uk: 'Створімо', en: "Let's build" },
    { uk: 'щось', en: 'something' },
    { uk: 'міцне.', en: 'durable.' },
  ],
  lead: {
    uk: 'Відкритий до інженерних задач, співпраці та проєктів, де потрібен повний цикл - від архітектури до деплою.',
    en: 'Open to engineering challenges, collaboration and projects that need the full path - from architecture to deployment.',
  },
  cta: { uk: 'Написати', en: 'Start a conversation' },
  footer: { uk: 'Софт і все, що під ним.', en: 'Software, and everything under it.' },
  rights: { uk: 'Усі права захищені', en: 'All rights reserved' },
  backTop: { uk: 'Нагору', en: 'Back to top' },
};

export const titleByLang = {
  uk: 'OMEGA - Software, and everything under it',
  en: 'OMEGA - Software, and everything under it',
};