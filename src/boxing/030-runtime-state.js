  function resetRunMode(type = 'quickplay') {
    runMode.type = type;
    runMode.challengeIndex = 0;
    runMode.towerFloor = 1;
    runMode.defeated = 0;
    runMode.elapsedFightMs = 0;
    runMode.difficultyMultiplier = 1;
    runMode.finished = false;
  }

  function currentTowerStackCount() {
    if (runMode.type !== 'tower') return 0;
    const maxStacks = Math.max(0, Math.floor(Number(modeConfig.tower?.maxStacks ?? 7)));
    return Math.min(maxStacks, Math.max(0, Math.floor(Number(runMode.towerFloor || 1)) - 1));
  }

  function currentModeDifficultyMultiplier() {
    if (runMode.type === 'tower') {
      const step = Math.max(0, Number(modeConfig.tower?.opponentDifficultyStep ?? 0.015));
      return 1 + currentTowerStackCount() * step;
    }
    return Math.max(1, Number(runMode.difficultyMultiplier || 1));
  }

  function currentTowerPlayerDamageMultiplier() {
    if (runMode.type !== 'tower') return 1;
    const step = Math.max(0, Number(modeConfig.tower?.playerDamageStep ?? 0.03));
    return 1 + currentTowerStackCount() * step;
  }

  function fighterDamageTakenMultiplier(fighter = fighterProfile()) {
    const value = Number(fighter?.damageTaken ?? 1);
    return Number.isFinite(value) && value > 0 ? value : 1;
  }

  function randomTowerFighterId() {
    if (!FIGHTER_ORDER.length) return null;
    return FIGHTER_ORDER[Math.floor(Math.random() * FIGHTER_ORDER.length)];
  }

  const configuredInitialFighterIndex = Math.max(0, FIGHTER_ORDER.indexOf(String(introConfig.opponentId || '')));
  let selectedFighterIndex = configuredInitialFighterIndex;
  let activeFighter = FIGHTERS[FIGHTER_ORDER[selectedFighterIndex]];
  let activeOpponentSprites = Object.create(null);
  const fighterAssetCache = new Map();
  const imageAssetCache = new Map();
  const W = gameConfig.canvasWidth;
  const H = gameConfig.canvasHeight;
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const images = {};
  const audio = {};
  const selectAudioCache = new Map();
  let activeSelectAudio = null;
  const keys = new Set();
  const coarsePointerQuery = window.matchMedia?.('(pointer: coarse)');
  const touchPoints = Number(navigator.maxTouchPoints || 0);
  const mobileLike = Boolean((coarsePointerQuery?.matches || touchPoints > 0) && Math.min(screen.width || innerWidth, screen.height || innerHeight) <= 1024);
  const standaloneMode = Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches || navigator.standalone === true);
  const mobilePointerState = new Map();
  let mobileSessionStarted = standaloneMode;
  let mobileRuntimePhase = null;
  let wakeLockSentinel = null;
  let wakeLockPending = false;
  const MOBILE_UI_SETTINGS_KEY = 'streamhub:punchhub:mobile-ui:v1';
  const mobileUiSettings = {
    controlsScale: 1,
    controlsOpacity: 0.68,
    hudScale: 1,
    vibration: true
  };
  const floaters = [];

  let lastTime = performance.now();
  let animationClock = 0;
  let crowdClock = 0;
  let screenShake = 0;
  let playerFlash = 0;
  let opponentFlash = 0;
  let muted = false;
  let assetsReady = false;
  let pausedPhase = null;
  let introRunToken = 0;
  let introVideoBlobUrl = '';
  let introVideoReady = false;
  let introSubtitleRaf = 0;
  let introSubtitleKey = '';
  let introSkipResolve = null;
  let introSkipHoldRaf = 0;
  let introSkipHoldStartedAt = 0;
  let introSkipHolding = false;
  let introSkipHoldSource = '';
  let quickplayPreviewTimer = 0;
  let quickplayPreviewToken = 0;
  let quickplayGridBuilt = false;
  let quickplayCursorIndex = selectedFighterIndex;
  let medalsPreviewTimer = 0;
  let medalsPreviewToken = 0;
  let medalsGridBuilt = false;
  let medalsCursorIndex = selectedFighterIndex;
  let medalsSelectedIndex = selectedFighterIndex;
  let statisticsPreviewTimer = 0;
  let statisticsPreviewToken = 0;
  let crowdDuckFactor = 1;
  let crowdDuckToken = 0;
  const volumeLevels = { music: 0.50, crowd: 0.80, sfx: 0.80 };
  const crowdBaseGain = clamp(Number(CONFIG.audioMix?.crowdBaseGain ?? 0.75), 0, 1);

  const startupByteProgress = {
    estimates: new Map(),
    loaded: new Set(),
    loadedBytes: 0,
    totalBytes: 0,
    active: false
  };

