// The technical pages, in English only.
export default {
  next: {
    tech: 'How it’s built',
    contribute: 'Take part',
    docs: 'Read the guides',
    ai: 'Start with an AI assistant',
    tutorial: 'Follow the guided tour',
  },
  tech: {
    title: 'One API that knows the rules',
    lead: 'A Spring Boot API owns the data and the rules. A Next.js site and an Expo app play on top of it. The history itself is plain files in the repository.',
    facts: [
      ['33', 'missions, one JSON file each'],
      ['4', 'languages in every mission'],
      ['1', 'database, with a schema per domain'],
      ['0', 'accounts needed for the first missions'],
    ],
    flow: {
      title: 'Follow a request',
      text: 'Pick a scenario and watch which part of the system does the work.',
      nodes: {
        browser: 'Game, trips and admin',
        mobile: 'Trips, routes and chat',
        web: 'Pages, and a proxy to the API',
        api: 'Owns data, sign-in and rules',
        content: 'Cities, missions, sources',
        db: 'Players, trips, progress',
        files: 'Uploaded photos',
        ai: 'Judges free answers',
      },
      flows: [
        {
          name: 'Solve a mission',
          steps: [
            ['browser', 'A player types what they found, in any of the four languages.'],
            ['web', 'Next.js passes the call to the API. The browser never talks to it directly.'],
            ['content', 'The answer is compared with the accepted ones in the mission’s file.'],
            [
              'ai',
              'If that isn’t enough and a key is set, a model judges the player’s own words or photo.',
            ],
            [
              'db',
              'For a signed-in player, the stardust is saved. A guest’s stays in the browser.',
            ],
          ],
        },
        {
          name: 'Join a group trip',
          steps: [
            ['mobile', 'A member asks to join a trip from the phone.'],
            ['api', 'The request, the notification and the group chat are handled in one place.'],
            ['db', 'Each domain writes to its own schema, inside one transaction when it matters.'],
            ['api', 'The host reads the request and chooses. The member is told either way.'],
          ],
        },
        {
          name: 'Upload a photo',
          steps: [
            ['browser', 'A host adds a photo to a trip.'],
            ['api', 'The API receives it. The website never touches storage.'],
            ['files', 'It’s stored in MinIO, or in any S3-compatible service.'],
          ],
        },
      ],
    },
    decisions: {
      title: 'Decisions, with their price',
      items: [
        [
          'The API owns everything',
          'Schema, sign-in and rules live in one service, so the web and mobile apps stay thin.',
          'Both apps depend on that one service.',
        ],
        [
          'Missions are files',
          'A historian can propose one in a pull request, and a test checks its languages and sources.',
          'Publishing a mission means releasing the API.',
        ],
        [
          'One schema per domain',
          'Clear borders between modules, with simple transactions and one deployment.',
          'The borders hold by discipline and review, not by a network.',
        ],
        [
          'The first missions need no account',
          'A traveller can play within seconds. Progress stays in the browser until they sign in.',
          'Clearing the browser clears a guest’s stars.',
        ],
        [
          'The web app checks the session itself',
          'It verifies the signed cookie without asking the API each time.',
          'Both must share the same secret.',
        ],
        [
          'AI is a second opinion',
          'Known answers are matched first. A model only helps with free wording and photos, and only if a key is set.',
          'Without a key, unusual wording can be refused.',
        ],
      ],
    },
    stack: {
      title: 'The stack',
      parts: {
        api: ['API', 'A modular monolith: one deployment, eight modules, versioned migrations.'],
        web: ['Website', 'The game, group trips, a route planner, the admin and a help centre.'],
        mobile: [
          'Mobile app',
          'Trips, hosting, requests, maps and notifications from one codebase.',
        ],
        data: [
          'Data',
          'Relational data in PostgreSQL, photos and documents in S3-compatible storage.',
        ],
        tests: [
          'Tests',
          'API tests on a real database, web unit tests, and a check that every mission is complete.',
        ],
        ops: [
          'Delivery',
          'Images for the API and the website, a Compose stack and optional dashboards.',
        ],
      },
    },
    integrations: {
      title: 'What it connects to',
      items: [
        ['OpenRouter', 'Any vision-capable model can judge free answers and photos.'],
        [
          'OpenRouteService',
          'Real walking and road routes. Without a key, distances are straight-line estimates.',
        ],
        ['OpenStreetMap', 'Map tiles, or your own tile server.'],
        ['Resend', 'Sign-in codes and emails. In development they’re printed in the log.'],
        ['Google and Apple', 'Optional sign-in, next to the emailed code.'],
        ['Expo push', 'Notifications for requests, answers and confirmed trips.'],
      ],
    },
    api: {
      title: 'Play it from a terminal',
      text: 'The game’s endpoints are public: list the cities, plan a journey, open a mission, try an answer. The running API serves its full reference at /swagger-ui.html.',
    },
    quality: {
      title: 'What keeps it honest',
      items: [
        [
          'Every fact has a source',
          'A mission without a link to where it was published doesn’t pass the tests.',
        ],
        ['Every text in four languages', 'Missions and interface alike. A test compares the keys.'],
        ['No passwords', 'Sign-in is a six-digit code by email, or Google or Apple.'],
        ['Real database in tests', 'CI runs the API’s tests against PostgreSQL.'],
        [
          'Code scanning',
          'CodeQL reads the Java, the TypeScript and the workflows on every change.',
        ],
        [
          'Photos are credited',
          'Each one names its author and licence, in the file and on the page.',
        ],
      ],
    },
    scale: {
      title: 'Grows when you need it',
      text: 'The API and the website keep no session in memory, so more copies can run side by side. The guide says when each step is worth it.',
      items: [
        ['One server', 'Docker Compose with HTTPS in front and regular backups.'],
        ['Managed data', 'PostgreSQL and storage move to managed services first.'],
        [
          'More copies',
          'Several APIs behind a load balancer, with a shared cache once limits must be shared.',
        ],
      ],
    },
  },
  contribute: {
    title: 'Add a city, a mission or a fix',
    lead: 'You don’t have to write code. A mission is a text file: a place, a question, a story and its sources.',
    stepsTitle: 'Your first change',
    steps: [
      [
        'Get the code',
        'You need Docker with Compose v2. The template says how to generate each secret.',
      ],
      [
        'Start the game',
        'The first build takes a few minutes. Sign-in codes are printed in the API log.',
      ],
      [
        'Run the checks',
        'The same ones as CI, for the parts you changed. The API’s tests need PostgreSQL.',
      ],
      [
        'Open a pull request',
        'Work on a branch and use Conventional Commits. Say how you tested it.',
      ],
    ],
    waysTitle: 'Ways to help',
    ways: [
      [
        'Write a mission',
        'Level 5 of the tour takes you from a place you know to a playable mission.',
      ],
      [
        'Improve a translation',
        'Each language is one file, and a test tells you if something is missing.',
      ],
      ['Report a problem', 'A wrong date counts too. Tell us which mission, and your source.'],
      ['Report a vulnerability', 'Privately, please. The security policy says how.'],
    ],
  },
  ai: {
    title: 'Start with an AI assistant',
    lead: 'The repository tells your assistant how it works. Open it in Claude Code, Copilot, Cursor or any tool that reads AGENTS.md, and ask.',
    stepsTitle: 'From clone to pull request',
    steps: [
      [
        'Open the project',
        'Your assistant reads AGENTS.md first: the map, the commands, the conventions and what it must never do. Claude Code is shown here; any other tool opens the same folder.',
        'git clone https://github.com/usmhic/freesolo.git\ncd freesolo\nclaude',
        'sh',
      ],
      [
        'Ask for a tour',
        'Read the files it names. You’ll need to judge its work later.',
        'Read AGENTS.md and ARCHITECTURE.md. Then explain, with file names, what happens when a player submits an answer to a mission.',
        'text',
      ],
      [
        'Run it together',
        'Docker is enough to play the whole game.',
        'Create my local .env with generated secrets, start the stack with Docker Compose, and tell me how to sign in as the admin.',
        'text',
      ],
      [
        'Make one small change',
        'Give it the sources. It can write the file, but it can’t know what happened in your street.',
        'Add a mission about this place in Porto, using only the two sources I paste below. Follow the content guide, write all four languages, and show me the question before the files.',
        'text',
      ],
      [
        'Check, then propose',
        'The same checks run in CI. Read the whole diff, and check every date against its source.',
        'pnpm --dir web test && mvn -f api/pom.xml verify',
        'sh',
      ],
    ],
    rulesTitle: 'Rules for the assistant, and for you',
    rulesText: 'AI-assisted changes are welcome. Say in the pull request which parts it wrote.',
    rules: [
      ['You answer for the change', 'Read it and run it before you send it.'],
      ['No invented history', 'Every claim needs a source you have opened yourself.'],
      ['The API owns the rules', 'The web and mobile apps ask it. They don’t decide.'],
      ['Mission ids never change', 'Players’ progress is stored under them.'],
      ['Four languages, every time', 'A test fails when one is missing.'],
      ['No secrets in a prompt or a commit', 'The template’s secrets stay empty.'],
    ],
    agents: 'Read AGENTS.md',
  },
  docs: {
    tutorial: ['Guided tour', 'Seven levels, from the first run to the first pull request'],
    'tutorial-1': ['1. Wake the city', 'Run the whole stack with one command'],
    'tutorial-2': ['2. Sign in without a mailbox', 'How sign-in works without passwords'],
    'tutorial-3': ['3. Play from the terminal', 'The public game API'],
    'tutorial-4': ['4. Follow one request', 'Web, API, content and database together'],
    'tutorial-5': ['5. Write your own mission', 'Content, validation and tests'],
    'tutorial-6': ['6. Watch it breathe', 'Metrics and dashboards'],
    'tutorial-7': ['7. Boss level', 'Ship a real change'],
    'tutorial-end': ['The finish', 'What you’ve seen, and where to go next'],
    architecture: ['Architecture', 'Parts, data flow and design decisions'],
    modules: ['API modules', 'Which module owns what, and who may call whom'],
    scaling: ['Hosting and scaling', 'Where to host each part, and rough costs'],
    development: ['Development', 'Set up, run and test each part'],
    configuration: ['Configuration', 'Every setting, its default and when you need it'],
    deployment: ['Deployment', 'Go live, migrate, update and release'],
    'mobile-delivery': ['Mobile delivery', 'Signing, testers and the stores'],
    observability: ['Observability', 'Prometheus metrics and a Grafana dashboard'],
    missions: ['Cities and missions', 'How to write one, with every field explained'],
    api: ['API guide', 'Modules, endpoints and optional services'],
    'example-play-api': ['Play through the API', 'A small Node script with no dependencies'],
    'example-production': ['Production Compose', 'One server with automatic HTTPS'],
    contributing: ['Contribution guide', 'Branches, commits, checks and reviews'],
    'code-of-conduct': ['Code of conduct', 'How we treat each other'],
    security: ['Security policy', 'Report a vulnerability in private'],
    changelog: ['Changelog', 'What changed, version by version'],
  },
};
