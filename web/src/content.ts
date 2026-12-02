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
};

export type InfraNode = {
  id: string;
  title: string;
  role: Localized;
  body: Localized;
  tech: string[];
  link?: { label: string; url: string };
};

export const brand = profile.brand;
export const age = profile.age;
export const contacts = profile.contacts;

export const ui = {
  work: { uk: 'Роботи', en: 'Work' },
  system: { uk: 'Система', en: 'System' },
  engineering: { uk: 'Інженерія', en: 'Engineering' },
  about: { uk: 'Про мене', en: 'About' },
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
  { href: '#about', label: ui.about, index: '04' },
  { href: '#contact', label: ui.contact, index: '05' },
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
