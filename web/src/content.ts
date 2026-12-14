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
  images: string[];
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
  price: number;
  term: Localized;
  includes: Localized[];
  monthly?: boolean;
};

export type CaseStudy = {
  id: string;
  problem: Localized;
  approach: Localized;
  result: Localized;
  metrics: { label: Localized; value: string }[];
  gallery: { src: string; alt: Localized }[];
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
    id: 'omegaproxy',
    index: '01',
    name: 'EdgeProxy',
    year: '2026',
    status: { uk: 'У розробці', en: 'In development' },
    summary: {
      uk: 'Self-hosted edge-проксі: Go-шлюз, бінарний мультиплексор тунелів, агент, control plane і дашборд. TLS-термінація, ACME, rate limiting і маршрутизація за хостом.',
      en: 'Self-hosted edge proxy: a Go gateway, binary tunnel multiplexer, agent, control plane and dashboard. TLS termination, ACME, rate limiting and host routing.',
    },
    role: {
      uk: 'Архітектура, Go-шлюз, протокол тунелю, control plane',
      en: 'Architecture, Go gateway, tunnel protocol, control plane',
    },
    stack: ['Go', 'Node.js', 'React', 'Firestore', 'Docker'],
    url: 'https://github.com/ItOmegaDev/OmegaProxy',
    visual: 'monolith',
    images: [
      '/work/omegaproxy/hero.webp',
      '/work/omegaproxy/gallery-1.webp',
      '/work/omegaproxy/gallery-2.webp',
      '/work/omegaproxy/gallery-3.webp',
      '/work/omegaproxy/gallery-4.webp',
    ],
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
    images: [
      '/work/discordauth/hero.webp',
      '/work/discordauth/gallery-1.webp',
      '/work/discordauth/gallery-2.webp',
      '/work/discordauth/gallery-3.webp',
      '/work/discordauth/gallery-4.webp',
    ],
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
    images: [
      '/work/adminmc/hero.webp',
      '/work/adminmc/gallery-1.webp',
      '/work/adminmc/gallery-2.webp',
      '/work/adminmc/gallery-3.webp',
      '/work/adminmc/gallery-4.webp',
    ],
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
    images: [
      '/work/omegamc/hero.webp',
      '/work/omegamc/gallery-1.webp',
      '/work/omegamc/gallery-2.webp',
      '/work/omegamc/gallery-3.webp',
      '/work/omegamc/gallery-4.webp',
    ],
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
      title: 'EdgeProxy',
      role: { uk: 'Маршрутизація · reverse proxy', en: 'Routing · reverse proxy' },
      body: {
        uk: 'Власний reverse proxy на Go: host-маршрутизація, per-IP rate limiting, сертифікати й мультиплексований тунель до внутрішніх сервісів.',
        en: 'A Go reverse proxy: host routing, per-IP rate limiting, certificates and a multiplexed tunnel to internal services.',
      },
      tech: ['Go', 'TLS', 'ACME', 'Rate limiting'],
      link: { label: 'EdgeProxy', url: 'https://github.com/ItOmegaDev/OmegaProxy' },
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
      org: { uk: 'EdgeProxy (self-hosted edge proxy)', en: 'EdgeProxy (self-hosted edge proxy)' },
      description: {
        uk: 'Go data plane: TLS-термінація, ACME, хост-маршрутизація, rate limiting. Власний бінарний протокол тунелю (SYN/DATA/FIN/PING). Node.js control plane + React дашборд. Телеметрія, керування сертифікатами.',
        en: 'Go data plane: TLS termination, ACME, host routing, rate limiting. Custom binary tunnel protocol (SYN/DATA/FIN/PING). Node.js control plane + React dashboard. Telemetry, certificate management.',
      },
      stack: ['Go', 'Node.js', 'React', 'PostgreSQL', 'Docker', 'TLS', 'ACME'],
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
      uk: 'Промо-сторінка з логікою переконання: офер, переваги, соцдокази, заклики до дії.',
      en: 'A promotional page built to persuade: offer, benefits, social proof, calls to action.',
    },
    price: 60,
    term: { uk: '2-4 дні', en: '2-4 days' },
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
      uk: 'Серверна логіка, схема даних, авторизація, валідація, документація ендпоінтів.',
      en: 'Server logic, data schema, authorization, validation, endpoint documentation.',
    },
    price: 90,
    term: { uk: '4-7 днів', en: '4-7 days' },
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
      uk: 'Кастомний функціонал: кабінети, ролі, адмін-панель, інтеграції зі сторонніми API.',
      en: 'Custom functionality: accounts, roles, admin panel, third-party API integrations.',
    },
    price: 150,
    term: { uk: '7-14 днів', en: '7-14 days' },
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
    price: 15,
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
  omegaproxy: {
    id: 'omegaproxy',
    problem: {
      uk: 'Потрібен власний edge-проксі для self-hosted інфраструктури: TLS-термінація, ACME-сертифікати, rate limiting, маршрутизація за Host-заголовком, мультиплексовані тунелі до внутрішніх сервісів без публічних портів.',
      en: 'Need a custom edge proxy for self-hosted infrastructure: TLS termination, ACME certificates, rate limiting, host-header routing, multiplexed tunnels to internal services without public ports.',
    },
    approach: {
      uk: 'Data plane на Go 1.22: власний фреймований протокол тунелю (SYN/DATA/FIN/PING) замість HTTP-обгортки. TLS-термінація з автоматичним ACME. Control plane на Node.js/Express + React дашборд: телеметрія, керування тунелями, сертифікатами. PostgreSQL для стану, Docker для ізоляції.',
      en: 'Go 1.22 data plane: custom framed tunnel protocol (SYN/DATA/FIN/PING) instead of HTTP wrapper. TLS termination with automated ACME. Node.js/Express control plane + React dashboard: telemetry, tunnel and certificate management. PostgreSQL for state, Docker for isolation.',
    },
    result: {
      uk: 'Працюючий edge, що термінує TLS, видає сертифікати, мультиплексує десятки тунелів на одному порту. Dashboard показує live-метрики. Жодного публічного порту окрім 80/443. Готовий до розширення: WAF, caching, auth gateway.',
      en: 'Working edge that terminates TLS, issues certificates, multiplexes dozens of tunnels on one port. Dashboard shows live metrics. Zero public ports except 80/443. Extensible: WAF, caching, auth gateway ready.',
    },
    metrics: [
      { label: { uk: 'Data plane', en: 'Data plane' }, value: 'Go 1.22' },
      { label: { uk: 'TLS/ACME', en: 'TLS/ACME' }, value: 'auto' },
      { label: { uk: 'Protocol', en: 'Protocol' }, value: 'custom binary' },
      { label: { uk: 'Tunnels/port', en: 'Tunnels/port' }, value: '10+' },
      { label: { uk: 'Latency overhead', en: 'Latency overhead' }, value: '<1ms' },
    ],
    gallery: [
      { src: '/work/omegaproxy/hero.webp', alt: { uk: 'EdgeProxy dashboard - тунелі та сертифікати', en: 'EdgeProxy dashboard - tunnels and certificates' } },
      { src: '/work/omegaproxy/gallery-1.webp', alt: { uk: 'Control plane - телеметрія тунелів', en: 'Control plane - tunnel telemetry' } },
      { src: '/work/omegaproxy/gallery-2.webp', alt: { uk: 'CLI агент - підключення тунелю', en: 'CLI agent - tunnel connection' } },
      { src: '/work/omegaproxy/gallery-3.webp', alt: { uk: 'ACME сертифікати - автоматична видача', en: 'ACME certificates - automated issuance' } },
      { src: '/work/omegaproxy/gallery-4.webp', alt: { uk: 'Rate limiting - per-IP правила', en: 'Rate limiting - per-IP rules' } },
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
    gallery: [
      { src: '/work/discordauth/hero.webp', alt: { uk: 'DiscordAuth - вікно верифікації в грі', en: 'DiscordAuth - in-game verification dialog' } },
      { src: '/work/discordauth/gallery-1.webp', alt: { uk: 'Discord бот - підтвердження коду', en: 'Discord bot - code confirmation' } },
      { src: '/work/discordauth/gallery-2.webp', alt: { uk: 'Paper dialog UI (1.21.6+)', en: 'Paper dialog UI (1.21.6+)' } },
      { src: '/work/discordauth/gallery-3.webp', alt: { uk: 'TAB список - верифіковані гравці', en: 'TAB list - verified players' } },
      { src: '/work/discordauth/gallery-4.webp', alt: { uk: 'Config YAML - rate limiting', en: 'Config YAML - rate limiting' } },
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
    gallery: [
      { src: '/work/adminmc/hero.webp', alt: { uk: 'AdminMC - RBAC панель у грі', en: 'AdminMC - in-game RBAC panel' } },
      { src: '/work/adminmc/gallery-1.webp', alt: { uk: 'Аудит-лог - історія дій', en: 'Audit log - action history' } },
      { src: '/work/adminmc/gallery-2.webp', alt: { uk: 'Блокування команд - config', en: 'Command blocking - config' } },
      { src: '/work/adminmc/gallery-3.webp', alt: { uk: 'Vanish режим - TAB приховування', en: 'Vanish mode - TAB hiding' } },
      { src: '/work/adminmc/gallery-4.webp', alt: { uk: 'Бани з тривалістю - інтерфейс', en: 'Timed bans - interface' } },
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
    gallery: [
      { src: '/work/omegamc/hero.webp', alt: { uk: 'OmegaMC - веб-панель мережі', en: 'OmegaMC - network web panel' } },
      { src: '/work/omegamc/gallery-1.webp', alt: { uk: 'Velocity проксі - конфіг', en: 'Velocity proxy - config' } },
      { src: '/work/omegamc/gallery-2.webp', alt: { uk: 'Geyser/Floodgate - Bedrock підключення', en: 'Geyser/Floodgate - Bedrock connection' } },
      { src: '/work/omegamc/gallery-3.webp', alt: { uk: 'Purpur бекенд - yaml оптимізація', en: 'Purpur backend - yaml optimization' } },
      { src: '/work/omegamc/gallery-4.webp', alt: { uk: 'Docker Compose - оркестрація', en: 'Docker Compose - orchestration' } },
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