import { WORKOUT_PROGRAMS, RECIPES, ANTI_HUNGER_SNACKS, RANKS, GYM_EXERCISES } from './data.js';

export const GOAL_LABELS = {
  lose: 'Perte de poids & Sèche',
  tone: 'Remise en forme & Tonification',
  gain: 'Prise de muscle',
  endurance: 'Endurance & Énergie'
};

export const LEVEL_LABELS = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé'
};

export const PLACE_LABELS = {
  home_none: 'Maison (sans matériel)',
  home_weights: 'Maison (haltères / élastiques)',
  gym: 'Salle de gym',
  both: 'Maison + Salle de gym'
};

export const DIET_LABELS = {
  classic: 'Classique (équilibré)',
  halal: 'Sans porc / Halal',
  vegetarian: 'Végétarien',
  pescetarian: 'Pescétarien',
  low_carb: 'Pauvre en glucides (Low-Carb)'
};

export const FASTING_PROTOCOLS = {
  none: { label: 'Pas de jeûne', fastHours: 0, eatHours: 24, windowText: 'Repas répartis sur la journée' },
  '14_10': { label: '14/10 (Doux)', fastHours: 14, eatHours: 10, windowText: 'Fenêtre repas conseillée : 10h – 20h' },
  '16_8': { label: '16/8 (Classique)', fastHours: 16, eatHours: 8, windowText: 'Fenêtre repas conseillée : 12h – 20h' },
  '18_6': { label: '18/6 (Avancé)', fastHours: 18, eatHours: 6, windowText: 'Fenêtre repas conseillée : 13h – 19h' }
};

export function computeBMR(weightKg, heightCm, age, sex = 'male') {
  const w = Number(weightKg) || 75;
  const h = Number(heightCm) || 175;
  const a = Number(age) || 30;
  return Math.round(10 * w + 6.25 * h - 5 * a + (sex === 'female' ? -161 : 5));
}

export function computeTDEE(bmr, activityFactor = 1.4) {
  return Math.round((Number(bmr) || 0) * (Number(activityFactor) || 1.4));
}

export function calculateNutritionTargets(profile, currentWeight) {
  const w = Number(currentWeight || profile.startWeight) || 75;
  const h = Number(profile.heightCm) || 175;
  const age = Number(profile.age) || 30;
  const sex = profile.sex === 'female' ? 'female' : 'male';
  const sessions = Number(profile.sessionsPerWeek) || 3;

  const activityFactor =
    sessions <= 1 ? 1.25 : sessions <= 3 ? 1.4 : sessions <= 5 ? 1.55 : 1.7;

  const bmr = computeBMR(w, h, age, sex);
  const tdee = computeTDEE(bmr, activityFactor);

  let adjustment = 0;
  if (profile.goal === 'lose') adjustment = -420;
  else if (profile.goal === 'tone') adjustment = -180;
  else if (profile.goal === 'gain') adjustment = 280;
  else if (profile.goal === 'endurance') adjustment = 120;

  const calorieTarget = Math.max(1250, Math.round(tdee + adjustment));
  const proteinPerKg = profile.goal === 'gain' ? 2.0 : profile.goal === 'lose' ? 1.8 : 1.6;
  const proteinTarget = Math.round(w * proteinPerKg);

  const fatShare = profile.diet === 'low_carb' ? 0.38 : 0.27;
  const fatTarget = Math.round((calorieTarget * fatShare) / 9);
  const carbsTarget = Math.max(45, Math.round((calorieTarget - proteinTarget * 4 - fatTarget * 9) / 4));
  const fiberTarget = Math.max(25, Math.round((calorieTarget / 1000) * 14));
  const waterTargetMl = Math.round((w * 33 + sessions * 50) / 100) * 100;

  return {
    bmr,
    tdee,
    calorieTarget,
    proteinTarget,
    carbsTarget,
    fatTarget,
    fiberTarget,
    waterTargetMl: Math.max(2000, Math.min(4000, waterTargetMl))
  };
}

export const KG_TO_LBS = 2.20462;

export function kgToUnit(kg, unit = 'kg') {
  const val = Number(kg) || 0;
  return unit === 'lbs' ? Math.round(val * KG_TO_LBS * 10) / 10 : Math.round(val * 10) / 10;
}

export function unitToKg(val, unit = 'kg') {
  const n = Number(val) || 0;
  return unit === 'lbs' ? Math.round((n / KG_TO_LBS) * 100) / 100 : n;
}

export function formatWeight(kg, unit = 'kg') {
  return `${kgToUnit(kg, unit)} ${unit}`;
}

export function computeMovingAverage7d(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.map((entry) => {
    const t = new Date(`${entry.date}T00:00:00`).getTime();
    const windowMs = 6 * 24 * 60 * 60 * 1000;
    const inWindow = sorted.filter((other) => {
      const ot = new Date(`${other.date}T00:00:00`).getTime();
      return ot <= t && ot >= t - windowMs;
    });
    const avg = inWindow.reduce((sum, x) => sum + Number(x.weight || 0), 0) / inWindow.length;
    return { date: entry.date, weight: Number(entry.weight), ma7: Math.round(avg * 100) / 100 };
  });
}

export function computeRollingCalorieAverage7d(daysMap, endDateStr) {
  const end = new Date(`${endDateStr}T00:00:00`);
  let total = 0;
  let loggedDays = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(end.getTime() - i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const day = daysMap?.[key];
    if (!day?.meals) continue;
    const dayKcal = Object.values(day.meals).reduce(
      (sum, list) => sum + (list || []).reduce((s, it) => s + (Number(it.kcal) || 0), 0),
      0
    );
    if (dayKcal > 0) {
      total += dayKcal;
      loggedDays++;
    }
  }
  return {
    averageKcal: loggedDays > 0 ? Math.round(total / loggedDays) : 0,
    loggedDays
  };
}

export function computeAdaptiveCalorieAdjustment(profile, weightLog, daysMap, endDateStr) {
  const endMs = new Date(`${endDateStr}T00:00:00`).getTime();
  const ms14 = 14 * 86400000;

  const recentWeights = [...(weightLog || [])]
    .filter((w) => {
      const t = new Date(`${w.date}T00:00:00`).getTime();
      return t <= endMs && t >= endMs - ms14;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  let calSum = 0;
  let calDays = 0;
  for (let i = 0; i < 14; i++) {
    const d = new Date(endMs - i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const day = daysMap?.[key];
    if (!day?.meals) continue;
    const kcal = Object.values(day.meals).reduce(
      (sum, list) => sum + (list || []).reduce((s, it) => s + (Number(it.kcal) || 0), 0),
      0
    );
    if (kcal > 0) {
      calSum += kcal;
      calDays++;
    }
  }
  const avgKcal14 = calDays > 0 ? Math.round(calSum / calDays) : profile.calorieTarget;

  if (recentWeights.length < 2) {
    return {
      ready: false,
      deltaKcal: 0,
      avgKcal14,
      weightChangeKg: 0,
      recommendedKcal: profile.calorieTarget,
      message: 'Enregistre au moins 2 pesées sur les 14 derniers jours pour activer l’ajustement calorique automatique.'
    };
  }

  const firstW = Number(recentWeights[0].weight);
  const lastW = Number(recentWeights[recentWeights.length - 1].weight);
  const weightChangeKg = Math.round((lastW - firstW) * 100) / 100;
  const goal = profile.goal || 'lose';

  let deltaKcal = 0;
  let message = 'Ta tendance de poids est parfaitement alignée avec ton objectif. Continue ainsi !';

  if (goal === 'lose') {
    if (weightChangeKg > -0.2) {
      deltaKcal = weightChangeKg > 0.2 ? -200 : -150;
      message = `Tendance 14j : ${weightChangeKg >= 0 ? '+' : ''}${weightChangeKg} kg (plateau/hausse). Ajustement suggéré : ${deltaKcal} kcal/jour.`;
    } else if (weightChangeKg < -1.8) {
      deltaKcal = 150;
      message = `Perte rapide (${weightChangeKg} kg en 14j). +150 kcal/jour conseillé pour préserver ton muscle et ton énergie.`;
    }
  } else if (goal === 'gain') {
    if (weightChangeKg < 0.15) {
      deltaKcal = 150;
      message = `Tendance 14j : ${weightChangeKg >= 0 ? '+' : ''}${weightChangeKg} kg. +150 kcal/jour suggéré pour soutenir la prise de muscle.`;
    } else if (weightChangeKg > 1.2) {
      deltaKcal = -150;
      message = `Prise rapide (+${weightChangeKg} kg en 14j). -150 kcal/jour conseillé pour limiter la prise de gras.`;
    }
  } else {
    if (weightChangeKg > 0.6) {
      deltaKcal = -100;
      message = `Légère hausse (+${weightChangeKg} kg sur 14j). -100 kcal/jour suggéré pour stabiliser.`;
    } else if (weightChangeKg < -0.6) {
      deltaKcal = 100;
      message = `Légère baisse (${weightChangeKg} kg sur 14j). +100 kcal/jour suggéré pour garder ton énergie.`;
    }
  }

  const recommendedKcal = Math.max(1250, Math.round(profile.calorieTarget + deltaKcal));
  return {
    ready: true,
    deltaKcal,
    avgKcal14,
    weightChangeKg,
    recommendedKcal,
    message
  };
}

export function inferMuscleGroup(name) {
  const n = String(name || '').toLowerCase();
  if (/(squat|fente|presse|jamb|fessier|hip thrust|soulevé|leg |mollet|chaise|pont)/.test(n)) return 'Jambes & Fessiers';
  if (/(pompe|développé couché|développé incliné|chest|pec|écarté|pec deck)/.test(n)) return 'Pectoraux';
  if (/(rowing|tirage|traction|dos|bird-dog|superman|face pull|oiseau)/.test(n)) return 'Dos';
  if (/(épaule|militaire|élévation|biceps|triceps|curl|bras)/.test(n)) return 'Épaules & Bras';
  if (/(planche|abdo|dead bug|hollow|crunch|gainage|mountain)/.test(n)) return 'Abdos & Gainage';
  return 'Cardio & Full Body';
}

export function computeWeeklyVolumeByMuscle(daysMap, endDateStr) {
  const endMs = new Date(`${endDateStr}T00:00:00`).getTime();
  const groups = {
    'Jambes & Fessiers': { sets: 0, volumeKg: 0 },
    Pectoraux: { sets: 0, volumeKg: 0 },
    Dos: { sets: 0, volumeKg: 0 },
    'Épaules & Bras': { sets: 0, volumeKg: 0 },
    'Abdos & Gainage': { sets: 0, volumeKg: 0 },
    'Cardio & Full Body': { sets: 0, volumeKg: 0 }
  };

  for (let i = 0; i < 7; i++) {
    const d = new Date(endMs - i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const workouts = daysMap?.[key]?.workouts || [];
    for (const w of workouts) {
      if (Array.isArray(w.exercisesLog) && w.exercisesLog.length > 0) {
        for (const ex of w.exercisesLog) {
          const g = inferMuscleGroup(ex.name);
          const doneSets = (ex.sets || []).filter((s) => s.done && s.type !== 'W');
          groups[g].sets += doneSets.length;
          for (const s of doneSets) {
            groups[g].volumeKg += (Number(s.weight) || 0) * (Number(s.reps) || 0);
          }
        }
      } else {
        const g = inferMuscleGroup(w.title);
        groups[g].sets += Math.max(1, Math.round((Number(w.durationMin) || 15) / 8));
      }
    }
  }

  return Object.entries(groups).map(([group, stats]) => ({
    group,
    sets: stats.sets,
    volumeKg: Math.round(stats.volumeKg)
  }));
}

export function inferServingGrams(food) {
  if (food.grams) return Number(food.grams);
  const m = String(food.name || '').match(/(\d+)\s*(g|ml)/i);
  if (m) return Number(m[1]);
  return 100;
}

export function inferFiber(item) {
  if (typeof item.fiber === 'number') return item.fiber;
  const n = String(item.name || item.title || '').toLowerCase();
  if (/(avoine|lentille|pois chiche|quinoa|complet|brocoli|haricot|épinard|courgette|salade|avocat|chia|amande|pomme|banane|myrtille|framboise|fruit|houmous|edamame|carotte|patate)/.test(n)) {
    return Math.max(2, Math.round((Number(item.c) || 15) * 0.16));
  }
  return Math.round((Number(item.c) || 0) * 0.05);
}

export function epley1RM(weightKg, reps) {
  const w = Number(weightKg) || 0;
  const r = Number(reps) || 0;
  if (w <= 0 || r <= 0) return 0;
  if (r === 1) return Math.round(w * 10) / 10;
  return Math.round(w * (1 + r / 30) * 10) / 10;
}

export function parseTargetReps(repsStr) {
  const m = String(repsStr || '').match(/(\d+)/);
  return m ? Number(m[1]) : 10;
}

export function getProgressiveOverloadSuggestion(lastSets, targetReps) {
  if (!Array.isArray(lastSets) || lastSets.length === 0) return null;
  const working = lastSets.filter((s) => s.type !== 'W' && (Number(s.weight) || 0) > 0);
  if (working.length === 0) return null;
  const allHitTarget = working.every((s) => (Number(s.reps) || 0) >= targetReps);
  const maxWeight = Math.max(...working.map((s) => Number(s.weight) || 0));
  if (allHitTarget && maxWeight > 0) {
    return {
      suggestedWeight: Math.round((maxWeight + 2.5) * 10) / 10,
      prevWeight: maxWeight,
      reason: `Toutes les ${targetReps} rép. atteintes la dernière fois → +2,5 kg`
    };
  }
  return null;
}

export function isWorkoutForProfile(workout, profile) {
  const place = profile.trainingPlace || 'both';
  if (place === 'home_none' && workout.equipmentType !== 'none') return false;
  if (place === 'home_weights' && workout.equipmentType === 'gym') return false;
  if (place === 'gym' && workout.equipmentType === 'home_weights') return false;
  if (profile.jointFriendly && !workout.lowImpact) return false;
  return true;
}

export function scoreWorkoutForProfile(workout, profile) {
  let score = 0;
  if (workout.goals?.includes(profile.goal)) score += 4;
  if (workout.level === profile.fitnessLevel) score += 3;
  else if (profile.fitnessLevel === 'intermediate' && workout.level === 'beginner') score += 1;
  else if (profile.fitnessLevel === 'advanced' && workout.level === 'intermediate') score += 2;

  const place = profile.trainingPlace || 'both';
  if (place === 'gym' && workout.equipmentType === 'gym') score += 4;
  if (place === 'home_weights' && workout.equipmentType === 'home_weights') score += 4;
  if (place === 'home_none' && workout.equipmentType === 'none') score += 4;
  if (place === 'both') score += 2;
  if (profile.jointFriendly && workout.lowImpact) score += 3;
  return score;
}

export function getRecommendedWorkouts(profile, allWorkouts) {
  const eligible = allWorkouts.filter((w) => isWorkoutForProfile(w, profile));
  const pool = eligible.length >= 2 ? eligible : allWorkouts;
  return [...pool].sort((a, b) => scoreWorkoutForProfile(b, profile) - scoreWorkoutForProfile(a, profile));
}

export const GYM_DURATION_LABELS = {
  45: '45 min (Express)',
  75: '1h15 (Standard)',
  120: '~2h (Maximisée)'
};

function pickGymExercises(ids) {
  return ids
    .map((id) => GYM_EXERCISES.find((e) => e.id === id))
    .filter(Boolean)
    .map((e) => ({
      name: e.name,
      sets: e.sets,
      reps: e.reps,
      timedSec: e.timedSec || null,
      restSec: e.restSec,
      tip: e.tip
    }));
}

export function buildGymMuscleProgram(profile) {
  const sessions = Math.max(2, Math.min(6, Number(profile.sessionsPerWeek) || 3));
  const dur = Number(profile.gymDuration) || 120;
  const goal = profile.goal || 'lose';

  // Define smart muscle-group splits per frequency
  const splitsByCount = {
    2: [
      { id: 'gym-split-a', title: 'Salle : Haut du Corps Complet (Pecs, Dos, Épaules, Bras)', muscles: 'Pecs • Dos • Épaules • Bras', coreIds: ['ge1', 'ge7', 'ge2', 'ge8', 'ge14'], extraIds: ['ge16', 'ge20', 'ge24'], absIds: ['ge38', 'ge40'], cardioId: 'ge42' },
      { id: 'gym-split-b', title: 'Salle : Bas du Corps & Core (Jambes, Fessiers, Mollets)', muscles: 'Quadriceps • Ischios • Fessiers • Abdos', coreIds: ['ge28', 'ge33', 'ge29', 'ge34', 'ge35'], extraIds: ['ge32', 'ge36', 'ge37'], absIds: ['ge39', 'ge41'], cardioId: 'ge43' }
    ],
    3: [
      { id: 'gym-split-push', title: 'Salle : Push (Pectoraux, Épaules, Triceps)', muscles: 'Pecs • Épaules • Triceps', coreIds: ['ge1', 'ge2', 'ge14', 'ge16', 'ge24'], extraIds: ['ge4', 'ge5', 'ge25', 'ge26'], absIds: ['ge38', 'ge40'], cardioId: 'ge42' },
      { id: 'gym-split-pull', title: 'Salle : Pull (Dos, Arrière d’épaule, Biceps)', muscles: 'Dos • Trapèzes • Biceps', coreIds: ['ge7', 'ge8', 'ge9', 'ge17', 'ge20'], extraIds: ['ge10', 'ge12', 'ge22', 'ge23'], absIds: ['ge39', 'ge41'], cardioId: 'ge44' },
      { id: 'gym-split-legs', title: 'Salle : Jambes, Fessiers & Mollets', muscles: 'Quadriceps • Ischios • Fessiers • Mollets', coreIds: ['ge28', 'ge33', 'ge29', 'ge34', 'ge35'], extraIds: ['ge31', 'ge32', 'ge36', 'ge37'], absIds: ['ge40', 'ge38'], cardioId: 'ge43' }
    ],
    4: [
      { id: 'gym-split-chest-tri', title: 'Salle : Pectoraux & Triceps', muscles: 'Pectoraux • Triceps • Abdos', coreIds: ['ge1', 'ge2', 'ge3', 'ge24', 'ge25'], extraIds: ['ge4', 'ge5', 'ge6', 'ge26'], absIds: ['ge38', 'ge40'], cardioId: 'ge42' },
      { id: 'gym-split-back-bi', title: 'Salle : Dos & Biceps', muscles: 'Dos • Lombaires • Biceps', coreIds: ['ge7', 'ge8', 'ge9', 'ge20', 'ge22'], extraIds: ['ge10', 'ge12', 'ge13', 'ge23'], absIds: ['ge39', 'ge41'], cardioId: 'ge44' },
      { id: 'gym-split-legs-4', title: 'Salle : Jambes, Fessiers & Mollets', muscles: 'Quadriceps • Ischios • Fessiers • Mollets', coreIds: ['ge28', 'ge33', 'ge29', 'ge34', 'ge35'], extraIds: ['ge30', 'ge32', 'ge36', 'ge37'], absIds: ['ge40'], cardioId: 'ge43' },
      { id: 'gym-split-shoulders', title: 'Salle : Épaules, Rappel Bras & Cardio', muscles: 'Épaules • Trapèzes • Bras • Cardio', coreIds: ['ge14', 'ge15', 'ge16', 'ge17', 'ge18'], extraIds: ['ge19', 'ge21', 'ge27'], absIds: ['ge38', 'ge39'], cardioId: 'ge45' }
    ],
    5: [
      { id: 'gym-split-5a', title: 'Salle : Pectoraux & Abdos', muscles: 'Pectoraux • Abdos', coreIds: ['ge1', 'ge2', 'ge3', 'ge4', 'ge5'], extraIds: ['ge6', 'ge24'], absIds: ['ge38', 'ge40'], cardioId: 'ge42' },
      { id: 'gym-split-5b', title: 'Salle : Dos & Arrière d’épaule', muscles: 'Dos • Trapèzes • Arrière d’épaule', coreIds: ['ge7', 'ge8', 'ge9', 'ge10', 'ge17'], extraIds: ['ge12', 'ge13', 'ge18'], absIds: ['ge41'], cardioId: 'ge44' },
      { id: 'gym-split-5c', title: 'Salle : Jambes & Fessiers', muscles: 'Quadriceps • Ischios • Fessiers • Mollets', coreIds: ['ge28', 'ge33', 'ge29', 'ge34', 'ge35'], extraIds: ['ge32', 'ge36', 'ge37'], absIds: ['ge39'], cardioId: 'ge43' },
      { id: 'gym-split-5d', title: 'Salle : Épaules & Bras (Biceps/Triceps)', muscles: 'Épaules • Biceps • Triceps', coreIds: ['ge14', 'ge16', 'ge20', 'ge24', 'ge22'], extraIds: ['ge17', 'ge23', 'ge25', 'ge26'], absIds: ['ge38'], cardioId: 'ge45' },
      { id: 'gym-split-5e', title: 'Salle : Full Body Rappel & Cardio Brûle-Graisses', muscles: 'Full Body • Gainage • Cardio', coreIds: ['ge29', 'ge3', 'ge7', 'ge15', 'ge34'], extraIds: ['ge16', 'ge35'], absIds: ['ge38', 'ge40'], cardioId: 'ge42' }
    ]
  };

  const splitList = splitsByCount[sessions] || splitsByCount[sessions >= 5 ? 5 : 4];
  return splitList.map((sp) => {
    let ids = [...sp.coreIds];
    if (dur >= 75) ids = [...ids, ...sp.extraIds.slice(0, 2), sp.absIds[0]];
    if (dur >= 110) {
      ids = [...sp.coreIds, ...sp.extraIds, ...sp.absIds];
      if (goal === 'lose' || goal === 'endurance' || goal === 'tone') {
        ids.push(sp.cardioId);
      }
    }
    const uniqueIds = [...new Set(ids)];
    const durationMin = dur >= 110 ? 110 : dur >= 75 ? 75 : 45;
    return {
      id: `${sp.id}-${dur}`,
      title: sp.title,
      category: 'Salle de gym',
      level: profile.fitnessLevel || 'intermediate',
      levelLabel: sp.muscles,
      goals: [goal],
      equipmentType: 'gym',
      equipment: `Salle (${GYM_DURATION_LABELS[dur] || `${durationMin} min`})`,
      lowImpact: true,
      durationMin,
      kcalPerMin: goal === 'lose' ? 7.8 : 6.9,
      description: `Séance salle ciblée (${sp.muscles}) dimensionnée pour ${durationMin} min afin de rentabiliser ta venue.`,
      exercises: pickGymExercises(uniqueIds)
    };
  });
}

export function buildWeeklySchedule(profile, allWorkouts) {
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const n = Math.max(2, Math.min(6, Number(profile.sessionsPerWeek) || 3));
  const activeIndicesMap = {
    2: [1, 4],
    3: [0, 2, 4],
    4: [0, 1, 3, 5],
    5: [0, 1, 2, 4, 5],
    6: [0, 1, 2, 3, 4, 5]
  };
  const activeSet = new Set(activeIndicesMap[n] || [0, 2, 4]);

  const gymMuscleSessions = buildGymMuscleProgram(profile);
  const homePool = allWorkouts
    .filter((w) => w.equipmentType !== 'gym' && w.id !== 'active-recovery')
    .sort((a, b) => scoreWorkoutForProfile(b, profile) - scoreWorkoutForProfile(a, profile));

  const ranked = getRecommendedWorkouts(profile, allWorkouts).filter((w) => w.id !== 'active-recovery');
  const defaultPool = ranked.length > 0 ? ranked : WORKOUT_PROGRAMS;
  const recoveryWorkout = WORKOUT_PROGRAMS.find((w) => w.id === 'active-recovery') || defaultPool[0];

  const defaultMode = profile.trainingPlace === 'gym' ? 'gym' : 'home';

  let pickIdx = 0;
  return dayNames.map((label, idx) => {
    if (activeSet.has(idx)) {
      const gymW = gymMuscleSessions[pickIdx % gymMuscleSessions.length];
      const homeW = homePool[pickIdx % Math.max(1, homePool.length)] || defaultPool[pickIdx % defaultPool.length];
      const primary = defaultMode === 'gym' ? gymW : homeW;
      pickIdx++;
      return {
        dayIdx: idx,
        label,
        isRest: false,
        defaultMode,
        gymWorkout: gymW,
        homeWorkout: homeW,
        workout: primary
      };
    }
    return {
      dayIdx: idx,
      label,
      isRest: true,
      defaultMode: 'home',
      gymWorkout: recoveryWorkout,
      homeWorkout: recoveryWorkout,
      workout: recoveryWorkout
    };
  });
}

export function isItemCompatible(item, profile) {
  const diet = profile.diet || 'classic';
  if (diet === 'vegetarian' && !item.vegetarian) return false;
  if (diet === 'pescetarian' && !item.pescetarian) return false;
  if (diet === 'halal' && !item.halal) return false;
  if (diet === 'low_carb' && !item.lowCarb && item.c > 35) return false;

  const excl = profile.exclusions || [];
  if (excl.length > 0 && item.contains?.some((allergen) => excl.includes(allergen))) {
    return false;
  }
  return true;
}

export function getCompatibleRecipes(profile) {
  const filtered = RECIPES.filter((r) => isItemCompatible(r, profile));
  return filtered.length >= 4 ? filtered : RECIPES;
}

export function getCompatibleSnacks(profile) {
  const filtered = ANTI_HUNGER_SNACKS.filter((s) => isItemCompatible(s, profile));
  return filtered.length > 0 ? filtered : ANTI_HUNGER_SNACKS;
}

export function generateWeeklyMealPrep(profile, seedOffset = 0) {
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const compatible = getCompatibleRecipes(profile);

  const byType = (type) => {
    const exact = compatible.filter((r) => r.mealType === type);
    const goalMatch = exact.filter((r) => r.goals?.includes(profile.goal));
    if (goalMatch.length > 0) return goalMatch;
    if (exact.length > 0) return exact;
    return RECIPES.filter((r) => r.mealType === type);
  };

  const breakfasts = byType('Petit-déjeuner');
  const lunches = byType('Déjeuner');
  const dinners = byType('Dîner');
  const snacks = byType('Collation');

  const skipBreakfast = profile.fastingProtocol === '16_8' || profile.fastingProtocol === '18_6';
  const includeSnack = profile.mealPattern !== '3_no_snack';

  return days.map((dayName, idx) => {
    const slots = [];
    if (!skipBreakfast && breakfasts.length) {
      slots.push({ slotKey: 'breakfast', slotLabel: 'Petit-déjeuner', recipe: breakfasts[(idx + seedOffset) % breakfasts.length] });
    }
    if (lunches.length) {
      slots.push({ slotKey: 'lunch', slotLabel: 'Déjeuner', recipe: lunches[(idx + seedOffset) % lunches.length] });
    }
    if (dinners.length) {
      slots.push({ slotKey: 'dinner', slotLabel: 'Dîner', recipe: dinners[(idx + seedOffset + 1) % dinners.length] });
    }
    if (includeSnack && snacks.length) {
      slots.push({ slotKey: 'snack', slotLabel: 'Collation', recipe: snacks[(idx + seedOffset) % snacks.length] });
    }

    const baseKcal = slots.reduce((s, x) => s + x.recipe.kcal, 0);
    const rawScale = baseKcal > 0 ? profile.calorieTarget / baseKcal : 1;
    const scale = Math.max(0.75, Math.min(1.5, Math.round(rawScale * 4) / 4));

    return {
      dayIdx: idx,
      dayName,
      scale,
      totalKcal: Math.round(baseKcal * scale),
      totalP: Math.round(slots.reduce((s, x) => s + x.recipe.p, 0) * scale),
      slots
    };
  });
}

function categorizeIngredient(text) {
  const t = text.toLowerCase();
  if (/(poulet|dinde|saumon|thon|cabillaud|crevette|steak|tofu|œuf|oeuf|protéine|whey)/.test(t)) {
    return '🥩 Protéines & Poissons';
  }
  if (/(skyr|yaourt|fromage|feta|lait|crème|mozzarella)/.test(t)) {
    return '🥛 Laitiers & Alternatives';
  }
  if (/(riz|quinoa|avoine|pain|pâte|wrap|tortilla|patate|lentille|pois chiche|chia|edamame|houmous)/.test(t)) {
    return '🌾 Féculents & Légumineuses';
  }
  if (/(tomate|épinard|avocat|brocoli|courgette|salade|concombre|carotte|banane|pomme|myrtille|framboise|fruit|citron|champignon|haricot|légume|poivron)/.test(t)) {
    return '🥦 Fruits & Légumes';
  }
  return '🧂 Épicerie & Assaisonnements';
}

export function buildShoppingList(weeklyPlan) {
  const counts = new Map();
  for (const day of weeklyPlan) {
    for (const s of day.slots) {
      for (const rawIng of s.recipe.ingredients) {
        const key = rawIng.trim();
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
  }

  const grouped = {};
  for (const [ingredient, times] of counts.entries()) {
    const cat = categorizeIngredient(ingredient);
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push({
      id: `${cat}__${ingredient}`,
      label: times > 1 ? `${ingredient} (×${times} repas)` : ingredient,
      times
    });
  }
  return grouped;
}

export function computeRecoveryScore(rec) {
  if (!rec) return null;
  const sleepScore = Math.min(100, Math.max(20, ((Number(rec.sleepHours) || 7) / 8) * 100));
  const energyScore = ((Number(rec.energy) || 3) / 5) * 100;
  const sorenessScore = ((6 - (Number(rec.soreness) || 2)) / 5) * 100;
  const stressScore = ((6 - (Number(rec.stress) || 2)) / 5) * 100;
  return Math.round(sleepScore * 0.35 + energyScore * 0.25 + sorenessScore * 0.2 + stressScore * 0.2);
}

export function computeLevelAndXP(state) {
  let workoutsCount = 0;
  let totalBurned = 0;
  let foodDays = 0;
  let hydrationDays = 0;
  let totalVolumeKg = 0;

  for (const day of Object.values(state.days || {})) {
    const wList = day.workouts || [];
    workoutsCount += wList.length;
    for (const w of wList) {
      totalBurned += Number(w.kcal) || 0;
      totalVolumeKg += Number(w.totalVolumeKg) || 0;
    }
    const mealCount = Object.values(day.meals || {}).reduce((acc, arr) => acc + (arr?.length || 0), 0);
    if (mealCount > 0) foodDays++;
    if ((day.waterMl || 0) >= (state.profile?.waterTargetMl || 2500)) hydrationDays++;
  }

  const weightEntries = (state.weightLog || []).length;
  const recoveryEntries = Object.keys(state.recoveryLog || {}).length;

  const achievements = [
    { id: 'first_workout', icon: '🏋️', title: 'Premier Pas', desc: '1ère séance terminée', unlocked: workoutsCount >= 1 },
    { id: 'five_workouts', icon: '🔥', title: 'Régularité', desc: '5 séances complétées', unlocked: workoutsCount >= 5 },
    { id: 'burn_1000', icon: '⚡', title: 'Fournaise', desc: '1 000 kcal brûlées', unlocked: totalBurned >= 1000 },
    { id: 'water_pro', icon: '💧', title: 'Hydratation Pro', desc: 'Objectif eau atteint', unlocked: hydrationDays >= 1 },
    { id: 'tracker', icon: '📊', title: 'Discipline', desc: '3 jours de nutrition suivis', unlocked: foodDays >= 3 },
    { id: 'recovery_pro', icon: '😴', title: 'Récupération', desc: 'Bilan récup enregistré', unlocked: recoveryEntries >= 1 }
  ];

  const achXP = achievements.filter((a) => a.unlocked).length * 40;
  const totalXP =
    workoutsCount * 60 +
    foodDays * 25 +
    hydrationDays * 20 +
    weightEntries * 15 +
    recoveryEntries * 15 +
    achXP;

  const xpPerLevel = 120;
  const level = Math.floor(totalXP / xpPerLevel) + 1;
  const xpInLevel = totalXP % xpPerLevel;
  const rank = [...RANKS].reverse().find((r) => level >= r.minLevel) || RANKS[0];

  return {
    totalXP,
    level,
    xpInLevel,
    xpPerLevel,
    rank,
    workoutsCount,
    totalBurned,
    totalVolumeKg: Math.round(totalVolumeKg),
    achievements
  };
}

export function answerLocalCoach(question, ctx) {
  const q = String(question || '').toLowerCase().trim();
  const { profile, totals, todayPlan, schedule, snacks, recipes, recoveryScore, exerciseHistory, unit } = ctx;
  const remainingKcal = profile.calorieTarget + totals.burned - totals.consumed;
  const remainingProt = Math.max(0, profile.proteinTarget - totals.p);

  if (/(faim|creux|grignot|snack|casse-cro|encas|collation)/.test(q)) {
    const picks = snacks.slice(0, 3).map((s) => `• ${s.emoji} ${s.title} (${s.kcal} kcal, ${s.p}g prot.)`).join('\n');
    return `Si tu as un petit creux, il te reste ${remainingKcal} kcal aujourd’hui. Voici 3 casse-croûtes malins adaptés à ton profil :\n${picks}\nAstuce : bois un grand verre d’eau avant, la soif imite souvent la faim !`;
  }

  if (/(calorie|macro|protéine|proteine|glucide|lipide|fibre|reste|bilan)/.test(q)) {
    return `Ton bilan du jour :\n• Calories : ${totals.consumed} / ${profile.calorieTarget + totals.burned} kcal (${remainingKcal >= 0 ? `reste ${remainingKcal} kcal` : `+${Math.abs(remainingKcal)} kcal`})\n• Protéines : ${totals.p} / ${profile.proteinTarget} g (${remainingProt > 0 ? `il manque ${remainingProt} g` : 'objectif atteint !'})\n• Glucides : ${totals.c} / ${profile.carbsTarget} g • Lipides : ${totals.f} / ${profile.fatTarget} g • Fibres : ${totals.fiber} / ${profile.fiberTarget || 28} g.`;
  }

  if (/(semaine|planning|programme|lundi|mardi|mercredi|jeudi|vendredi)/.test(q)) {
    const lines = schedule
      .map((s) => (s.isRest ? `• ${s.label} : 🌿 Récupération active` : `• ${s.label} : 🏋️ ${s.gymWorkout.title} OU 🏠 ${s.homeWorkout.title}`))
      .join('\n');
    return `Voici ton programme de la semaine (${profile.sessionsPerWeek} séances/sem) avec choix Salle ou Maison :\n${lines}`;
  }

  if (/(aujourd|séance|seance|exercice|sport|entraîn|entrain|salle|maison)/.test(q)) {
    if (todayPlan.isRest) {
      return `Aujourd’hui est un jour de récupération active 🌿 : 15 à 20 min de marche rapide ou mobilité articulaire. Si tu as de l’énergie, tu peux quand même lancer une séance depuis l’onglet Sport !`;
    }
    const gymEx = todayPlan.gymWorkout.exercises.map((e) => `${e.name} (${e.sets}×${e.reps})`).join(', ');
    const homeEx = todayPlan.homeWorkout.exercises.map((e) => `${e.name} (${e.sets}×${e.reps})`).join(', ');
    return `Ta Quête du jour :\n🏋️ Option Salle — ${todayPlan.gymWorkout.title} (${todayPlan.gymWorkout.durationMin} min) : ${gymEx}.\n\n🏠 Option Maison — ${todayPlan.homeWorkout.title} (${todayPlan.homeWorkout.durationMin} min) : ${homeEx}.`;
  }

  if (/(manger|repas|dîner|diner|déjeuner|dejeuner|recette|petit)/.test(q)) {
    const mealType = /(petit|matin)/.test(q) ? 'Petit-déjeuner' : /(soir|dîner|diner)/.test(q) ? 'Dîner' : 'Déjeuner';
    const picks = recipes.filter((r) => r.mealType === mealType).slice(0, 3);
    const list = picks.map((r) => `• ${r.emoji} ${r.title} (${r.kcal} kcal, P ${r.p}g, ${r.prepMin} min)`).join('\n');
    return `Voici des idées de ${mealType.toLowerCase()} compatibles avec ton profil (${DIET_LABELS[profile.diet]}) :\n${list}`;
  }

  if (/(fatigu|mal|genou|dos|récup|recup|sommeil|courbature)/.test(q)) {
    return `${recoveryScore !== null ? `Ton score de récupération est de ${recoveryScore}/100. ` : ''}En cas de fatigue ou gêne articulaire, baisse tes charges de 10-15 %, privilégie les séances sans sauts (Remise en Forme Douce ou Marche Active & Mobilité) et vise 7h30–8h de sommeil.`;
  }

  if (/(1rm|surcharge|charge|poids|progresser|record|pr)/.test(q)) {
    const entries = Object.entries(exerciseHistory || {});
    if (entries.length === 0) {
      return `Enregistre ta première séance avec tes charges dans Sport pour que je calcule automatiquement ton 1RM (formule d’Epley) et te suggère +2,5 kg dès que tu valides toutes tes répétitions cibles !`;
    }
    const top = entries.slice(0, 3).map(([name, h]) => {
      const s = h.sets?.[0];
      const rm = s ? epley1RM(s.weight, s.reps) : 0;
      return `• ${name} : dernier ${formatWeight(s?.weight || 0, unit)} × ${s?.reps || 0} (1RM est. ${formatWeight(rm, unit)})`;
    }).join('\n');
    return `Tes dernières performances enregistrées :\n${top}\nDès que toutes les séries normales atteignent les répétitions cibles, passe à +2,5 kg la séance suivante !`;
  }

  if (/(jeûne|jeune|intermittent|16\/8)/.test(q)) {
    const proto = FASTING_PROTOCOLS[profile.fastingProtocol || 'none'];
    return `Protocole actuel : ${proto.label} (${proto.windowText}). Tu peux le modifier ou lancer le chronomètre directement dans l’onglet Nutrition → Jeûne Intermittent.`;
  }

  return `Je suis ton Coach IA Leveling (100 % local et gratuit) ⚡. Tu peux me demander :\n• « Quelle est ma séance aujourd’hui (salle ou maison) ? »\n• « Quel est mon programme de la semaine ? »\n• « J’ai faim, quel casse-croûte manger ? »\n• « Combien de calories et protéines il me reste ? »\n• « Une idée de dîner rapide ? »`;
}
