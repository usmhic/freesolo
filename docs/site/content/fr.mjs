export default {
  name: 'FreeSolo',
  meta: {
    title: 'Un jeu d’histoire pour ceux qui voyagent seuls',
    description:
      'FreeSolo transforme une ville en courtes missions d’histoire à résoudre sur place. Cinq villes, 33 missions, quatre langues, chaque fait avec sa source.',
    tagline: 'Un jeu d’histoire pour la ville où vous êtes.',
  },
  hero: {
    title: 'Chaque rue a une histoire. Jouez-la.',
    lead: 'FreeSolo transforme la ville que vous visitez en courtes missions d’histoire. Celle-ci est à Tanger, et la photo devient nette quand vous trouvez.',
    wrong: 'Ce n’est pas ça. Réessayez, ou demandez un indice.',
    won: 'Dans le jeu, cela vaut 100 miles et le premier tampon de votre passeport.',
    cta: 'Voir la suite du voyage',
    photo: 'Photo :',
    photos: 'Photos :',
  },
  problem: {
    title: 'On peut traverser huit siècles et ne voir qu’une place',
    text: 'Voyager seul, c’est aller à son rythme. C’est aussi n’avoir personne pour vous dire ce que vous regardez. Un guide papier récite, et une visite de groupe décide de l’heure du départ. FreeSolo vous pose une question, et il faut lever les yeux pour y répondre.',
  },
  steps: {
    title: 'Une journée à Tanger',
    lead: 'Ce sont de vrais écrans de l’application.',
    items: [
      [
        'Dites où vous êtes',
        'Choisissez une ville. Les trois premières missions de chacune sont gratuites, sans compte.',
      ],
      [
        'Recevez une balade',
        'Indiquez combien de jours vous restez. Les missions sont rangées dans l’ordre de la marche et réparties sur ces jours.',
      ],
      [
        'Regardez de près',
        'Chaque mission est un vrai lieu, avec une question. La photo reste floue jusqu’à la réponse.',
      ],
      [
        'Lisez ce qui s’est passé',
        'Vos propres mots comptent, en quatre langues. Puis l’histoire s’ouvre, avec ses sources.',
      ],
      [
        'Récoltez un tampon',
        'Chaque mission rapporte des miles et un tampon dans votre passeport. Tamponnez toute une ville et vous voilà du coin.',
      ],
    ],
  },
  cities: {
    title: 'Cinq villes pour commencer',
    lead: 'Chaque mission tient dans un fichier, avec ses sources, en quatre langues. Quiconque connaît une ville peut proposer la suivante.',
  },
  cases: {
    title: 'Pour qui',
    items: [
      {
        who: 'Voyageurs solo',
        title: 'Une raison de sortir, et de la compagnie quand on veut',
        points: [
          'Jouer à son rythme',
          'Apprendre la ville en marchant',
          'Rejoindre un petit voyage, douze personnes au plus',
        ],
      },
      {
        who: 'Hôtes',
        title: 'Un petit groupe dans les lieux que vous aimez',
        points: ['Publier votre itinéraire', 'Lire chaque demande', 'Choisir qui vient'],
      },
      {
        who: 'Villes et musées',
        title: 'Des visiteurs qui s’arrêtent et regardent',
        points: [
          'Les emmener plus loin que la place connue',
          'Raconter l’histoire avec ses sources',
          'Parler quatre langues dès le premier jour',
        ],
      },
    ],
  },
  ranks: {
    title: 'On commence excursionniste',
    text: 'Les miles s’additionnent de ville en ville. Les rangs se gagnent en jouant. Ils ne s’achètent pas.',
  },
  market: {
    title: 'De plus en plus de gens partent seuls',
    values: ['16,1 %', '4,5 millions', '1,52 milliard'],
    items: [
      'des voyageurs prévoient de partir seuls au prochain voyage, contre 13,8 % un an plus tôt.',
      'de voyages en solo réservés sur Hostelworld entre juillet 2025 et juin 2026.',
      'd’arrivées de touristes internationaux en 2025, un record.',
    ],
  },
  model: {
    title: 'Comment il peut gagner de l’argent',
    text: 'Les packs de ville existent déjà dans l’application et sont gratuits pendant le pilote. Les deux autres sont des idées à tester.',
    items: [
      [
        'Les packs de ville',
        'Les premières missions sont gratuites. Un pack ouvre le reste de la ville, pour toujours.',
      ],
      [
        'Une commission sur les voyages',
        'Une petite part de chaque place réservée, due seulement si le voyage a lieu.',
      ],
      [
        'Des villes partenaires',
        'Un office de tourisme ou un musée finance les missions sur ses propres rues. Elles restent gratuites.',
      ],
    ],
  },
  today: {
    title: 'Le jeu fonctionne. Il lui faut des joueurs sur le trottoir.',
    done: [
      'Ce qui marche',
      [
        '33 missions à Tanger, Porto, Cordoue, Rotterdam et Salzbourg',
        'Français, anglais, arabe et espagnol',
        'Des voyages de groupe, avec demandes, hôtes et discussion',
        'Un site web, et une application iOS et Android qui fonctionne mais n’est pas encore dans les stores',
      ],
    ],
    next: [
      'La suite',
      [
        'Un premier pilote avec des voyageurs dans une ville',
        'D’autres villes : Lisbonne, Rome et Kyoto sont en préparation',
        'L’App Store et Google Play',
      ],
    ],
  },
  ask: {
    title: 'Vous connaissez une ville par cœur ?',
    text: 'Historiens, hôtes, auberges, offices de tourisme : faisons la prochaine balade ensemble.',
  },
};
