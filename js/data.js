/**
 * data.js – Seed default speaking concepts if DB is empty
 *
 * Structure:
 *   Module → Chapter → Concept
 *   Each concept has levels 1-4 activities
 */

const DEFAULT_CONCEPTS = [
  // ── MODULE 1: INTRODUCTIONS ──────────────────────────────
  {
    id: 'c001',
    module: 'Module 1: Introductions',
    chapter: 'Chapter 1: Meeting People',
    title: 'Introduce Yourself',
    language: 'en',
    tags: ['introduction', 'beginner', 'daily'],
    level: 1,
    prompt: 'You are meeting someone for the first time at school. Introduce yourself.',
    situation: 'First day at a new school. A classmate approaches you.',
    scaffolded: [
      'Hi, my name is ___. I am ___ years old.',
      'I am from ___. I study ___.',
      'Nice to meet you! I like ___ and ___.',
    ],
    choices: [
      { text: 'Hi, my name is Alex. Nice to meet you!', correct: true },
      { text: 'I don\'t want to talk.', correct: false },
      { text: 'What do you want?', correct: false },
      { text: 'Hello! I\'m a student here.', correct: true },
    ],
    completion: 'Hi, my name is ___. I am from ___ and I study ___ at this school.',
    dialogue: [
      { speaker: 'Classmate', text: 'Hi there! I\'m Sarah. Are you new here?' },
      { speaker: 'You', text: '___' },
      { speaker: 'Classmate', text: 'Great! What do you study?' },
      { speaker: 'You', text: '___' },
    ],
    freePrompt: 'Record yourself introducing who you are, where you are from, and one thing you enjoy.',
    mermaid: null,
  },
  {
    id: 'c002',
    module: 'Module 1: Introductions',
    chapter: 'Chapter 1: Meeting People',
    title: 'Se présenter (French)',
    language: 'fr',
    tags: ['introduction', 'français', 'débutant'],
    level: 1,
    prompt: 'Vous rencontrez quelqu\'un pour la première fois. Présentez-vous en français.',
    situation: 'Première journée dans une nouvelle école. Un camarade vous aborde.',
    scaffolded: [
      'Bonjour, je m\'appelle ___. J\'ai ___ ans.',
      'Je viens de ___. J\'étudie ___.',
      'Enchanté(e) ! J\'aime ___ et ___.',
    ],
    choices: [
      { text: 'Bonjour, je m\'appelle Marie. Enchantée !', correct: true },
      { text: 'Je ne veux pas parler.', correct: false },
      { text: 'Salut ! Je suis étudiant(e) ici.', correct: true },
      { text: 'Qu\'est-ce que tu veux ?', correct: false },
    ],
    completion: 'Bonjour, je m\'appelle ___. Je viens de ___ et j\'étudie ___ dans cette école.',
    dialogue: [
      { speaker: 'Camarade', text: 'Salut ! Je m\'appelle Léa. Tu es nouveau/nouvelle ici ?' },
      { speaker: 'Vous', text: '___' },
      { speaker: 'Camarade', text: 'Super ! Qu\'est-ce que tu étudies ?' },
      { speaker: 'Vous', text: '___' },
    ],
    freePrompt: 'Enregistrez-vous en vous présentant : votre nom, votre origine et une chose que vous aimez.',
    mermaid: null,
  },

  // ── MODULE 2: DAILY CONVERSATIONS ───────────────────────
  {
    id: 'c003',
    module: 'Module 2: Daily Conversations',
    chapter: 'Chapter 2: Asking for Help',
    title: 'Ask for Directions',
    language: 'en',
    tags: ['daily', 'asking', 'intermediate'],
    level: 2,
    prompt: 'You are lost on campus. Ask someone for directions to the library.',
    situation: 'You are standing near the main entrance and need to find the library.',
    scaffolded: [
      'Excuse me, could you tell me where ___ is?',
      'I\'m looking for ___. Could you help me?',
      'Sorry to bother you, but how do I get to ___?',
    ],
    choices: [
      { text: 'Excuse me, where is the library please?', correct: true },
      { text: 'Library! Now!', correct: false },
      { text: 'Could you help me find the library?', correct: true },
      { text: 'I don\'t know where I am.', correct: false },
    ],
    completion: 'Excuse me, ___ you tell me how to get to the ___? I\'m a bit ___.',
    dialogue: [
      { speaker: 'You', text: '___' },
      { speaker: 'Passerby', text: 'Of course! The library is on the second floor, turn left at the stairs.' },
      { speaker: 'You', text: '___' },
      { speaker: 'Passerby', text: 'No problem, good luck!' },
    ],
    freePrompt: 'Describe how you would ask for help finding a place you\'ve never been to before.',
    mermaid: `graph TD
    A[You are lost] --> B{See someone nearby?}
    B -->|Yes| C[Excuse me...]
    B -->|No| D[Look for signs]
    C --> E[Ask politely]
    E --> F[Thank them]
    F --> G[Follow directions]`,
  },
  {
    id: 'c004',
    module: 'Module 2: Daily Conversations',
    chapter: 'Chapter 2: Asking for Help',
    title: 'Demander de l\'aide (French)',
    language: 'fr',
    tags: ['quotidien', 'demander', 'intermédiaire', 'français'],
    level: 2,
    prompt: 'Vous êtes perdu(e) sur le campus. Demandez à quelqu\'un où se trouve la bibliothèque.',
    situation: 'Vous êtes près de l\'entrée principale et cherchez la bibliothèque.',
    scaffolded: [
      'Excusez-moi, pourriez-vous me dire où se trouve ___ ?',
      'Je cherche ___. Pouvez-vous m\'aider ?',
      'Pardon, comment puis-je aller à ___ ?',
    ],
    choices: [
      { text: 'Excusez-moi, où est la bibliothèque s\'il vous plaît ?', correct: true },
      { text: 'Bibliothèque ! Maintenant !', correct: false },
      { text: 'Pourriez-vous m\'aider à trouver la bibliothèque ?', correct: true },
      { text: 'Je ne sais pas où je suis.', correct: false },
    ],
    completion: 'Excusez-moi, ___ vous me dire comment aller à la ___ ? Je suis un peu ___.',
    dialogue: [
      { speaker: 'Vous', text: '___' },
      { speaker: 'Passant', text: 'Bien sûr ! La bibliothèque est au deuxième étage, tournez à gauche dans les escaliers.' },
      { speaker: 'Vous', text: '___' },
      { speaker: 'Passant', text: 'De rien, bonne chance !' },
    ],
    freePrompt: 'Décrivez comment vous demanderiez de l\'aide pour trouver un endroit que vous ne connaissez pas.',
    mermaid: null,
  },

  // ── MODULE 3: EXPRESSING OPINIONS ───────────────────────
  {
    id: 'c005',
    module: 'Module 3: Expressing Opinions',
    chapter: 'Chapter 3: Sharing Views',
    title: 'Express Your Opinion',
    language: 'en',
    tags: ['opinion', 'advanced', 'discussion'],
    level: 3,
    prompt: 'Your teacher asks: "Do you think technology helps students learn better?" Share your opinion.',
    situation: 'Classroom discussion. Your teacher is asking for student opinions.',
    scaffolded: [
      'In my opinion, technology ___ because ___.',
      'I think that ___ . For example, ___.',
      'From my point of view, ___ . However, ___.',
    ],
    choices: [
      { text: 'I think technology helps because we can access information easily.', correct: true },
      { text: 'I don\'t know.', correct: false },
      { text: 'In my opinion, it depends on how we use it.', correct: true },
      { text: 'Technology is bad.', correct: false },
    ],
    completion: 'In my ___, technology ___ students learn because it gives access to ___ resources. However, it can also be a ___ if not used properly.',
    dialogue: [
      { speaker: 'Teacher', text: 'What do you think about using phones in class?' },
      { speaker: 'You', text: '___' },
      { speaker: 'Teacher', text: 'Interesting! Can you give an example?' },
      { speaker: 'You', text: '___' },
      { speaker: 'Teacher', text: 'Very good point!' },
    ],
    freePrompt: 'Give your opinion on whether social media is good or bad for students. Use at least 3 sentences.',
    mermaid: `graph LR
    A[Topic] --> B[State your opinion]
    B --> C[Give a reason]
    C --> D[Provide an example]
    D --> E[Acknowledge other views]
    E --> F[Conclude]`,
  },
  {
    id: 'c006',
    module: 'Module 3: Expressing Opinions',
    chapter: 'Chapter 3: Sharing Views',
    title: 'Exprimer son opinion (French)',
    language: 'fr',
    tags: ['opinion', 'avancé', 'discussion', 'français'],
    level: 3,
    prompt: 'Votre professeur demande : "Pensez-vous que la technologie aide les étudiants à mieux apprendre ?" Donnez votre avis.',
    situation: 'Discussion en classe. Votre professeur demande l\'avis des étudiants.',
    scaffolded: [
      'À mon avis, la technologie ___ parce que ___.',
      'Je pense que ___ . Par exemple, ___.',
      'De mon point de vue, ___ . Cependant, ___.',
    ],
    choices: [
      { text: 'Je pense que la technologie aide car on peut accéder facilement à l\'information.', correct: true },
      { text: 'Je ne sais pas.', correct: false },
      { text: 'À mon avis, cela dépend de la façon dont on l\'utilise.', correct: true },
      { text: 'La technologie est mauvaise.', correct: false },
    ],
    completion: 'À mon ___, la technologie ___ les étudiants à apprendre car elle donne accès à des ressources ___. Cependant, elle peut aussi être une ___ si elle n\'est pas utilisée correctement.',
    dialogue: [
      { speaker: 'Professeur', text: 'Que pensez-vous de l\'utilisation des téléphones en classe ?' },
      { speaker: 'Vous', text: '___' },
      { speaker: 'Professeur', text: 'Intéressant ! Pouvez-vous donner un exemple ?' },
      { speaker: 'Vous', text: '___' },
      { speaker: 'Professeur', text: 'Très bon point !' },
    ],
    freePrompt: 'Donnez votre avis sur les réseaux sociaux : sont-ils bons ou mauvais pour les étudiants ? Utilisez au moins 3 phrases.',
    mermaid: null,
  },

  // ── MODULE 4: FREE SPEAKING ──────────────────────────────
  {
    id: 'c007',
    module: 'Module 4: Free Speaking',
    chapter: 'Chapter 4: Fluency Practice',
    title: 'Describe Your Day',
    language: 'en',
    tags: ['fluency', 'advanced', 'daily', 'free'],
    level: 4,
    prompt: 'Describe what you did today from morning to evening. Speak for at least 1 minute.',
    situation: 'You are talking to a friend about your day.',
    scaffolded: [
      'This morning, I woke up at ___ and ___.',
      'Then I ___ before going to ___.',
      'In the afternoon, I ___.',
      'This evening, I plan to ___.',
    ],
    choices: [],
    completion: 'This morning I ___ at ___. Then I ___. In the afternoon, I ___. This evening, I ___.',
    dialogue: [
      { speaker: 'Friend', text: 'Hey! How was your day?' },
      { speaker: 'You', text: '___' },
      { speaker: 'Friend', text: 'That sounds interesting! What was the best part?' },
      { speaker: 'You', text: '___' },
    ],
    freePrompt: 'Describe your entire day in detail. Try to use past tense and time expressions like "first", "then", "after that", "finally".',
    mermaid: `graph TD
    A[Morning] --> B[Afternoon]
    B --> C[Evening]
    A --> A1[Wake up / Breakfast / School]
    B --> B1[Classes / Lunch / Activities]
    C --> C1[Homework / Dinner / Relax]`,
  },
  {
    id: 'c008',
    module: 'Module 4: Free Speaking',
    chapter: 'Chapter 4: Fluency Practice',
    title: 'Raconter sa journée (French)',
    language: 'fr',
    tags: ['fluidité', 'avancé', 'quotidien', 'libre', 'français'],
    level: 4,
    prompt: 'Décrivez ce que vous avez fait aujourd\'hui du matin au soir. Parlez pendant au moins 1 minute.',
    situation: 'Vous parlez à un ami de votre journée.',
    scaffolded: [
      'Ce matin, je me suis levé(e) à ___ et ___.',
      'Ensuite, j\'ai ___ avant d\'aller à ___.',
      'L\'après-midi, j\'ai ___.',
      'Ce soir, je prévois de ___.',
    ],
    choices: [],
    completion: 'Ce matin, je ___ à ___. Ensuite, j\'ai ___. L\'après-midi, j\'ai ___. Ce soir, je ___.',
    dialogue: [
      { speaker: 'Ami(e)', text: 'Salut ! Comment s\'est passée ta journée ?' },
      { speaker: 'Vous', text: '___' },
      { speaker: 'Ami(e)', text: 'C\'est intéressant ! Quel a été le meilleur moment ?' },
      { speaker: 'Vous', text: '___' },
    ],
    freePrompt: 'Décrivez votre journée en détail. Essayez d\'utiliser le passé composé et des expressions de temps comme "d\'abord", "ensuite", "après", "enfin".',
    mermaid: null,
  },
];

function seedDefaultData() {
  const existing = DB.getConcepts();
  if (existing.length > 0) return;

  DEFAULT_CONCEPTS.forEach(c => {
    DB.saveConcept(c);
    // Initialize SM-2 state
    const state = SM2.createState();
    DB.saveReview({
      conceptId:   c.id,
      ef:          state.ef,
      interval:    state.interval,
      repetitions: state.repetitions,
      nextReview:  state.nextReview,
    });
  });

  // Rebuild tags
  DB.rebuildTags();

  // Init progress
  DB.saveProgress({
    totalSessions: 0,
    streakDays:    0,
    lastSessionDate: null,
    sessions: [],
  });
}
