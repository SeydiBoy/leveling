export const RANKS = [
  { minLevel: 1, code: 'E', name: 'Recrue', color: '#94A3B8', badge: '🛡️', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 4v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V7l7-4z"/></svg>' },
  { minLevel: 2, code: 'D', name: 'Initié', color: '#22C55E', badge: '🌱', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 4v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/></svg>' },
  { minLevel: 4, code: 'C', name: 'Challenger', color: '#38BDF8', badge: '⚡', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' },
  { minLevel: 6, code: 'B', name: 'Athlète', color: '#F97316', badge: '🔥', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2c2 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.2-4.5 2.5-6 0 1.5 1 2.5 2 2.5C11.5 6.5 11.5 4 12 2z"/></svg>' },
  { minLevel: 8, code: 'A', name: 'Vétéran', color: '#A855F7', badge: '⚔️', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>' },
  { minLevel: 10, code: 'S', name: 'Élite', color: '#EAB308', badge: '💎', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/><path d="M2 9h20"/><path d="M12 22L8 9l4-6 4 6-4 13z"/></svg>' },
  { minLevel: 13, code: 'S+', name: 'Maître', color: '#EC4899', badge: '🌟', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>' },
  { minLevel: 16, code: 'SS', name: 'Monarque', color: '#38BDF8', badge: '👑', iconSvg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18h18l-2-10-4 4-3-6-3 6-4-4-2 10z"/><path d="M5 21h14"/></svg>' }
];

export const THEMES = [
  { id: 'light', name: 'Clair Classique', desc: 'Épuré, lumineux et naturel', swatches: ['#F6F7F4', '#16A34A', '#EA580C'] },
  { id: 'dark', name: 'Sombre Classique', desc: 'Forêt nocturne et vert émeraude', swatches: ['#0E1310', '#22C55E', '#FB923C'] },
  { id: 'energy', name: 'Énergie Sombre', desc: 'Noir profond & néon bleu Solo Leveling', swatches: ['#070B14', '#38BDF8', '#818CF8'] },
  { id: 'steel', name: 'Acier & Carbone', desc: 'Minimaliste carbone, titane & ambre', swatches: ['#111315', '#F59E0B', '#94A3B8'] },
  { id: 'cyberpunk', name: 'Cyberpunk', desc: 'Nuit indigo, magenta & cyan néon', swatches: ['#090617', '#EC4899', '#22D3EE'] }
];

export const MOTIVATION_QUOTES = [
  { text: 'Tu n’as pas besoin d’être parfait aujourd’hui. Tu dois juste être 1 % plus fort qu’hier.', author: 'Esprit Leveling' },
  { text: 'La discipline te mène là où la motivation s’arrête.', author: 'Mental Athlète' },
  { text: 'Chaque répétition validée est un point d’expérience que personne ne peut te retirer.', author: 'Esprit Leveling' },
  { text: 'Ce n’est pas une séance intense qui transforme un corps, c’est la régularité semaine après semaine.', author: 'Coach Leveling' },
  { text: 'Les jours où tu n’as pas envie sont exactement ceux qui font passer au niveau supérieur.', author: 'Esprit Leveling' },
  { text: 'Mange pour nourrir ton énergie, entraîne-toi pour bâtir ta force, dors pour récupérer.', author: 'Triptyque Performance' },
  { text: 'Une séance de 20 minutes terminée vaut infiniment plus qu’une séance parfaite d’une heure jamais lancée.', author: 'Coach Leveling' },
  { text: 'La progression est silencieuse au début, puis impossible à ignorer.', author: 'Mental Athlète' },
  { text: 'Ton futur toi te remercie déjà pour l’effort que tu fais aujourd’hui.', author: 'Esprit Leveling' },
  { text: 'Respecte tes macros, respecte ton sommeil, et les résultats deviendront mathématiques.', author: 'Coach Leveling' },
  { text: 'Commence là où tu es, utilise ce que tu as, fais de ton mieux.', author: 'Arthur Ashe' },
  { text: 'Le seul mauvais entraînement est celui que tu n’as pas fait.', author: 'Mental Athlète' }
];

export const WORKOUT_PROGRAMS = [
  {
    id: 'beginner-low-impact',
    title: 'Remise en Forme Douce (Sans sauts)',
    category: 'Remise en forme',
    level: 'beginner',
    levelLabel: 'Débutant',
    goals: ['lose', 'tone', 'endurance'],
    equipmentType: 'none',
    equipment: 'Sans matériel',
    lowImpact: true,
    durationMin: 20,
    kcalPerMin: 6.2,
    description: 'Séance accessible et respectueuse des genoux et du dos pour relancer le métabolisme en douceur.',
    exercises: [
      { name: 'Squats partiels ou sur chaise', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Effleure une chaise derrière toi sans t’y asseoir complètement.' },
      { name: 'Pompes contre un mur ou plan incliné', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Corps bien gainé, descends lentement en contrôlant.' },
      { name: 'Montées de genoux marchées', sets: 3, reps: '40 sec', timedSec: 40, restSec: 35, tip: 'Sans saut, engage les abdos à chaque montée.' },
      { name: 'Pont fessier au sol', sets: 3, reps: '15 rép.', restSec: 40, tip: 'Pousse dans les talons et serre les fessiers en haut.' },
      { name: 'Planche sur les genoux ou avant-bras', sets: 3, reps: '30 sec', timedSec: 30, restSec: 40, tip: 'Respire calmement, ne creuse pas le bas du dos.' }
    ]
  },
  {
    id: 'fullbody-burn',
    title: 'Full Body Brûle-Graisses',
    category: 'Perte de poids',
    level: 'intermediate',
    levelLabel: 'Intermédiaire',
    goals: ['lose', 'tone'],
    equipmentType: 'none',
    equipment: 'Sans matériel',
    lowImpact: false,
    durationMin: 25,
    kcalPerMin: 8.6,
    description: 'Circuit complet pour activer les grands groupes musculaires et maximiser la dépense énergétique.',
    exercises: [
      { name: 'Squats au poids du corps', sets: 3, reps: '15 rép.', restSec: 45, tip: 'Dos droit, descends les hanches vers l’arrière.' },
      { name: 'Pompes classiques ou genoux', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Gainage serré, coudes à 45° du buste.' },
      { name: 'Fentes alternées', sets: 3, reps: '12 / jambe', restSec: 45, tip: 'Pousse fort sur le talon avant pour remonter.' },
      { name: 'Mountain Climbers', sets: 3, reps: '35 sec', timedSec: 35, restSec: 40, tip: 'Épaules au-dessus des poignets, rythme fluide.' },
      { name: 'Planche abdominale', sets: 3, reps: '40 sec', timedSec: 40, restSec: 40, tip: 'Contracte abdos et fessiers.' }
    ]
  },
  {
    id: 'hiit-express',
    title: 'HIIT Cardio Express 16 min',
    category: 'Cardio & Sèche',
    level: 'intermediate',
    levelLabel: 'Intermédiaire',
    goals: ['lose', 'endurance'],
    equipmentType: 'none',
    equipment: 'Sans matériel',
    lowImpact: false,
    durationMin: 16,
    kcalPerMin: 11.2,
    description: 'Séance courte haute intensité pour brûler un maximum de calories et booster ton cardio.',
    exercises: [
      { name: 'Jumping Jacks', sets: 4, reps: '40 sec', timedSec: 40, restSec: 20, tip: 'Réception souple sur l’avant des pieds.' },
      { name: 'Burpees dynamiques', sets: 4, reps: '30 sec', timedSec: 30, restSec: 30, tip: 'Garde un rythme régulier sans bloquer la respiration.' },
      { name: 'Montées de genoux rapides', sets: 4, reps: '35 sec', timedSec: 35, restSec: 25, tip: 'Bras actifs, genoux à hauteur de hanche.' },
      { name: 'Squats sautés (ou rapides)', sets: 4, reps: '30 sec', timedSec: 30, restSec: 30, tip: 'Amortis en fléchissant bien les genoux.' }
    ]
  },
  {
    id: 'advanced-metcon',
    title: 'MetCon Athlétique Haute Intensité',
    category: 'Performance',
    level: 'advanced',
    levelLabel: 'Avancé',
    goals: ['lose', 'endurance', 'tone'],
    equipmentType: 'none',
    equipment: 'Sans matériel',
    lowImpact: false,
    durationMin: 32,
    kcalPerMin: 11.8,
    description: 'Enchaînement athlétique exigeant combinant explosivité, force au poids du corps et endurance.',
    exercises: [
      { name: 'Burpees avec pompe', sets: 4, reps: '12 rép.', restSec: 40, tip: 'Explose vers le haut avec gainage complet.' },
      { name: 'Squats bulgares ou sautés alternés', sets: 4, reps: '16 rép.', restSec: 45, tip: 'Contrôle la descente à chaque répétition.' },
      { name: 'Pompes déclinées ou explosives', sets: 4, reps: '15 rép.', restSec: 45, tip: 'Garde la trajectoire propre même sous fatigue.' },
      { name: 'Commando Plank (coude-main)', sets: 4, reps: '40 sec', timedSec: 40, restSec: 35, tip: 'Limite au maximum le balancement du bassin.' },
      { name: 'Sprints sur place / Skaters', sets: 4, reps: '45 sec', timedSec: 45, restSec: 30, tip: 'Pousse fort latéralement sur chaque appui.' }
    ]
  },
  {
    id: 'core-posture',
    title: 'Gainage Profond & Dos Solide',
    category: 'Tonification',
    level: 'beginner',
    levelLabel: 'Tous niveaux',
    goals: ['lose', 'tone', 'endurance'],
    equipmentType: 'none',
    equipment: 'Tapis',
    lowImpact: true,
    durationMin: 20,
    kcalPerMin: 5.8,
    description: 'Renforce la sangle abdominale profonde, protège les lombaires et améliore la posture.',
    exercises: [
      { name: 'Dead Bug (abdos profonds)', sets: 3, reps: '12 / côté', restSec: 35, tip: 'Plaque fermement le bas du dos au tapis.' },
      { name: 'Bird-Dog (dos & stabilité)', sets: 3, reps: '10 / côté', restSec: 30, tip: 'Allonge bras et jambe opposés sans cambrer.' },
      { name: 'Planche latérale', sets: 3, reps: '30 sec / côté', timedSec: 30, restSec: 30, tip: 'Hanches alignées, genou au sol si besoin.' },
      { name: 'Hollow Hold ou genoux groupés', sets: 3, reps: '30 sec', timedSec: 30, restSec: 35, tip: 'Bas du dos collé au sol en permanence.' }
    ]
  },
  {
    id: 'home-dumbbells-full',
    title: 'Maison : Force & Sculpture (Haltères)',
    category: 'Musculation',
    level: 'intermediate',
    levelLabel: 'Intermédiaire',
    goals: ['gain', 'tone', 'lose'],
    equipmentType: 'home_weights',
    equipment: 'Haltères / Élastiques',
    lowImpact: true,
    durationMin: 35,
    kcalPerMin: 7.5,
    description: 'Programme structuré à la maison pour bâtir du muscle sec et sculpter tout le corps.',
    exercises: [
      { name: 'Goblet Squat avec haltère', sets: 4, reps: '12 rép.', restSec: 60, tip: 'Haltère collé contre la poitrine, coudes rentrés.' },
      { name: 'Développé couché au sol / pompes lestées', sets: 4, reps: '10-12 rép.', restSec: 60, tip: 'Omoplates serrées, descente contrôlée.' },
      { name: 'Rowing unilatéral avec haltère', sets: 4, reps: '12 / bras', restSec: 50, tip: 'Tire le coude vers la hanche en contractant le dos.' },
      { name: 'Développé épaules debout', sets: 3, reps: '12 rép.', restSec: 50, tip: 'Abdos gainés pour éviter de cambrer.' },
      { name: 'Soulevé de terre jambes semi-tendues', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Pousse les fesses vers l’arrière en gardant le dos plat.' }
    ]
  },
  {
    id: 'home-dumbbells-upper',
    title: 'Maison : Haut du Corps & Bras',
    category: 'Musculation',
    level: 'beginner',
    levelLabel: 'Débutant / Intermédiaire',
    goals: ['gain', 'tone'],
    equipmentType: 'home_weights',
    equipment: 'Haltères / Bouteilles',
    lowImpact: true,
    durationMin: 26,
    kcalPerMin: 6.4,
    description: 'Cible épaules, dos, pectoraux et bras pour un haut du corps athlétique.',
    exercises: [
      { name: 'Rowing buste penché', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Resserre les omoplates 1 seconde en haut.' },
      { name: 'Développé haltères assis ou debout', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Pousse à la verticale sans hausser les épaules.' },
      { name: 'Élévations latérales', sets: 3, reps: '15 rép.', restSec: 40, tip: 'Monte jusqu’à hauteur d’épaules sans élan.' },
      { name: 'Curl biceps + Extension triceps', sets: 3, reps: '12 + 12 rép.', restSec: 45, tip: 'Coudes fixes près du corps.' }
    ]
  },
  {
    id: 'gym-ppl-upper',
    title: 'Salle : Force Haut du Corps (Poussée/Tirage)',
    category: 'Salle de gym',
    level: 'intermediate',
    levelLabel: 'Intermédiaire / Avancé',
    goals: ['gain', 'tone'],
    equipmentType: 'gym',
    equipment: 'Salle de sport',
    lowImpact: true,
    durationMin: 45,
    kcalPerMin: 7.4,
    description: 'Séance salle complète pour développer force et volume musculaire sur le haut du corps.',
    exercises: [
      { name: 'Développé couché barre ou haltères', sets: 4, reps: '8-10 rép.', restSec: 90, tip: 'Contrôle la descente sur 2 secondes.' },
      { name: 'Tirage vertical poulie haute (Lat Pulldown)', sets: 4, reps: '10-12 rép.', restSec: 75, tip: 'Poitrine sortie, tire vers le haut du torse.' },
      { name: 'Rowing assis poulie basse', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Dos droit, étire puis contracte le milieu du dos.' },
      { name: 'Développé militaire haltères', sets: 3, reps: '10 rép.', restSec: 60, tip: 'Trajectoire stable et contrôlée.' },
      { name: 'Face Pull + Curl poulie', sets: 3, reps: '15 + 12 rép.', restSec: 45, tip: 'Parfait pour la santé des épaules.' }
    ]
  },
  {
    id: 'gym-lower-strength',
    title: 'Salle : Jambes, Fessiers & Puissance',
    category: 'Salle de gym',
    level: 'intermediate',
    levelLabel: 'Intermédiaire / Avancé',
    goals: ['gain', 'lose', 'tone'],
    equipmentType: 'gym',
    equipment: 'Salle de gym',
    lowImpact: true,
    durationMin: 45,
    kcalPerMin: 8.2,
    description: 'Les exercices polyarticulaires du bas du corps stimulent force, galbe et dépense calorique.',
    exercises: [
      { name: 'Squat guidé ou Presse à cuisses', sets: 4, reps: '10 rép.', restSec: 90, tip: 'Amplitude complète sans décoller les talons.' },
      { name: 'Soulevé de terre roumain haltères', sets: 4, reps: '10-12 rép.', restSec: 75, tip: 'Étire les ischio-jambiers en gardant la barre proche des jambes.' },
      { name: 'Hip Thrust à la barre ou machine', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Pause 1 seconde en contraction maximale.' },
      { name: 'Leg Curl + Mollets presse', sets: 3, reps: '12 + 15 rép.', restSec: 45, tip: 'Contrôle complet du retour.' }
    ]
  },
  {
    id: 'gym-fullbody-starter',
    title: 'Salle : Full Body Machines (Débutant)',
    category: 'Salle de gym',
    level: 'beginner',
    levelLabel: 'Débutant',
    goals: ['lose', 'tone', 'gain'],
    equipmentType: 'gym',
    equipment: 'Salle de gym (Machines guidées)',
    lowImpact: true,
    durationMin: 35,
    kcalPerMin: 6.8,
    description: 'Idéal pour démarrer en salle en sécurité sur machines guidées et travailler tout le corps.',
    exercises: [
      { name: 'Presse à cuisses (Leg Press)', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Ne verrouille jamais complètement les genoux en haut.' },
      { name: 'Chest Press (Pectoraux machine)', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Garde les épaules basses et collées au dossier.' },
      { name: 'Tirage horizontal (Seated Row)', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Resserre les omoplates en tirant vers le nombril.' },
      { name: 'Développé épaules machine', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Mouvement fluide sans à-coup.' },
      { name: 'Planche + Crunch poulie ou tapis', sets: 3, reps: '35 sec / 15 rép.', timedSec: 35, restSec: 45, tip: 'Expire pendant l’effort.' }
    ]
  },
  {
    id: 'gym-push',
    title: 'Salle : Push (Pecs, Épaules, Triceps)',
    category: 'Salle de gym',
    level: 'intermediate',
    levelLabel: 'Intermédiaire / Avancé',
    goals: ['gain', 'tone'],
    equipmentType: 'gym',
    equipment: 'Salle de gym',
    lowImpact: true,
    durationMin: 45,
    kcalPerMin: 7.2,
    description: 'Séance poussée structurée pour dessiner et renforcer pectoraux, épaules et triceps.',
    exercises: [
      { name: 'Développé incliné haltères', sets: 4, reps: '10 rép.', restSec: 90, tip: 'Banc à 30°, descends les haltères au niveau du haut de poitrine.' },
      { name: 'Développé couché barre ou machine', sets: 3, reps: '10-12 rép.', restSec: 75, tip: 'Trajectoire stable, pieds ancrés au sol.' },
      { name: 'Écarté poulie vis-à-vis ou Pec Deck', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Garde une légère flexion des coudes.' },
      { name: 'Élévations latérales haltères', sets: 4, reps: '15 rép.', restSec: 45, tip: 'Contrôle la descente sans balancer le buste.' },
      { name: 'Extension triceps corde à la poulie', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Écarte légèrement la corde en bas du mouvement.' }
    ]
  },
  {
    id: 'gym-pull',
    title: 'Salle : Pull (Dos, Biceps, Arrière d’épaule)',
    category: 'Salle de gym',
    level: 'intermediate',
    levelLabel: 'Intermédiaire / Avancé',
    goals: ['gain', 'tone'],
    equipmentType: 'gym',
    equipment: 'Salle de gym',
    lowImpact: true,
    durationMin: 45,
    kcalPerMin: 7.3,
    description: 'Séance tirage pour élargir et renforcer le dos, améliorer la posture et sculpter les bras.',
    exercises: [
      { name: 'Tractions assistées ou Tirage vertical large', sets: 4, reps: '10 rép.', restSec: 75, tip: 'Initie le mouvement en abaissant les épaules.' },
      { name: 'Rowing barre ou T-Bar / machine', sets: 4, reps: '10-12 rép.', restSec: 75, tip: 'Buste gainé, tire vers le bas du torse.' },
      { name: 'Tirage horizontal prise serrée', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Maintiens 1 seconde la contraction.' },
      { name: 'Oiseau poulie ou Face Pull', sets: 3, reps: '15 rép.', restSec: 45, tip: 'Tire vers le front, coudes hauts.' },
      { name: 'Curl haltères alterné ou barre EZ', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Pas d’élan avec le dos.' }
    ]
  },
  {
    id: 'gym-cardio-burn',
    title: 'Salle : Cardio Brûle-Graisses (Tapis & Rameur)',
    category: 'Salle de gym',
    level: 'beginner',
    levelLabel: 'Tous niveaux',
    goals: ['lose', 'endurance'],
    equipmentType: 'gym',
    equipment: 'Salle de gym (Cardio)',
    lowImpact: true,
    durationMin: 30,
    kcalPerMin: 9.8,
    description: 'Combinaison marche inclinée + rameur pour brûler un maximum de calories sans choc articulaire.',
    exercises: [
      { name: 'Tapis incliné (pente 8-12%, 5-5.5 km/h)', sets: 1, reps: '15 min', timedSec: 900, restSec: 60, tip: 'Ne tiens pas les poignées pour engager fessiers et sangle abdominale.' },
      { name: 'Rameur intervalles (1 min vif / 1 min cool)', sets: 5, reps: '2 min', timedSec: 120, restSec: 30, tip: 'Pousse d’abord avec les jambes puis tire avec le dos.' },
      { name: 'Vélo elliptique ou assis retour au calme', sets: 1, reps: '5 min', timedSec: 300, restSec: 15, tip: 'Allure souple pour faire redescendre le rythme cardiaque.' }
    ]
  },
  {
    id: 'lower-body-home',
    title: 'Jambes & Fessiers Toniques (Maison)',
    category: 'Tonification',
    level: 'beginner',
    levelLabel: 'Tous niveaux',
    goals: ['lose', 'tone'],
    equipmentType: 'none',
    equipment: 'Sans matériel',
    lowImpact: true,
    durationMin: 24,
    kcalPerMin: 7.4,
    description: 'Zéro saut, 100 % efficace pour raffermir cuisses et fessiers à la maison.',
    exercises: [
      { name: 'Squats Sumo lents', sets: 4, reps: '15 rép.', restSec: 45, tip: 'Pointes vers l’extérieur, pousse dans les talons.' },
      { name: 'Fentes arrière contrôlées', sets: 3, reps: '12 / jambe', restSec: 45, tip: 'Plus doux pour les genoux que la fente avant.' },
      { name: 'Chaise contre le mur', sets: 3, reps: '40 sec', timedSec: 40, restSec: 45, tip: 'Cuisses parallèles au sol.' },
      { name: 'Pont fessier une jambe ou classique', sets: 3, reps: '15 rép.', restSec: 35, tip: 'Maintiens 1 sec en haut.' }
    ]
  },
  {
    id: 'endurance-cardio-flow',
    title: 'Endurance Cardio Progressive 25 min',
    category: 'Endurance',
    level: 'beginner',
    levelLabel: 'Tous niveaux',
    goals: ['endurance', 'lose'],
    equipmentType: 'none',
    equipment: 'Sans matériel',
    lowImpact: false,
    durationMin: 25,
    kcalPerMin: 8.0,
    description: 'Travail cardiovasculaire en continu à intensité modérée pour bâtir ton souffle.',
    exercises: [
      { name: 'Marche rapide / Pas chassés d’échauffement', sets: 2, reps: '90 sec', timedSec: 90, restSec: 20, tip: 'Monte progressivement le rythme cardiaque.' },
      { name: 'Shadow Boxing dynamique', sets: 4, reps: '60 sec', timedSec: 60, restSec: 25, tip: 'Garde les pieds légers et le buste mobile.' },
      { name: 'Step-touch + Montées de genoux', sets: 4, reps: '60 sec', timedSec: 60, restSec: 25, tip: 'Rythme régulier, respiration contrôlée.' },
      { name: 'Retour au calme & étirements', sets: 1, reps: '3 min', timedSec: 180, restSec: 15, tip: 'Grandes inspirations par le nez.' }
    ]
  },
  {
    id: 'active-recovery',
    title: 'Marche Active & Mobilité Articulaire',
    category: 'Récupération',
    level: 'beginner',
    levelLabel: 'Débutant / Récupération',
    goals: ['lose', 'tone', 'gain', 'endurance'],
    equipmentType: 'none',
    equipment: 'Aucun',
    lowImpact: true,
    durationMin: 25,
    kcalPerMin: 4.8,
    description: 'Idéal les jours de récupération pour rester actif, détendre les muscles et garder ta série.',
    exercises: [
      { name: 'Marche active (dehors ou sur place)', sets: 1, reps: '15 min', timedSec: 900, restSec: 30, tip: 'Allure dynamique mais confortable.' },
      { name: 'Ouverture hanches & épaules', sets: 2, reps: '60 sec', timedSec: 60, restSec: 20, tip: 'Mouvements lents et amples.' },
      { name: 'Étirement dos (Chat-Vache) & torsion douce', sets: 2, reps: '45 sec', timedSec: 45, restSec: 20, tip: 'Synchronise avec ta respiration.' }
    ]
  }
];

export const CARDIO_ACTIVITIES = [
  { id: 'walk', name: 'Marche rapide', kcalPerMin: 4.8 },
  { id: 'run', name: 'Course à pied', kcalPerMin: 10.2 },
  { id: 'bike', name: 'Vélo / Appartement', kcalPerMin: 7.5 },
  { id: 'swim', name: 'Natation', kcalPerMin: 8.8 },
  { id: 'rope', name: 'Corde à sauter', kcalPerMin: 11.2 },
  { id: 'yoga', name: 'Yoga / Mobilité', kcalPerMin: 3.4 },
  { id: 'stairs', name: 'Montée d’escaliers', kcalPerMin: 9.0 }
];

export const FOOD_DATABASE = [
  { id: 'f1', name: 'Œuf entier (1 moyen, 60g)', unit: '1 œuf', kcal: 86, p: 7.5, c: 0.6, f: 6.0 },
  { id: 'f2', name: 'Flocons d’avoine (50g)', unit: '50 g', kcal: 189, p: 6.8, c: 30.0, f: 3.5 },
  { id: 'f3', name: 'Skyr nature 0% (150g)', unit: '1 pot', kcal: 95, p: 16.5, c: 6.0, f: 0.3 },
  { id: 'f4', name: 'Yaourt grec nature (150g)', unit: '1 pot', kcal: 145, p: 13.0, c: 5.5, f: 7.5 },
  { id: 'f5', name: 'Yaourt soja nature enrichi (150g)', unit: '1 pot', kcal: 74, p: 6.8, c: 2.5, f: 3.5 },
  { id: 'f6', name: 'Fromage blanc 0% (150g)', unit: '150 g', kcal: 72, p: 12.0, c: 5.8, f: 0.2 },
  { id: 'f7', name: 'Pain complet (2 tranches, 60g)', unit: '2 tranches', kcal: 150, p: 5.4, c: 27.0, f: 1.8 },
  { id: 'f8', name: 'Banane moyenne (120g)', unit: '1 banane', kcal: 105, p: 1.3, c: 24.0, f: 0.4 },
  { id: 'f9', name: 'Pomme moyenne (150g)', unit: '1 pomme', kcal: 78, p: 0.4, c: 19.0, f: 0.2 },
  { id: 'f10', name: 'Myrtilles / fruits rouges (100g)', unit: '100 g', kcal: 48, p: 0.8, c: 10.5, f: 0.3 },
  { id: 'f11', name: 'Amandes (20g, ~15 pièces)', unit: '20 g', kcal: 118, p: 4.2, c: 2.0, f: 10.2 },
  { id: 'f12', name: 'Beurre de cacahuète pur (15g / 1 c.à.s)', unit: '1 c.à.s', kcal: 92, p: 4.0, c: 2.1, f: 7.6 },
  { id: 'f13', name: 'Graines de chia (15g / 1 c.à.s)', unit: '15 g', kcal: 73, p: 2.5, c: 1.0, f: 4.6 },
  { id: 'f14', name: 'Blanc de poulet grillé (150g)', unit: '150 g', kcal: 195, p: 39.0, c: 0.0, f: 3.6 },
  { id: 'f15', name: 'Filet de dinde (150g)', unit: '150 g', kcal: 170, p: 36.0, c: 0.0, f: 2.2 },
  { id: 'f16', name: 'Pavé de saumon (140g)', unit: '140 g', kcal: 285, p: 28.0, c: 0.0, f: 19.0 },
  { id: 'f17', name: 'Thon au naturel égoutté (120g)', unit: '1 boîte', kcal: 132, p: 30.0, c: 0.0, f: 1.0 },
  { id: 'f18', name: 'Cabillaud / poisson blanc (150g)', unit: '150 g', kcal: 123, p: 27.0, c: 0.0, f: 1.2 },
  { id: 'f19', name: 'Crevettes décortiquées (150g)', unit: '150 g', kcal: 138, p: 29.5, c: 0.5, f: 1.4 },
  { id: 'f20', name: 'Steak haché 5% MG (125g)', unit: '125 g', kcal: 162, p: 26.0, c: 0.0, f: 6.2 },
  { id: 'f21', name: 'Tofu ferme nature (150g)', unit: '150 g', kcal: 185, p: 19.5, c: 2.5, f: 10.5 },
  { id: 'f22', name: 'Tempeh / protéines de soja cuites (120g)', unit: '120 g', kcal: 210, p: 22.0, c: 9.0, f: 9.5 },
  { id: 'f23', name: 'Riz basmati cuit (150g)', unit: '150 g cuits', kcal: 195, p: 4.2, c: 42.0, f: 0.5 },
  { id: 'f24', name: 'Quinoa cuit (150g)', unit: '150 g cuits', kcal: 180, p: 6.6, c: 31.0, f: 2.9 },
  { id: 'f25', name: 'Patate douce cuite (200g)', unit: '200 g', kcal: 172, p: 3.2, c: 38.0, f: 0.2 },
  { id: 'f26', name: 'Pâtes complètes cuites (150g)', unit: '150 g cuites', kcal: 186, p: 7.0, c: 35.0, f: 1.3 },
  { id: 'f27', name: 'Lentilles cuites (150g)', unit: '150 g cuites', kcal: 174, p: 13.5, c: 25.0, f: 0.6 },
  { id: 'f28', name: 'Pois chiches cuits (120g)', unit: '120 g cuits', kcal: 196, p: 10.5, c: 29.0, f: 3.1 },
  { id: 'f29', name: 'Edamame écossés (100g)', unit: '100 g', kcal: 122, p: 11.9, c: 8.9, f: 5.2 },
  { id: 'f30', name: 'Avocat (1/2 moyen, 75g)', unit: '1/2 avocat', kcal: 120, p: 1.5, c: 2.0, f: 11.2 },
  { id: 'f31', name: 'Huile d’olive (1 c.à.s, 10g)', unit: '1 c.à.s', kcal: 90, p: 0.0, c: 0.0, f: 10.0 },
  { id: 'f32', name: 'Brocolis / haricots verts (200g)', unit: '200 g', kcal: 66, p: 5.2, c: 8.0, f: 0.6 },
  { id: 'f33', name: 'Salade verte / crudités variées (150g)', unit: '1 assiette', kcal: 32, p: 1.8, c: 4.5, f: 0.4 },
  { id: 'f34', name: 'Courgettes / ratatouille maison (200g)', unit: '200 g', kcal: 78, p: 2.4, c: 9.0, f: 3.2 },
  { id: 'f35', name: 'Tomates cerises (150g)', unit: '150 g', kcal: 27, p: 1.3, c: 4.5, f: 0.3 },
  { id: 'f36', name: 'Mozzarella light (60g)', unit: '60 g', kcal: 96, p: 11.4, c: 1.2, f: 5.0 },
  { id: 'f37', name: 'Feta (40g)', unit: '40 g', kcal: 106, p: 6.0, c: 1.2, f: 8.4 },
  { id: 'f38', name: 'Lait demi-écrémé (250ml)', unit: '1 verre', kcal: 115, p: 8.5, c: 12.0, f: 3.8 },
  { id: 'f39', name: 'Boisson amande sans sucre (250ml)', unit: '1 verre', kcal: 35, p: 1.2, c: 0.5, f: 2.8 },
  { id: 'f40', name: 'Whey / protéine végétale (1 dose, 30g)', unit: '1 scoop', kcal: 118, p: 24.0, c: 2.2, f: 1.4 },
  { id: 'f41', name: 'Chocolat noir 85% (2 carrés, 20g)', unit: '2 carrés', kcal: 116, p: 2.2, c: 4.0, f: 9.6 },
  { id: 'f42', name: 'Miel ou sirop d’érable (1 c.à.c, 7g)', unit: '1 c.à.c', kcal: 22, p: 0.0, c: 5.5, f: 0.0 },
  { id: 'f43', name: 'Houmous classique (40g)', unit: '2 c.à.s', kcal: 98, p: 2.8, c: 6.5, f: 6.5 },
  { id: 'f44', name: 'Galettes de riz complet (2 pièces)', unit: '2 galettes', kcal: 68, p: 1.4, c: 14.2, f: 0.5 },
  { id: 'f45', name: 'Café / Thé sans sucre', unit: '1 tasse', kcal: 2, p: 0.0, c: 0.3, f: 0.0 },
  { id: 'f46', name: 'Wrap complet (1 grande tortilla, 60g)', unit: '1 wrap', kcal: 178, p: 5.4, c: 30.0, f: 3.2 }
];

export const RECIPES = [
  {
    id: 'r1',
    title: 'Bowl Skyr, Avoine & Fruits Rouges',
    mealType: 'Petit-déjeuner',
    emoji: '🥣',
    prepMin: 5,
    kcal: 365,
    p: 25,
    c: 48,
    f: 7,
    tags: ['Riche en protéines', 'Rapide 5 min', 'Végétarien'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['dairy', 'nuts', 'gluten'],
    ingredients: [
      '150 g de Skyr nature 0%',
      '40 g de flocons d’avoine',
      '100 g de fruits rouges (frais ou surgelés)',
      '1/2 banane en rondelles',
      '10 g d’amandes concassées + cannelle'
    ],
    steps: [
      'Verse le Skyr dans un bol et mélange avec une pincée de cannelle.',
      'Ajoute les flocons d’avoine, les fruits rouges et la banane.',
      'Parsème d’amandes pour le croquant.'
    ],
    tip: 'Idéal le matin pour tenir jusqu’à midi sans fringale grâce aux 25 g de protéines.'
  },
  {
    id: 'r2',
    title: 'Omelette Épinards, Tomates & Pain Complet',
    mealType: 'Petit-déjeuner',
    emoji: '🍳',
    prepMin: 8,
    kcal: 390,
    p: 24,
    c: 29,
    f: 19,
    tags: ['Riche en protéines', 'Moins de 400 kcal', 'Végétarien'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['eggs', 'gluten'],
    ingredients: [
      '2 œufs entiers + 1 blanc d’œuf',
      '1 poignée de pousses d’épinards frais',
      '6 tomates cerises coupées en deux',
      '1 c.à.c d’huile d’olive',
      '2 tranches de pain complet grillées'
    ],
    steps: [
      'Fais revenir tomates et épinards 2 min dans une poêle huilée.',
      'Bats les œufs avec sel et poivre puis verse dans la poêle.',
      'Cuis 3 min à feu doux et sers avec le pain complet grillé.'
    ],
    tip: 'Un petit-déjeuner salé stabilise durablement l’énergie et limite les envies de sucre.'
  },
  {
    id: 'r3',
    title: 'Porridge Chia, Soja & Framboises (Sans Lait)',
    mealType: 'Petit-déjeuner',
    emoji: '🫐',
    prepMin: 5,
    kcal: 350,
    p: 21,
    c: 39,
    f: 11,
    tags: ['Végétarien', 'Sans lactose', 'Rapide 5 min'],
    goals: ['lose', 'tone', 'endurance'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['gluten'],
    ingredients: [
      '150 g de yaourt soja nature ou lait d’amande',
      '40 g de flocons d’avoine',
      '15 g de graines de chia',
      '100 g de framboises ou myrtilles',
      '1/2 dose de protéine végétale ou 1 c.à.c de sirop d’érable'
    ],
    steps: [
      'Mélange flocons d’avoine, graines de chia et yaourt végétal.',
      'Laisse gonfler 5 min (ou toute la nuit au frais) puis ajoute les fruits.'
    ],
    tip: 'Riche en oméga-3 végétaux et fibres solubles, zéro produit laitier.'
  },
  {
    id: 'r4',
    title: 'Oeufs Brouillés, Avocat & Tomates (Low-Carb)',
    mealType: 'Petit-déjeuner',
    emoji: '🥑',
    prepMin: 7,
    kcal: 340,
    p: 21,
    c: 7,
    f: 25,
    tags: ['Low-Carb', 'Sans gluten', 'Végétarien'],
    goals: ['lose', 'tone'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: ['eggs'],
    ingredients: [
      '3 œufs battus',
      '1/2 avocat en tranches',
      '100 g de tomates cerises',
      'Ciboulette, sel, poivre'
    ],
    steps: [
      'Cuis les œufs brouillés à feu très doux en remuant.',
      'Sers avec l’avocat tranché et les tomates cerises.'
    ],
    tip: 'Zéro pic glycémique dès le réveil, idéal pour la sèche.'
  },
  {
    id: 'r5',
    title: 'Bowl Poulet Grillé, Quinoa & Avocat',
    mealType: 'Déjeuner',
    emoji: '🥗',
    prepMin: 15,
    kcal: 495,
    p: 42,
    c: 38,
    f: 18,
    tags: ['Riche en protéines', 'Sans gluten', 'Sans lactose'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: false,
    pescetarian: false,
    halal: true,
    lowCarb: false,
    contains: [],
    ingredients: [
      '140 g d’escalope de poulet en dés',
      '130 g de quinoa cuit',
      '1/2 avocat en tranches',
      '100 g de tomates cerises + concombre',
      '1 c.à.s de jus de citron + 1 c.à.c d’huile d’olive + paprika'
    ],
    steps: [
      'Assaisonne le poulet (paprika, ail, sel) et fais-le dorer 7 min à la poêle.',
      'Dispose quinoa, crudités et avocat dans un bol.',
      'Ajoute le poulet chaud et arrose de citron + huile d’olive.'
    ],
    tip: 'Tu peux cuire le quinoa et le poulet en avance pour 2 à 3 déjeuners.'
  },
  {
    id: 'r6',
    title: 'Wrap Thon, Skyr Citronné & Crudités',
    mealType: 'Déjeuner',
    emoji: '🌯',
    prepMin: 7,
    kcal: 385,
    p: 35,
    c: 36,
    f: 9,
    tags: ['Moins de 400 kcal', 'Rapide 10 min', 'Riche en protéines'],
    goals: ['lose', 'tone', 'endurance'],
    vegetarian: false,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['fish', 'dairy', 'gluten'],
    ingredients: [
      '1 grande tortilla de blé complet',
      '1 boîte de thon au naturel (120 g)',
      '2 c.à.s de Skyr ou fromage blanc 0%',
      '1 c.à.c de moutarde + jus de citron + ciboulette',
      'Salade croquante, concombre et carottes râpées'
    ],
    steps: [
      'Mélange thon émietté, Skyr, moutarde, citron et ciboulette.',
      'Étale sur le wrap avec les crudités puis roule fermement.'
    ],
    tip: 'Remplacer la mayonnaise par du Skyr économise environ 180 kcal.'
  },
  {
    id: 'r7',
    title: 'Salade Méditerranéenne Pois Chiches & Feta',
    mealType: 'Déjeuner',
    emoji: '🫒',
    prepMin: 10,
    kcal: 420,
    p: 19,
    c: 44,
    f: 17,
    tags: ['Végétarien', 'Rapide 10 min', 'Sans gluten'],
    goals: ['lose', 'tone', 'endurance'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['dairy'],
    ingredients: [
      '150 g de pois chiches cuits rincés',
      '40 g de feta émiettée',
      '150 g de concombre, tomate et poivron en dés',
      '1 c.à.s d’huile d’olive + vinaigre balsamique + origan'
    ],
    steps: [
      'Coupe les légumes en dés dans un saladier.',
      'Ajoute les pois chiches égouttés et la feta, puis assaisonne.'
    ],
    tip: 'Très rassasiante grâce au duo fibres + légumes croquants.'
  },
  {
    id: 'r8',
    title: 'Poke Bowl Crevettes, Edamame & Riz Complet',
    mealType: 'Déjeuner',
    emoji: '🍤',
    prepMin: 12,
    kcal: 445,
    p: 37,
    c: 45,
    f: 12,
    tags: ['Riche en protéines', 'Sans lactose'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: false,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['fish'],
    ingredients: [
      '150 g de crevettes cuites décortiquées',
      '120 g de riz cuit',
      '80 g d’edamame écossés',
      '1/3 avocat + concombre + sésame',
      '1 c.à.s de sauce soja + citron vert'
    ],
    steps: [
      'Dispose le riz refroidi au fond d’un bol.',
      'Ajoute crevettes, edamame, concombre et avocat.',
      'Arrose de sauce soja citronnée.'
    ],
    tip: 'Ultra frais, léger en graisses saturées et riche en protéines.'
  },
  {
    id: 'r9',
    title: 'Assiette Steak 5%, Haricots Verts & Patate Douce',
    mealType: 'Déjeuner',
    emoji: '🥩',
    prepMin: 15,
    kcal: 480,
    p: 34,
    c: 44,
    f: 16,
    tags: ['Prise de muscle', 'Sans lactose', 'Sans gluten'],
    goals: ['gain', 'tone', 'lose'],
    vegetarian: false,
    pescetarian: false,
    halal: true,
    lowCarb: false,
    contains: [],
    ingredients: [
      '140 g de steak haché 5% MG',
      '200 g de patate douce cuite',
      '200 g de haricots verts',
      '1 c.à.c d’huile d’olive, ail et persil'
    ],
    steps: [
      'Cuis la patate douce en dés (vapeur ou poêle 10 min) avec les haricots verts.',
      'Saisis le steak à feu vif 2-3 min par face et sers aussitôt.'
    ],
    tip: 'Un grand classique musculation riche en fer, créatine naturelle et glucides propres.'
  },
  {
    id: 'r10',
    title: 'Saumon Rôti, Patate Douce & Brocolis',
    mealType: 'Dîner',
    emoji: '🐟',
    prepMin: 20,
    kcal: 510,
    p: 34,
    c: 40,
    f: 22,
    tags: ['Oméga-3', 'Riche en protéines', 'Sans gluten', 'Sans lactose'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: false,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['fish'],
    ingredients: [
      '130 g de pavé de saumon',
      '180 g de patate douce en cubes',
      '180 g de fleurettes de brocoli',
      '1 c.à.c d’huile d’olive, citron, thym'
    ],
    steps: [
      'Enfourne la patate douce 12 min à 200 °C avec un filet d’huile.',
      'Ajoute saumon et brocolis sur la plaque et cuis encore 10-12 min.',
      'Arrose de citron avant de servir.'
    ],
    tip: 'Tout cuit sur une seule plaque : zéro vaisselle compliquée le soir.'
  },
  {
    id: 'r11',
    title: 'Poêlée Dinde, Courgettes & Riz Basmati',
    mealType: 'Dîner',
    emoji: '🍲',
    prepMin: 15,
    kcal: 430,
    p: 39,
    c: 44,
    f: 9,
    tags: ['Riche en protéines', 'Sans lactose', 'Sans gluten'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: false,
    pescetarian: false,
    halal: true,
    lowCarb: false,
    contains: [],
    ingredients: [
      '150 g d’aiguillettes de dinde',
      '200 g de courgettes en demi-rondelles',
      '120 g de riz basmati cuit',
      '1 c.à.c d’huile d’olive, curry doux'
    ],
    steps: [
      'Fais sauter la dinde au curry 5 min à la poêle.',
      'Ajoute les courgettes 6 min et sers avec le riz basmati.'
    ],
    tip: 'Gros volume alimentaire pour seulement ~430 kcal.'
  },
  {
    id: 'r12',
    title: 'Curry Express Lentilles Corail & Épinards',
    mealType: 'Dîner',
    emoji: '🍛',
    prepMin: 18,
    kcal: 410,
    p: 22,
    c: 56,
    f: 9,
    tags: ['Végétarien', 'Sans lactose', 'Sans gluten'],
    goals: ['lose', 'tone', 'endurance'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: [],
    ingredients: [
      '75 g de lentilles corail sèches',
      '150 g de pulpe de tomate',
      '80 ml de lait de coco léger',
      '1 poignée d’épinards frais + curry/curcuma'
    ],
    steps: [
      'Fais revenir les épices 30 sec, ajoute lentilles, tomates et 200 ml d’eau/coco.',
      'Mijote 12-14 min puis incorpore les épinards hors du feu.'
    ],
    tip: 'Réconfortant, économique, 100 % végétal et sans allergènes majeurs.'
  },
  {
    id: 'r13',
    title: 'Tofu Croustillant, Légumes Wok & Sésame',
    mealType: 'Dîner',
    emoji: '🥢',
    prepMin: 15,
    kcal: 395,
    p: 24,
    c: 34,
    f: 17,
    tags: ['Végétarien', 'Moins de 400 kcal', 'Sans lactose'],
    goals: ['lose', 'tone', 'gain'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['gluten'],
    ingredients: [
      '150 g de tofu ferme en cubes',
      '200 g de légumes wok',
      '100 g de riz cuit',
      '1 c.à.s de sauce soja + 1 c.à.c d’huile de sésame + gingembre'
    ],
    steps: [
      'Dore les cubes de tofu 6 min à la poêle.',
      'Ajoute légumes, gingembre et sauce soja 5 min et sers avec le riz.'
    ],
    tip: 'Éponge bien le tofu avant cuisson pour qu’il croustille.'
  },
  {
    id: 'r14',
    title: 'Cabillaud Citronné & Courgettes Sautées (Low-Carb)',
    mealType: 'Dîner',
    emoji: '🍋',
    prepMin: 14,
    kcal: 285,
    p: 31,
    c: 10,
    f: 12,
    tags: ['Low-Carb', 'Moins de 400 kcal', 'Sans lactose', 'Sans gluten'],
    goals: ['lose', 'tone'],
    vegetarian: false,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: ['fish'],
    ingredients: [
      '170 g de dos de cabillaud',
      '250 g de courgettes et brocolis',
      '1 c.à.s d’huile d’olive, ail, citron, persil'
    ],
    steps: [
      'Saisis les légumes 6 min dans l’huile d’olive et l’ail.',
      'Pose le cabillaud par-dessus, couvre 6 min à feu moyen et citronne.'
    ],
    tip: 'Dîner ultra léger et très riche en protéines pour les soirs sans faim.'
  },
  {
    id: 'r15',
    title: 'Pâtes Complètes Poulet, Champignons & Crème Légère',
    mealType: 'Dîner',
    emoji: '🍝',
    prepMin: 16,
    kcal: 585,
    p: 45,
    c: 64,
    f: 14,
    tags: ['Prise de muscle', 'Riche en protéines'],
    goals: ['gain', 'endurance'],
    vegetarian: false,
    pescetarian: false,
    halal: true,
    lowCarb: false,
    contains: ['dairy', 'gluten'],
    ingredients: [
      '150 g d’escalope de poulet',
      '200 g de pâtes complètes cuites',
      '150 g de champignons de Paris',
      '2 c.à.s de fromage blanc ou crème légère + persil'
    ],
    steps: [
      'Dore le poulet et les champignons 7 min.',
      'Ajoute les pâtes cuites et la crème hors du feu, mélange bien.'
    ],
    tip: 'Parfait après une grosse séance de musculation ou d’endurance.'
  },
  {
    id: 'r16',
    title: 'Smoothie Protéiné Banane-Cacao',
    mealType: 'Collation',
    emoji: '🥤',
    prepMin: 3,
    kcal: 245,
    p: 26,
    c: 27,
    f: 3,
    tags: ['Post-séance', 'Moins de 400 kcal', 'Rapide 5 min', 'Végétarien'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: [],
    ingredients: [
      '1 dose (30 g) de protéine (whey ou végétale)',
      '1 petite banane mûre',
      '200 ml d’eau ou boisson amande sans sucre',
      '1 c.à.c de cacao pur non sucré + glaçons'
    ],
    steps: [
      'Place tous les ingrédients dans un blender.',
      'Mixe 30 secondes jusqu’à texture onctueuse.'
    ],
    tip: 'Compatible sans lactose si tu utilises de la protéine végétale.'
  },
  {
    id: 'r17',
    title: 'Pomme Croquante & Beurre de Cacahuète',
    mealType: 'Collation',
    emoji: '🍎',
    prepMin: 2,
    kcal: 175,
    p: 5,
    c: 21,
    f: 8,
    tags: ['Rapide 5 min', 'Végétarien', 'Sans lactose', 'Sans gluten'],
    goals: ['lose', 'tone', 'gain', 'endurance'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['nuts'],
    ingredients: [
      '1 pomme moyenne coupée en quartiers',
      '15 g (1 c.à.s rase) de beurre de cacahuète 100%',
      '1 pincée de cannelle'
    ],
    steps: [
      'Coupe la pomme en quartiers.',
      'Trempe dans le beurre de cacahuète saupoudré de cannelle.'
    ],
    tip: 'Évite le coup de barre de l’après-midi.'
  },
  {
    id: 'r18',
    title: 'Bâtonnets Croquants & Houmous Maison',
    mealType: 'Collation',
    emoji: '🥕',
    prepMin: 4,
    kcal: 155,
    p: 5,
    c: 16,
    f: 7,
    tags: ['Végétarien', 'Low-Carb', 'Sans lactose', 'Sans gluten'],
    goals: ['lose', 'tone'],
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: [],
    ingredients: [
      '1 carotte + 1/2 concombre en bâtonnets',
      '50 g de houmous',
      '1 pincée de paprika ou cumin'
    ],
    steps: [
      'Coupe les légumes en bâtonnets.',
      'Trempe dans le houmous saupoudré de paprika.'
    ],
    tip: 'Zéro allergène courant (sans lait, sans œuf, sans noix, sans gluten).'
  }
];

export const ANTI_HUNGER_SNACKS = [
  {
    id: 'sn1',
    title: 'Skyr 0% + Cannelle & Myrtilles',
    emoji: '🥣',
    kcal: 125,
    p: 17,
    c: 12,
    f: 0.5,
    why: 'Ultra rassasiant (17 g de protéines) pour seulement 125 kcal.',
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: ['dairy']
  },
  {
    id: 'sn2',
    title: '2 Œufs durs + Sel & Poivre',
    emoji: '🥚',
    kcal: 155,
    p: 14,
    c: 1,
    f: 11,
    why: 'Zéro sucre, coupe instantanément la faim pendant 2 à 3 heures.',
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: ['eggs']
  },
  {
    id: 'sn3',
    title: 'Pomme croquante + 10 Amandes',
    emoji: '🍏',
    kcal: 145,
    p: 3,
    c: 20,
    f: 6,
    why: 'Fibres (pectine) + mastication lente = satiété rapide.',
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: false,
    contains: ['nuts']
  },
  {
    id: 'sn4',
    title: 'Concombre, Carottes & 2 c.à.s Houmous',
    emoji: '🥕',
    kcal: 130,
    p: 4,
    c: 14,
    f: 6,
    why: 'Gros volume croquant, sans lait, sans gluten, sans œufs ni noix.',
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: []
  },
  {
    id: 'sn5',
    title: 'Shaker Protéiné Express (Eau / Glace)',
    emoji: '🥤',
    kcal: 118,
    p: 24,
    c: 2,
    f: 1.5,
    why: 'Parfait avant ou après la salle pour atteindre ton quota protéines.',
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: []
  },
  {
    id: 'sn6',
    title: 'Edamame salés (100g)',
    emoji: '🫛',
    kcal: 122,
    p: 12,
    c: 9,
    f: 5,
    why: 'Protéines végétales + fibres, idéal contre les envies de grignotage salé.',
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: []
  },
  {
    id: 'sn7',
    title: 'Tranches de Dinde (100g) + Tomates Cerises',
    emoji: '🍅',
    kcal: 135,
    p: 24,
    c: 4,
    f: 2,
    why: 'Protéine maigre quasi pure, zéro pic d’insuline.',
    vegetarian: false,
    pescetarian: false,
    halal: true,
    lowCarb: true,
    contains: []
  },
  {
    id: 'sn8',
    title: 'Yaourt Soja Nature + 2 Carrés Chocolat 85%',
    emoji: '🍫',
    kcal: 175,
    p: 9,
    c: 7,
    f: 12,
    why: 'Calme une envie de sucré le soir sans faire exploser les glucides.',
    vegetarian: true,
    pescetarian: true,
    halal: true,
    lowCarb: true,
    contains: []
  }
];

export const GYM_EXERCISES = [
  // Pectoraux
  { id: 'ge1', group: 'Pectoraux', name: 'Développé couché barre', equip: 'Barre', sets: 4, reps: '8-10 rép.', restSec: 90, tip: 'Omoplates serrées, pieds ancrés au sol.' },
  { id: 'ge2', group: 'Pectoraux', name: 'Développé incliné haltères (30°)', equip: 'Haltères', sets: 4, reps: '10-12 rép.', restSec: 75, tip: 'Cible le haut des pectoraux sans cambrer excessivement.' },
  { id: 'ge3', group: 'Pectoraux', name: 'Chest Press (machine guidée)', equip: 'Machine', sets: 4, reps: '10-12 rép.', restSec: 60, tip: 'Épaules basses et collées au dossier.' },
  { id: 'ge4', group: 'Pectoraux', name: 'Pec Deck / Butterfly', equip: 'Machine', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Légère flexion des coudes, contracte 1s au centre.' },
  { id: 'ge5', group: 'Pectoraux', name: 'Écartés poulie vis-à-vis', equip: 'Poulie', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Tension continue sur tout le mouvement.' },
  { id: 'ge6', group: 'Pectoraux', name: 'Dips buste penché (assistés ou lestés)', equip: 'Poids du corps', sets: 3, reps: '10-12 rép.', restSec: 75, tip: 'Penche légèrement le buste en avant pour cibler les pecs.' },

  // Dos
  { id: 'ge7', group: 'Dos', name: 'Tirage vertical prise large (Lat Pulldown)', equip: 'Poulie', sets: 4, reps: '10-12 rép.', restSec: 75, tip: 'Abaisse les épaules avant de tirer vers le haut du torse.' },
  { id: 'ge8', group: 'Dos', name: 'Rowing horizontal poulie basse', equip: 'Poulie', sets: 4, reps: '10-12 rép.', restSec: 75, tip: 'Dos droit, tire vers le nombril en serrant les omoplates.' },
  { id: 'ge9', group: 'Dos', name: 'Rowing barre ou T-Bar', equip: 'Barre', sets: 4, reps: '8-10 rép.', restSec: 90, tip: 'Gainage fort pour protéger les lombaires.' },
  { id: 'ge10', group: 'Dos', name: 'Rowing unilatéral haltère sur banc', equip: 'Haltères', sets: 3, reps: '12 / bras', restSec: 60, tip: 'Tire le coude vers la hanche, pas vers le ciel.' },
  { id: 'ge11', group: 'Dos', name: 'Tractions assistées ou libres', equip: 'Machine', sets: 4, reps: '8-10 rép.', restSec: 90, tip: 'Descente complète et contrôlée.' },
  { id: 'ge12', group: 'Dos', name: 'Pull-Over poulie haute bras tendus', equip: 'Poulie', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Excellent pour isoler les grands dorsaux.' },
  { id: 'ge13', group: 'Dos', name: 'Extensions lombaires (Banc à 45°)', equip: 'Banc', sets: 3, reps: '15 rép.', restSec: 45, tip: 'Monte jusqu’à aligner le dos sans hyper-extension.' },

  // Épaules
  { id: 'ge14', group: 'Épaules', name: 'Développé militaire haltères assis', equip: 'Haltères', sets: 4, reps: '10 rép.', restSec: 75, tip: 'Descends au niveau des oreilles puis pousse à la verticale.' },
  { id: 'ge15', group: 'Épaules', name: 'Développé épaules machine (Shoulder Press)', equip: 'Machine', sets: 4, reps: '10-12 rép.', restSec: 60, tip: 'Trajectoire fluide sans bloquer brutalement les coudes.' },
  { id: 'ge16', group: 'Épaules', name: 'Élévations latérales haltères ou poulie', equip: 'Haltères', sets: 4, reps: '15 rép.', restSec: 45, tip: 'Monte à hauteur d’épaules sans balancer le buste.' },
  { id: 'ge17', group: 'Épaules', name: 'Face Pull à la corde (poulie haute)', equip: 'Poulie', sets: 4, reps: '15 rép.', restSec: 45, tip: 'Tire vers le front, coudes hauts — top pour la posture.' },
  { id: 'ge18', group: 'Épaules', name: 'Oiseau machine (Rear Delt) ou haltères', equip: 'Machine', sets: 3, reps: '15 rép.', restSec: 45, tip: 'Cible l’arrière d’épaule, mouvement lent.' },
  { id: 'ge19', group: 'Épaules', name: 'Shrugs haltères ou barre (Trapèzes)', equip: 'Haltères', sets: 3, reps: '15 rép.', restSec: 45, tip: 'Monte les épaules verticalement, 1s en haut.' },

  // Biceps
  { id: 'ge20', group: 'Biceps', name: 'Curl barre EZ debout', equip: 'Barre', sets: 4, reps: '10-12 rép.', restSec: 60, tip: 'Coudes fixes le long du corps, zéro élan.' },
  { id: 'ge21', group: 'Biceps', name: 'Curl haltères alterné ou incliné', equip: 'Haltères', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Étire bien le biceps en bas.' },
  { id: 'ge22', group: 'Biceps', name: 'Curl marteau (Hammer Curl)', equip: 'Haltères', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Cible le brachial et les avant-bras.' },
  { id: 'ge23', group: 'Biceps', name: 'Curl poulie basse ou Pupitre Larry Scott', equip: 'Poulie', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Contraction constante en haut.' },

  // Triceps
  { id: 'ge24', group: 'Triceps', name: 'Extension triceps corde poulie haute', equip: 'Poulie', sets: 4, reps: '12-15 rép.', restSec: 45, tip: 'Écarte la corde en bas en gardant les coudes collés.' },
  { id: 'ge25', group: 'Triceps', name: 'Barre au front (Skullcrusher EZ)', equip: 'Barre', sets: 3, reps: '10-12 rép.', restSec: 60, tip: 'Descends doucement derrière le front.' },
  { id: 'ge26', group: 'Triceps', name: 'Extension nuque poulie ou haltère', equip: 'Poulie', sets: 3, reps: '12 rép.', restSec: 45, tip: 'Étire parfaitement la longue portion du triceps.' },
  { id: 'ge27', group: 'Triceps', name: 'Dips machine assis', equip: 'Machine', sets: 3, reps: '12 rép.', restSec: 60, tip: 'Buste droit pour prioriser les triceps.' },

  // Jambes (Quadriceps)
  { id: 'ge28', group: 'Jambes', name: 'Squat barre libre ou Smith Machine', equip: 'Barre', sets: 4, reps: '8-10 rép.', restSec: 90, tip: 'Amplitude contrôlée, genoux alignés avec les pointes.' },
  { id: 'ge29', group: 'Jambes', name: 'Presse à cuisses inclinée (Leg Press)', equip: 'Machine', sets: 4, reps: '12 rép.', restSec: 75, tip: 'Ne décolle jamais le bas du dos du dossier.' },
  { id: 'ge30', group: 'Jambes', name: 'Hack Squat ou Squat Bulgare haltères', equip: 'Machine', sets: 3, reps: '10-12 rép.', restSec: 75, tip: 'Contrôle la descente sur 2 secondes.' },
  { id: 'ge31', group: 'Jambes', name: 'Fentes marchées haltères', equip: 'Haltères', sets: 3, reps: '12 / jambe', restSec: 60, tip: 'Grands pas fluides, buste droit.' },
  { id: 'ge32', group: 'Jambes', name: 'Leg Extension (Quadriceps)', equip: 'Machine', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Marque 1s de contraction jambes tendues.' },

  // Ischios & Fessiers
  { id: 'ge33', group: 'Ischios & Fessiers', name: 'Soulevé de terre roumain (RDL barre/haltères)', equip: 'Barre', sets: 4, reps: '10 rép.', restSec: 90, tip: 'Pousse les hanches vers l’arrière, barre collée aux jambes.' },
  { id: 'ge34', group: 'Ischios & Fessiers', name: 'Hip Thrust barre ou machine', equip: 'Machine', sets: 4, reps: '12 rép.', restSec: 75, tip: 'Pause 1 seconde en haut en serrant les fessiers.' },
  { id: 'ge35', group: 'Ischios & Fessiers', name: 'Leg Curl allongé ou assis', equip: 'Machine', sets: 4, reps: '12-15 rép.', restSec: 45, tip: 'Retour lent pour bien recruter les ischios.' },
  { id: 'ge36', group: 'Ischios & Fessiers', name: 'Abducteurs machine (Fessiers)', equip: 'Machine', sets: 3, reps: '15-20 rép.', restSec: 45, tip: 'Légèrement penché en avant pour cibler le moyen fessier.' },
  { id: 'ge37', group: 'Ischios & Fessiers', name: 'Mollets debout ou à la presse', equip: 'Machine', sets: 4, reps: '15-20 rép.', restSec: 45, tip: 'Étirement complet en bas, contraction forte en haut.' },

  // Abdos & Gainage
  { id: 'ge38', group: 'Abdos & Gainage', name: 'Crunch à la poulie haute (corde)', equip: 'Poulie', sets: 4, reps: '15 rép.', restSec: 45, tip: 'Enroule la colonne en expirant, pas les hanches.' },
  { id: 'ge39', group: 'Abdos & Gainage', name: 'Relevés de genoux / jambes suspendu (chaise romaine)', equip: 'Poids du corps', sets: 3, reps: '12-15 rép.', restSec: 45, tip: 'Enroule le bassin vers le haut sans balancer.' },
  { id: 'ge40', group: 'Abdos & Gainage', name: 'Planche lestée ou classique', equip: 'Tapis', sets: 3, reps: '45-60 sec', timedSec: 45, restSec: 40, tip: 'Rentre le nombril, fessiers serrés.' },
  { id: 'ge41', group: 'Abdos & Gainage', name: 'Rotation buste poulie (Pallof / Woodchop)', equip: 'Poulie', sets: 3, reps: '12 / côté', restSec: 40, tip: 'Excellente stabilité des obliques.' },

  // Cardio Salle
  { id: 'ge42', group: 'Cardio Salle', name: 'Tapis marche inclinée (pente 10-12%, 5 km/h)', equip: 'Tapis', sets: 1, reps: '20 min', timedSec: 1200, restSec: 30, tip: 'Sans tenir les poignées — brûle-graisses redoutable sans choc.' },
  { id: 'ge43', group: 'Cardio Salle', name: 'Escalier (StairMaster / Climber)', equip: 'Escalier', sets: 1, reps: '15 min', timedSec: 900, restSec: 30, tip: 'Allure régulière, posture droite.' },
  { id: 'ge44', group: 'Cardio Salle', name: 'Rameur (intervalles ou continu)', equip: 'Rameur', sets: 1, reps: '15 min', timedSec: 900, restSec: 30, tip: 'Pousse jambes → tire dos → ramène bras.' },
  { id: 'ge45', group: 'Cardio Salle', name: 'Vélo elliptique ou Assault Bike', equip: 'Vélo', sets: 1, reps: '15 min', timedSec: 900, restSec: 30, tip: 'Zone cardio modérée (Zone 2) pour la sèche.' }
];
