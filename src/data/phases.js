// Phase 1 data for each element
export const PHASE1_DATA = {
  fire: {
    element: 'fire',
    elementName: 'Feu',
    riddle: `Approche de la flamme invisible.
Elle ne danse pas, elle ne crépite pas,
mais elle veille, immobile.`,
    hint: 'Cherche là où la chaleur se cache sans se montrer.',
    location: 'Radiateur / Chauffage',
    qrPath: '/phase-2/fire'
  },
  air: {
    element: 'air',
    elementName: 'Air',
    puzzle: {
      type: 'scramble',
      letters: ['T', 'V', 'U', 'E', 'O', 'R'],
      answer: 'OUVERT',
      instruction: `L'air n'aime pas être enfermé. Remets ces lettres dans le bon ordre.`
    },
    clueAfterPuzzle: `Pour laisser passer l'air, on l'écarte.`,
    location: 'Rideau',
    qrPath: '/phase-2/air'
  },
  water: {
    element: 'water',
    elementName: 'Eau',
    puzzle: {
      type: 'droplets',
      instruction: 'Observe les gouttes tomber et retiens leur ordre.',
      sequences: [
        [3, 1, 7, 4, 2, 8, 5, 6],
        [5, 2, 8, 1, 6, 3, 7, 4],
        [1, 4, 6, 2, 8, 5, 3, 7]
      ]
    },
    clueAfterPuzzle: `Quand l'eau ne tombe plus,
elle repose.

Cherche là où le corps s'immerge
et où le courant s'arrête.`,
    location: 'Baignoire',
    qrPath: '/phase-2/water'
  },
  earth: {
    element: 'earth',
    elementName: 'Terre',
    puzzle: {
      type: 'association',
      instruction: `Rien ne tient par hasard. Associez chaque chose à ce qui la maintient.`,
      zoneA: [
        { id: 1, text: 'Arbre' },
        { id: 2, text: 'Maison' },
        { id: 3, text: 'Montagne' },
        { id: 4, text: 'Pont' },
        { id: 5, text: 'Statue' },
        { id: 6, text: 'Tour' },
        { id: 7, text: 'Corps' },
        { id: 8, text: 'Route' },
        { id: 9, text: 'Mur' },
        { id: 10, text: 'Escalier' }
      ],
      zoneB: [
        { id: 1, text: 'Racines' },
        { id: 2, text: 'Fondations' },
        { id: 3, text: 'Socle' },
        { id: 4, text: 'Base' },
        { id: 5, text: 'Ancrage' },
        { id: 6, text: 'Appui' },
        { id: 7, text: 'Structure' },
        { id: 8, text: 'Sol' },
        { id: 9, text: 'Équilibre' },
        { id: 10, text: 'Poids' }
      ],
      // Correct pairings: A_id -> B_id
      correctPairs: {
        1: 1,  // Arbre -> Racines
        2: 2,  // Maison -> Fondations
        3: 4,  // Montagne -> Base
        4: 5,  // Pont -> Ancrage
        5: 3,  // Statue -> Socle
        6: 6,  // Tour -> Appui
        7: 7,  // Corps -> Structure
        8: 8,  // Route -> Sol
        9: 9,  // Mur -> Équilibre
        10: 10 // Escalier -> Poids
      }
    },
    clueAfterPuzzle: `Je repose sur le sol
sans jamais m'y confondre.

Je couvre sans enfermer.`,
    location: 'Tapis / Sol bas',
    qrPath: '/phase-2/earth'
  }
}

// Phase 2 data
export const PHASE2_DATA = {
  fire: {
    element: 'fire',
    elementName: 'Feu',
    riddle: `La chaleur s'est enfuie,
mais son souvenir reste doux.
Cherche là où la tête se pose
pour rêver de braises.`,
    location: 'Oreiller',
    word: 'BRAISE',
    partnerElement: 'air',
    partnerWord: 'TOURBILLON',
    hintLine1: `C'est étrange… une seconde réponse est nécessaire.`,
    hintLine2: `Tu trouveras ta réponse en suivant les sifflements de la nature.`
  },
  air: {
    element: 'air',
    elementName: 'Air',
    riddle: `L'air se cache parfois
dans les endroits les plus froids.
Cherche là où l'on conserve
ce qui doit rester frais.`,
    location: 'Frigo',
    word: 'TOURBILLON',
    partnerElement: 'fire',
    partnerWord: 'BRAISE',
    hintLine1: `C'est étrange… une seconde réponse est nécessaire.`,
    hintLine2: `Tu trouveras ta réponse là où la chaleur repose.`
  },
  water: {
    element: 'water',
    elementName: 'Eau',
    riddle: `L'eau s'écoule, puis disparaît.
Cherche là où chacun s'isole
pour un instant de solitude.`,
    location: 'Toilettes',
    word: 'ATLANTIQUE',
    partnerElement: 'earth',
    partnerWord: 'STRATOSPHÈRE',
    hintLine1: `C'est étrange… une seconde réponse est nécessaire.`,
    hintLine2: `Tu trouveras ta réponse là où les arbres trouvent leur vie.`
  },
  earth: {
    element: 'earth',
    elementName: 'Terre',
    riddle: `La terre nourrit ce qui pousse.
Cherche là où les racines s'enfoncent,
même à l'intérieur.`,
    location: 'Tapis',
    word: 'STRATOSPHÈRE',
    partnerElement: 'water',
    partnerWord: 'ATLANTIQUE',
    hintLine1: `C'est étrange… une seconde réponse est nécessaire.`,
    hintLine2: `Tu trouveras ta réponse là où tout se purifie.`
  }
}

// Phase 3 data
export const PHASE3_DATA = {
  instruction: `Chaque étoile cache un indice.
Touchez votre étoile.
Chacun a un rôle à jouer.`,
  
  riddles: [
    {
      location: 'Livre',
      letter: 'É',
      riddle: `J'abrite des mondes sans en montrer aucun.
On m'ouvre pour voyager sans bouger.`
    },
    {
      location: 'Fleur',
      letter: 'V',
      riddle: `Je grandis sans marcher,
je parle sans voix.
On me regarde plus qu'on ne m'écoute.`
    },
    {
      location: 'Four',
      letter: 'I',
      riddle: `Je transforme sans magie ce que l'on me confie.
Le temps et la chaleur font mon travail.`
    },
    {
      location: 'TV',
      letter: 'D',
      riddle: `Je montre le monde sans jamais en faire partie.
On me regarde plus que je ne regarde.`
    },
    {
      location: 'Armoire',
      letter: 'E',
      riddle: `J'abrite ce que l'on montre aux autres, mais je reste fermé.
On m'ouvre avant de sortir.`
    },
    {
      location: 'Coffre de voiture',
      letter: 'N',
      riddle: `Je voyage sans voir la route.
On me ferme avant de partir, et on m'ouvre à l'arrivée.`
    },
    {
      location: 'Boîte aux lettres',
      letter: 'C',
      riddle: `Je reçois sans répondre.
On m'ouvre avec l'espoir de trouver quelque chose.`
    },
    {
      location: 'Tiroir de chambre',
      letter: 'E',
      riddle: `Je garde ce que l'on veut retrouver sans le laisser traîner.
On me tire vers soi pour me confier un secret.`
    }
  ],
  
  finalWord: 'ÉVIDENCE',
  finalWordNormalized: 'evidence',
  
  treasureClue: `Le butin vous attend
là où les rêves se cachent,
sous les doux murmures de la nuit.`,
  
  treasureLocation: 'Sous le lit',
  
  finalMessage: `Félicitations.

Vous avez trouvé le butin.

Ce cadeau n'existe que grâce à votre coopération,
votre attention,
et votre complicité.

Merci à chacun d'entre vous.

Aux yeux d'Erika,
vous êtes tous précieux.`
}

// Element configuration
export const ELEMENTS = {
  fire: {
    name: 'Feu',
    icon: '🔥',
    gradient: 'from-fire-500 to-fire-700',
    bgClass: 'bg-element-fire',
    textClass: 'text-fire-400',
    borderClass: 'border-fire-500/50'
  },
  air: {
    name: 'Air',
    icon: '💨',
    gradient: 'from-air-400 to-air-600',
    bgClass: 'bg-element-air',
    textClass: 'text-air-400',
    borderClass: 'border-air-500/50'
  },
  water: {
    name: 'Eau',
    icon: '💧',
    gradient: 'from-water-400 to-water-600',
    bgClass: 'bg-element-water',
    textClass: 'text-water-400',
    borderClass: 'border-water-500/50'
  },
  earth: {
    name: 'Terre',
    icon: '🌍',
    gradient: 'from-earth-400 to-earth-600',
    bgClass: 'bg-element-earth',
    textClass: 'text-earth-400',
    borderClass: 'border-earth-500/50'
  }
}

