import { WORKOUT_PROGRAMS, CARDIO_ACTIVITIES, FOOD_DATABASE, RECIPES, MOTIVATION_QUOTES, GYM_EXERCISES, RANKS, THEMES } from './data.js';
import {
  GOAL_LABELS,
  LEVEL_LABELS,
  PLACE_LABELS,
  DIET_LABELS,
  FASTING_PROTOCOLS,
  GYM_DURATION_LABELS,
  buildGymMuscleProgram,
  calculateNutritionTargets,
  getRecommendedWorkouts,
  buildWeeklySchedule,
  getCompatibleRecipes,
  getCompatibleSnacks,
  generateWeeklyMealPrep,
  buildShoppingList,
  computeRecoveryScore,
  computeLevelAndXP,
  answerLocalCoach,
  inferServingGrams,
  inferFiber,
  epley1RM,
  parseTargetReps,
  getProgressiveOverloadSuggestion,
  kgToUnit,
  unitToKg,
  formatWeight,
  computeRollingCalorieAverage7d,
  computeAdaptiveCalorieAdjustment,
  computeWeeklyVolumeByMuscle
} from './personalize.js';
import {
  renderCalorieRingSVG,
  renderWeightChartSVG,
  renderWeeklyCaloriesSVG,
  renderMuscleVolumeChartSVG
} from './charts.js';
import {
  DEFAULT_GOOGLE_CLIENT_ID,
  isDriveTokenValid,
  clearDriveToken,
  syncWithGoogleDrive
} from './driveSync.js';

const STORAGE_KEY = 'leveling_state_v1';

const MEAL_SLOTS = [
  { key: 'breakfast', label: 'Petit-déjeuner', icon: '🌅', share: 0.25 },
  { key: 'lunch', label: 'Déjeuner', icon: '☀️', share: 0.35 },
  { key: 'dinner', label: 'Dîner', icon: '🌙', share: 0.3 },
  { key: 'snack', label: 'Collation', icon: '🍏', share: 0.1 }
];

const SET_TYPES = [
  { code: 'N', label: 'Normal' },
  { code: 'W', label: 'Échauf.' },
  { code: 'D', label: 'Drop' },
  { code: 'F', label: 'Échec' }
];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function shiftDate(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function formatDateFR(dateStr) {
  const t = todayStr();
  if (dateStr === t) return 'Aujourd’hui';
  if (dateStr === shiftDate(t, -1)) return 'Hier';
  if (dateStr === shiftDate(t, 1)) return 'Demain';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function defaultState() {
  return {
    onboardingCompleted: false,
    updatedAt: Date.now(),
    theme: 'light',
    unit: 'kg',
    cloudSync: {
      enabled: false,
      clientId: DEFAULT_GOOGLE_CLIENT_ID,
      lastSyncedAt: null
    },
    profile: {
      name: '',
      goal: 'lose',
      fitnessLevel: 'beginner',
      jointFriendly: false,
      trainingPlace: 'both',
      gymDuration: 120,
      sessionsPerWeek: 4,
      sex: 'male',
      age: 28,
      heightCm: 176,
      startWeight: 80,
      targetWeight: 73,
      diet: 'classic',
      exclusions: [],
      mealPattern: '3_1',
      fastingProtocol: 'none',
      calorieTarget: 1950,
      proteinTarget: 144,
      carbsTarget: 190,
      fatTarget: 62,
      fiberTarget: 28,
      waterTargetMl: 2700
    },
    mealPrepSeed: 0,
    shoppingChecked: {},
    dayModeOverrides: {},
    fastingSession: { active: false, startedAt: null },
    days: {},
    weightLog: [],
    measurementsLog: [],
    recoveryLog: {},
    exerciseHistory: {},
    customFoods: [],
    customRecipes: [],
    customWorkouts: [],
    favoriteRecipes: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const def = defaultState();
    return {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...(parsed.profile || {}) },
      cloudSync: { ...def.cloudSync, ...(parsed.cloudSync || {}) },
      fastingSession: { ...def.fastingSession, ...(parsed.fastingSession || {}) },
      days: parsed.days || {},
      shoppingChecked: parsed.shoppingChecked || {},
      dayModeOverrides: parsed.dayModeOverrides || {},
      recoveryLog: parsed.recoveryLog || {},
      exerciseHistory: parsed.exerciseHistory || {},
      weightLog: Array.isArray(parsed.weightLog) ? parsed.weightLog : [],
      measurementsLog: Array.isArray(parsed.measurementsLog) ? parsed.measurementsLog : [],
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      customRecipes: Array.isArray(parsed.customRecipes) ? parsed.customRecipes : [],
      customWorkouts: Array.isArray(parsed.customWorkouts) ? parsed.customWorkouts : [],
      favoriteRecipes: Array.isArray(parsed.favoriteRecipes) ? parsed.favoriteRecipes : []
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();
let currentTab = 'today';
let selectedDate = todayStr();
let sportSubTab = 'coaching';
let sportFilter = 'Pour moi';
let gymExGroupFilter = 'Tous';
let voiceCoachEnabled = true;
let quoteOffset = 0;
let coachChatHistory = [];
let recipesSubTab = 'mealprep';
let recipeFilter = 'Mon Profil';
let recipeSearch = '';
let deferredInstallPrompt = null;

// Onboarding draft state
let onboardingStep = 1;
let onboardingDraft = null;

// Active Workout & Timers
let activeWorkoutSession = null;
let sessionElapsedInterval = null;
let restTimer = { remaining: 0, total: 0, running: false, intervalId: null, label: 'Repos' };
let fastingClockInterval = null;
let driveAutoSyncTimeout = null;
let driveSyncStatusText = '';

function saveState({ skipCloudSync = false } = {}) {
  state.updatedAt = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (!skipCloudSync && state.cloudSync?.enabled && isDriveTokenValid() && navigator.onLine) {
    clearTimeout(driveAutoSyncTimeout);
    driveSyncStatusText = '⏳ Synchronisation Google Drive...';
    driveAutoSyncTimeout = setTimeout(() => {
      runDriveSync({ interactive: false, silent: true });
    }, 2200);
  }
}

async function runDriveSync({ interactive = false, silent = false } = {}) {
  const clientId = state.cloudSync?.clientId || DEFAULT_GOOGLE_CLIENT_ID;
  if (!clientId) {
    if (!silent) showToast('Configure d’abord ton Google Client ID dans Paramètres.');
    return;
  }
  try {
    driveSyncStatusText = '⏳ Synchronisation en cours...';
    if (currentTab === 'settings') render();
    const res = await syncWithGoogleDrive(state, clientId, { interactive });
    if (res.status === 'offline') {
      driveSyncStatusText = '📡 Hors ligne — sync automatique au retour du réseau';
      if (!silent) showToast('Hors ligne : synchronisation dès le retour d’Internet.');
      if (currentTab === 'settings') render();
      return;
    }
    state = {
      ...res.state,
      cloudSync: {
        ...state.cloudSync,
        enabled: true,
        clientId,
        lastSyncedAt: res.syncedAt
      }
    };
    saveState({ skipCloudSync: true });
    applyTheme();
    driveSyncStatusText = '';
    if (!silent) showToast('☁️ Données synchronisées avec Google Drive !');
    render();
  } catch (err) {
    driveSyncStatusText = `⚠️ ${err.message || 'Erreur Google Drive'}`;
    if (!silent) showToast(`⚠️ ${err.message || 'Erreur Google Drive'}`);
    if (currentTab === 'settings') render();
  }
}

function ensureDay(dateStr) {
  if (!state.days[dateStr]) {
    state.days[dateStr] = {
      meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
      workouts: [],
      waterMl: 0
    };
  }
  const day = state.days[dateStr];
  day.meals = day.meals || { breakfast: [], lunch: [], dinner: [], snack: [] };
  for (const s of MEAL_SLOTS) {
    if (!Array.isArray(day.meals[s.key])) day.meals[s.key] = [];
  }
  if (!Array.isArray(day.workouts)) day.workouts = [];
  if (typeof day.waterMl !== 'number') day.waterMl = 0;
  return day;
}

function computeDayTotals(dateStr) {
  const day = state.days[dateStr];
  if (!day) {
    return { consumed: 0, burned: 0, p: 0, c: 0, f: 0, fiber: 0, waterMl: 0, sportMin: 0, itemsCount: 0 };
  }
  let consumed = 0, p = 0, c = 0, f = 0, fiber = 0, itemsCount = 0;
  for (const slot of MEAL_SLOTS) {
    for (const item of day.meals?.[slot.key] || []) {
      consumed += Number(item.kcal) || 0;
      p += Number(item.p) || 0;
      c += Number(item.c) || 0;
      f += Number(item.f) || 0;
      fiber += Number(item.fiber ?? inferFiber(item)) || 0;
      itemsCount++;
    }
  }
  let burned = 0, sportMin = 0;
  for (const w of day.workouts || []) {
    burned += Number(w.kcal) || 0;
    sportMin += Number(w.durationMin) || 0;
  }
  return {
    consumed: Math.round(consumed),
    burned: Math.round(burned),
    p: Math.round(p),
    c: Math.round(c),
    f: Math.round(f),
    fiber: Math.round(fiber),
    waterMl: day.waterMl || 0,
    sportMin: Math.round(sportMin),
    itemsCount
  };
}

function computeStreak() {
  let streak = 0;
  let cursor = todayStr();
  for (let i = 0; i < 365; i++) {
    const t = computeDayTotals(cursor);
    if (t.itemsCount > 0 || t.sportMin > 0 || t.waterMl >= 500) {
      streak++;
      cursor = shiftDate(cursor, -1);
    } else if (i === 0) {
      cursor = shiftDate(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

function getLatestWeightKg() {
  if (state.weightLog.length === 0) return Number(state.profile.startWeight) || 75;
  const sorted = [...state.weightLog].sort((a, b) => a.date.localeCompare(b.date));
  return Number(sorted[sorted.length - 1].weight) || 75;
}

function getAllWorkouts() {
  return [...state.customWorkouts, ...buildGymMuscleProgram(state.profile), ...WORKOUT_PROGRAMS];
}

function getAllFoods() {
  return [...state.customFoods, ...FOOD_DATABASE];
}

function getAllRecipes() {
  return [...state.customRecipes, ...RECIPES];
}

function showToast(message) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), 2700);
}

function applyTheme() {
  const validIds = new Set(THEMES.map((t) => t.id));
  const activeId = validIds.has(state.theme) ? state.theme : 'light';
  state.theme = activeId;
  document.documentElement.setAttribute('data-theme', activeId);

  const isDarkLike = activeId !== 'light';
  const curThemeObj = THEMES.find((t) => t.id === activeId) || THEMES[0];
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', curThemeObj.swatches[0]);

  // Dynamically recolor the browser tab SVG favicon to match the active theme
  const logoColors = {
    light: ['#0F1F16', '#16A34A', '#4ADE80'],
    dark: ['#0B1911', '#15803D', '#4ADE80'],
    energy: ['#0B1120', '#1D4ED8', '#38BDF8'],
    steel: ['#181A1F', '#3F3F46', '#F59E0B'],
    cyberpunk: ['#1E103C', '#9D174D', '#22D3EE']
  };
  const [c1, c2, acc] = logoColors[activeId] || logoColors.light;
  const favSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="b" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="512" height="512" rx="116" fill="url(#b)"/><path d="M132 346L256 226L380 346" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M132 254L256 134L380 254" fill="none" stroke="${acc}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="364" r="22" fill="${acc}"/></svg>`;
  const favLink = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  if (favLink) favLink.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(favSvg)}`);

  const nextLabel = isDarkLike ? 'Mode clair' : 'Énergie Sombre';
  const label = document.getElementById('theme-label-desktop');
  if (label) label.textContent = nextLabel;

  const iconSvg = isDarkLike
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  const mobileBtn = document.getElementById('btn-theme-mobile');
  if (mobileBtn) {
    mobileBtn.setAttribute('aria-label', nextLabel);
    mobileBtn.innerHTML = iconSvg;
  }
  const desktopBtn = document.getElementById('btn-theme-desktop');
  if (desktopBtn) {
    const oldSvg = desktopBtn.querySelector('svg');
    if (oldSvg) oldSvg.outerHTML = iconSvg;
  }
}

function updateShellStats() {
  const streak = computeStreak();
  const dEl = document.getElementById('streak-count-desktop');
  const mEl = document.getElementById('streak-pill-mobile');
  if (dEl) dEl.textContent = `${streak} jour${streak > 1 ? 's' : ''}`;
  if (mEl) mEl.textContent = `🔥 ${streak}j`;

  const xpInfo = computeLevelAndXP(state);
  const rankSub = document.getElementById('sidebar-rank-sub');
  const lvlLabel = document.getElementById('sidebar-level-label');
  const xpLabel = document.getElementById('sidebar-xp-label');
  const xpFill = document.getElementById('sidebar-xp-fill');
  const mobLvl = document.getElementById('level-pill-mobile');

  if (rankSub) rankSub.textContent = `${xpInfo.rank.badge} Rang ${xpInfo.rank.code} • ${xpInfo.rank.name}`;
  if (lvlLabel) lvlLabel.innerHTML = `<span style="color:${xpInfo.rank.color}">●</span> Niveau ${xpInfo.level}`;
  if (xpLabel) xpLabel.textContent = `${xpInfo.xpInLevel} / ${xpInfo.xpPerLevel} XP`;
  if (xpFill) xpFill.style.width = `${Math.round((xpInfo.xpInLevel / xpInfo.xpPerLevel) * 100)}%`;
  if (mobLvl) mobLvl.textContent = `${xpInfo.rank.badge} Niv. ${xpInfo.level} (${xpInfo.rank.code})`;
}

// Local French Voice Coach (Web Speech API — 100% offline, zero external API)
function speakCoach(text) {
  if (!voiceCoachEnabled) return;
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.rate = 1.04;
    window.speechSynthesis.speak(u);
  } catch {}
}

// Audio + Vibration alert
function triggerTimerAlert(label) {
  try {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  } catch {}
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      [0, 0.22].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = delay === 0 ? 660 : 880;
        gain.gain.setValueAtTime(0.14, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.2);
      });
    }
  } catch {}
  speakCoach(`${label} terminé, c'est reparti !`);
  showToast(`⏱️ ${label} terminé — c’est reparti !`);
}

function stopRestTimerInterval() {
  if (restTimer.intervalId) {
    clearInterval(restTimer.intervalId);
    restTimer.intervalId = null;
  }
}

function startRestTimer(seconds, label = 'Repos') {
  stopRestTimerInterval();
  restTimer.total = seconds;
  restTimer.remaining = seconds;
  restTimer.label = label;
  restTimer.running = true;
  restTimer.intervalId = setInterval(() => {
    if (!restTimer.running) return;
    restTimer.remaining = Math.max(0, restTimer.remaining - 1);
    updateTimerDisplays();
    if (restTimer.remaining === 0) {
      stopRestTimerInterval();
      restTimer.running = false;
      triggerTimerAlert(restTimer.label);
      updateTimerDisplays();
    }
  }, 1000);
  updateTimerDisplays();
}

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDurationHMS(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function updateTimerDisplays() {
  const modalDigits = document.getElementById('modal-timer-digits');
  const modalLbl = document.getElementById('modal-timer-label');
  if (modalDigits) modalDigits.textContent = formatTimer(restTimer.remaining);
  if (modalLbl) modalLbl.textContent = restTimer.label.toUpperCase();

  const floating = document.getElementById('floating-timer');
  if (!floating) return;
  const modalOpen = Boolean(document.getElementById('active-workout-modal'));
  if (restTimer.remaining > 0 && !modalOpen) {
    floating.classList.remove('hidden');
    floating.innerHTML = `
      <span>⏱️ ${escapeHtml(restTimer.label)} : ${formatTimer(restTimer.remaining)}</span>
      <button class="btn btn-sm btn-secondary" type="button" id="floating-stop-btn">Arrêter</button>
    `;
    document.getElementById('floating-stop-btn')?.addEventListener('click', () => {
      stopRestTimerInterval();
      restTimer.remaining = 0;
      restTimer.running = false;
      updateTimerDisplays();
    });
  } else {
    floating.classList.add('hidden');
  }
}

function openModal(html, onReady) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        ${html}
      </div>
    </div>
  `;
  const backdrop = document.getElementById('modal-backdrop');
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  if (onReady) onReady(root);
  updateTimerDisplays();
}

function closeModal() {
  if (sessionElapsedInterval) {
    clearInterval(sessionElapsedInterval);
    sessionElapsedInterval = null;
  }
  document.getElementById('modal-root').innerHTML = '';
  updateTimerDisplays();
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  render();
  document.getElementById('app-content')?.focus({ preventScroll: true });
}

// =========================================================================
// ONBOARDING WIZARD (6 STEPS)
// =========================================================================
function startOnboarding() {
  onboardingStep = 1;
  onboardingDraft = {
    ...state.profile,
    exclusions: [...(state.profile.exclusions || [])]
  };
  renderOnboarding();
}

function renderOnboarding() {
  const root = document.getElementById('onboarding-root');
  if (!root) return;
  if (!onboardingDraft) {
    root.innerHTML = '';
    return;
  }

  const d = onboardingDraft;
  const pct = Math.round((onboardingStep / 6) * 100);
  const targetsPreview = calculateNutritionTargets(d, d.startWeight);

  let bodyHtml = '';
  if (onboardingStep === 1) {
    bodyHtml = `
      <h2 class="page-title" style="font-size:1.45rem;">Bienvenue sur Leveling 🚀</h2>
      <p class="page-subtitle">Réponds à quelques questions rapides pour configurer tes séances (salle ou maison), tes repas et ton meal prep de la semaine.</p>
      <div class="field" style="margin-top:14px;">
        <label for="ob-name">Ton prénom (optionnel)</label>
        <input class="input" id="ob-name" type="text" placeholder="Ex: Seydina, Alex..." value="${escapeHtml(d.name)}">
      </div>
      <div style="font-size:0.85rem; font-weight:700; color:var(--text-muted); margin-top:14px;">Ton objectif principal :</div>
      <div class="choice-grid">
        ${[
          ['lose', '🔥 Perte de poids / Sèche', 'Déficit intelligent + séances brûle-graisses'],
          ['tone', '⚡ Remise en forme & Tonification', 'Sculpter le corps et retrouver de l’énergie'],
          ['gain', '💪 Prise de muscle', 'Surcharge progressive + surplus protéiné'],
          ['endurance', '🏃 Endurance & Cardio', 'Souffle, vitalité et récupération optimale']
        ]
          .map(
            ([val, title, sub]) => `
          <button class="choice-card ${d.goal === val ? 'selected' : ''}" type="button" data-ob-set="goal:${val}">
            <strong>${title}</strong>
            <span>${sub}</span>
          </button>`
          )
          .join('')}
      </div>
    `;
  } else if (onboardingStep === 2) {
    bodyHtml = `
      <h2 class="page-title" style="font-size:1.4rem;">Ta forme physique actuelle</h2>
      <p class="page-subtitle">Nous adaptons la difficulté et le volume des séances à ton niveau réel.</p>
      <div class="choice-grid">
        ${[
          ['beginner', '🌱 Débutant / Reprise', '0 à 1 séance/semaine ou reprise en douceur'],
          ['intermediate', '⚡ Intermédiaire', 'Tu t’entraînes déjà 2 à 3 fois/semaine'],
          ['advanced', '💎 Avancé', '4+ séances/semaine, à l’aise avec les charges']
        ]
          .map(
            ([val, title, sub]) => `
          <button class="choice-card ${d.fitnessLevel === val ? 'selected' : ''}" type="button" data-ob-set="fitnessLevel:${val}">
            <strong>${title}</strong>
            <span>${sub}</span>
          </button>`
          )
          .join('')}
      </div>
      <div class="divider"></div>
      <label class="shop-item" style="background:var(--surface-alt);">
        <input type="checkbox" id="ob-joint" ${d.jointFriendly ? 'checked' : ''}>
        <span><strong>Protéger mes genoux / mon dos</strong> (privilégier les séances sans sauts à faible impact)</span>
      </label>
    `;
  } else if (onboardingStep === 3) {
    bodyHtml = `
      <h2 class="page-title" style="font-size:1.4rem;">Où t’entraînes-tu ?</h2>
      <p class="page-subtitle">Leveling propose des programmes dédiés Salle de gym, Maison ou Mixte.</p>
      <div class="choice-grid">
        ${[
          ['both', '🏠 + 🏋️ Maison & Salle de gym', 'Accès complet aux deux types de programmes'],
          ['gym', '🏋️ Salle de gym', 'Machines, barres, haltères, Push/Pull/Legs & Cardio'],
          ['home_weights', '💪 Maison (haltères / élastiques)', 'Force & sculpture depuis chez toi'],
          ['home_none', '🏡 Maison (sans matériel)', '100 % poids du corps, efficace partout']
        ]
          .map(
            ([val, title, sub]) => `
          <button class="choice-card ${d.trainingPlace === val ? 'selected' : ''}" type="button" data-ob-set="trainingPlace:${val}">
            <strong>${title}</strong>
            <span>${sub}</span>
          </button>`
          )
          .join('')}
      </div>
      <div style="font-size:0.85rem; font-weight:700; color:var(--text-muted); margin-top:10px;">Séances par semaine souhaitées :</div>
      <div class="chip-grid">
        ${[2, 3, 4, 5, 6]
          .map(
            (n) => `<button class="chip-toggle ${Number(d.sessionsPerWeek) === n ? 'selected' : ''}" type="button" data-ob-set="sessionsPerWeek:${n}">${n} séances / sem</button>`
          )
          .join('')}
      </div>
      <div style="font-size:0.85rem; font-weight:700; color:var(--text-muted); margin-top:8px;">Durée de tes séances en salle :</div>
      <div class="chip-grid">
        ${Object.entries(GYM_DURATION_LABELS)
          .map(
            ([mins, lbl]) => `<button class="chip-toggle ${Number(d.gymDuration || 120) === Number(mins) ? 'selected' : ''}" type="button" data-ob-set="gymDuration:${mins}">${lbl}</button>`
          )
          .join('')}
      </div>
    `;
  } else if (onboardingStep === 4) {
    bodyHtml = `
      <h2 class="page-title" style="font-size:1.4rem;">Tes mensurations de départ</h2>
      <p class="page-subtitle">Utilisées localement (équation Mifflin-St Jeor) pour calculer ton BMR, TDEE et objectifs nutrition.</p>
      <div class="form-grid" style="margin-top:14px;">
        <div class="field">
          <label for="ob-sex">Sexe</label>
          <select id="ob-sex">
            <option value="male" ${d.sex === 'male' ? 'selected' : ''}>Homme</option>
            <option value="female" ${d.sex === 'female' ? 'selected' : ''}>Femme</option>
          </select>
        </div>
        <div class="field">
          <label for="ob-age">Âge (ans)</label>
          <input class="input" id="ob-age" type="number" min="14" max="95" value="${d.age}">
        </div>
        <div class="field">
          <label for="ob-height">Taille (cm)</label>
          <input class="input" id="ob-height" type="number" min="120" max="230" value="${d.heightCm}">
        </div>
        <div class="field">
          <label for="ob-weight">Poids actuel (kg)</label>
          <input class="input" id="ob-weight" type="number" step="0.1" min="35" max="240" value="${d.startWeight}">
        </div>
        <div class="field">
          <label for="ob-target-w">Poids cible (kg)</label>
          <input class="input" id="ob-target-w" type="number" step="0.1" min="35" max="240" value="${d.targetWeight}">
        </div>
      </div>
    `;
  } else if (onboardingStep === 5) {
    bodyHtml = `
      <h2 class="page-title" style="font-size:1.4rem;">Nutrition, Allergies &amp; Jeûne Intermittent</h2>
      <p class="page-subtitle">Personnalise automatiquement ton Meal Prep de la semaine, ta liste de courses et tes casse-croûtes.</p>
      <div style="font-size:0.84rem; font-weight:700; color:var(--text-muted); margin-top:10px;">Type d’alimentation :</div>
      <div class="chip-grid">
        ${Object.entries(DIET_LABELS)
          .map(
            ([k, lbl]) => `<button class="chip-toggle ${d.diet === k ? 'selected' : ''}" type="button" data-ob-set="diet:${k}">${lbl}</button>`
          )
          .join('')}
      </div>
      <div style="font-size:0.84rem; font-weight:700; color:var(--text-muted);">Allergies / aliments à éviter :</div>
      <div class="chip-grid">
        ${[
          ['dairy', '🥛 Produits laitiers'],
          ['nuts', '🥜 Fruits à coque'],
          ['eggs', '🥚 Œufs'],
          ['fish', '🐟 Poisson / Fruits de mer'],
          ['gluten', '🌾 Gluten']
        ]
          .map(
            ([k, lbl]) => `<button class="chip-toggle ${d.exclusions.includes(k) ? 'selected' : ''}" type="button" data-ob-excl="${k}">${lbl}</button>`
          )
          .join('')}
      </div>
      <div style="font-size:0.84rem; font-weight:700; color:var(--text-muted);">Jeûne intermittent (optionnel) :</div>
      <div class="chip-grid">
        ${Object.entries(FASTING_PROTOCOLS)
          .map(
            ([k, info]) => `<button class="chip-toggle ${d.fastingProtocol === k ? 'selected' : ''}" type="button" data-ob-set="fastingProtocol:${k}">${info.label}</button>`
          )
          .join('')}
      </div>
    `;
  } else {
    const planDays = buildWeeklySchedule(d, getAllWorkouts()).filter((x) => !x.isRest);
    bodyHtml = `
      <h2 class="page-title" style="font-size:1.45rem;">Ton Plan Leveling est prêt ! ✨</h2>
      <p class="page-subtitle">${d.name ? `${escapeHtml(d.name)}, voici` : 'Voici'} ta feuille de route calculée sur mesure (100 % locale et modifiable à tout moment).</p>

      <div class="grid-2" style="margin:14px 0;">
        <div class="list-row" style="display:block;">
          <div class="list-row-sub">Objectif calorique</div>
          <div style="font-size:1.35rem; font-weight:800; color:var(--primary);">${targetsPreview.calorieTarget} kcal / jour</div>
          <div class="list-row-sub">BMR ${targetsPreview.bmr} • TDEE ${targetsPreview.tdee} kcal</div>
        </div>
        <div class="list-row" style="display:block;">
          <div class="list-row-sub">Macros &amp; Hydratation</div>
          <div style="font-weight:700; margin-top:2px;">P ${targetsPreview.proteinTarget}g • G ${targetsPreview.carbsTarget}g • L ${targetsPreview.fatTarget}g</div>
          <div class="list-row-sub">Fibres ${targetsPreview.fiberTarget}g • Eau ${(targetsPreview.waterTargetMl / 1000).toFixed(1)} L</div>
        </div>
      </div>

      <div class="list-row" style="display:block; margin-bottom:10px;">
        <strong>🏋️ Sport (${PLACE_LABELS[d.trainingPlace]} • ${d.sessionsPerWeek}×/sem)</strong>
        <div class="list-row-sub" style="margin-top:4px;">
          ${planDays.map((x) => `${x.label}: ${escapeHtml(x.workout.title)}`).join(' • ')}
        </div>
      </div>

      <div class="list-row" style="display:block;">
        <strong>🥗 Meal Prep &amp; Liste de courses (${DIET_LABELS[d.diet]})</strong>
        <div class="list-row-sub" style="margin-top:4px;">
          ${FASTING_PROTOCOLS[d.fastingProtocol].label} — ${FASTING_PROTOCOLS[d.fastingProtocol].windowText}
        </div>
      </div>
    `;
  }

  root.innerHTML = `
    <div class="onboarding-overlay">
      <div class="onboarding-card">
        <div class="onboarding-progress">
          <svg class="brand-logo-svg" viewBox="0 0 512 512" width="32" height="32" style="border-radius:8px;" aria-hidden="true">
            <defs><linearGradient id="lvlBgOb" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="var(--logo-bg-1)"/><stop offset="100%" stop-color="var(--logo-bg-2)"/></linearGradient></defs>
            <rect width="512" height="512" rx="116" fill="url(#lvlBgOb)"/>
            <path d="M132 346 L256 226 L380 346" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M132 254 L256 134 L380 254" fill="none" stroke="var(--logo-accent)" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="256" cy="364" r="22" fill="var(--logo-accent)"/>
          </svg>
          <div style="flex:1;">
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; margin-bottom:4px;">
              <span>CONFIGURATION LEVELING</span>
              <span>Étape ${onboardingStep} / 6</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        </div>

        ${bodyHtml}

        <div style="display:flex; justify-content:space-between; gap:10px; margin-top:20px;">
          ${
            onboardingStep > 1
              ? '<button class="btn btn-secondary" type="button" id="ob-prev">← Retour</button>'
              : '<button class="btn btn-ghost btn-sm" type="button" id="ob-skip">Passer</button>'
          }
          ${
            onboardingStep < 6
              ? '<button class="btn btn-primary" type="button" id="ob-next">Continuer →</button>'
              : '<button class="btn btn-primary" type="button" id="ob-finish">Lancer mon programme Leveling 🚀</button>'
          }
        </div>
      </div>
    </div>
  `;

  // Bind onboarding interactions
  const syncStepInputs = () => {
    if (onboardingStep === 1) {
      onboardingDraft.name = root.querySelector('#ob-name')?.value.trim() || '';
    } else if (onboardingStep === 2) {
      onboardingDraft.jointFriendly = Boolean(root.querySelector('#ob-joint')?.checked);
    } else if (onboardingStep === 4) {
      onboardingDraft.sex = root.querySelector('#ob-sex')?.value || 'male';
      onboardingDraft.age = Number(root.querySelector('#ob-age')?.value) || 28;
      onboardingDraft.heightCm = Number(root.querySelector('#ob-height')?.value) || 176;
      onboardingDraft.startWeight = Number(root.querySelector('#ob-weight')?.value) || 80;
      onboardingDraft.targetWeight = Number(root.querySelector('#ob-target-w')?.value) || 73;
    }
  };

  root.querySelectorAll('[data-ob-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      syncStepInputs();
      const [key, val] = btn.dataset.obSet.split(':');
      onboardingDraft[key] = key === 'sessionsPerWeek' || key === 'gymDuration' ? Number(val) : val;
      renderOnboarding();
    });
  });

  root.querySelectorAll('[data-ob-excl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.obExcl;
      const idx = onboardingDraft.exclusions.indexOf(k);
      if (idx >= 0) onboardingDraft.exclusions.splice(idx, 1);
      else onboardingDraft.exclusions.push(k);
      renderOnboarding();
    });
  });

  root.querySelector('#ob-prev')?.addEventListener('click', () => {
    syncStepInputs();
    onboardingStep = Math.max(1, onboardingStep - 1);
    renderOnboarding();
  });

  root.querySelector('#ob-next')?.addEventListener('click', () => {
    syncStepInputs();
    onboardingStep = Math.min(6, onboardingStep + 1);
    renderOnboarding();
  });

  const finalize = () => {
    syncStepInputs();
    const targets = calculateNutritionTargets(onboardingDraft, onboardingDraft.startWeight);
    state.profile = { ...state.profile, ...onboardingDraft, ...targets };
    if (state.weightLog.length === 0 && onboardingDraft.startWeight) {
      state.weightLog.push({ date: todayStr(), weight: Number(onboardingDraft.startWeight) });
    }
    state.onboardingCompleted = true;
    onboardingDraft = null;
    saveState();
    renderOnboarding();
    showToast('🚀 Programme Leveling configuré sur mesure !');
    render();
  };

  root.querySelector('#ob-finish')?.addEventListener('click', finalize);
  root.querySelector('#ob-skip')?.addEventListener('click', finalize);
}

// =========================================================================
// RENDER: TODAY
// =========================================================================
function renderToday() {
  const totals = computeDayTotals(selectedDate);
  const p = state.profile;
  const available = p.calorieTarget + totals.burned;
  const remaining = available - totals.consumed;
  const waterTarget = p.waterTargetMl + (totals.sportMin >= 20 ? 350 : 0);
  const waterDropsTotal = 10;
  const filledDrops = Math.min(waterDropsTotal, Math.floor((totals.waterMl / waterTarget) * waterDropsTotal));

  const schedule = buildWeeklySchedule(p, getAllWorkouts());
  const jsDay = new Date(`${selectedDate}T00:00:00`).getDay();
  const monIdx = jsDay === 0 ? 6 : jsDay - 1;
  const todayPlan = schedule[monIdx] || schedule[0];

  const weeklyMealPrep = generateWeeklyMealPrep(p, state.mealPrepSeed);
  const todayMealsPlan = weeklyMealPrep[monIdx] || weeklyMealPrep[0];

  const recToday = state.recoveryLog[selectedDate];
  const recScore = computeRecoveryScore(recToday);
  const rolling7 = computeRollingCalorieAverage7d(state.days, selectedDate);
  const day = state.days[selectedDate];

  let coachMsg = `Objectif ${GOAL_LABELS[p.goal]} : `;
  if (recScore !== null && recScore < 55) {
    coachMsg += `Score récupération ${recScore}/100 — privilégie une séance douce ou de la mobilité aujourd’hui.`;
  } else if (totals.p < p.proteinTarget * 0.5 && totals.consumed > 400) {
    coachMsg += `Il te manque encore ${Math.max(0, p.proteinTarget - totals.p)} g de protéines — pense à un encas protéiné.`;
  } else if (totals.sportMin === 0 && !todayPlan.isRest) {
    coachMsg += `Ta séance prévue aujourd’hui : ${todayPlan.workout.title} (${todayPlan.workout.durationMin} min).`;
  } else {
    coachMsg += `Super rythme ! Moyenne 7j : ${rolling7.averageKcal || '—'} kcal/j.`;
  }

  const quoteIdx = (new Date().getDate() + quoteOffset) % MOTIVATION_QUOTES.length;
  const quote = MOTIVATION_QUOTES[quoteIdx];

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${p.name ? `Bonjour ${escapeHtml(p.name)} 👋` : 'Tableau de bord Leveling ⚡'}</h1>
        <p class="page-subtitle">${GOAL_LABELS[p.goal]} • ${PLACE_LABELS[p.trainingPlace]} • ${p.calorieTarget} kcal/j</p>
      </div>
      <div class="date-switcher">
        <button class="btn btn-sm btn-ghost" type="button" id="date-prev" aria-label="Jour précédent">◀</button>
        <span>${formatDateFR(selectedDate)}</span>
        <button class="btn btn-sm btn-ghost" type="button" id="date-next" aria-label="Jour suivant">▶</button>
      </div>
    </div>

    <div class="quote-card">
      <div>
        <div class="quote-text">“${escapeHtml(quote.text)}”</div>
        <div class="quote-author">— ${escapeHtml(quote.author)}</div>
      </div>
      <button class="btn btn-sm btn-secondary" type="button" id="btn-next-quote" title="Nouvelle citation" style="background:rgba(255,255,255,0.14); border-color:rgba(255,255,255,0.22); color:#fff;">🔄</button>
    </div>

    <div class="coach-banner">
      <span style="font-size:1.35rem;">🧠</span>
      <div style="flex:1;"><strong>Coach Leveling :</strong> ${escapeHtml(coachMsg)}</div>
      ${recScore !== null ? `<span class="badge ${recScore >= 70 ? 'badge-green' : 'badge-amber'}">Récup ${recScore}/100</span>` : `<button class="btn btn-sm btn-secondary" type="button" id="qa-go-recovery">Noter ma récup</button>`}
    </div>

    <div class="grid-2">
      <!-- Calorie Ring + 5 Macro/Fiber Bars -->
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Bilan Quotidien &amp; Macros</h2>
          <span class="badge ${remaining >= 0 ? 'badge-green' : 'badge-amber'}">
            ${remaining >= 0 ? `${remaining} kcal restantes` : `${Math.abs(remaining)} kcal au-dessus`}
          </span>
        </div>

        <div class="calorie-hero">
          <div class="ring-wrap">
            ${renderCalorieRingSVG({ consumed: totals.consumed, burned: totals.burned, target: p.calorieTarget })}
            <div class="ring-center">
              <div class="ring-value">${remaining >= 0 ? remaining : `+${Math.abs(remaining)}`}</div>
              <div class="ring-label">${remaining >= 0 ? 'kcal restantes' : 'kcal surplus'}</div>
            </div>
          </div>

          <div class="calorie-stats">
            <div class="stat-row-mini"><span>🍽️ Consommées</span><strong>${totals.consumed} kcal</strong></div>
            <div class="stat-row-mini"><span>🔥 Sport brûlé</span><strong style="color:var(--sport)">-${totals.burned} kcal</strong></div>
            <div class="stat-row-mini"><span>🎯 Budget total</span><strong>${available} kcal</strong></div>
            <div class="divider" style="margin:2px 0"></div>
            <div class="macro-list">
              ${renderMacroBar('Protéines', totals.p, p.proteinTarget, '')}
              ${renderMacroBar('Glucides', totals.c, p.carbsTarget, 'amber')}
              ${renderMacroBar('Lipides', totals.f, p.fatTarget, 'sport')}
              ${renderMacroBar('Fibres', totals.fiber, p.fiberTarget || 28, 'water')}
            </div>
          </div>
        </div>
      </section>

      <!-- Hydration + Weekly Sport Strip -->
      <div class="stack">
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">💧 Hydratation</h2>
            <span class="badge badge-water">${(totals.waterMl / 1000).toFixed(2)} / ${(waterTarget / 1000).toFixed(1)} L</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill water" style="width:${Math.min(100, (totals.waterMl / waterTarget) * 100).toFixed(1)}%"></div>
          </div>
          <div class="water-drops" aria-hidden="true">
            ${Array.from({ length: waterDropsTotal }).map((_, i) => `<span class="drop-pill ${i < filledDrops ? 'filled' : ''}">💧</span>`).join('')}
          </div>
          <div class="water-controls">
            <button class="btn btn-sm btn-secondary" type="button" data-water="250">+ 250 ml</button>
            <button class="btn btn-sm btn-secondary" type="button" data-water="500">+ 500 ml</button>
            <button class="btn btn-sm btn-ghost" type="button" data-water="-250">- 250 ml</button>
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <h2 class="card-title">📅 Programme de la semaine</h2>
            <span class="badge badge-sport">${p.sessionsPerWeek} séances/sem</span>
          </div>
          <div class="week-strip">
            ${schedule
              .map(
                (s) => `
              <div class="week-day ${s.dayIdx === monIdx ? 'is-today' : ''}">
                <span>${s.label}</span>
                <span style="font-size:1.05rem;">${s.isRest ? '🌿' : '🏋️'}</span>
              </div>`
              )
              .join('')}
          </div>
          <div style="margin-top:12px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
            <div>
              <div style="font-size:0.78rem; color:var(--text-muted);">${todayPlan.isRest ? 'JOUR RÉCUPÉRATION' : 'SÉANCE DU JOUR'}</div>
              <strong>${escapeHtml(todayPlan.workout.title)}</strong>
            </div>
            <button class="btn btn-sport btn-sm" type="button" data-launch-workout="${escapeHtml(todayPlan.workout.id)}">Démarrer</button>
          </div>
        </section>
      </div>
    </div>

    <!-- Meal Prep du jour + Journal -->
    <div class="grid-2" style="margin-top:16px;">
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">🥗 Repas recommandés (${todayMealsPlan.dayName})</h2>
          <button class="btn btn-primary btn-sm" type="button" data-apply-prep-day="${todayMealsPlan.dayIdx}">+ Tout logger</button>
        </div>
        <div class="list-clean">
          ${todayMealsPlan.slots
            .map(
              (s) => `
            <div class="list-row">
              <div class="list-row-info">
                <div class="list-row-title">${s.recipe.emoji} ${escapeHtml(s.recipe.title)}</div>
                <div class="list-row-sub">${s.slotLabel} • ${Math.round(s.recipe.kcal * todayMealsPlan.scale)} kcal • P ${Math.round(s.recipe.p * todayMealsPlan.scale)}g ${todayMealsPlan.scale !== 1 ? `(portion ${todayMealsPlan.scale}x)` : ''}</div>
              </div>
              <button class="btn btn-sm btn-secondary" type="button" data-open-recipe="${escapeHtml(s.recipe.id)}">Voir</button>
            </div>`
            )
            .join('')}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Journal du jour</h2>
          <span class="badge">${totals.itemsCount} aliment(s) • ${(day?.workouts?.length || 0)} séance(s)</span>
        </div>
        ${renderDaySummaryList(day)}
      </section>
    </div>
  `;
}

function renderMacroBar(label, value, target, colorClass, unitSuffix = 'g') {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  return `
    <div>
      <div class="macro-item-top">
        <span>${label}</span>
        <span><strong>${value}${unitSuffix}</strong> / ${target}${unitSuffix}</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${colorClass}" style="width:${pct.toFixed(1)}%"></div>
      </div>
    </div>
  `;
}

function renderDaySummaryList(day) {
  if (!day) return '<div class="empty-state">Rien d’enregistré pour cette journée.</div>';
  const rows = [];
  for (const w of day.workouts || []) {
    const volText = w.totalVolumeKg > 0 ? ` • Vol. ${formatWeight(w.totalVolumeKg, state.unit)}` : '';
    rows.push(`
      <div class="list-row">
        <div class="list-row-info">
          <div class="list-row-title">🔥 ${escapeHtml(w.title)}</div>
          <div class="list-row-sub">${w.durationMin} min • ${w.kcal} kcal${volText}</div>
        </div>
        <button class="btn btn-sm btn-ghost" type="button" data-del-workout="${escapeHtml(w.id)}" title="Supprimer">✕</button>
      </div>
    `);
  }
  for (const slot of MEAL_SLOTS) {
    for (const item of day.meals?.[slot.key] || []) {
      rows.push(`
        <div class="list-row">
          <div class="list-row-info">
            <div class="list-row-title">${slot.icon} ${escapeHtml(item.name)}</div>
            <div class="list-row-sub">${slot.label} • ${item.kcal} kcal (P ${item.p}g / G ${item.c}g / L ${item.f}g)</div>
          </div>
          <button class="btn btn-sm btn-ghost" type="button" data-del-meal="${slot.key}:${escapeHtml(item.id)}" title="Supprimer">✕</button>
        </div>
      `);
    }
  }
  if (rows.length === 0) return '<div class="empty-state">Ajoute ton premier repas ou ta séance du jour !</div>';
  return `<div class="list-clean">${rows.slice(0, 8).join('')}</div>`;
}

// =========================================================================
// RENDER: SPORT (COACHING HEBDO + BIBLIOTHÈQUE SALLE & MAISON)
// =========================================================================
function getMondayOfDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return shiftDate(dateStr, diff);
}

function renderSport() {
  const p = state.profile;
  const all = getAllWorkouts();
  const recommendedIds = new Set(getRecommendedWorkouts(p, all).slice(0, 6).map((w) => w.id));
  const day = state.days[selectedDate];
  const weight = getLatestWeightKg();

  // Weekly coaching schedule mapped to actual dates Mon..Sun
  const schedule = buildWeeklySchedule(p, all);
  const mondayDate = getMondayOfDate(todayStr());
  const jsDay = new Date(`${todayStr()}T00:00:00`).getDay();
  const todayMonIdx = jsDay === 0 ? 6 : jsDay - 1;

  const weekRows = schedule.map((slot, idx) => {
    const dateStr = shiftDate(mondayDate, idx);
    const doneWorkouts = state.days[dateStr]?.workouts || [];
    const isDone = doneWorkouts.length > 0;
    const isToday = idx === todayMonIdx;
    const mode = state.dayModeOverrides?.[idx] || slot.defaultMode || 'home';
    const chosenWorkout = slot.isRest ? slot.workout : mode === 'gym' ? slot.gymWorkout : slot.homeWorkout;
    return { ...slot, mode, workout: chosenWorkout, dateStr, isDone, isToday, doneWorkouts };
  });

  const plannedCount = weekRows.filter((r) => !r.isRest).length;
  const completedThisWeek = weekRows.filter((r) => r.isDone).length;
  const weekPct = plannedCount > 0 ? Math.min(100, Math.round((completedThisWeek / plannedCount) * 100)) : 0;
  const todaySlot = weekRows[todayMonIdx] || weekRows[0];
  const recScore = computeRecoveryScore(state.recoveryLog[todayStr()]);

  let coachBrief = '';
  if (recScore !== null && recScore < 55) {
    coachBrief = `Récupération basse (${recScore}/100) : réduis légèrement les charges de 10 % ou fais la séance Mobilité / Marche Active.`;
  } else if (todaySlot.isRest) {
    coachBrief = `Aujourd’hui est prévu en récupération active : 15-20 min de marche ou mobilité suffisent pour garder ton élan sans fatiguer le système nerveux.`;
  } else if (p.goal === 'lose') {
    coachBrief = `Objectif perte de poids : garde des temps de repos dynamiques (45–60s) et cherche à maintenir tes charges pour protéger ta masse musculaire.`;
  } else if (p.goal === 'gain') {
    coachBrief = `Objectif prise de muscle : vise la surcharge progressive (+2,5 kg dès que tu valides toutes tes répétitions cibles) avec 60–90s de repos.`;
  } else {
    coachBrief = `Concentre-toi sur une exécution propre et contrôlée. Chaque série validée déclenche automatiquement ton chrono de repos.`;
  }

  let bodyHtml = '';
  if (sportSubTab === 'coaching') {
    const estTodayKcal = Math.round(todaySlot.workout.durationMin * todaySlot.workout.kcalPerMin * (weight / 75));
    bodyHtml = `
      <!-- Quest / Coach Card of the Day -->
      <section class="card coach-hero-card" style="margin-bottom:16px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="badge badge-green">🎯 QUÊTE DU JOUR</span>
            <span class="badge badge-sport">${todaySlot.workout.equipmentType === 'gym' ? '🏋️ Salle de gym' : '🏠 Maison'}</span>
            <span class="badge">${todaySlot.workout.durationMin} min • ~${estTodayKcal} kcal</span>
          </div>
          <button class="btn btn-sm btn-secondary" type="button" id="btn-toggle-voice-coach">
            ${voiceCoachEnabled ? '🔊 Coach vocal : ON' : '🔇 Coach vocal : OFF'}
          </button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:16px; flex-wrap:wrap;">
          <div style="flex:1; min-width:220px;">
            <h2 style="margin:0 0 6px; font-size:1.3rem;">${escapeHtml(todaySlot.workout.title)}</h2>
            <p style="margin:0 0 10px; font-size:0.9rem; color:var(--text-muted);">${escapeHtml(coachBrief)}</p>
            <div style="font-size:0.82rem; color:var(--text-muted);">
              <strong>${todaySlot.workout.exercises.length} exercices</strong> • Niveau ${LEVEL_LABELS[p.fitnessLevel] || 'Adapté'} • ${escapeHtml(todaySlot.workout.equipment)}
            </div>
          </div>
          <button class="btn btn-sport" type="button" data-launch-workout="${escapeHtml(todaySlot.workout.id)}">
            ▶ Lancer la séance guidée
          </button>
        </div>
      </section>

      <!-- Weekly Program (Mon -> Sun) -->
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">📅 Ton Programme de la Semaine</h2>
              <div style="font-size:0.8rem; color:var(--text-muted);">${PLACE_LABELS[p.trainingPlace]} • ${GOAL_LABELS[p.goal]}</div>
            </div>
            <span class="badge badge-green">${completedThisWeek} / ${plannedCount} faites</span>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
            <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">⏱️ Durée en salle :</span>
            <div class="mode-switch">
              ${Object.entries(GYM_DURATION_LABELS)
                .map(([m, lbl]) => `<button type="button" class="${Number(p.gymDuration || 120) === Number(m) ? 'active' : ''}" data-set-gym-dur="${m}">${lbl}</button>`)
                .join('')}
            </div>
          </div>

          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${weekPct}%"></div>
          </div>

          <div class="list-clean">
            ${weekRows
              .map((r) => {
                const exPreview = (r.workout.exercises || [])
                  .slice(0, 4)
                  .map((e) => `${e.name} (${e.sets}×${e.reps})`)
                  .join(' • ');
                return `
              <div class="plan-day-row ${r.isToday ? 'is-today' : ''} ${r.isDone ? 'is-done' : ''}">
                <div class="plan-day-top">
                  <div class="plan-day-badge">
                    <span>${r.label}</span>
                    <span style="font-size:0.7rem;">${r.isDone ? '✅' : r.isRest ? '🌿' : '🔥'}</span>
                  </div>
                  <div style="min-width:0; flex:1;">
                    <div class="plan-day-title">${escapeHtml(r.workout.title)}</div>
                    <div class="list-row-sub">
                      ${r.isRest ? 'Récupération active' : `${r.workout.durationMin} min • ${r.workout.equipment}`}
                      ${r.isDone ? ' • Terminée' : r.isToday ? ' • Aujourd’hui' : ''}
                    </div>
                  </div>
                </div>
                ${
                  !r.isRest && exPreview
                    ? `<div class="plan-day-ex">${escapeHtml(exPreview)}</div>`
                    : ''
                }
                <div class="plan-day-actions">
                  ${
                    !r.isRest
                      ? `<div class="mode-switch" role="group" aria-label="Choix Salle ou Maison pour ${r.label}">
                           <button type="button" class="${r.mode === 'gym' ? 'active' : ''}" data-day-mode="${r.dayIdx}:gym">🏋️ Salle</button>
                           <button type="button" class="${r.mode === 'home' ? 'active' : ''}" data-day-mode="${r.dayIdx}:home">🏠 Maison</button>
                         </div>`
                      : '<span class="badge">Repos actif</span>'
                  }
                  <button class="btn btn-sm ${r.isToday ? 'btn-sport' : 'btn-secondary'}" type="button" data-launch-workout="${escapeHtml(r.workout.id)}">
                    ${r.isDone ? 'Refaire' : 'Lancer'}
                  </button>
                </div>
              </div>`;
              })
              .join('')}
          </div>
        </section>

        <!-- Warmup + Coach Tips + Today's Logged Sessions -->
        <div class="stack">
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">🔥 Échauffement Express (4 min)</h2>
              <span class="badge">Avant séance</span>
            </div>
            <div class="warmup-list">
              ${[
                '60s Rotations épaules, poignets & hanches',
                '45s Montées de genoux douces ou marche rapide',
                '10 Squats lents au poids du corps',
                '1 série légère (50 %) sur le 1er exercice'
              ]
                .map(
                  (step) => `
                <label class="shop-item" style="font-size:0.84rem;">
                  <input type="checkbox">
                  <span>${step}</span>
                </label>`
                )
                .join('')}
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">💡 Règles du Coach Leveling</h2>
            </div>
            <div class="list-clean" style="font-size:0.86rem;">
              <div class="list-row" style="display:block;"><strong>1. Surcharge progressive :</strong> dès que tu valides toutes les répétitions cibles, Leveling te propose automatiquement <strong>+2,5 kg</strong> la séance suivante.</div>
              <div class="list-row" style="display:block;"><strong>2. Échelle RPE (6 à 10) :</strong> vise <strong>RPE 8</strong> (il te reste 2 répétitions en réserve) sur la majorité de tes séries.</div>
              <div class="list-row" style="display:block;"><strong>3. Adapte ton lieu :</strong> change Salle ↔ Maison en 1 clic dans <em>Paramètres</em> ou refais le questionnaire.</div>
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Séances enregistrées (${formatDateFR(selectedDate)})</h2>
              <span class="badge badge-sport">${(day?.workouts || []).reduce((a, b) => a + b.kcal, 0)} kcal</span>
            </div>
            ${
              day?.workouts?.length
                ? `<div class="list-clean">
                    ${day.workouts
                      .map(
                        (w) => `
                      <div class="list-row">
                        <div class="list-row-info">
                          <div class="list-row-title">🏋️ ${escapeHtml(w.title)}</div>
                          <div class="list-row-sub">${w.durationMin} min • ${w.kcal} kcal${w.totalVolumeKg ? ` • Volume ${formatWeight(w.totalVolumeKg, state.unit)}` : ''}${w.best1RMKg ? ` • 1RM ${formatWeight(w.best1RMKg, state.unit)}` : ''}</div>
                        </div>
                        <button class="btn btn-sm btn-ghost" type="button" data-del-workout="${escapeHtml(w.id)}">✕</button>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : '<div class="empty-state" style="padding:12px;">Aucune séance enregistrée aujourd’hui.</div>'
            }
          </section>
        </div>
      </div>
    `;
  } else if (sportSubTab === 'exercises') {
    const groups = ['Tous', ...new Set(GYM_EXERCISES.map((e) => e.group))];
    const list = gymExGroupFilter === 'Tous' ? GYM_EXERCISES : GYM_EXERCISES.filter((e) => e.group === gymExGroupFilter);
    bodyHtml = `
      <div class="filter-bar">
        ${groups
          .map((g) => `<button class="pill-btn ${gymExGroupFilter === g ? 'active' : ''}" type="button" data-gym-ex-group="${escapeHtml(g)}">${escapeHtml(g)}</button>`)
          .join('')}
      </div>
      <div class="grid-3">
        ${list
          .map(
            (ex) => `
          <article class="card">
            <div class="program-meta" style="margin-bottom:8px;">
              <span class="badge badge-sport">${escapeHtml(ex.group)}</span>
              <span class="badge">${escapeHtml(ex.equip)}</span>
              <span class="badge">${ex.sets}×${escapeHtml(ex.reps)}</span>
            </div>
            <h3 style="margin:0 0 6px; font-size:0.98rem;">${escapeHtml(ex.name)}</h3>
            <p style="margin:0; font-size:0.82rem; color:var(--text-muted);">💡 ${escapeHtml(ex.tip)}</p>
          </article>`
          )
          .join('')}
      </div>
    `;
  } else {
    let filtered = all;
    if (sportFilter === 'Pour moi') {
      filtered = getRecommendedWorkouts(p, all);
    } else if (sportFilter === 'Salle de gym') {
      filtered = all.filter((w) => w.equipmentType === 'gym');
    } else if (sportFilter === 'Maison') {
      filtered = all.filter((w) => w.equipmentType === 'none' || w.equipmentType === 'home_weights');
    }

    bodyHtml = `
      <div class="filter-bar">
        ${['Pour moi', 'Salle de gym', 'Maison', 'Tous']
          .map((cat) => `<button class="pill-btn ${sportFilter === cat ? 'active' : ''}" type="button" data-sport-filter="${cat}">${cat}</button>`)
          .join('')}
      </div>

      <div class="grid-3">
        ${filtered
          .map((w) => {
            const estKcal = Math.round(w.durationMin * w.kcalPerMin * (weight / 75));
            const isRec = recommendedIds.has(w.id);
            return `
              <article class="card program-card">
                <div>
                  <div class="program-meta" style="margin-bottom:10px;">
                    ${isRec ? '<span class="badge badge-green">★ Recommandé</span>' : ''}
                    <span class="badge badge-sport">${w.equipmentType === 'gym' ? '🏋️ Salle' : '🏠 Maison'}</span>
                    <span class="badge">${w.durationMin} min</span>
                    <span class="badge">~${estKcal} kcal</span>
                  </div>
                  <h3 style="margin:0 0 6px; font-size:1.04rem;">${escapeHtml(w.title)}</h3>
                  <p style="margin:0 0 10px; font-size:0.86rem; color:var(--text-muted);">${escapeHtml(w.description)}</p>
                  <div style="font-size:0.8rem; color:var(--text-muted);">
                    <strong>${w.exercises.length} exercices</strong> • ${escapeHtml(w.equipment)} • ${escapeHtml(w.levelLabel || w.level)}
                  </div>
                </div>
                <div style="display:flex; gap:8px;">
                  <button class="btn btn-sport" style="flex:1;" type="button" data-launch-workout="${escapeHtml(w.id)}">Démarrer</button>
                  ${w.isCustom ? `<button class="btn btn-danger btn-sm" type="button" data-delete-custom-workout="${escapeHtml(w.id)}" title="Supprimer">🗑</button>` : ''}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Coaching Sportif — Salle &amp; Maison</h1>
        <p class="page-subtitle">Ton programme semaine par semaine + carnet de charges (${state.unit}), 1RM Epley &amp; surcharge progressive</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary btn-sm" type="button" id="btn-log-cardio">+ Cardio libre</button>
        <button class="btn btn-primary btn-sm" type="button" id="btn-new-workout">+ Séance libre / Modèle</button>
      </div>
    </div>

    <div class="subtab-bar">
      <button class="subtab-btn ${sportSubTab === 'coaching' ? 'active' : ''}" type="button" data-sport-sub="coaching">🎯 Coaching &amp; Semaine</button>
      <button class="subtab-btn ${sportSubTab === 'exercises' ? 'active' : ''}" type="button" data-sport-sub="exercises">🏋️ Exercices Salle (${GYM_EXERCISES.length})</button>
      <button class="subtab-btn ${sportSubTab === 'library' ? 'active' : ''}" type="button" data-sport-sub="library">📚 Programmes (${all.length})</button>
    </div>

    ${bodyHtml}
  `;
}

// =========================================================================
// RENDER: NUTRITION & INTERMITTENT FASTING
// =========================================================================
function renderNutrition() {
  const day = ensureDay(selectedDate);
  const totals = computeDayTotals(selectedDate);
  const p = state.profile;
  const remaining = p.calorieTarget + totals.burned - totals.consumed;
  const rolling7 = computeRollingCalorieAverage7d(state.days, selectedDate);
  const fastProto = FASTING_PROTOCOLS[p.fastingProtocol || 'none'];
  const fastActive = Boolean(state.fastingSession?.active && state.fastingSession?.startedAt);
  const elapsedMs = fastActive ? Date.now() - state.fastingSession.startedAt : 0;
  const targetMs = (fastProto.fastHours || 16) * 3600000;
  const fastPct = targetMs > 0 ? Math.min(100, (elapsedMs / targetMs) * 100) : 0;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Nutrition, Hydratation &amp; Jeûne</h1>
        <p class="page-subtitle">Moyenne glissante 7 jours : <strong>${rolling7.averageKcal || 0} kcal/j</strong> (${rolling7.loggedDays} j suivis)</p>
      </div>
      <div class="header-actions">
        <div class="date-switcher">
          <button class="btn btn-sm btn-ghost" type="button" id="date-prev">◀</button>
          <span>${formatDateFR(selectedDate)}</span>
          <button class="btn btn-sm btn-ghost" type="button" id="date-next">▶</button>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" id="btn-copy-yesterday-all">📋 Dupliquer hier</button>
        <button class="btn btn-secondary btn-sm" type="button" id="btn-create-food">+ Aliment perso</button>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:16px;">
      <!-- Daily Progress Bars (Kcal, P, G, L, Fibres) -->
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Progression quotidienne</h2>
          <span class="badge ${remaining >= 0 ? 'badge-green' : 'badge-amber'}">
            ${remaining >= 0 ? `Reste ${remaining} kcal` : `+${Math.abs(remaining)} kcal`}
          </span>
        </div>
        <div class="macro-list">
          ${renderMacroBar('Calories', totals.consumed, p.calorieTarget + totals.burned, '', ' kcal')}
          ${renderMacroBar('Protéines', totals.p, p.proteinTarget, '')}
          ${renderMacroBar('Glucides', totals.c, p.carbsTarget, 'amber')}
          ${renderMacroBar('Lipides', totals.f, p.fatTarget, 'sport')}
          ${renderMacroBar('Fibres', totals.fiber, p.fiberTarget || 28, 'water')}
        </div>
      </section>

      <!-- Intermittent Fasting & Hydration -->
      <div class="stack">
        <section class="card fasting-card">
          <div class="card-header">
            <h2 class="card-title">⏳ Jeûne Intermittent</h2>
            <select id="fasting-proto-select" style="width:auto; padding:5px 10px; font-size:0.82rem;">
              ${Object.entries(FASTING_PROTOCOLS)
                .map(([k, info]) => `<option value="${k}" ${(p.fastingProtocol || 'none') === k ? 'selected' : ''}>${info.label}</option>`)
                .join('')}
            </select>
          </div>
          ${
            p.fastingProtocol === 'none'
              ? `<p style="margin:0; font-size:0.86rem; color:var(--text-muted);">Optionnel : sélectionne un protocole (ex: <strong>16/8</strong>) pour activer le chronomètre de jeûne et adapter ton Meal Prep.</p>`
              : `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                  <div>
                    <div class="fasting-clock" id="fasting-live-clock">${fastActive ? formatDurationHMS(elapsedMs) : `00h 00m 00s`}</div>
                    <div style="font-size:0.8rem; color:var(--text-muted);">Objectif ${fastProto.fastHours}h • ${fastProto.windowText}</div>
                  </div>
                  <button class="btn btn-sm ${fastActive ? 'btn-danger' : 'btn-primary'}" type="button" id="btn-toggle-fasting">
                    ${fastActive ? 'Terminer le jeûne' : 'Démarrer le jeûne'}
                  </button>
                </div>
                <div class="progress-track" style="margin-top:10px;">
                  <div class="progress-fill" id="fasting-live-bar" style="width:${fastPct.toFixed(1)}%"></div>
                </div>
              `
          }
        </section>

        <section class="card">
          <div class="card-header">
            <h2 class="card-title">💧 Hydratation rapide</h2>
            <span class="badge badge-water">${(totals.waterMl / 1000).toFixed(2)} / ${(p.waterTargetMl / 1000).toFixed(1)} L</span>
          </div>
          <div class="water-controls" style="margin-top:0;">
            <button class="btn btn-sm btn-secondary" type="button" data-water="250">+ 250 ml</button>
            <button class="btn btn-sm btn-secondary" type="button" data-water="500">+ 500 ml</button>
            <button class="btn btn-sm btn-ghost" type="button" data-water="-250">- 250 ml</button>
          </div>
        </section>
      </div>
    </div>

    <div class="grid-2">
      ${MEAL_SLOTS.map((slot) => {
        const items = day.meals[slot.key] || [];
        const slotKcal = Math.round(items.reduce((s, it) => s + (Number(it.kcal) || 0), 0));
        const slotTarget = Math.round(p.calorieTarget * slot.share);
        return `
          <section class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">${slot.icon} ${slot.label}</h2>
                <div style="font-size:0.78rem; color:var(--text-muted);">${slotKcal} / ~${slotTarget} kcal</div>
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                <button class="btn btn-ghost btn-sm" type="button" data-copy-yesterday-slot="${slot.key}" title="Copier ce repas d'hier">📋 Hier</button>
                <button class="btn btn-primary btn-sm" type="button" data-open-food-modal="${slot.key}">+ Ajouter</button>
              </div>
            </div>
            ${
              items.length
                ? `<div class="list-clean">
                    ${items
                      .map(
                        (it) => `
                      <div class="list-row">
                        <div class="list-row-info">
                          <div class="list-row-title">${escapeHtml(it.name)}</div>
                          <div class="list-row-sub">${it.kcal} kcal • P ${it.p}g • G ${it.c}g • L ${it.f}g • Fib ${Math.round(it.fiber ?? inferFiber(it))}g</div>
                        </div>
                        <button class="btn btn-sm btn-ghost" type="button" data-del-meal="${slot.key}:${escapeHtml(it.id)}" title="Retirer">✕</button>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : '<div class="empty-state" style="padding:10px;">Aucun aliment ajouté</div>'
            }
          </section>
        `;
      }).join('')}
    </div>
  `;
}

// =========================================================================
// RENDER: RECIPES, WEEKLY MEAL PREP, SHOPPING LIST & ANTI-HUNGER SNACKS
// =========================================================================
function renderRecipes() {
  const p = state.profile;
  const weeklyPlan = generateWeeklyMealPrep(p, state.mealPrepSeed);
  const shoppingGrouped = buildShoppingList(weeklyPlan);
  const snacks = getCompatibleSnacks(p);

  let contentHtml = '';
  if (recipesSubTab === 'mealprep') {
    contentHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div style="font-size:0.9rem; color:var(--text-muted);">
          Plan adapté à : <strong>${GOAL_LABELS[p.goal]}</strong> • <strong>${DIET_LABELS[p.diet]}</strong> • ${FASTING_PROTOCOLS[p.fastingProtocol || 'none'].label}
        </div>
        <button class="btn btn-secondary btn-sm" type="button" id="btn-regen-mealprep">🔄 Régénérer la semaine</button>
      </div>
      <div class="grid-2">
        ${weeklyPlan
          .map(
            (day) => `
          <section class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${day.dayName}</h3>
                <div style="font-size:0.8rem; color:var(--text-muted);">~${day.totalKcal} kcal • ${day.totalP} g protéines ${day.scale !== 1 ? `• portions ${day.scale}x` : ''}</div>
              </div>
              <button class="btn btn-primary btn-sm" type="button" data-apply-prep-day="${day.dayIdx}">+ Logger ce jour</button>
            </div>
            <div class="list-clean">
              ${day.slots
                .map(
                  (s) => `
                <div class="list-row">
                  <div class="list-row-info">
                    <div class="list-row-title">${s.recipe.emoji} ${escapeHtml(s.recipe.title)}</div>
                    <div class="list-row-sub">${s.slotLabel} • ${Math.round(s.recipe.kcal * day.scale)} kcal • P ${Math.round(s.recipe.p * day.scale)}g</div>
                  </div>
                  <button class="btn btn-sm btn-secondary" type="button" data-open-recipe="${escapeHtml(s.recipe.id)}">Voir</button>
                </div>`
                )
                .join('')}
            </div>
          </section>`
          )
          .join('')}
      </div>
    `;
  } else if (recipesSubTab === 'shopping') {
    contentHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div style="font-size:0.9rem; color:var(--text-muted);">Générée automatiquement à partir de ton Meal Prep de la semaine.</div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary btn-sm" type="button" id="btn-copy-shopping">📋 Copier la liste</button>
          <button class="btn btn-secondary btn-sm" type="button" id="btn-clear-shopping">Tout décocher</button>
        </div>
      </div>
      <div class="grid-2">
        ${Object.entries(shoppingGrouped)
          .map(
            ([cat, items]) => `
          <section class="card">
            <div class="card-header">
              <h3 class="card-title">${cat}</h3>
              <span class="badge">${items.length}</span>
            </div>
            <div class="list-clean">
              ${items
                .map((it) => {
                  const checked = Boolean(state.shoppingChecked[it.id]);
                  return `
                    <label class="shop-item ${checked ? 'checked' : ''}">
                      <input type="checkbox" data-shop-toggle="${escapeHtml(it.id)}" ${checked ? 'checked' : ''}>
                      <span>${escapeHtml(it.label)}</span>
                    </label>`;
                })
                .join('')}
            </div>
          </section>`
          )
          .join('')}
      </div>
    `;
  } else if (recipesSubTab === 'snacks') {
    contentHtml = `
      <p style="margin:0 0 14px; font-size:0.9rem; color:var(--text-muted);">
        Petits creux entre les repas ? Voici des casse-croûtes malins (&lt; 200 kcal), rassasiants et compatibles avec ton profil.
      </p>
      <div class="grid-3">
        ${snacks
          .map(
            (sn) => `
          <article class="card program-card">
            <div>
              <div class="recipe-emoji-banner" style="margin-bottom:10px;">
                <span class="recipe-emoji">${sn.emoji}</span>
                <span class="badge badge-green">${sn.kcal} kcal</span>
              </div>
              <h3 style="margin:0 0 6px; font-size:1rem;">${escapeHtml(sn.title)}</h3>
              <div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:8px;">P ${sn.p}g • G ${sn.c}g • L ${sn.f}g</div>
              <p style="margin:0; font-size:0.84rem; color:var(--text-muted);">${escapeHtml(sn.why)}</p>
            </div>
            <button class="btn btn-primary btn-sm" type="button" data-log-snack="${sn.id}">+ Ajouter en Collation</button>
          </article>`
          )
          .join('')}
      </div>
    `;
  } else {
    const allRecs = getAllRecipes();
    const compatibleIds = new Set(getCompatibleRecipes(p).map((r) => r.id));
    const q = recipeSearch.trim().toLowerCase();
    const filtered = allRecs.filter((r) => {
      if (q && !`${r.title} ${(r.ingredients || []).join(' ')} ${(r.tags || []).join(' ')}`.toLowerCase().includes(q)) return false;
      if (recipeFilter === 'Mon Profil') return r.isCustom || compatibleIds.has(r.id);
      if (recipeFilter === 'Toutes') return true;
      if (recipeFilter === 'Favoris') return state.favoriteRecipes.includes(r.id);
      return r.mealType === recipeFilter;
    });

    contentHtml = `
      <div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
        <input class="input" style="flex:1; min-width:200px;" type="search" id="recipe-search" placeholder="Chercher une recette ou un ingrédient..." value="${escapeHtml(recipeSearch)}">
        <button class="btn btn-primary btn-sm" type="button" id="btn-create-recipe">+ Recette perso</button>
      </div>
      <div class="filter-bar">
        ${['Mon Profil', 'Toutes', 'Favoris', 'Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collation']
          .map((f) => `<button class="pill-btn ${recipeFilter === f ? 'active' : ''}" type="button" data-recipe-filter="${f}">${f}</button>`)
          .join('')}
      </div>
      <div class="grid-3">
        ${filtered
          .map((r) => {
            const isFav = state.favoriteRecipes.includes(r.id);
            return `
              <article class="card recipe-card" data-open-recipe="${escapeHtml(r.id)}">
                <div>
                  <div class="recipe-emoji-banner" style="margin-bottom:10px;">
                    <span class="recipe-emoji">${r.emoji || '🍽️'}</span>
                    <div style="display:flex; gap:6px;">
                      <span class="badge">${r.prepMin || 10} min</span>
                      <span class="badge badge-green">${r.kcal} kcal</span>
                    </div>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                    <h3 style="margin:0 0 6px; font-size:1rem;">${escapeHtml(r.title)}</h3>
                    <button class="btn btn-sm btn-ghost" type="button" data-toggle-fav="${escapeHtml(r.id)}">${isFav ? '❤️' : '🤍'}</button>
                  </div>
                  <div style="font-size:0.81rem; color:var(--text-muted);">${escapeHtml(r.mealType)} • P ${r.p}g • G ${r.c}g • L ${r.f}g</div>
                </div>
              </article>`;
          })
          .join('')}
      </div>
    `;
  }

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Meal Prep, Courses &amp; Recettes</h1>
        <p class="page-subtitle">Ton menu de la semaine sur mesure, liste de courses automatique et casse-croûtes anti-faim</p>
      </div>
    </div>

    <div class="subtab-bar">
      <button class="subtab-btn ${recipesSubTab === 'mealprep' ? 'active' : ''}" type="button" data-rec-sub="mealprep">📅 Meal Prep 7j</button>
      <button class="subtab-btn ${recipesSubTab === 'shopping' ? 'active' : ''}" type="button" data-rec-sub="shopping">🛒 Liste de courses</button>
      <button class="subtab-btn ${recipesSubTab === 'snacks' ? 'active' : ''}" type="button" data-rec-sub="snacks">🍏 Casse-croûtes</button>
      <button class="subtab-btn ${recipesSubTab === 'library' ? 'active' : ''}" type="button" data-rec-sub="library">📖 Toutes les recettes</button>
    </div>

    ${contentHtml}
  `;
}

// =========================================================================
// RENDER: PROGRESS, BIOMETRICS & RECOVERY
// =========================================================================
function renderProgress() {
  const p = state.profile;
  const u = state.unit;
  const currentWKg = getLatestWeightKg();
  const deltaKg = Number((currentWKg - p.startWeight).toFixed(1));
  const hMeters = p.heightCm / 100;
  const bmi = hMeters > 0 ? (currentWKg / (hMeters * hMeters)).toFixed(1) : '—';

  const last7 = Array.from({ length: 7 }).map((_, idx) => {
    const d = shiftDate(todayStr(), idx - 6);
    const t = computeDayTotals(d);
    const [, m, dayNum] = d.split('-');
    return { date: d, label: `${dayNum}/${m}`, consumed: t.consumed, sportMin: t.sportMin };
  });

  const rolling7 = computeRollingCalorieAverage7d(state.days, todayStr());
  const adaptive = computeAdaptiveCalorieAdjustment(p, state.weightLog, state.days, todayStr());
  const muscleVolume = computeWeeklyVolumeByMuscle(state.days, todayStr());
  const xpInfo = computeLevelAndXP(state);

  const rec = state.recoveryLog[todayStr()] || { sleepHours: 7.5, energy: 4, soreness: 2, stress: 2 };
  const recScore = computeRecoveryScore(state.recoveryLog[todayStr()]);
  const latestMeas = state.measurementsLog.length ? state.measurementsLog[state.measurementsLog.length - 1] : null;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Progrès, Biométrie &amp; Récupération</h1>
        <p class="page-subtitle">Poids &amp; moyenne mobile 7j, volume musculaire, mensurations et ajustement calorique intelligent</p>
      </div>
    </div>

    <!-- Adaptive 14-day Calorie Algorithm Banner -->
    <section class="card" style="margin-bottom:16px; border-color:var(--primary);">
      <div class="card-header" style="margin-bottom:8px;">
        <h2 class="card-title">🧠 Ajustement Calorique Intelligent (14 jours)</h2>
        <span class="badge ${adaptive.deltaKcal === 0 ? 'badge-green' : 'badge-amber'}">
          ${adaptive.ready ? `Tendance ${adaptive.weightChangeKg >= 0 ? '+' : ''}${formatWeight(adaptive.weightChangeKg, u)}` : 'En attente de 2 pesées'}
        </span>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <div style="font-size:0.9rem;">
          ${escapeHtml(adaptive.message)}
          <div style="font-size:0.8rem; color:var(--text-muted); margin-top:3px;">Moyenne 7j : ${rolling7.averageKcal} kcal/j • Moyenne 14j : ${adaptive.avgKcal14} kcal/j • Objectif actuel : ${p.calorieTarget} kcal/j</div>
        </div>
        ${
          adaptive.ready && adaptive.deltaKcal !== 0
            ? `<button class="btn btn-primary btn-sm" type="button" id="btn-apply-adaptive" data-new-kcal="${adaptive.recommendedKcal}">Appliquer ${adaptive.recommendedKcal} kcal/j</button>`
            : ''
        }
      </div>
    </section>

    <div class="grid-3" style="margin-bottom:16px;">
      <div class="card">
        <div style="font-size:0.82rem; color:var(--text-muted);">Poids actuel</div>
        <div style="font-size:1.55rem; font-weight:800; margin:4px 0;">${formatWeight(currentWKg, u)}</div>
        <span class="badge ${deltaKg <= 0 ? 'badge-green' : 'badge-amber'}">${deltaKg === 0 ? 'Départ' : `${deltaKg > 0 ? '+' : ''}${formatWeight(deltaKg, u)}`}</span>
      </div>
      <div class="card">
        <div style="font-size:0.82rem; color:var(--text-muted);">Objectif &amp; IMC</div>
        <div style="font-size:1.55rem; font-weight:800; margin:4px 0;">${formatWeight(p.targetWeight, u)}</div>
        <span class="badge">IMC ${bmi}</span>
      </div>
      <div class="card">
        <div style="font-size:0.82rem; color:var(--text-muted);">Niveau &amp; Rang Leveling</div>
        <div style="display:flex; align-items:center; gap:10px; margin:6px 0;">
          <span class="rank-crest" style="color:${xpInfo.rank.color}; background:var(--surface-alt);">${xpInfo.rank.iconSvg}</span>
          <div>
            <div style="font-size:1.3rem; font-weight:800; line-height:1.1;">Rang ${xpInfo.rank.code} • ${xpInfo.rank.name}</div>
            <div style="font-size:0.78rem; color:var(--text-muted);">Niveau ${xpInfo.level} • ${xpInfo.totalXP} XP</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Weight Chart (Raw + 7d MA) & Muscle Volume -->
    <div class="grid-2" style="margin-bottom:16px;">
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">⚖️ Poids &amp; Moyenne Mobile 7j</h2>
        </div>
        <form id="weight-form" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
          <input class="input" style="flex:1; min-width:120px;" type="date" id="weight-date" value="${todayStr()}" required>
          <input class="input" style="width:110px;" type="number" step="0.1" id="weight-val" value="${kgToUnit(currentWKg, u)}" placeholder="${u}" required>
          <button class="btn btn-primary btn-sm" type="submit">Noter (${u})</button>
        </form>
        <div class="chart-box">
          ${renderWeightChartSVG(state.weightLog, p.targetWeight, u)}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">💪 Volume Hebdo par Groupe Musculaire</h2>
          <span class="badge badge-sport">7 derniers jours</span>
        </div>
        <div class="chart-box">
          ${renderMuscleVolumeChartSVG(muscleVolume, u)}
        </div>
      </section>
    </div>

    <!-- Recovery & Biometrics (Measurements) -->
    <div class="grid-2" style="margin-bottom:16px;">
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">😴 Récupération &amp; Ressenti du jour</h2>
          <span class="badge ${recScore >= 70 ? 'badge-green' : 'badge-amber'}">${recScore !== null ? `Score ${recScore}/100` : 'Non saisi'}</span>
        </div>
        <form id="recovery-form" class="stack">
          <div class="field">
            <label for="rec-sleep">Sommeil la nuit dernière (heures)</label>
            <input class="input" id="rec-sleep" type="number" step="0.5" min="2" max="14" value="${rec.sleepHours}">
          </div>
          ${[
            ['energy', '⚡ Énergie (1 faible → 5 au top)', rec.energy],
            ['soreness', '🦵 Courbatures (1 aucune → 5 fortes)', rec.soreness],
            ['stress', '🧘 Stress (1 zen → 5 élevé)', rec.stress]
          ]
            .map(
              ([field, lbl, curVal]) => `
            <div class="field">
              <label>${lbl}</label>
              <div class="rating-row">
                ${[1, 2, 3, 4, 5]
                  .map((n) => `<button class="rating-pill ${Number(curVal) === n ? 'active' : ''}" type="button" data-rec-pick="${field}:${n}">${n}</button>`)
                  .join('')}
              </div>
              <input type="hidden" id="rec-${field}" value="${curVal}">
            </div>`
            )
            .join('')}
          <button class="btn btn-primary btn-sm" type="submit">Enregistrer ma récupération</button>
        </form>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">📏 Mensurations corporelles (cm)</h2>
          <span class="badge">${latestMeas ? `Dernière : ${latestMeas.date}` : 'Optionnel'}</span>
        </div>
        <form id="measurements-form" class="stack">
          <div class="form-grid">
            <div class="field">
              <label for="m-waist">Tour de taille (cm)</label>
              <input class="input" id="m-waist" type="number" step="0.5" value="${latestMeas?.waist || ''}" placeholder="Ex: 82">
            </div>
            <div class="field">
              <label for="m-chest">Poitrine (cm)</label>
              <input class="input" id="m-chest" type="number" step="0.5" value="${latestMeas?.chest || ''}" placeholder="Ex: 98">
            </div>
            <div class="field">
              <label for="m-hips">Hanches (cm)</label>
              <input class="input" id="m-hips" type="number" step="0.5" value="${latestMeas?.hips || ''}" placeholder="Ex: 96">
            </div>
            <div class="field">
              <label for="m-arm">Tour de bras (cm)</label>
              <input class="input" id="m-arm" type="number" step="0.5" value="${latestMeas?.arm || ''}" placeholder="Ex: 34">
            </div>
          </div>
          <button class="btn btn-secondary btn-sm" type="submit">Enregistrer les mensurations</button>
        </form>

        <div class="divider"></div>
        <h3 style="margin:0 0 10px; font-size:0.95rem;">📊 Calories des 7 derniers jours</h3>
        <div class="chart-box">${renderWeeklyCaloriesSVG(last7, p.calorieTarget)}</div>
      </section>
    </div>

    <!-- Rank Tiers & Crests (E -> SS) -->
    <section class="card" style="margin-bottom:16px;">
      <div class="card-header">
        <h2 class="card-title">🛡️ Rangs &amp; Insignes Leveling (E → SS)</h2>
        <span class="badge badge-green">Actuel : Rang ${xpInfo.rank.code} (${xpInfo.rank.name})</span>
      </div>
      <div class="rank-tier-grid">
        ${RANKS.map((rk) => {
          const unlocked = xpInfo.level >= rk.minLevel;
          const isCurrent = xpInfo.rank.code === rk.code;
          return `
            <div class="rank-tier-card ${unlocked ? 'unlocked' : ''} ${isCurrent ? 'current' : ''}">
              <span class="rank-crest" style="color:${rk.color}; background:var(--surface);">${rk.iconSvg}</span>
              <strong style="font-size:0.88rem;">Rang ${rk.code} — ${rk.name}</strong>
              <span style="font-size:0.74rem; color:var(--text-muted);">Dès Niv. ${rk.minLevel}</span>
            </div>`;
        }).join('')}
      </div>
    </section>

    <!-- Achievements -->
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">🏆 Badges Leveling</h2>
        <span class="badge badge-green">${xpInfo.achievements.filter((a) => a.unlocked).length} / ${xpInfo.achievements.length} débloqués</span>
      </div>
      <div class="badge-grid">
        ${xpInfo.achievements
          .map(
            (a) => `
          <div class="ach-card ${a.unlocked ? 'unlocked' : ''}">
            <div style="font-size:1.5rem;">${a.icon}</div>
            <strong style="display:block; font-size:0.86rem; margin-top:4px;">${a.title}</strong>
            <div style="font-size:0.75rem; color:var(--text-muted);">${a.desc}</div>
          </div>`
          )
          .join('')}
      </div>
    </section>
  `;
}

// =========================================================================
// RENDER: SETTINGS (JSON BACKUP, CSV EXPORT, KG/LBS, THEME, PROFILE)
// =========================================================================
function renderSettings() {
  const p = state.profile;
  const targets = calculateNutritionTargets(p, getLatestWeightKg());

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Paramètres &amp; Sauvegarde</h1>
        <p class="page-subtitle">100 % local, zéro appel API externe — tes données t’appartiennent</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary btn-sm" type="button" id="btn-rerun-onboarding">✨ Refaire le questionnaire initial</button>
      </div>
    </div>

    <div class="grid-2">
      <!-- Preferences & Units -->
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">⚙️ Préférences d’affichage</h2>
        </div>
        <div class="stack">
          <div class="list-row">
            <div>
              <div class="list-row-title">Unité de poids &amp; charges</div>
              <div class="list-row-sub">Appliquée aux pesées, séries, volume et 1RM</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="btn btn-sm ${state.unit === 'kg' ? 'btn-primary' : 'btn-secondary'}" type="button" data-set-unit="kg">kg</button>
              <button class="btn btn-sm ${state.unit === 'lbs' ? 'btn-primary' : 'btn-secondary'}" type="button" data-set-unit="lbs">lbs</button>
            </div>
          </div>

          <div>
            <div class="list-row-title" style="margin-bottom:4px;">🎨 Thème &amp; Palette de couleurs</div>
            <div class="list-row-sub" style="margin-bottom:10px;">Choisis librement l’ambiance visuelle de Leveling</div>
            <div class="theme-grid">
              ${THEMES.map(
                (t) => `
                <button class="theme-option ${state.theme === t.id ? 'selected' : ''}" type="button" data-select-theme="${t.id}">
                  <div class="theme-swatches">
                    ${t.swatches.map((hex) => `<span class="swatch-dot" style="background:${hex};"></span>`).join('')}
                  </div>
                  <div>
                    <strong style="display:block; font-size:0.9rem;">${escapeHtml(t.name)}</strong>
                    <span style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(t.desc)}</span>
                  </div>
                </button>`
              ).join('')}
            </div>
          </div>

          <div class="list-row">
            <div>
              <div class="list-row-title">Installer sur ordi &amp; téléphone</div>
              <div class="list-row-sub">PWA gratuite et utilisable hors ligne</div>
            </div>
            <button class="btn btn-sm btn-secondary" type="button" id="btn-open-install-settings">📲 Guide</button>
          </div>
        </div>
      </section>

      <!-- Backup Cloud (Google Drive) + JSON & CSV -->
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">☁️ Sauvegarde Cloud Automatique (Google Drive)</h2>
          <span class="badge ${state.cloudSync?.enabled && isDriveTokenValid() ? 'badge-green' : ''}">
            ${state.cloudSync?.enabled && isDriveTokenValid() ? 'Connecté' : state.cloudSync?.enabled ? 'Reconnexion requise' : 'Non connecté'}
          </span>
        </div>
        <div class="stack">
          <p style="margin:0; font-size:0.86rem; color:var(--text-muted);">
            Sauvegarde et restaure automatiquement tes données dans ton propre <strong>Google Drive privé</strong> (dossier caché de l’application). Même si le cache du navigateur est vidé, rien n’est perdu !
          </p>

          ${
            state.cloudSync?.lastSyncedAt
              ? `<div style="font-size:0.8rem; color:var(--text-muted);">✅ Dernière synchro : <strong>${new Date(state.cloudSync.lastSyncedAt).toLocaleString('fr-FR')}</strong></div>`
              : ''
          }
          ${driveSyncStatusText ? `<div style="font-size:0.82rem; font-weight:600; color:var(--primary);">${escapeHtml(driveSyncStatusText)}</div>` : ''}

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary" style="flex:1;" type="button" id="btn-drive-connect">
              ${state.cloudSync?.enabled && isDriveTokenValid() ? '🔄 Synchroniser maintenant' : '☁️ Connecter Google Drive'}
            </button>
            ${
              state.cloudSync?.enabled
                ? '<button class="btn btn-secondary btn-sm" type="button" id="btn-drive-disconnect">Déconnecter</button>'
                : ''
            }
          </div>

          <details style="background:var(--surface-alt); border:1px solid var(--border); border-radius:12px; padding:10px 12px;">
            <summary style="cursor:pointer; font-size:0.83rem; font-weight:700;">🔑 Configurer le Google Client ID (gratuit, une seule fois)</summary>
            <div class="stack" style="margin-top:10px; gap:8px;">
              <div style="font-size:0.79rem; color:var(--text-muted); line-height:1.45;">
                1. Sur <strong>console.cloud.google.com</strong>, active <em>Google Drive API</em>.<br>
                2. Crée un <em>ID client OAuth 2.0 (Application Web)</em> avec l’URL HTTPS de ton site.<br>
                3. Colle ton Client ID ci-dessous (ou dans <code>driveSync.js</code> pour que tes amis n’aient rien à configurer).
              </div>
              <div style="display:flex; gap:6px;">
                <input class="input" id="input-drive-client-id" type="text" placeholder="123456789-xxxx.apps.googleusercontent.com" value="${escapeHtml(state.cloudSync?.clientId || DEFAULT_GOOGLE_CLIENT_ID)}">
                <button class="btn btn-secondary btn-sm" type="button" id="btn-save-drive-id">OK</button>
              </div>
            </div>
          </details>

          <div class="divider"></div>
          <div style="font-size:0.84rem; font-weight:700; color:var(--text-muted);">Sauvegarde manuelle &amp; Exports</div>
          <button class="btn btn-secondary btn-sm" type="button" id="btn-export-json">⬇️ Exporter la base complète (.json)</button>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            ⬆️ Importer une sauvegarde (.json)
            <input type="file" id="input-import-json" accept="application/json,.json" class="hidden">
          </label>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" style="flex:1;" type="button" id="btn-export-csv-nutrition">📄 Export Nutrition (.csv)</button>
            <button class="btn btn-secondary btn-sm" style="flex:1;" type="button" id="btn-export-csv-sport">📄 Export Sport (.csv)</button>
          </div>
          <div class="divider"></div>
          <button class="btn btn-danger btn-sm" type="button" id="btn-reset-data">Réinitialiser toutes les données</button>
        </div>
      </section>
    </div>

    <!-- Manual Profile & Targets -->
    <section class="card" style="margin-top:16px;">
      <div class="card-header">
        <h2 class="card-title">🎯 Objectifs &amp; Profil nutrition/sport</h2>
        <span class="badge">BMR ${targets.bmr} • TDEE ${targets.tdee} kcal</span>
      </div>
      <form id="profile-form" class="stack">
        <div class="form-grid">
          <div class="field">
            <label for="prof-name">Prénom</label>
            <input class="input" id="prof-name" type="text" value="${escapeHtml(p.name)}">
          </div>
          <div class="field">
            <label for="prof-goal">Objectif</label>
            <select id="prof-goal">
              ${Object.entries(GOAL_LABELS).map(([k, lbl]) => `<option value="${k}" ${p.goal === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="prof-place">Lieu d’entraînement</label>
            <select id="prof-place">
              ${Object.entries(PLACE_LABELS).map(([k, lbl]) => `<option value="${k}" ${p.trainingPlace === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="prof-diet">Régime alimentaire</label>
            <select id="prof-diet">
              ${Object.entries(DIET_LABELS).map(([k, lbl]) => `<option value="${k}" ${p.diet === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="prof-kcal">Objectif kcal / jour</label>
            <input class="input" id="prof-kcal" type="number" min="1100" max="5500" value="${p.calorieTarget}">
          </div>
          <div class="field">
            <label for="prof-prot">Protéines (g)</label>
            <input class="input" id="prof-prot" type="number" min="30" max="350" value="${p.proteinTarget}">
          </div>
          <div class="field">
            <label for="prof-carbs">Glucides (g)</label>
            <input class="input" id="prof-carbs" type="number" min="20" max="600" value="${p.carbsTarget}">
          </div>
          <div class="field">
            <label for="prof-fat">Lipides (g)</label>
            <input class="input" id="prof-fat" type="number" min="20" max="200" value="${p.fatTarget}">
          </div>
          <div class="field">
            <label for="prof-fiber">Fibres (g)</label>
            <input class="input" id="prof-fiber" type="number" min="10" max="80" value="${p.fiberTarget || 28}">
          </div>
          <div class="field">
            <label for="prof-water">Hydratation cible (ml)</label>
            <input class="input" id="prof-water" type="number" step="100" min="1200" max="5000" value="${p.waterTargetMl}">
          </div>
        </div>
        <button class="btn btn-primary" type="submit">Enregistrer les modifications</button>
      </form>
    </section>
  `;
}

// =========================================================================
// MODALS: WORKOUT PLAYER (WEIGHT, REPS, RPE, SET TYPE, 1RM EPLEY, OVERLOAD)
// =========================================================================
function openWorkoutPlayerModal(workoutId) {
  const workout = getAllWorkouts().find((w) => w.id === workoutId);
  if (!workout) return;

  if (!activeWorkoutSession || activeWorkoutSession.workoutId !== workout.id) {
    activeWorkoutSession = {
      workoutId: workout.id,
      startedAt: Date.now(),
      exercises: workout.exercises.map((ex) => {
        const last = state.exerciseHistory[ex.name] || null;
        const targetReps = parseTargetReps(ex.reps);
        const overload = getProgressiveOverloadSuggestion(last?.sets, targetReps);
        const defaultWeightKg = overload
          ? overload.suggestedWeight
          : last?.sets?.[0]?.weight || (workout.equipmentType === 'gym' ? 20 : workout.equipmentType === 'home_weights' ? 8 : 0);

        return {
          name: ex.name,
          repsLabel: ex.reps,
          targetReps,
          timedSec: ex.timedSec || null,
          restSec: ex.restSec || 60,
          tip: ex.tip || '',
          lastSets: last?.sets || null,
          overload,
          sets: Array.from({ length: ex.sets }).map((_, idx) => ({
            type: 'N',
            weightKg: last?.sets?.[idx]?.weight ? (overload ? overload.suggestedWeight : last.sets[idx].weight) : defaultWeightKg,
            reps: last?.sets?.[idx]?.reps || targetReps,
            rpe: 8,
            done: false
          }))
        };
      })
    };
  }

  renderWorkoutPlayerModal(workout);
}

function renderWorkoutPlayerModal(workout) {
  const u = state.unit;
  const weight = getLatestWeightKg();
  const estKcal = Math.round(workout.durationMin * workout.kcalPerMin * (weight / 75));

  const renderExerciseBlock = (ex, exIdx) => {
    let best1RMKg = 0;
    for (const s of ex.sets) {
      if (s.type !== 'W') {
        const rm = epley1RM(s.weightKg, s.reps);
        if (rm > best1RMKg) best1RMKg = rm;
      }
    }
    const prevSummary = ex.lastSets?.length
      ? `Dernière fois : ${formatWeight(ex.lastSets[0].weight, u)} × ${ex.lastSets[0].reps}`
      : 'Première fois';

    return `
      <div class="exercise-block" data-ex-block="${exIdx}">
        <div style="display:flex; justify-content:space-between; gap:8px; align-items:flex-start; flex-wrap:wrap;">
          <div>
            <strong>${escapeHtml(ex.name)}</strong>
            <div style="font-size:0.79rem; color:var(--text-muted);">
              Cible : ${escapeHtml(ex.repsLabel)} • ${prevSummary}
              ${best1RMKg > 0 ? ` • <strong style="color:var(--primary)">1RM Epley : ${formatWeight(best1RMKg, u)}</strong>` : ''}
            </div>
          </div>
          <div style="display:flex; gap:6px;">
            ${ex.timedSec ? `<button class="btn btn-sm btn-sport" type="button" data-start-timer="${ex.timedSec}:Exercice">▶ ${ex.timedSec}s</button>` : ''}
            <button class="btn btn-sm btn-secondary" type="button" data-start-timer="${ex.restSec}:Repos">⏱️ ${ex.restSec}s</button>
          </div>
        </div>

        ${
          ex.overload
            ? `<div style="margin-top:8px; padding:6px 10px; border-radius:9px; background:var(--primary-soft); font-size:0.8rem; font-weight:600; color:var(--primary-dark);">
                 📈 Surcharge progressive : ${escapeHtml(ex.overload.reason)} (${formatWeight(ex.overload.suggestedWeight, u)})
               </div>`
            : ''
        }

        <div class="set-table">
          <div class="set-row-head">
            <span>Type</span>
            <span>RPE</span>
            <span>Charge (${u})</span>
            <span>Rép.</span>
            <span>✓</span>
          </div>
          ${ex.sets
            .map(
              (s, sIdx) => `
            <div class="set-row ${s.done ? 'done' : ''}">
              <select class="set-input" style="padding:5px 2px;" data-set-field="${exIdx}:${sIdx}:type" title="Type de série">
                ${SET_TYPES.map((st) => `<option value="${st.code}" ${s.type === st.code ? 'selected' : ''}>${st.code}</option>`).join('')}
              </select>
              <select class="set-input" style="padding:5px 2px;" data-set-field="${exIdx}:${sIdx}:rpe" title="RPE (effort ressenti)">
                ${[6, 7, 8, 9, 10].map((r) => `<option value="${r}" ${Number(s.rpe) === r ? 'selected' : ''}>RPE ${r}</option>`).join('')}
              </select>
              <input class="set-input" type="number" step="0.5" min="0" value="${kgToUnit(s.weightKg, u)}" data-set-field="${exIdx}:${sIdx}:weight">
              <input class="set-input" type="number" min="0" value="${s.reps}" data-set-field="${exIdx}:${sIdx}:reps">
              <button class="set-check-btn ${s.done ? 'done' : ''}" type="button" data-toggle-set="${exIdx}:${sIdx}" data-rest="${ex.restSec}">${s.done ? '✓' : sIdx + 1}</button>
            </div>`
            )
            .join('')}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
          <small style="color:var(--text-muted);">${ex.tip ? `💡 ${escapeHtml(ex.tip)}` : 'N=Normal • W=Échauf. • D=Drop • F=Échec'}</small>
          <button class="btn btn-sm btn-ghost" type="button" data-add-set="${exIdx}">+ Série</button>
        </div>
      </div>
    `;
  };

  openModal(
    `
    <div id="active-workout-modal">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">🏋️ ${escapeHtml(workout.title)}</h3>
          <div style="font-size:0.82rem; color:var(--text-muted);">Durée live : <strong id="session-elapsed-clock">00:00</strong> • ~${estKcal} kcal</div>
        </div>
        <button class="icon-btn" type="button" id="close-modal-x">✕</button>
      </div>

      <div class="timer-box">
        <div>
          <div style="font-size:0.78rem; font-weight:700; color:var(--sport);" id="modal-timer-label">${escapeHtml(restTimer.label.toUpperCase())}</div>
          <div class="timer-digits" id="modal-timer-digits">${formatTimer(restTimer.remaining)}</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${[30, 45, 60, 90].map((s) => `<button class="btn btn-sm btn-secondary" type="button" data-start-timer="${s}:Repos">${s}s</button>`).join('')}
          <button class="btn btn-sm btn-ghost" type="button" id="btn-stop-timer">Stop</button>
        </div>
      </div>

      <div id="workout-exercises-list">
        ${activeWorkoutSession.exercises.map(renderExerciseBlock).join('')}
      </div>

      <div style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
        <select id="add-gym-ex-select" style="flex:1; min-width:190px;">
          <option value="">+ Ajouter un exercice de salle...</option>
          ${GYM_EXERCISES.map((ge) => `<option value="${ge.id}">[${escapeHtml(ge.group)}] ${escapeHtml(ge.name)}</option>`).join('')}
        </select>
        <button class="btn btn-secondary btn-sm" type="button" id="btn-add-gym-ex-now">Ajouter</button>
      </div>

      <div style="display:flex; gap:10px; margin-top:14px;">
        <button class="btn btn-primary" style="flex:1;" type="button" id="btn-finish-workout">Terminer &amp; Enregistrer la séance</button>
      </div>
    </div>
    `,
    (root) => {
      if (sessionElapsedInterval) clearInterval(sessionElapsedInterval);
      const updateElapsed = () => {
        const el = document.getElementById('session-elapsed-clock');
        if (el && activeWorkoutSession) {
          el.textContent = formatTimer(Math.floor((Date.now() - activeWorkoutSession.startedAt) / 1000));
        }
      };
      updateElapsed();
      sessionElapsedInterval = setInterval(updateElapsed, 1000);

      root.querySelector('#close-modal-x').addEventListener('click', closeModal);

      root.addEventListener('change', (e) => {
        const inp = e.target.closest('[data-set-field]');
        if (!inp || !activeWorkoutSession) return;
        const [exIdx, sIdx, field] = inp.dataset.setField.split(':');
        const setObj = activeWorkoutSession.exercises[Number(exIdx)]?.sets[Number(sIdx)];
        if (!setObj) return;
        if (field === 'weight') setObj.weightKg = unitToKg(inp.value, state.unit);
        else if (field === 'reps') setObj.reps = Math.max(0, Number(inp.value) || 0);
        else if (field === 'rpe') setObj.rpe = Number(inp.value) || 8;
        else if (field === 'type') setObj.type = inp.value;
        // Re-render modal smoothly to refresh Epley 1RM
        renderWorkoutPlayerModal(workout);
      });

      root.addEventListener('click', (e) => {
        const tBtn = e.target.closest('[data-start-timer]');
        if (tBtn) {
          const [secs, lbl] = tBtn.dataset.startTimer.split(':');
          startRestTimer(Number(secs), lbl || 'Repos');
          return;
        }
        const addBtn = e.target.closest('[data-add-set]');
        if (addBtn) {
          const ex = activeWorkoutSession.exercises[Number(addBtn.dataset.addSet)];
          const prev = ex.sets[ex.sets.length - 1] || { type: 'N', weightKg: 0, reps: 10, rpe: 8 };
          ex.sets.push({ ...prev, done: false });
          renderWorkoutPlayerModal(workout);
          return;
        }
        const toggleBtn = e.target.closest('[data-toggle-set]');
        if (toggleBtn) {
          const [exIdx, sIdx] = toggleBtn.dataset.toggleSet.split(':').map(Number);
          const setObj = activeWorkoutSession.exercises[exIdx].sets[sIdx];
          setObj.done = !setObj.done;
          if (setObj.done) {
            const restSec = Number(toggleBtn.dataset.rest) || 60;
            startRestTimer(restSec, 'Repos');
            speakCoach(`Série validée ! Prends ${restSec} secondes de repos.`);
          }
          renderWorkoutPlayerModal(workout);
        }
      });

      root.querySelector('#btn-add-gym-ex-now')?.addEventListener('click', () => {
        const geId = root.querySelector('#add-gym-ex-select')?.value;
        const ge = GYM_EXERCISES.find((x) => x.id === geId);
        if (!ge || !activeWorkoutSession) return;
        const targetReps = parseTargetReps(ge.reps);
        activeWorkoutSession.exercises.push({
          name: ge.name,
          repsLabel: ge.reps,
          targetReps,
          timedSec: ge.timedSec || null,
          restSec: ge.restSec || 60,
          tip: ge.tip || '',
          lastSets: state.exerciseHistory[ge.name]?.sets || null,
          overload: getProgressiveOverloadSuggestion(state.exerciseHistory[ge.name]?.sets, targetReps),
          sets: Array.from({ length: ge.sets }).map(() => ({
            type: 'N',
            weightKg: 20,
            reps: targetReps,
            rpe: 8,
            done: false
          }))
        });
        showToast(`✅ ${ge.name} ajouté à la séance`);
        renderWorkoutPlayerModal(workout);
      });

      root.querySelector('#btn-stop-timer').addEventListener('click', () => {
        stopRestTimerInterval();
        restTimer.remaining = 0;
        restTimer.running = false;
        updateTimerDisplays();
      });

      root.querySelector('#btn-finish-workout').addEventListener('click', () => {
        let totalVolumeKg = 0;
        let best1RMKg = 0;
        const exercisesLog = activeWorkoutSession.exercises.map((ex) => {
          const loggedSets = ex.sets.map((s) => ({
            type: s.type,
            weight: Number(s.weightKg) || 0,
            reps: Number(s.reps) || 0,
            rpe: Number(s.rpe) || 8,
            done: Boolean(s.done)
          }));
          const completed = loggedSets.filter((s) => s.done && s.type !== 'W');
          for (const s of completed) {
            totalVolumeKg += s.weight * s.reps;
            const rm = epley1RM(s.weight, s.reps);
            if (rm > best1RMKg) best1RMKg = rm;
          }
          if (completed.length > 0) {
            state.exerciseHistory[ex.name] = { date: selectedDate, sets: completed };
          }
          return { name: ex.name, sets: loggedSets };
        });

        const day = ensureDay(selectedDate);
        day.workouts.push({
          id: `w_${Date.now()}`,
          title: workout.title,
          durationMin: workout.durationMin,
          kcal: estKcal,
          totalVolumeKg: Math.round(totalVolumeKg),
          best1RMKg: Math.round(best1RMKg * 10) / 10,
          exercisesLog
        });

        activeWorkoutSession = null;
        stopRestTimerInterval();
        restTimer.remaining = 0;
        restTimer.running = false;
        saveState();
        speakCoach('Séance terminée, bravo ! Tu gagnes soixante points d expérience.');
        showToast(`🔥 Séance enregistrée (+60 XP • ${estKcal} kcal) !`);
        closeModal();
        render();
      });
    }
  );
}

// =========================================================================
// MODALS: FOOD SEARCH (PORTION OR GRAMS), CUSTOM FOOD, CUSTOM RECIPE, ETC.
// =========================================================================
function openFoodModal(mealSlotKey) {
  const slot = MEAL_SLOTS.find((s) => s.key === mealSlotKey) || MEAL_SLOTS[0];
  let query = '';
  let mode = 'portion'; // 'portion' | 'grams'
  let multiplier = 1;
  let customGrams = 100;

  openModal(
    `
    <div class="modal-header">
      <h3 class="modal-title">${slot.icon} Ajouter à : ${slot.label}</h3>
      <button class="icon-btn" type="button" id="close-modal-x">✕</button>
    </div>
    <div class="stack">
      <input class="input" type="search" id="food-search-input" placeholder="Chercher un aliment (poulet, œuf, riz, avocat…)" autofocus>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px;">
          <button class="pill-btn active" type="button" data-food-mode="portion">Par portion</button>
          <button class="pill-btn" type="button" data-food-mode="grams">En grammes (g)</button>
        </div>
        <div id="portion-controls" style="display:flex; gap:6px; flex-wrap:wrap;">
          ${[0.5, 1, 1.5, 2].map((m) => `<button class="pill-btn ${m === 1 ? 'active' : ''}" type="button" data-portion="${m}">${m}x</button>`).join('')}
        </div>
        <div id="grams-controls" class="hidden" style="display:flex; align-items:center; gap:6px;">
          <input class="input" id="custom-grams-input" type="number" min="5" max="1500" step="5" value="100" style="width:92px; padding:6px 8px;">
          <span style="font-size:0.84rem; font-weight:600;">g / ml</span>
        </div>
      </div>
      <div id="food-results-list" class="list-clean" style="max-height:330px; overflow-y:auto;"></div>
    </div>
    `,
    (root) => {
      root.querySelector('#close-modal-x').addEventListener('click', closeModal);
      const searchInput = root.querySelector('#food-search-input');
      const resultsEl = root.querySelector('#food-results-list');
      const portionBox = root.querySelector('#portion-controls');
      const gramsBox = root.querySelector('#grams-controls');
      const gramsIn = root.querySelector('#custom-grams-input');

      const factorFor = (food) => {
        if (mode === 'portion') return multiplier;
        const baseG = inferServingGrams(food);
        return Math.max(0.05, (Number(customGrams) || 100) / baseG);
      };

      function drawList() {
        const q = query.trim().toLowerCase();
        const items = getAllFoods().filter((f) => f.name.toLowerCase().includes(q));
        if (items.length === 0) {
          resultsEl.innerHTML = '<div class="empty-state">Aucun aliment trouvé. Crée-le avec « + Aliment perso ».</div>';
          return;
        }
        resultsEl.innerHTML = items
          .map((f) => {
            const fac = factorFor(f);
            const k = Math.round(f.kcal * fac);
            const p = Math.round(f.p * fac);
            const c = Math.round(f.c * fac);
            const fat = Math.round(f.f * fac);
            const fib = Math.round(inferFiber(f) * fac);
            const qtyLbl = mode === 'portion' ? `${multiplier}x` : `${customGrams}g`;
            return `
              <div class="list-row">
                <div class="list-row-info">
                  <div class="list-row-title">${escapeHtml(f.name)}</div>
                  <div class="list-row-sub">${k} kcal • P ${p}g • G ${c}g • L ${fat}g • Fib ${fib}g (${qtyLbl})</div>
                </div>
                <button class="btn btn-primary btn-sm" type="button" data-pick-food="${escapeHtml(f.id)}">Ajouter</button>
              </div>`;
          })
          .join('');
      }

      drawList();
      searchInput.addEventListener('input', (e) => {
        query = e.target.value;
        drawList();
      });

      root.querySelectorAll('[data-food-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.foodMode;
          root.querySelectorAll('[data-food-mode]').forEach((b) => b.classList.toggle('active', b === btn));
          portionBox.classList.toggle('hidden', mode !== 'portion');
          gramsBox.classList.toggle('hidden', mode !== 'grams');
          drawList();
        });
      });

      root.querySelectorAll('[data-portion]').forEach((btn) => {
        btn.addEventListener('click', () => {
          multiplier = Number(btn.dataset.portion);
          root.querySelectorAll('[data-portion]').forEach((b) => b.classList.toggle('active', b === btn));
          drawList();
        });
      });

      gramsIn.addEventListener('input', () => {
        customGrams = Math.max(1, Number(gramsIn.value) || 100);
        drawList();
      });

      resultsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-food]');
        if (!btn) return;
        const food = getAllFoods().find((f) => f.id === btn.dataset.pickFood);
        if (!food) return;
        const fac = factorFor(food);
        const qtySuffix = mode === 'grams' ? ` (${customGrams}g)` : multiplier === 1 ? '' : ` (${multiplier}x)`;
        const day = ensureDay(selectedDate);
        day.meals[slot.key].push({
          id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: `${food.name}${qtySuffix}`,
          kcal: Math.round(food.kcal * fac),
          p: Math.round(food.p * fac),
          c: Math.round(food.c * fac),
          f: Math.round(food.f * fac),
          fiber: Math.round(inferFiber(food) * fac)
        });
        saveState();
        showToast(`✅ Ajouté à ${slot.label}`);
        closeModal();
        render();
      });
    }
  );
}

function openCreateFoodModal() {
  openModal(
    `
    <div class="modal-header">
      <h3 class="modal-title">Créer un aliment personnalisé</h3>
      <button class="icon-btn" type="button" id="close-modal-x">✕</button>
    </div>
    <form id="create-food-form" class="stack">
      <div class="field">
        <label for="cf-name">Nom (ex: Barre protéinée maison)</label>
        <input class="input" id="cf-name" required>
      </div>
      <div class="form-grid">
        <div class="field"><label for="cf-grams">Portion de référence (g)</label><input class="input" id="cf-grams" type="number" min="1" value="100" required></div>
        <div class="field"><label for="cf-kcal">Calories (kcal)</label><input class="input" id="cf-kcal" type="number" min="0" required></div>
        <div class="field"><label for="cf-p">Protéines (g)</label><input class="input" id="cf-p" type="number" step="0.1" min="0" value="0"></div>
        <div class="field"><label for="cf-c">Glucides (g)</label><input class="input" id="cf-c" type="number" step="0.1" min="0" value="0"></div>
        <div class="field"><label for="cf-f">Lipides (g)</label><input class="input" id="cf-f" type="number" step="0.1" min="0" value="0"></div>
        <div class="field"><label for="cf-fib">Fibres (g)</label><input class="input" id="cf-fib" type="number" step="0.1" min="0" value="2"></div>
      </div>
      <button class="btn btn-primary" type="submit">Enregistrer cet aliment</button>
    </form>
    `,
    (root) => {
      root.querySelector('#close-modal-x').addEventListener('click', closeModal);
      root.querySelector('#create-food-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = root.querySelector('#cf-name').value.trim();
        if (!name) return;
        const grams = Math.max(1, Number(root.querySelector('#cf-grams').value) || 100);
        state.customFoods.unshift({
          id: `cf_${Date.now()}`,
          name: `${name} (${grams}g)`,
          grams,
          kcal: Number(root.querySelector('#cf-kcal').value) || 0,
          p: Number(root.querySelector('#cf-p').value) || 0,
          c: Number(root.querySelector('#cf-c').value) || 0,
          f: Number(root.querySelector('#cf-f').value) || 0,
          fiber: Number(root.querySelector('#cf-fib').value) || 0
        });
        saveState();
        showToast('✅ Aliment enregistré en local');
        closeModal();
      });
    }
  );
}

function openCreateRecipeModal() {
  openModal(
    `
    <div class="modal-header">
      <h3 class="modal-title">Créer une recette personnalisée</h3>
      <button class="icon-btn" type="button" id="close-modal-x">✕</button>
    </div>
    <form id="create-recipe-form" class="stack">
      <div class="form-grid">
        <div class="field"><label for="cr-title">Nom de la recette</label><input class="input" id="cr-title" required placeholder="Ex: Bowl Thon Riz Avocat"></div>
        <div class="field">
          <label for="cr-meal">Type de repas</label>
          <select id="cr-meal">
            <option>Petit-déjeuner</option><option selected>Déjeuner</option><option>Dîner</option><option>Collation</option>
          </select>
        </div>
        <div class="field"><label for="cr-kcal">Calories (kcal)</label><input class="input" id="cr-kcal" type="number" min="0" required></div>
        <div class="field"><label for="cr-p">Protéines (g)</label><input class="input" id="cr-p" type="number" min="0" value="25"></div>
        <div class="field"><label for="cr-c">Glucides (g)</label><input class="input" id="cr-c" type="number" min="0" value="40"></div>
        <div class="field"><label for="cr-f">Lipides (g)</label><input class="input" id="cr-f" type="number" min="0" value="12"></div>
      </div>
      <div class="field"><label for="cr-ing">Ingrédients (1 par ligne)</label><textarea id="cr-ing" rows="3" required></textarea></div>
      <div class="field"><label for="cr-steps">Étapes (1 par ligne)</label><textarea id="cr-steps" rows="2"></textarea></div>
      <button class="btn btn-primary" type="submit">Sauvegarder la recette</button>
    </form>
    `,
    (root) => {
      root.querySelector('#close-modal-x').addEventListener('click', closeModal);
      root.querySelector('#create-recipe-form').addEventListener('submit', (e) => {
        e.preventDefault();
        state.customRecipes.unshift({
          id: `crec_${Date.now()}`,
          isCustom: true,
          title: root.querySelector('#cr-title').value.trim(),
          mealType: root.querySelector('#cr-meal').value,
          emoji: '🍽️',
          prepMin: 15,
          kcal: Number(root.querySelector('#cr-kcal').value) || 400,
          p: Number(root.querySelector('#cr-p').value) || 25,
          c: Number(root.querySelector('#cr-c').value) || 40,
          f: Number(root.querySelector('#cr-f').value) || 12,
          tags: ['Recette perso'],
          ingredients: root.querySelector('#cr-ing').value.split('\n').map((x) => x.trim()).filter(Boolean),
          steps: root.querySelector('#cr-steps').value.split('\n').map((x) => x.trim()).filter(Boolean),
          tip: ''
        });
        saveState();
        showToast('✅ Recette perso sauvegardée');
        closeModal();
        render();
      });
    }
  );
}

function openCardioModal() {
  const weight = getLatestWeightKg();
  openModal(
    `
    <div class="modal-header">
      <h3 class="modal-title">Ajouter une activité cardio / libre</h3>
      <button class="icon-btn" type="button" id="close-modal-x">✕</button>
    </div>
    <form id="cardio-form" class="stack">
      <div class="field">
        <label for="cardio-type">Activité</label>
        <select id="cardio-type">
          ${CARDIO_ACTIVITIES.map((a) => `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="cardio-min">Durée (minutes)</label>
        <input class="input" id="cardio-min" type="number" min="5" max="300" value="30" required>
      </div>
      <div id="cardio-preview" class="badge badge-sport" style="align-self:flex-start;">Estimation : — kcal</div>
      <button class="btn btn-sport" type="submit">Enregistrer pour ${formatDateFR(selectedDate)}</button>
    </form>
    `,
    (root) => {
      root.querySelector('#close-modal-x').addEventListener('click', closeModal);
      const sel = root.querySelector('#cardio-type');
      const minIn = root.querySelector('#cardio-min');
      const prev = root.querySelector('#cardio-preview');

      function calc() {
        const act = CARDIO_ACTIVITIES.find((a) => a.id === sel.value) || CARDIO_ACTIVITIES[0];
        const mins = Math.max(1, Number(minIn.value) || 0);
        const kcal = Math.round(mins * act.kcalPerMin * (weight / 75));
        prev.textContent = `Estimation : ~${kcal} kcal brûlées`;
        return { act, mins, kcal };
      }
      calc();
      sel.addEventListener('change', calc);
      minIn.addEventListener('input', calc);
      root.querySelector('#cardio-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const { act, mins, kcal } = calc();
        const day = ensureDay(selectedDate);
        day.workouts.push({ id: `w_${Date.now()}`, title: act.name, durationMin: mins, kcal });
        saveState();
        showToast(`🔥 ${act.name} (${mins} min) ajoutée`);
        closeModal();
        render();
      });
    }
  );
}

function openCreateWorkoutModal() {
  openModal(
    `
    <div class="modal-header">
      <h3 class="modal-title">Créer un modèle de séance</h3>
      <button class="icon-btn" type="button" id="close-modal-x">✕</button>
    </div>
    <form id="custom-workout-form" class="stack">
      <div class="field"><label for="cw-title">Titre de la séance</label><input class="input" id="cw-title" placeholder="Ex: Push Salle Perso" required></div>
      <div class="form-grid">
        <div class="field">
          <label for="cw-place">Lieu</label>
          <select id="cw-place">
            <option value="gym">Salle de gym</option>
            <option value="home_weights">Maison (haltères)</option>
            <option value="none">Maison (sans matériel)</option>
          </select>
        </div>
        <div class="field"><label for="cw-dur">Durée (min)</label><input class="input" id="cw-dur" type="number" min="5" max="180" value="35" required></div>
      </div>
      <div class="field">
        <label for="cw-ex">Exercices (1 par ligne : Nom | Séries | Rép.)</label>
        <textarea id="cw-ex" rows="4" required>Développé couché | 4 | 10 rép.
Rowing haltères | 4 | 12 rép.
Squat | 4 | 10 rép.</textarea>
      </div>
      <button class="btn btn-primary" type="submit">Sauvegarder le modèle</button>
    </form>
    `,
    (root) => {
      root.querySelector('#close-modal-x').addEventListener('click', closeModal);
      root.querySelector('#custom-workout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const eqType = root.querySelector('#cw-place').value;
        const lines = root.querySelector('#cw-ex').value.split('\n').map((l) => l.trim()).filter(Boolean);
        const exercises = lines.map((line) => {
          const [name, setsRaw, reps] = line.split('|').map((s) => s.trim());
          return { name: name || 'Exercice', sets: Math.max(1, Number(setsRaw) || 3), reps: reps || '10 rép.', restSec: 60, tip: '' };
        });
        state.customWorkouts.unshift({
          id: `cw_${Date.now()}`,
          title: root.querySelector('#cw-title').value.trim(),
          category: eqType === 'gym' ? 'Salle de gym' : 'Perso Maison',
          level: state.profile.fitnessLevel || 'intermediate',
          levelLabel: 'Modèle perso',
          goals: [state.profile.goal || 'lose'],
          equipmentType: eqType,
          equipment: eqType === 'gym' ? 'Salle de gym' : eqType === 'home_weights' ? 'Maison (haltères)' : 'Sans matériel',
          lowImpact: true,
          durationMin: Math.max(5, Number(root.querySelector('#cw-dur').value) || 30),
          kcalPerMin: 7.5,
          description: 'Modèle personnalisé sauvegardé en local.',
          exercises,
          isCustom: true
        });
        saveState();
        showToast('✅ Modèle de séance sauvegardé');
        closeModal();
        render();
      });
    }
  );
}

function openRecipeModal(recipeId) {
  const r = getAllRecipes().find((x) => x.id === recipeId);
  if (!r) return;
  const isFav = state.favoriteRecipes.includes(r.id);

  openModal(
    `
    <div class="modal-header">
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="font-size:1.8rem;">${r.emoji || '🍽️'}</span>
        <div>
          <h3 class="modal-title">${escapeHtml(r.title)}</h3>
          <div style="font-size:0.83rem; color:var(--text-muted);">${r.prepMin || 10} min • ${r.kcal} kcal • P ${r.p}g / G ${r.c}g / L ${r.f}g</div>
        </div>
      </div>
      <button class="icon-btn" type="button" id="close-modal-x">✕</button>
    </div>
    <div class="stack">
      <div>
        <h4 style="margin:0 0 8px;">Ingrédients (1 portion)</h4>
        <ul style="margin:0; padding-left:20px; display:flex; flex-direction:column; gap:4px; font-size:0.9rem;">
          ${(r.ingredients || []).map((ing) => `<li>${escapeHtml(ing)}</li>`).join('')}
        </ul>
      </div>
      ${
        r.steps?.length
          ? `<div><h4 style="margin:0 0 8px;">Préparation</h4><ol style="margin:0; padding-left:20px; display:flex; flex-direction:column; gap:6px; font-size:0.9rem;">${r.steps.map((st) => `<li>${escapeHtml(st)}</li>`).join('')}</ol></div>`
          : ''
      }
      ${r.tip ? `<div style="padding:10px 12px; border-radius:12px; background:var(--primary-soft); font-size:0.85rem;">💡 <strong>Astuce :</strong> ${escapeHtml(r.tip)}</div>` : ''}
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <select id="recipe-target-slot" style="flex:1; min-width:150px;">
          ${MEAL_SLOTS.map((s) => `<option value="${s.key}" ${s.label === r.mealType ? 'selected' : ''}>${s.icon} ${s.label}</option>`).join('')}
        </select>
        <button class="btn btn-primary" type="button" id="btn-add-recipe-to-log">+ Ajouter (${formatDateFR(selectedDate)})</button>
        <button class="btn btn-secondary btn-sm" type="button" id="btn-modal-fav">${isFav ? '❤️ Favori' : '🤍 Favori'}</button>
      </div>
    </div>
    `,
    (root) => {
      root.querySelector('#close-modal-x').addEventListener('click', closeModal);
      root.querySelector('#btn-add-recipe-to-log').addEventListener('click', () => {
        const slotKey = root.querySelector('#recipe-target-slot').value;
        const day = ensureDay(selectedDate);
        day.meals[slotKey].push({
          id: `rec_${Date.now()}`,
          name: `${r.emoji || '🍽️'} ${r.title}`,
          kcal: r.kcal,
          p: r.p,
          c: r.c,
          f: r.f,
          fiber: inferFiber(r)
        });
        saveState();
        showToast('✅ Recette ajoutée au journal !');
        closeModal();
        render();
      });
      root.querySelector('#btn-modal-fav').addEventListener('click', (e) => {
        const idx = state.favoriteRecipes.indexOf(r.id);
        if (idx >= 0) state.favoriteRecipes.splice(idx, 1);
        else state.favoriteRecipes.push(r.id);
        saveState();
        e.currentTarget.textContent = state.favoriteRecipes.includes(r.id) ? '❤️ Favori' : '🤍 Favori';
      });
    }
  );
}

function tryExecuteCoachAction(text) {
  const q = String(text || '').toLowerCase().trim();

  // 1. Log water: "ajoute 500 ml d'eau" / "j'ai bu 250 ml" / "bois 1 litre"
  const waterMlMatch = q.match(/(\d+)\s*ml/);
  const waterLMatch = q.match(/(\d+(?:[.,]\d+)?)\s*(?:l|litre)/);
  if (/(eau|bu|bois|hydrat)/.test(q) && (waterMlMatch || waterLMatch)) {
    const ml = waterMlMatch ? Number(waterMlMatch[1]) : Math.round(Number(waterLMatch[1].replace(',', '.')) * 1000);
    if (ml > 0 && ml <= 3000) {
      const day = ensureDay(selectedDate);
      day.waterMl += ml;
      saveState();
      render();
      return `💧 C’est noté ! J’ai ajouté ${ml} ml d’eau (total aujourd’hui : ${(day.waterMl / 1000).toFixed(2)} L).`;
    }
  }

  // 2. Log weight: "je pèse 78,5 kg" / "mon poids est 79 kg"
  const weightMatch = q.match(/(?:pèse|pese|poids[^0-9]*)\s*(\d+(?:[.,]\d+)?)\s*(kg|lbs)?/);
  if (weightMatch) {
    const rawVal = Number(weightMatch[1].replace(',', '.'));
    const unitUsed = weightMatch[2] || state.unit;
    const kg = unitToKg(rawVal, unitUsed);
    if (kg >= 30 && kg <= 250) {
      const existing = state.weightLog.find((w) => w.date === todayStr());
      if (existing) existing.weight = kg;
      else state.weightLog.push({ date: todayStr(), weight: kg });
      saveState();
      render();
      return `⚖️ Poids enregistré : ${formatWeight(kg, state.unit)} pour aujourd’hui ! Ta courbe et ta moyenne mobile 7 jours sont mises à jour.`;
    }
  }

  // 3. Log sleep: "j'ai dormi 8h" / "sommeil 7.5 heures"
  const sleepMatch = q.match(/(?:dormi|sommeil)[^0-9]*(\d+(?:[.,]\d+)?)\s*(?:h|heure)/);
  if (sleepMatch) {
    const hrs = Number(sleepMatch[1].replace(',', '.'));
    if (hrs >= 2 && hrs <= 14) {
      const prev = state.recoveryLog[todayStr()] || { energy: 4, soreness: 2, stress: 2 };
      state.recoveryLog[todayStr()] = { ...prev, sleepHours: hrs };
      saveState();
      render();
      const score = computeRecoveryScore(state.recoveryLog[todayStr()]);
      return `😴 Sommeil enregistré (${hrs}h) ! Ton score de récupération du jour passe à ${score}/100.`;
    }
  }

  // 4. Switch day mode: "passe lundi en salle" / "mardi à la maison"
  const dayNames = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const dayIdx = dayNames.findIndex((dn) => q.includes(dn));
  if (dayIdx >= 0 && /(salle|gym|maison)/.test(q)) {
    const mode = /(salle|gym)/.test(q) ? 'gym' : 'home';
    state.dayModeOverrides = state.dayModeOverrides || {};
    state.dayModeOverrides[dayIdx] = mode;
    saveState();
    render();
    return `✅ C’est fait ! ${dayNames[dayIdx].charAt(0).toUpperCase() + dayNames[dayIdx].slice(1)} est maintenant configuré en mode ${mode === 'gym' ? '🏋️ Salle de gym' : '🏠 Maison'}.`;
  }

  // 5. Quick log food: "j'ai mangé du poulet" / "ajoute un skyr en collation"
  if (/(mangé|mange|ajoute|log)/.test(q)) {
    const foods = getAllFoods();
    const matched = foods.find((f) => {
      const baseWord = f.name.toLowerCase().split('(')[0].trim();
      const keywords = baseWord.split(/\s+/).filter((w) => w.length >= 4);
      return keywords.some((kw) => q.includes(kw));
    });
    if (matched) {
      const slotKey = /(petit|matin)/.test(q) ? 'breakfast' : /(soir|dîner|diner)/.test(q) ? 'dinner' : /(collation|snack|goûter)/.test(q) ? 'snack' : 'lunch';
      const qtyMatch = q.match(/\b([234])\b/);
      const mult = qtyMatch ? Number(qtyMatch[1]) : 1;
      const day = ensureDay(selectedDate);
      day.meals[slotKey].push({
        id: `ai_${Date.now()}`,
        name: mult === 1 ? matched.name : `${matched.name} (${mult}x)`,
        kcal: Math.round(matched.kcal * mult),
        p: Math.round(matched.p * mult),
        c: Math.round(matched.c * mult),
        f: Math.round(matched.f * mult),
        fiber: Math.round(inferFiber(matched) * mult)
      });
      saveState();
      render();
      const slotLbl = MEAL_SLOTS.find((s) => s.key === slotKey)?.label || 'Journal';
      return `✅ Ajouté à ${slotLbl} : ${matched.name}${mult > 1 ? ` (${mult}x)` : ''} — ${Math.round(matched.kcal * mult)} kcal, ${Math.round(matched.p * mult)} g protéines !`;
    }
  }

  return null;
}

function openAICoachModal() {
  if (coachChatHistory.length === 0) {
    coachChatHistory.push({
      role: 'coach',
      text: `Salut${state.profile.name ? ` ${state.profile.name}` : ''} ⚡ Je suis ton Coach IA Leveling (100 % gratuit & hors ligne). Pose-moi une question à l’écrit ou au micro !`
    });
  }

  const getCoachCtx = () => {
    const all = getAllWorkouts();
    const schedule = buildWeeklySchedule(state.profile, all);
    const jsDay = new Date(`${todayStr()}T00:00:00`).getDay();
    const monIdx = jsDay === 0 ? 6 : jsDay - 1;
    return {
      profile: state.profile,
      totals: computeDayTotals(selectedDate),
      todayPlan: schedule[monIdx] || schedule[0],
      schedule,
      snacks: getCompatibleSnacks(state.profile),
      recipes: getCompatibleRecipes(state.profile),
      recoveryScore: computeRecoveryScore(state.recoveryLog[todayStr()]),
      exerciseHistory: state.exerciseHistory,
      unit: state.unit
    };
  };

  const renderModal = () => {
    openModal(
      `
      <div class="modal-header">
        <div>
          <h3 class="modal-title">✨ Coach IA Leveling</h3>
          <div style="font-size:0.78rem; color:var(--text-muted);">100 % gratuit • Local &amp; hors ligne • Texte &amp; Voix</div>
        </div>
        <button class="icon-btn" type="button" id="close-modal-x">✕</button>
      </div>

      <div class="chat-messages" id="coach-chat-messages">
        ${coachChatHistory
          .map((m) => `<div class="chat-bubble ${m.role}">${escapeHtml(m.text)}</div>`)
          .join('')}
      </div>

      <div class="chip-grid" style="margin:0 0 10px;">
        ${[
          'Ma séance aujourd’hui ?',
          'Mon programme de la semaine',
          'J’ai faim, quel snack ?',
          'Mes calories restantes ?',
          'Idée de dîner rapide'
        ]
          .map((q) => `<button class="chip-toggle" type="button" data-coach-quick="${escapeHtml(q)}" style="padding:5px 10px; font-size:0.78rem;">${q}</button>`)
          .join('')}
      </div>

      <form id="coach-chat-form" style="display:flex; gap:8px;">
        <button class="icon-btn" type="button" id="btn-coach-mic" title="Parler au micro">🎤</button>
        <input class="input" id="coach-chat-input" placeholder="Pose ta question sport ou nutrition..." autocomplete="off">
        <button class="btn btn-primary btn-sm" type="submit">Envoyer</button>
      </form>
      `,
      (root) => {
        const msgBox = root.querySelector('#coach-chat-messages');
        if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;
        root.querySelector('#close-modal-x').addEventListener('click', closeModal);

        const ask = (questionText, readAloud = false) => {
          const clean = String(questionText || '').trim();
          if (!clean) return;
          coachChatHistory.push({ role: 'user', text: clean });
          const actionReply = tryExecuteCoachAction(clean);
          const answer = actionReply || answerLocalCoach(clean, getCoachCtx());
          coachChatHistory.push({ role: 'coach', text: answer });
          if (readAloud) speakCoach(answer.replace(/[•⚡🌿🏋️🏠🎯✨💧⚖️😴✅]/g, ''));
          renderModal();
        };

        root.querySelector('#coach-chat-form').addEventListener('submit', (e) => {
          e.preventDefault();
          ask(root.querySelector('#coach-chat-input').value, false);
        });

        root.querySelectorAll('[data-coach-quick]').forEach((btn) => {
          btn.addEventListener('click', () => ask(btn.dataset.coachQuick, false));
        });

        root.querySelector('#btn-coach-mic').addEventListener('click', () => {
          const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!Rec) {
            showToast('Micro vocal non supporté par ce navigateur — utilise le clavier.');
            return;
          }
          const rec = new Rec();
          rec.lang = 'fr-FR';
          rec.interimResults = false;
          showToast('🎤 Écoute en cours… parle maintenant');
          rec.onresult = (ev) => {
            const spoken = ev.results?.[0]?.[0]?.transcript || '';
            if (spoken) ask(spoken, true);
          };
          rec.onerror = () => showToast('Micro indisponible ou permission refusée.');
          rec.start();
        });
      }
    );
  };

  renderModal();
}

function openInstallModal() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((res) => {
      if (res.outcome === 'accepted') showToast('🎉 Leveling installé !');
      deferredInstallPrompt = null;
    });
    return;
  }
  openModal(
    `
    <div class="modal-header">
      <h3 class="modal-title">📲 Installer Leveling gratuitement</h3>
      <button class="icon-btn" type="button" id="close-modal-x">✕</button>
    </div>
    <div class="stack" style="font-size:0.9rem;">
      <div class="list-row" style="display:block;"><strong>🍎 iPhone / iPad (Safari)</strong><div style="color:var(--text-muted); margin-top:4px;">Partager → <strong>« Sur l’écran d’accueil »</strong>.</div></div>
      <div class="list-row" style="display:block;"><strong>🤖 Android (Chrome)</strong><div style="color:var(--text-muted); margin-top:4px;">Menu <strong>⋮</strong> → <strong>« Installer l’application »</strong>.</div></div>
      <div class="list-row" style="display:block;"><strong>💻 Mac / PC (Chrome ou Edge)</strong><div style="color:var(--text-muted); margin-top:4px;">Clique sur l’icône d’installation à droite de la barre d’adresse.</div></div>
    </div>
    `,
    (root) => root.querySelector('#close-modal-x').addEventListener('click', closeModal)
  );
}

// =========================================================================
// EXPORT CSV HELPERS
// =========================================================================
function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportNutritionCSV() {
  const lines = ['Date,Repas,Aliment,Calories,Proteines_g,Glucides_g,Lipides_g,Fibres_g'];
  for (const date of Object.keys(state.days).sort()) {
    const day = state.days[date];
    for (const slot of MEAL_SLOTS) {
      for (const it of day.meals?.[slot.key] || []) {
        const safeName = `"${String(it.name || '').replace(/"/g, '""')}"`;
        lines.push(`${date},${slot.label},${safeName},${it.kcal},${it.p},${it.c},${it.f},${Math.round(it.fiber ?? inferFiber(it))}`);
      }
    }
  }
  downloadTextFile(`leveling-nutrition-${todayStr()}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
  showToast('📄 Export Nutrition CSV téléchargé');
}

function exportSportCSV() {
  const lines = ['Date,Seance,Duree_min,Calories_brulees,Volume_kg,Meilleur_1RM_kg'];
  for (const date of Object.keys(state.days).sort()) {
    for (const w of state.days[date]?.workouts || []) {
      const safeTitle = `"${String(w.title || '').replace(/"/g, '""')}"`;
      lines.push(`${date},${safeTitle},${w.durationMin},${w.kcal},${w.totalVolumeKg || 0},${w.best1RMKg || 0}`);
    }
  }
  downloadTextFile(`leveling-sport-${todayStr()}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
  showToast('📄 Export Sport CSV téléchargé');
}

// =========================================================================
// MAIN RENDER & EVENT BINDING
// =========================================================================
function render() {
  const container = document.getElementById('app-content');
  if (!container) return;

  if (currentTab === 'today') container.innerHTML = renderToday();
  else if (currentTab === 'sport') container.innerHTML = renderSport();
  else if (currentTab === 'nutrition') container.innerHTML = renderNutrition();
  else if (currentTab === 'recipes') container.innerHTML = renderRecipes();
  else if (currentTab === 'progress') container.innerHTML = renderProgress();
  else if (currentTab === 'settings') container.innerHTML = renderSettings();

  updateShellStats();
  bindViewEvents(container);
  manageFastingClock();
}

function manageFastingClock() {
  if (fastingClockInterval) {
    clearInterval(fastingClockInterval);
    fastingClockInterval = null;
  }
  if (state.fastingSession?.active && state.fastingSession?.startedAt) {
    const tick = () => {
      const clock = document.getElementById('fasting-live-clock');
      const bar = document.getElementById('fasting-live-bar');
      if (!clock) return;
      const elapsed = Date.now() - state.fastingSession.startedAt;
      clock.textContent = formatDurationHMS(elapsed);
      const proto = FASTING_PROTOCOLS[state.profile.fastingProtocol || '16_8'];
      const pct = Math.min(100, (elapsed / ((proto.fastHours || 16) * 3600000)) * 100);
      if (bar) bar.style.width = `${pct.toFixed(1)}%`;
    };
    fastingClockInterval = setInterval(tick, 1000);
  }
}

function bindViewEvents(root) {
  root.querySelector('#date-prev')?.addEventListener('click', () => {
    selectedDate = shiftDate(selectedDate, -1);
    render();
  });
  root.querySelector('#date-next')?.addEventListener('click', () => {
    selectedDate = shiftDate(selectedDate, 1);
    render();
  });

  root.querySelector('#qa-go-recovery')?.addEventListener('click', () => switchTab('progress'));
  root.querySelector('#btn-next-quote')?.addEventListener('click', () => {
    quoteOffset = (quoteOffset + 1) % MOTIVATION_QUOTES.length;
    render();
  });

  root.querySelectorAll('[data-day-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [dayIdx, mode] = btn.dataset.dayMode.split(':');
      state.dayModeOverrides = state.dayModeOverrides || {};
      state.dayModeOverrides[Number(dayIdx)] = mode;
      saveState();
      render();
    });
  });

  root.querySelectorAll('[data-water]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const day = ensureDay(selectedDate);
      day.waterMl = Math.max(0, day.waterMl + Number(btn.dataset.water));
      saveState();
      render();
    });
  });

  root.querySelectorAll('[data-launch-workout]').forEach((btn) => {
    btn.addEventListener('click', () => openWorkoutPlayerModal(btn.dataset.launchWorkout));
  });

  root.querySelectorAll('[data-del-meal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [slotKey, itemId] = btn.dataset.delMeal.split(':');
      const day = state.days[selectedDate];
      if (!day?.meals?.[slotKey]) return;
      day.meals[slotKey] = day.meals[slotKey].filter((m) => m.id !== itemId);
      saveState();
      render();
    });
  });

  root.querySelectorAll('[data-del-workout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const day = state.days[selectedDate];
      if (!day) return;
      day.workouts = day.workouts.filter((w) => w.id !== btn.dataset.delWorkout);
      saveState();
      render();
    });
  });

  // Sport filters & actions
  root.querySelectorAll('[data-sport-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sportSubTab = btn.dataset.sportSub;
      render();
    });
  });
  root.querySelector('#btn-toggle-voice-coach')?.addEventListener('click', () => {
    voiceCoachEnabled = !voiceCoachEnabled;
    showToast(voiceCoachEnabled ? '🔊 Coach vocal activé' : '🔇 Coach vocal désactivé');
    render();
  });
  root.querySelectorAll('[data-set-gym-dur]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.profile.gymDuration = Number(btn.dataset.setGymDur) || 120;
      saveState();
      showToast(`⏱️ Durée salle réglée sur ${GYM_DURATION_LABELS[state.profile.gymDuration]}`);
      render();
    });
  });

  root.querySelectorAll('[data-gym-ex-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gymExGroupFilter = btn.dataset.gymExGroup;
      render();
    });
  });

  root.querySelectorAll('[data-sport-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sportFilter = btn.dataset.sportFilter;
      render();
    });
  });
  root.querySelector('#btn-log-cardio')?.addEventListener('click', openCardioModal);
  root.querySelector('#btn-new-workout')?.addEventListener('click', openCreateWorkoutModal);
  root.querySelectorAll('[data-delete-custom-workout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.customWorkouts = state.customWorkouts.filter((w) => w.id !== btn.dataset.deleteCustomWorkout);
      saveState();
      showToast('Modèle supprimé');
      render();
    });
  });

  // Nutrition actions
  root.querySelectorAll('[data-open-food-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openFoodModal(btn.dataset.openFoodModal));
  });
  root.querySelector('#btn-create-food')?.addEventListener('click', openCreateFoodModal);

  const duplicateYesterday = (slotKeyOrNull) => {
    const yest = state.days[shiftDate(selectedDate, -1)];
    if (!yest?.meals) {
      showToast('Aucun repas enregistré la veille');
      return;
    }
    const todayObj = ensureDay(selectedDate);
    let added = 0;
    const keys = slotKeyOrNull ? [slotKeyOrNull] : MEAL_SLOTS.map((s) => s.key);
    for (const k of keys) {
      for (const it of yest.meals[k] || []) {
        todayObj.meals[k].push({ ...it, id: `dup_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` });
        added++;
      }
    }
    if (added === 0) showToast('Aucun repas à copier pour ce créneau');
    else {
      saveState();
      showToast(`📋 ${added} aliment(s) copié(s) depuis la veille`);
      render();
    }
  };
  root.querySelector('#btn-copy-yesterday-all')?.addEventListener('click', () => duplicateYesterday(null));
  root.querySelectorAll('[data-copy-yesterday-slot]').forEach((btn) => {
    btn.addEventListener('click', () => duplicateYesterday(btn.dataset.copyYesterdaySlot));
  });

  root.querySelector('#fasting-proto-select')?.addEventListener('change', (e) => {
    state.profile.fastingProtocol = e.target.value;
    if (e.target.value === 'none') state.fastingSession = { active: false, startedAt: null };
    saveState();
    render();
  });

  root.querySelector('#btn-toggle-fasting')?.addEventListener('click', () => {
    if (state.fastingSession.active) {
      state.fastingSession = { active: false, startedAt: null };
      showToast('🍽️ Jeûne terminé — bon appétit !');
    } else {
      state.fastingSession = { active: true, startedAt: Date.now() };
      showToast('⏳ Jeûne intermittent démarré');
    }
    saveState();
    render();
  });

  // Recipes, Meal Prep, Shopping List & Snacks
  root.querySelectorAll('[data-rec-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      recipesSubTab = btn.dataset.recSub;
      render();
    });
  });

  root.querySelector('#btn-regen-mealprep')?.addEventListener('click', () => {
    state.mealPrepSeed = (state.mealPrepSeed || 0) + 1;
    state.shoppingChecked = {};
    saveState();
    showToast('🔄 Nouveau Meal Prep & liste de courses générés');
    render();
  });

  root.querySelectorAll('[data-apply-prep-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.applyPrepDay);
      const plan = generateWeeklyMealPrep(state.profile, state.mealPrepSeed)[idx];
      if (!plan) return;
      const day = ensureDay(selectedDate);
      for (const s of plan.slots) {
        day.meals[s.slotKey].push({
          id: `prep_${Date.now()}_${s.slotKey}`,
          name: `${s.recipe.emoji} ${s.recipe.title}`,
          kcal: Math.round(s.recipe.kcal * plan.scale),
          p: Math.round(s.recipe.p * plan.scale),
          c: Math.round(s.recipe.c * plan.scale),
          f: Math.round(s.recipe.f * plan.scale),
          fiber: Math.round(inferFiber(s.recipe) * plan.scale)
        });
      }
      saveState();
      showToast(`✅ Repas de ${plan.dayName} ajoutés à ${formatDateFR(selectedDate)}`);
      render();
    });
  });

  root.querySelectorAll('[data-shop-toggle]').forEach((chk) => {
    chk.addEventListener('change', () => {
      state.shoppingChecked[chk.dataset.shopToggle] = chk.checked;
      saveState();
      chk.closest('.shop-item')?.classList.toggle('checked', chk.checked);
    });
  });

  root.querySelector('#btn-clear-shopping')?.addEventListener('click', () => {
    state.shoppingChecked = {};
    saveState();
    render();
  });

  root.querySelector('#btn-copy-shopping')?.addEventListener('click', () => {
    const grouped = buildShoppingList(generateWeeklyMealPrep(state.profile, state.mealPrepSeed));
    const text = Object.entries(grouped)
      .map(([cat, items]) => `${cat}\n${items.map((i) => `- ${i.label}`).join('\n')}`)
      .join('\n\n');
    navigator.clipboard?.writeText(text).then(
      () => showToast('📋 Liste de courses copiée !'),
      () => showToast('Copie non disponible sur ce navigateur')
    );
  });

  root.querySelectorAll('[data-log-snack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sn = getCompatibleSnacks(state.profile).find((x) => x.id === btn.dataset.logSnack);
      if (!sn) return;
      const day = ensureDay(selectedDate);
      day.meals.snack.push({
        id: `sn_${Date.now()}`,
        name: `${sn.emoji} ${sn.title}`,
        kcal: sn.kcal,
        p: sn.p,
        c: sn.c,
        f: sn.f,
        fiber: inferFiber(sn)
      });
      saveState();
      showToast(`🍏 ${sn.title} ajouté en Collation`);
      render();
    });
  });

  root.querySelector('#recipe-search')?.addEventListener('input', (e) => {
    recipeSearch = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const el = document.getElementById('recipe-search');
    if (el) {
      el.focus();
      el.setSelectionRange(pos, pos);
    }
  });
  root.querySelectorAll('[data-recipe-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      recipeFilter = btn.dataset.recipeFilter;
      render();
    });
  });
  root.querySelector('#btn-create-recipe')?.addEventListener('click', openCreateRecipeModal);
  root.querySelectorAll('[data-toggle-fav]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.toggleFav;
      const idx = state.favoriteRecipes.indexOf(id);
      if (idx >= 0) state.favoriteRecipes.splice(idx, 1);
      else state.favoriteRecipes.push(id);
      saveState();
      render();
    });
  });
  root.querySelectorAll('[data-open-recipe]').forEach((el) => {
    el.addEventListener('click', () => openRecipeModal(el.dataset.openRecipe));
  });

  // Progress, Biometrics & Recovery
  root.querySelector('#btn-apply-adaptive')?.addEventListener('click', (e) => {
    const newKcal = Number(e.currentTarget.dataset.newKcal);
    if (newKcal >= 1200) {
      state.profile.calorieTarget = newKcal;
      saveState();
      showToast(`🎯 Nouvel objectif appliqué : ${newKcal} kcal/j`);
      render();
    }
  });

  root.querySelector('#weight-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = root.querySelector('#weight-date').value;
    const weightKg = unitToKg(root.querySelector('#weight-val').value, state.unit);
    if (!date || !weightKg) return;
    const existing = state.weightLog.find((w) => w.date === date);
    if (existing) existing.weight = weightKg;
    else state.weightLog.push({ date, weight: weightKg });
    saveState();
    showToast(`⚖️ Poids enregistré : ${formatWeight(weightKg, state.unit)}`);
    render();
  });

  root.querySelectorAll('[data-rec-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [field, val] = btn.dataset.recPick.split(':');
      const hidden = root.querySelector(`#rec-${field}`);
      if (hidden) hidden.value = val;
      btn.parentElement.querySelectorAll('.rating-pill').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  root.querySelector('#recovery-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.recoveryLog[todayStr()] = {
      sleepHours: Number(root.querySelector('#rec-sleep').value) || 7.5,
      energy: Number(root.querySelector('#rec-energy').value) || 3,
      soreness: Number(root.querySelector('#rec-soreness').value) || 2,
      stress: Number(root.querySelector('#rec-stress').value) || 2
    };
    saveState();
    showToast('😴 Score de récupération enregistré (+15 XP)');
    render();
  });

  root.querySelector('#measurements-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.measurementsLog.push({
      date: todayStr(),
      waist: Number(root.querySelector('#m-waist').value) || null,
      chest: Number(root.querySelector('#m-chest').value) || null,
      hips: Number(root.querySelector('#m-hips').value) || null,
      arm: Number(root.querySelector('#m-arm').value) || null
    });
    saveState();
    showToast('📏 Mensurations sauvegardées');
    render();
  });

  // Settings events
  root.querySelector('#btn-rerun-onboarding')?.addEventListener('click', startOnboarding);
  root.querySelectorAll('[data-set-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.unit = btn.dataset.setUnit;
      saveState();
      showToast(`Unité passée en ${state.unit}`);
      render();
    });
  });
  root.querySelectorAll('[data-select-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.theme = btn.dataset.selectTheme;
      saveState();
      applyTheme();
      const tName = THEMES.find((x) => x.id === state.theme)?.name || state.theme;
      showToast(`🎨 Thème activé : ${tName}`);
      render();
    });
  });
  root.querySelector('#btn-open-install-settings')?.addEventListener('click', openInstallModal);
  root.querySelector('#btn-save-drive-id')?.addEventListener('click', () => {
    const cid = root.querySelector('#input-drive-client-id')?.value.trim() || '';
    state.cloudSync = { ...(state.cloudSync || {}), clientId: cid };
    saveState({ skipCloudSync: true });
    showToast(cid ? '🔑 Google Client ID enregistré' : 'Client ID effacé');
    render();
  });
  root.querySelector('#btn-drive-connect')?.addEventListener('click', () => {
    runDriveSync({ interactive: true, silent: false });
  });
  root.querySelector('#btn-drive-disconnect')?.addEventListener('click', () => {
    clearDriveToken();
    state.cloudSync = { ...(state.cloudSync || {}), enabled: false };
    saveState({ skipCloudSync: true });
    driveSyncStatusText = '';
    showToast('Google Drive déconnecté');
    render();
  });
  root.querySelector('#btn-export-json')?.addEventListener('click', () => {
    downloadTextFile(`leveling-sauvegarde-${todayStr()}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('⬇️ Base JSON exportée');
  });
  root.querySelector('#input-import-json')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      if (!imported || typeof imported !== 'object' || !imported.profile) throw new Error('Invalid');
      const def = defaultState();
      state = { ...def, ...imported, profile: { ...def.profile, ...imported.profile } };
      saveState();
      applyTheme();
      showToast('✅ Base importée avec succès !');
      render();
    } catch {
      showToast('❌ Fichier JSON invalide');
    }
    e.target.value = '';
  });
  root.querySelector('#btn-export-csv-nutrition')?.addEventListener('click', exportNutritionCSV);
  root.querySelector('#btn-export-csv-sport')?.addEventListener('click', exportSportCSV);
  root.querySelector('#btn-reset-data')?.addEventListener('click', () => {
    if (confirm('Effacer toutes les données Leveling sur cet appareil ?')) {
      state = defaultState();
      saveState();
      applyTheme();
      startOnboarding();
    }
  });

  root.querySelector('#profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile = {
      ...state.profile,
      name: root.querySelector('#prof-name').value.trim(),
      goal: root.querySelector('#prof-goal').value,
      trainingPlace: root.querySelector('#prof-place').value,
      diet: root.querySelector('#prof-diet').value,
      calorieTarget: Math.max(1100, Number(root.querySelector('#prof-kcal').value) || 1900),
      proteinTarget: Math.max(30, Number(root.querySelector('#prof-prot').value) || 130),
      carbsTarget: Math.max(20, Number(root.querySelector('#prof-carbs').value) || 180),
      fatTarget: Math.max(20, Number(root.querySelector('#prof-fat').value) || 60),
      fiberTarget: Math.max(10, Number(root.querySelector('#prof-fiber').value) || 28),
      waterTargetMl: Math.max(1200, Number(root.querySelector('#prof-water').value) || 2500)
    };
    saveState();
    showToast('✅ Profil et objectifs mis à jour');
    render();
  });
}

function init() {
  applyTheme();

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const toggleTheme = () => {
    state.theme = state.theme === 'light' ? 'energy' : 'light';
    saveState();
    applyTheme();
    if (currentTab === 'settings') render();
  };
  document.getElementById('btn-theme-desktop')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-theme-mobile')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-install-desktop')?.addEventListener('click', openInstallModal);
  document.getElementById('btn-install-mobile')?.addEventListener('click', openInstallModal);
  document.getElementById('fab-ai-coach')?.addEventListener('click', openAICoachModal);

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  window.addEventListener('online', () => {
    if (state.cloudSync?.enabled && isDriveTokenValid()) {
      runDriveSync({ interactive: false, silent: true });
    }
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  render();
  if (!state.onboardingCompleted) {
    startOnboarding();
  }
}

init();
