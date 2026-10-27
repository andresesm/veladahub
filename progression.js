(() => {
  'use strict';

  const STORAGE_KEY = 'streamhub:punchhub:progress:v2';
  const SAVE_FORMAT = 'punchhub-save';
  const VERSION = 6;
  const SAVE_INTERVAL_MS = 5000;
  const PLAYER_NAME_MAX = 25;

  const sanitizePlayerName = (value) => String(value || '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .replace(/\s+/g, ' ')
    .trimStart()
    .slice(0, PLAYER_NAME_MAX);

  const emptyFighter = () => ({
    wins: 0,
    losses: 0,
    fights: 0,
    beaten: false,
    bestKoMs: null,
    koWins: 0
  });

  const emptyData = () => ({
    format: SAVE_FORMAT,
    version: VERSION,
    profile: { name: '', gender: null, protagonistId: null },
    intro: { revision: null, completed: false },
    tutorial: { completed: false },
    unlocks: { fighters: {} },
    story: { defeated: {}, endingSeen: false },
    challengeDefeated: {},
    record: { wins: 0, losses: 0 },
    totalFights: 0,
    totalFightMs: 0,
    bestKoMs: null,
    perfectWins: 0,
    fighters: {},
    modes: {
      ibaiChallenge: {
        completed: false,
        bestTimeMs: null,
        bestStage: 0
      },
      tower: {
        bestFloor: 0
      }
    },
    updatedAt: null
  });

  function copyTruthyMap(source) {
    const out = {};
    if (!source || typeof source !== 'object') return out;
    Object.entries(source).forEach(([key, value]) => {
      if (value) out[String(key)] = true;
    });
    return out;
  }

  const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const nonNegative = (value) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
  const protagonistFor = (gender) => gender === 'male' ? 'main-male' : gender === 'female' ? 'main-female' : null;

  function assertCurrentSchema(raw) {
    if (!isRecord(raw) || raw.format !== SAVE_FORMAT || raw.version !== VERSION) {
      throw new Error('Partida incompatible. Esta fase solo admite el nuevo formato de perfil (v6).');
    }
    if (!isRecord(raw.profile) || !isRecord(raw.intro) || !isRecord(raw.record) ||
        !isRecord(raw.fighters) || !isRecord(raw.modes) || !isRecord(raw.tutorial) ||
        !isRecord(raw.unlocks) || !isRecord(raw.story)) {
      throw new Error('La partida esta incompleta.');
    }
    const p = raw.profile;
    const empty = p.name === '' && p.gender === null && p.protagonistId === null;
    const complete = typeof p.name === 'string' && Boolean(sanitizePlayerName(p.name).trim()) &&
      (p.gender === 'male' || p.gender === 'female') && p.protagonistId === protagonistFor(p.gender);
    if ((!empty && !complete) || typeof raw.intro.completed !== 'boolean' ||
        (raw.intro.revision !== null && typeof raw.intro.revision !== 'string') ||
        (raw.intro.completed && (!complete || !raw.intro.revision))) {
      throw new Error('El perfil o el estado de la introduccion no son validos.');
    }
  }

  function normalize(raw) {
    const data = emptyData();
    if (raw === null) return data;
    assertCurrentSchema(raw);

    const wins = nonNegative(raw.record?.wins);
    const losses = nonNegative(raw.record?.losses);
    data.record.wins = wins;
    data.record.losses = losses;

    data.profile = {
      name: sanitizePlayerName(raw.profile.name).trim(),
      gender: raw.profile.gender,
      protagonistId: raw.profile.protagonistId
    };
    data.intro = { revision: raw.intro.revision, completed: raw.intro.completed };

    const knownCompletedFights = wins + losses;
    const importedTotalFights = Number(raw.totalFights ?? knownCompletedFights);
    data.totalFights = Math.max(
      knownCompletedFights,
      Number.isFinite(importedTotalFights) ? importedTotalFights : knownCompletedFights
    );
    data.totalFightMs = nonNegative(raw.totalFightMs);
    data.bestKoMs = Number.isFinite(Number(raw.bestKoMs)) && Number(raw.bestKoMs) > 0
      ? Number(raw.bestKoMs)
      : null;
    data.perfectWins = nonNegative(raw.perfectWins);
    data.updatedAt = raw.updatedAt || null;

    if (raw.fighters && typeof raw.fighters === 'object') {
      Object.entries(raw.fighters).forEach(([id, value]) => {
        if (!value || typeof value !== 'object') return;
        const fighterWins = nonNegative(value.wins);
        const fighterLosses = nonNegative(value.losses);
        const knownFights = fighterWins + fighterLosses;
        const importedFights = Number(value.fights ?? knownFights);
        data.fighters[id] = {
          wins: fighterWins,
          losses: fighterLosses,
          fights: Math.max(knownFights, Number.isFinite(importedFights) ? importedFights : knownFights),
          beaten: Boolean(value.beaten || fighterWins > 0),
          bestKoMs: Number.isFinite(Number(value.bestKoMs)) && Number(value.bestKoMs) > 0
            ? Number(value.bestKoMs)
            : null,
          koWins: nonNegative(value.koWins)
        };
      });
    }

    const challenge = raw.modes?.ibaiChallenge || {};
    data.modes.ibaiChallenge.completed = Boolean(challenge.completed);
    data.modes.ibaiChallenge.bestTimeMs = Number.isFinite(Number(challenge.bestTimeMs)) && Number(challenge.bestTimeMs) > 0
      ? Number(challenge.bestTimeMs)
      : null;
    const importedChallengeStage = Number(challenge.bestStage || 0);
    data.modes.ibaiChallenge.bestStage = Math.max(
      data.modes.ibaiChallenge.completed ? 6 : 0,
      Number.isFinite(importedChallengeStage) ? Math.min(6, Math.max(0, Math.floor(importedChallengeStage))) : 0
    );

    const tower = raw.modes?.tower || {};
    data.modes.tower.bestFloor = Math.floor(nonNegative(tower.bestFloor));

    data.tutorial.completed = Boolean(
      raw.tutorial.completed
    );
    data.unlocks.fighters = copyTruthyMap(raw.unlocks.fighters);
    data.story.defeated = copyTruthyMap(raw.story.defeated);
    data.story.endingSeen = Boolean(raw.story.endingSeen);
    data.challengeDefeated = copyTruthyMap(raw.challengeDefeated);

    Object.keys(data.story.defeated).forEach((id) => { data.unlocks.fighters[id] = true; });
    Object.keys(data.challengeDefeated).forEach((id) => { data.unlocks.fighters[id] = true; });

    return data;
  }

  function load() {
    try {
      return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
    } catch (error) {
      console.warn('[progression] No se pudo leer el progreso guardado.', error);
      return emptyData();
    }
  }

  let data = load();
  let pendingFightMs = 0;
  let dirty = false;
  let lastSaveAt = performance.now();
  let storageError = null;

  function emitChanged(reason = 'update') {
    window.dispatchEvent(new CustomEvent('punchhub:progress-changed', {
      detail: { reason, snapshot: snapshot() }
    }));
  }

  function ensureFighter(id) {
    const key = String(id || 'unknown');
    if (!data.fighters[key]) data.fighters[key] = emptyFighter();
    return data.fighters[key];
  }

  function persist(reason = 'save') {
    try {
      data.version = VERSION;
      data.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      dirty = false;
      lastSaveAt = performance.now();
      storageError = null;
      emitChanged(reason);
      return true;
    } catch (error) {
      storageError = error;
      console.warn('[progression] No se pudo guardar el progreso.', error);
      return false;
    }
  }

  function flush() {
    if (pendingFightMs > 0) {
      data.totalFightMs += pendingFightMs;
      pendingFightMs = 0;
      dirty = true;
    }
    if (dirty) persist('flush');
  }

  function addFightTime(ms) {
    const safe = Math.max(0, Number(ms || 0));
    if (!safe) return;
    pendingFightMs += safe;
    dirty = true;
    if (performance.now() - lastSaveAt >= SAVE_INTERVAL_MS) flush();
  }

  function recordFightStart(fighterId = null) {
    flush();
    data.totalFights += 1;
    if (fighterId) ensureFighter(fighterId).fights += 1;
    dirty = true;
    persist('fight-start');
    return snapshot();
  }

  function recordFight({ fighterId, outcome, koMs = null, perfectWin = false }) {
    flush();
    const won = outcome === 'ko_win' || outcome === 'decision_win';
    const fighter = ensureFighter(String(fighterId || 'unknown'));

    if (won) {
      data.record.wins += 1;
      fighter.wins += 1;
      fighter.beaten = true;
      if (perfectWin) data.perfectWins += 1;
    } else {
      data.record.losses += 1;
      fighter.losses += 1;
    }

    if (outcome === 'ko_win') {
      fighter.koWins = Math.max(0, Number(fighter.koWins || 0)) + 1;
      const safeKoMs = Math.max(1, Number(koMs || 0));
      if (safeKoMs > 0) {
        fighter.bestKoMs = fighter.bestKoMs == null ? safeKoMs : Math.min(fighter.bestKoMs, safeKoMs);
        data.bestKoMs = data.bestKoMs == null ? safeKoMs : Math.min(data.bestKoMs, safeKoMs);
      }
    }

    dirty = true;
    persist('fight-finished');
    return snapshot();
  }

  function fighterProgress(id) {
    const value = data.fighters[id];
    return value ? { ...value } : emptyFighter();
  }

  function mostFoughtFighter() {
    let bestId = null;
    let bestFights = 0;
    Object.entries(data.fighters).forEach(([id, value]) => {
      const fights = Math.max(0, Number(value?.fights || 0));
      if (fights > bestFights) {
        bestId = id;
        bestFights = fights;
      }
    });
    return { id: bestId, fights: bestFights };
  }

  function completedFights() {
    return Math.max(0, Number(data.record.wins || 0)) + Math.max(0, Number(data.record.losses || 0));
  }

  function isTutorialCompleted() {
    return Boolean(data.tutorial.completed);
  }

  function completeTutorial() {
    if (data.tutorial.completed) return snapshot();
    data.tutorial.completed = true;
    dirty = true;
    persist('tutorial-completed');
    return snapshot();
  }

  function isFighterUnlocked(id) {
    return Boolean(data.unlocks.fighters[String(id || '')]);
  }

  function unlockFighter(id, reason = 'fighter-unlocked') {
    const key = String(id || '').trim();
    if (!key || data.unlocks.fighters[key]) return snapshot();
    data.unlocks.fighters[key] = true;
    dirty = true;
    persist(reason);
    return snapshot();
  }

  function recordStoryDefeat(id) {
    const key = String(id || '').trim();
    if (!key) return snapshot();
    data.story.defeated[key] = true;
    data.unlocks.fighters[key] = true;
    dirty = true;
    persist('story-fighter-defeated');
    return snapshot();
  }

  function hasStoryDefeated(id) {
    return Boolean(data.story.defeated[String(id || '')]);
  }

  function allStoryFightersDefeated(ids = []) {
    const list = Array.isArray(ids) ? ids.filter(Boolean) : [];
    return Boolean(list.length) && list.every((id) => data.story.defeated[String(id)]);
  }

  function isStoryEndingSeen() {
    return Boolean(data.story.endingSeen);
  }

  function markStoryEndingSeen() {
    if (data.story.endingSeen) return snapshot();
    data.story.endingSeen = true;
    dirty = true;
    persist('story-ending-seen');
    return snapshot();
  }

  function recordIbaiChallengeDefeat(id) {
    const key = String(id || '').trim();
    if (!key) return snapshot();
    data.challengeDefeated[key] = true;
    data.unlocks.fighters[key] = true;
    dirty = true;
    persist('ibai-fighter-defeated');
    return snapshot();
  }

  function hasIbaiChallengeDefeated(id) {
    return Boolean(data.challengeDefeated[String(id || '')]);
  }

  function hasProfile() {
    return Boolean(getPlayerName() && protagonistFor(data.profile.gender) === data.profile.protagonistId && data.profile.protagonistId);
  }

  function getProfile() {
    return { ...data.profile };
  }

  function createProfile({ name, gender } = {}) {
    const safe = sanitizePlayerName(name).trim();
    const protagonistId = protagonistFor(gender);
    if (!safe || !protagonistId || hasProfile()) return false;
    const previous = data;
    const wasDirty = dirty;
    data = { ...data, profile: { name: safe, gender, protagonistId } };
    dirty = true;
    if (persist('player-profile')) return true;
    data = previous;
    dirty = wasDirty;
    return false;
  }

  function markIntroCompleted(revision) {
    if (!hasProfile() || typeof revision !== 'string' || !revision) return false;
    if (data.intro.completed && data.intro.revision === revision) return true;
    const previous = data;
    const wasDirty = dirty;
    data = { ...data, intro: { revision, completed: true } };
    dirty = true;
    if (persist('opening-completed')) return true;
    data = previous;
    dirty = wasDirty;
    return false;
  }

  // Existing callers cannot create a partial identity or rename a saved profile.
  function setPlayerName(name) {
    return hasProfile() && sanitizePlayerName(name).trim() === getPlayerName();
  }

  function getPlayerName() {
    return String(data.profile?.name || '').trim();
  }

  function medalCount() {
    return Object.values(data.fighters).reduce((total, fighter) => total + (fighter?.beaten ? 1 : 0), 0);
  }

  function recordIbaiChallengeStage(stage) {
    const safe = Math.max(0, Math.min(6, Math.floor(Number(stage || 0))));
    if (safe <= data.modes.ibaiChallenge.bestStage) return snapshot();
    data.modes.ibaiChallenge.bestStage = safe;
    dirty = true;
    persist('ibai-challenge-stage');
    return snapshot();
  }

  function completeIbaiChallenge(timeMs) {
    const safe = Math.max(1, Number(timeMs || 0));
    if (!safe) return snapshot();
    const challenge = data.modes.ibaiChallenge;
    challenge.completed = true;
    challenge.bestStage = 6;
    challenge.bestTimeMs = challenge.bestTimeMs == null ? safe : Math.min(challenge.bestTimeMs, safe);
    dirty = true;
    persist('ibai-challenge-complete');
    return snapshot();
  }

  function recordTowerFloor(defeatedCount) {
    const safe = Math.max(0, Math.floor(Number(defeatedCount || 0)));
    if (safe <= data.modes.tower.bestFloor) return snapshot();
    data.modes.tower.bestFloor = safe;
    dirty = true;
    persist('tower-progress');
    return snapshot();
  }

  function snapshot() {
    const fighters = {};
    Object.entries(data.fighters).forEach(([id, value]) => {
      fighters[id] = { ...value, koWins: Math.max(0, Number(value?.koWins || 0)) };
    });
    return {
      format: SAVE_FORMAT,
      version: VERSION,
      profile: { ...data.profile },
      intro: { ...data.intro },
      tutorial: { completed: Boolean(data.tutorial.completed) },
      unlocks: { fighters: { ...data.unlocks.fighters } },
      story: {
        defeated: { ...data.story.defeated },
        endingSeen: Boolean(data.story.endingSeen)
      },
      challengeDefeated: { ...data.challengeDefeated },
      record: { ...data.record },
      totalFights: data.totalFights,
      totalFightMs: data.totalFightMs + pendingFightMs,
      bestKoMs: data.bestKoMs,
      perfectWins: data.perfectWins,
      fighters,
      modes: {
        ibaiChallenge: { ...data.modes.ibaiChallenge },
        tower: { ...data.modes.tower }
      },
      updatedAt: data.updatedAt
    };
  }

  function exportSaveText() {
    flush();
    return JSON.stringify(snapshot(), null, 2);
  }

  function importSave(raw) {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    assertCurrentSchema(parsed);
    const imported = normalize(parsed);
    const previous = data;
    const previousPending = pendingFightMs;
    const wasDirty = dirty;
    data = imported;
    pendingFightMs = 0;
    dirty = true;
    if (!persist('import')) {
      data = previous;
      pendingFightMs = previousPending;
      dirty = wasDirty;
      throw new Error('No se pudo guardar la partida importada en este navegador.');
    }
    return snapshot();
  }

  function resetSave() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      storageError = error;
      console.warn('[progression] No se pudo borrar el progreso.', error);
      return false;
    }
    pendingFightMs = 0;
    dirty = false;
    storageError = null;
    data = emptyData();
    emitChanged('reset');
    return snapshot();
  }

  window.PUNCHHUB_PROGRESS = Object.freeze({
    storageKey: STORAGE_KEY,
    schemaVersion: VERSION,
    saveFormat: SAVE_FORMAT,
    hasProfile,
    getProfile,
    createProfile,
    markIntroCompleted,
    getStorageError: () => storageError ? String(storageError.message || storageError) : null,
    playerNameMax: PLAYER_NAME_MAX,
    sanitizePlayerName,
    addFightTime,
    recordFightStart,
    recordFight,
    fighterProgress,
    mostFoughtFighter,
    completedFights,
    isTutorialCompleted,
    completeTutorial,
    isFighterUnlocked,
    unlockFighter,
    recordStoryDefeat,
    hasStoryDefeated,
    allStoryFightersDefeated,
    isStoryEndingSeen,
    markStoryEndingSeen,
    recordIbaiChallengeDefeat,
    hasIbaiChallengeDefeated,
    setPlayerName,
    getPlayerName,
    medalCount,
    recordIbaiChallengeStage,
    completeIbaiChallenge,
    recordTowerFloor,
    snapshot,
    exportSaveText,
    importSave,
    resetSave,
    flush
  });

  window.addEventListener('beforeunload', flush);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
})();
