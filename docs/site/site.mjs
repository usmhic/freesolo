// What this site shows that isn't words or colours: the project, its guides and its code.
export default {
  repo: 'usmhic/freesolo',
  license: 'AGPL-3.0-or-later',
  defaultLang: 'en',
  themeColor: '#10263a',
  logo: {
    main: 'docs/site/brand/logo.png',
    dark: 'docs/site/brand/logo-dark.png',
    ar: 'docs/site/brand/logo.png',
    arDark: 'docs/site/brand/logo-dark.png',
    icon: 'web/public/icon-192.png',
  },
  fonts: ['@fontsource-variable/alexandria/index.css'],
  // Guides: [page name, Markdown file]. Titles and summaries are in content/tech.mjs, under docs.
  docs: [
    {
      id: 'learn',
      pages: [
        ['tutorial', 'docs/tutorial/README.md'],
        ['tutorial-1', 'docs/tutorial/01-wake-the-city.md'],
        ['tutorial-2', 'docs/tutorial/02-sign-in.md'],
        ['tutorial-3', 'docs/tutorial/03-play-from-the-terminal.md'],
        ['tutorial-4', 'docs/tutorial/04-follow-one-request.md'],
        ['tutorial-5', 'docs/tutorial/05-write-a-mission.md'],
        ['tutorial-6', 'docs/tutorial/06-watch-it-breathe.md'],
        ['tutorial-7', 'docs/tutorial/07-boss-level.md'],
        ['tutorial-end', 'docs/tutorial/finish.md'],
      ],
    },
    {
      id: 'architecture',
      pages: [
        ['architecture', 'ARCHITECTURE.md'],
        ['modules', 'api/MODULES.md'],
        ['scaling', 'docs/scaling.md'],
      ],
    },
    {
      id: 'build',
      pages: [
        ['development', 'docs/development.md'],
        ['configuration', 'docs/configuration.md'],
        ['deployment', 'docs/deployment.md'],
        ['mobile-delivery', 'docs/mobile-delivery.md'],
        ['observability', 'docs/observability.md'],
      ],
    },
    {
      id: 'reference',
      pages: [
        ['missions', 'api/src/main/resources/play/README.md'],
        ['api', 'api/README.md'],
      ],
    },
    {
      id: 'examples',
      pages: [
        ['example-play-api', 'examples/play-api/README.md'],
        ['example-production', 'examples/production-compose/README.md'],
      ],
    },
    {
      id: 'contribute',
      pages: [
        ['contributing', 'CONTRIBUTING.md'],
        ['code-of-conduct', 'CODE_OF_CONDUCT.md'],
        ['security', 'SECURITY.md'],
        ['changelog', 'CHANGELOG.md'],
      ],
    },
  ],
  // Who to write to about the project.
  contact: 'https://oussama.hichou.me/#contact',
  // Where the figures in content/, under market, were published.
  market: [
    ['SiteMinder, 2027', 'https://www.siteminder.com/news/changing-traveller-report-2027/'],
    ['Hostelworld, 2026', 'https://www.hostelworld.com/state-of-solo-travel'],
    [
      'UN Tourism, 2026',
      'https://www.untourism.int/news/international-tourist-arrivals-up-4-in-2025-reflecting-strong-travel-demand-around-the-world',
    ],
  ],
  // The walkthrough's screenshots, by name in shots/<language>/.
  steps: ['phone-play', 'phone-city', 'phone-mission', 'phone-story', 'phone-passport'],
  // The system, left to right.
  nodes: [
    { id: 'browser', column: 0, name: 'Browser' },
    { id: 'mobile', column: 0, name: 'Expo app' },
    { id: 'web', column: 1, name: 'Next.js' },
    { id: 'api', column: 1, name: 'Spring Boot API' },
    { id: 'content', column: 2, name: 'Mission files' },
    { id: 'db', column: 2, name: 'PostgreSQL 16' },
    { id: 'files', column: 2, name: 'MinIO / S3' },
    { id: 'ai', column: 2, name: 'OpenRouter', optional: true },
  ],
  stack: [
    [['Java 21', 'Spring Boot 4', 'Spring Security', 'Flyway'], 'api'],
    [['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Leaflet'], 'web'],
    [['Expo', 'React Native'], 'mobile'],
    [['PostgreSQL 16', 'MinIO'], 'data'],
    [['JUnit 5', 'Vitest', 'CodeQL'], 'tests'],
    [['Docker', 'GitHub Actions', 'GHCR', 'Prometheus'], 'ops'],
  ],
  sample: {
    request: 'curl "http://localhost:8080/api/play/cities"',
    response: `[
  {
    "id": "tangier",
    "name": "Tangier",
    "country": "Morocco",
    "emoji": "🕌",
    "tagline": "Where Africa looks across at Europe",
    "center": [35.7855, -5.8125],
    "photo": {
      "url": "/play/photos/city-tangier.webp",
      "author": "Ifni95",
      "license": "CC BY-SA 4.0"
      // ...
    },
    "lessons": 7,
    "freeLessons": 3,
    "points": 1000,
    "unlocked": false,
    "solved": 0
    // ...
  }
  // ...
]`,
  },
  contributeCommands: [
    'git clone https://github.com/usmhic/freesolo.git\ncd freesolo\ncp .env.example .env    # then fill the empty secrets',
    'docker compose up --build    # http://localhost:3002',
    'pnpm --dir web test\npnpm --dir web types:check\nmvn -f api/pom.xml verify',
    'git switch -c feat/my-idea\ngit commit -m "feat(play): my idea"',
  ],
  wayLinks: [
    '{docs}/tutorial-5/',
    '{github}/tree/main/web/lib/i18n/dictionaries',
    '{github}/issues',
    '{docs}/security/',
  ],
};
