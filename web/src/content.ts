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
  visual: 'rings' | 'grid' | 'nodes' | 'flow';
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
  infra: { uk: 'Інфра', en: 'Infra' },
  about: { uk: 'Про мене', en: 'About' },
  contact: { uk: 'Контакт', en: 'Contact' },
  available: { uk: 'Відкритий до проєктів', en: 'Available for projects' },
  theme: { uk: 'Змінити тему', en: 'Switch theme' },
  language: { uk: 'Змінити мову', en: 'Switch language' },
  skip: { uk: 'Перейти до контенту', en: 'Skip to content' },
} satisfies Record<string, Localized>;

export const hero = {
  eyebrow: {
    uk: 'Software Engineer / Infrastructure Builder',
    en: 'Software Engineer / Infrastructure Builder',
  },
  titleLines: [
    { uk: 'Будую software.', en: 'Building software.' },
    { uk: 'Проєктую системи.', en: 'Engineering systems.' },
  ],
  lead: {
    uk: 'Проєктую, створюю та підтримую software й інфраструктуру - від backend-систем до production-середовищ.',
    en: 'I design, build and maintain software and infrastructure - from backend systems to production environments.',
  },
  primary: { uk: 'Дивитись проєкти', en: 'Explore projects' },
  secondary: { uk: "Зв'язатися", en: 'Get in touch' },
  tech: ['Go', 'Node.js', 'Linux', 'Networking', 'Docker'],
  scroll: { uk: 'Скрольте, щоб дослідити', en: 'Scroll to explore' },
};

export const projects: Project[] = [
  {
    id: 'omegaproxy',
    index: '01',
    name: 'OmegaProxy',
    year: '2026',
    status: { uk: 'У розробці', en: 'In development' },
    summary: {
      uk: 'Self-hosted edge-проксі: бінарний мультиплексор тунелів, Go-агент, Node.js control plane і React-дашборд. TLS-термінація, ACME, rate limiting.',
      en: 'Self-hosted edge proxy: a binary tunnel multiplexer, Go agent, Node.js control plane and React dashboard. TLS termination, ACME and rate limiting.',
    },
    role: {
      uk: 'Архітектура, Go-шлюз, агент, control plane',
      en: 'Architecture, Go gateway, agent, control plane',
    },
    stack: ['Go', 'Node.js', 'React', 'PostgreSQL', 'Docker'],
    url: 'https://github.com/ItOmegaDev/OmegaProxy',
    visual: 'rings',
  },
  {
    id: 'discordauth',
    index: '02',
    name: 'DiscordAuth',
    year: '2025-2026',
    status: { uk: 'Працює', en: 'Live' },
    summary: {
      uk: "Velocity-плагін, що зв'язує Minecraft-акаунт із Discord і вимагає пароль до входу. Один jar для Velocity та Paper/Purpur.",
      en: 'A Velocity plugin that links a Minecraft account to Discord and requires a password before joining. One jar for Velocity and Paper/Purpur.',
    },
    role: {
      uk: 'Плагін, протокол, безпека авторизації',
      en: 'Plugin, protocol, authentication security',
    },
    stack: ['Java 25', 'Velocity', 'JDA', 'BCrypt', 'PlaceholderAPI'],
    url: 'https://github.com/ItOmegaDev/DiscordAuth',
    visual: 'nodes',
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
    visual: 'grid',
  },
  {
    id: 'omegamc',
    index: '04',
    name: 'OmegaMC',
    year: '2025-2026',
    status: { uk: 'Працює', en: 'Live' },
    summary: {
      uk: 'Minecraft-мережа на Velocity + Purpur: проксі, бекони, крос-платформа Java і Bedrock у одному світі.',
      en: 'A Minecraft network on Velocity + Purpur: proxy, backends, and cross-platform Java and Bedrock in one world.',
    },
    role: {
      uk: 'Мережева архітектура та експлуатація',
      en: 'Network architecture and operations',
    },
    stack: ['Velocity', 'Purpur', 'Geyser', 'Docker', 'Linux'],
    visual: 'flow',
  },
];

export const projectCopy = {
  label: { uk: 'Роботи', en: 'Work' },
  title: { uk: 'Обрані проєкти', en: 'Selected projects' },
  note: {
    uk: 'Чотири системи, які я спроєктував, побудував або підтримую. Кожна з власними обмеженнями.',
    en: 'Four systems I designed, built or operate. Each with its own constraints.',
  },
  stackLabel: { uk: 'Стек', en: 'Stack' },
  roleLabel: { uk: 'Роль', en: 'Role' },
  open: { uk: 'Дивитись код', en: 'View source' },
  all: { uk: 'Усі репозиторії на GitHub', en: 'All repositories on GitHub' },
};

export const infra = {
  label: { uk: 'Інфраструктура', en: 'Infrastructure' },
  title: { uk: 'Як це працює під капотом', en: 'How it runs underneath' },
  note: {
    uk: 'Спрощена логічна схема, не точна топологія. Без приватних адрес, без вигаданих метрик.',
    en: 'A simplified logical view, not the exact topology. No private addresses, no invented metrics.',
  },
  hint: { uk: 'Натисніть на вузол', en: 'Select a node' },
  roleLabel: { uk: 'Роль', en: 'Role' },
  techLabel: { uk: 'Технології', en: 'Technology' },
  open: { uk: 'Детальніше', en: 'Open' },
  statusLabel: { uk: 'Статус API', en: 'API status' },
  status: {
    checking: { uk: 'перевірка', en: 'checking' },
    ok: { uk: 'працює', en: 'online' },
    down: { uk: 'недоступний', en: 'unavailable' },
  },
  dbLabel: { uk: 'База', en: 'Database' },
  nodes: [
    {
      id: 'internet',
      title: 'Internet',
      role: { uk: 'Вхідний трафік', en: 'Incoming traffic' },
      body: {
        uk: 'Публічний трафік приходить на один edge. TLS завершується тут, HTTP перенаправляється на HTTPS, запити маршрутизуються за хостом.',
        en: 'Public traffic lands on a single edge. TLS terminates here, HTTP redirects to HTTPS, and requests route by host.',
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
      link: { label: 'OmegaProxy', url: 'https://github.com/ItOmegaDev/OmegaProxy' },
    },
    {
      id: 'services',
      title: 'Services',
      role: { uk: 'Застосунки · API', en: 'Applications · APIs' },
      body: {
        uk: 'Сервіси за edge: цей сайт і його API, плагіни авторизації, ігрова мережа та клієнтські інструменти.',
        en: 'Services behind the edge: this site and its API, authentication plugins, the game network and client tools.',
      },
      tech: ['Node.js', 'Express', 'Java', 'Docker'],
    },
    {
      id: 'data',
      title: 'Data',
      role: { uk: 'Сховище · стан', en: 'Storage · state' },
      body: {
        uk: 'MongoDB для контенту й лічильників, PostgreSQL для реляційних задач, Firebase там, де він справді доречний. Без опублікованих назовні портів.',
        en: 'MongoDB for content and counters, PostgreSQL for relational work, Firebase where it actually fits. No published ports.',
      },
      tech: ['MongoDB', 'PostgreSQL', 'Firebase'],
    },
    {
      id: 'monitoring',
      title: 'Monitoring',
      role: { uk: 'Метрики · логи · health', en: 'Metrics · logs · health' },
      body: {
        uk: 'Health-endpoint і серверні логи. Показується тільки те, що реально вимірюється - решта позначена як план, а не як факт.',
        en: 'A health endpoint and server logs. Only what is actually measured is shown - the rest is labelled as a plan, not a fact.',
      },
      tech: ['Health checks', 'Logs', 'Uptime'],
    },
  ] satisfies InfraNode[],
};

export const stack = {
  label: { uk: 'Стек', en: 'Stack' },
  title: { uk: 'Інженерний стек', en: 'Engineering stack' },
  note: {
    uk: 'Без відсотків і логотипів заради логотипів - тільки те, з чим я справді працюю.',
    en: 'No percentages and no logos for the sake of logos - only what I actually work with.',
  },
  groups: [
    {
      group: { uk: 'Backend & Systems', en: 'Backend & Systems' },
      desc: {
        uk: 'Серверна логіка, авторизація, черги, інтеграції.',
        en: 'Server logic, authorization, queues, integrations.',
      },
      items: ['Node.js', 'Express', 'Go', 'REST APIs', 'JWT', 'Telegram bots'],
    },
    {
      group: { uk: 'Frontend', en: 'Frontend' },
      desc: {
        uk: 'Інтерфейси, які швидко вантажаться і не заважають читати.',
        en: 'Interfaces that load fast and stay out of the way.',
      },
      items: ['React 18/19', 'Next.js', 'TypeScript', 'Tailwind', 'Motion', 'Vite'],
    },
    {
      group: { uk: 'Infrastructure', en: 'Infrastructure' },
      desc: {
        uk: 'Linux, контейнери, проксі, TLS і деплой без сюрпризів.',
        en: 'Linux, containers, proxies, TLS and deploys without surprises.',
      },
      items: ['Linux', 'Docker', 'Nginx', 'Caddy', 'SSH', 'TLS'],
    },
    {
      group: { uk: 'Data', en: 'Data' },
      desc: {
        uk: 'Схеми, індекси й запити під реальне навантаження.',
        en: 'Schemas, indexes and queries under real load.',
      },
      items: ['MongoDB', 'PostgreSQL', 'Firebase'],
    },
    {
      group: { uk: 'Game servers', en: 'Game servers' },
      desc: {
        uk: 'Мережі, проксі та плагіни, які працюють із живими гравцями.',
        en: 'Networks, proxies and plugins running with real players.',
      },
      items: ['Velocity', 'Purpur/Paper', 'LimboAPI', 'Geyser', 'TAB'],
    },
    {
      group: { uk: 'Tooling', en: 'Tooling' },
      desc: {
        uk: 'Те, що робить роботу повторюваною, а не ручною.',
        en: 'What makes work repeatable instead of manual.',
      },
      items: ['Git', 'GitHub', 'CI/CD', 'Bash', 'Maven', 'n8n'],
    },
  ],
};

export const activity = {
  label: { uk: 'Активність', en: 'Activity' },
  title: { uk: 'Відкритий код', en: 'Open source' },
  note: {
    uk: 'Публічні репозиторії та останній push. Без зірок заради цифри.',
    en: 'Public repositories and their last push. No stars for the sake of a number.',
  },
  repos: [
    {
      name: 'OmegaProxy',
      lang: 'Go',
      date: '2026-11-14',
      url: 'https://github.com/ItOmegaDev/OmegaProxy',
      desc: {
        uk: 'Edge-проксі, тунелі, дашборд',
        en: 'Edge proxy, tunnels, dashboard',
      },
    },
    {
      name: 'DiscordAuth',
      lang: 'Java',
      date: '2026-11-24',
      url: 'https://github.com/ItOmegaDev/DiscordAuth',
      desc: {
        uk: 'Авторизація для Minecraft',
        en: 'Authentication for Minecraft',
      },
    },
    {
      name: 'AdminMC',
      lang: 'Java',
      date: '2026-11-30',
      url: 'https://github.com/ItOmegaDev/AdminMC',
      desc: {
        uk: 'Адміністрування та дозволи',
        en: 'Administration and permissions',
      },
    },
    {
      name: 'OmegaDrive',
      lang: 'Go',
      date: '2026-11-26',
      url: 'https://github.com/ItOmegaDev/OmegaDrive',
      desc: {
        uk: 'Self-hosted сховище',
        en: 'Self-hosted storage',
      },
    },
  ],
  all: { uk: 'Усі репозиторії', en: 'All repositories' },
  count: { uk: '15 публічних репозиторіїв', en: '15 public repositories' },
};

export const experience = {
  label: { uk: 'Досвід', en: 'Experience' },
  title: { uk: 'Що я вже роблю', en: 'What I already run' },
  note: {
    uk: 'Практика, а не посади: те, що реально працює під моїм контролем.',
    en: 'Practice, not job titles: what actually runs under my control.',
  },
  items: profile.about.experience,
};

export const about = {
  label: { uk: 'Про мене', en: 'About' },
  title: { uk: 'Junior за посадою, інженер за підходом', en: 'Junior by title, engineer by approach' },
  paragraphs: profile.about.paragraphs,
  facts: [
    { value: `${age}`, label: { uk: 'років', en: 'years old' } },
    { value: 'UA', label: { uk: 'Україна · віддалено', en: 'Ukraine · remote' } },
    { value: '9', label: { uk: 'проєктів у роботі', en: 'projects in progress' } },
  ],
  principles: [
    {
      title: { uk: 'Передбачувані деплої', en: 'Predictable deploys' },
      text: {
        uk: 'Краще нудний і повторюваний процес, ніж героїчний реліз о третій ночі.',
        en: 'A boring, repeatable process beats a heroic release at 3 a.m.',
      },
    },
    {
      title: { uk: 'Зрозумілі логи', en: 'Readable logs' },
      text: {
        uk: 'Якщо систему неможливо діагностувати, вона не готова до production.',
        en: 'If a system cannot be diagnosed, it is not ready for production.',
      },
    },
    {
      title: { uk: 'Чесні обмеження', en: 'Honest limits' },
      text: {
        uk: 'Краще написати, чого система не робить, ніж обіцяти зайве.',
        en: 'Better to state what a system does not do than to promise too much.',
      },
    },
  ],
};

export const contact = {
  label: { uk: 'Контакт', en: 'Contact' },
  title: { uk: 'Є проєкт?', en: 'Have a project in mind?' },
  title2: { uk: 'Створімо щось вартісне.', en: 'Let us build something meaningful.' },
  lead: {
    uk: 'Відкритий до інженерних задач, співпраці та цікавих проєктів.',
    en: 'Open to engineering challenges, collaborations and interesting projects.',
  },
  cta: { uk: 'Написати', en: 'Get in touch' },
  footer: { uk: 'Зроблено з точністю.', en: 'Built with precision.' },
  rights: { uk: 'Усі права захищені', en: 'All rights reserved' },
};

export const titleByLang = {
  uk: 'Omega - Software Engineer & Infrastructure Builder',
  en: 'Omega - Software Engineer & Infrastructure Builder',
};
