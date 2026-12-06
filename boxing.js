(() => {
  'use strict';

  const CONFIG = window.STREAMHUB_BOXING_CONFIG;
  if (!CONFIG) throw new Error('Falta STREAMHUB_BOXING_CONFIG.');

  const canvas = document.getElementById('boxingCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const dom = {
    gameCard: document.getElementById('gameCard'),
    gameMenu: document.getElementById('gameMenu'),
    menuLogo: document.getElementById('menuLogo'),
    mobilePlayGate: document.getElementById('mobilePlayGate'),
    mobilePlayGateTitle: document.getElementById('mobilePlayGateTitle'),
    mobilePlayGateCopy: document.getElementById('mobilePlayGateCopy'),
    mobileRotateIcon: document.getElementById('mobileRotateIcon'),
    mobileFullscreenButton: document.getElementById('mobileFullscreenButton'),
    mobileIgnoreButton: document.getElementById('mobileIgnoreButton'),
    mobileControls: document.getElementById('mobileControls'),
    mainMenuPanel: document.getElementById('mainMenuPanel'),
    playModeMenuPanel: document.getElementById('playModeMenuPanel'),
    optionsMenuPanel: document.getElementById('optionsMenuPanel'),
    optionsDesktopPanel: document.getElementById('optionsDesktopPanel'),
    mobileOptionsRoot: document.getElementById('mobileOptionsRoot'),
    mobileOptionsGameButton: document.getElementById('mobileOptionsGameButton'),
    mobileOptionsSoundButton: document.getElementById('mobileOptionsSoundButton'),
    mobileOptionsBackButton: document.getElementById('mobileOptionsBackButton'),
    mobileOptionsGamePanel: document.getElementById('mobileOptionsGamePanel'),
    mobileOptionsSoundPanel: document.getElementById('mobileOptionsSoundPanel'),
    mobileGameBackButton: document.getElementById('mobileGameBackButton'),
    mobileSoundBackButton: document.getElementById('mobileSoundBackButton'),
    mobileControlSizeInput: document.getElementById('mobileControlSizeInput'),
    mobileControlSizeValue: document.getElementById('mobileControlSizeValue'),
    mobileControlOpacityInput: document.getElementById('mobileControlOpacityInput'),
    mobileControlOpacityValue: document.getElementById('mobileControlOpacityValue'),
    mobileHudSizeInput: document.getElementById('mobileHudSizeInput'),
    mobileHudSizeValue: document.getElementById('mobileHudSizeValue'),
    mobileVibrationInput: document.getElementById('mobileVibrationInput'),
    mobileVibrationValue: document.getElementById('mobileVibrationValue'),
    pauseDesktopOptionsPanel: document.getElementById('pauseDesktopOptionsPanel'),
    pauseMobileOptionsRoot: document.getElementById('pauseMobileOptionsRoot'),
    pauseMobileGameButton: document.getElementById('pauseMobileGameButton'),
    pauseMobileSoundButton: document.getElementById('pauseMobileSoundButton'),
    pauseMobileOptionsBackButton: document.getElementById('pauseMobileOptionsBackButton'),
    pauseMobileGamePanel: document.getElementById('pauseMobileGamePanel'),
    pauseMobileSoundPanel: document.getElementById('pauseMobileSoundPanel'),
    pauseMobileGameBackButton: document.getElementById('pauseMobileGameBackButton'),
    pauseMobileSoundBackButton: document.getElementById('pauseMobileSoundBackButton'),
    pauseMobileControlSizeInput: document.getElementById('pauseMobileControlSizeInput'),
    pauseMobileControlSizeValue: document.getElementById('pauseMobileControlSizeValue'),
    pauseMobileControlOpacityInput: document.getElementById('pauseMobileControlOpacityInput'),
    pauseMobileControlOpacityValue: document.getElementById('pauseMobileControlOpacityValue'),
    pauseMobileHudSizeInput: document.getElementById('pauseMobileHudSizeInput'),
    pauseMobileHudSizeValue: document.getElementById('pauseMobileHudSizeValue'),
    pauseMobileVibrationInput: document.getElementById('pauseMobileVibrationInput'),
    pauseMobileVibrationValue: document.getElementById('pauseMobileVibrationValue'),
    menuPlayButton: document.getElementById('menuPlayButton'),
    menuHistoryButton: document.getElementById('menuHistoryButton'),
    menuTutorialRow: document.getElementById('menuTutorialRow'),
    menuTutorialButton: document.getElementById('menuTutorialButton'),
    menuQuickplayButton: document.getElementById('menuQuickplayButton'),
    menuIbaiChallengeButton: document.getElementById('menuIbaiChallengeButton'),
    menuIbaiChallengeHelpBubble: document.getElementById('menuIbaiChallengeHelpBubble'),
    menuTowerButton: document.getElementById('menuTowerButton'),
    menuTowerHelpBubble: document.getElementById('menuTowerHelpBubble'),
    playModeBackButton: document.getElementById('playModeBackButton'),
    historyMenuPanel: document.getElementById("historyMenuPanel"),
    historyMosaic: document.getElementById("historyMosaic"),
    historyRoute: document.getElementById("historyRoute"),
    historyBackButton: document.getElementById("historyBackButton"),
    historyPlayerPortrait: document.getElementById("historyPlayerPortrait"),
    historyOpponentPortrait: document.getElementById("historyOpponentPortrait"),
    historyPlayerLabel: document.getElementById("historyPlayerLabel"),
    historyOpponentLabel: document.getElementById("historyOpponentLabel"),
    historyStageText: document.getElementById("historyStageText"),
    historyFighterName: document.getElementById("historyFighterName"),
    historyDifficulty: document.getElementById("historyDifficulty"),
    historyRecord: document.getElementById("historyRecord"),
    historyBestKo: document.getElementById("historyBestKo"),
    historyKoCount: document.getElementById("historyKoCount"),
    historyStatus: document.getElementById("historyStatus"),
    historyStartButton: document.getElementById("historyStartButton"),
    quickplayMenuPanel: document.getElementById('quickplayMenuPanel'),
    quickplayMosaic: document.getElementById('quickplayMosaic'),
    quickplayGrid: document.getElementById('quickplayGrid'),
    quickplayPreview: document.getElementById('quickplayPreview'),
    quickplayPreviewLockMessage: document.getElementById("quickplayPreviewLockMessage"),
    quickplayFighterName: document.getElementById('quickplayFighterName'),
    quickplayDifficulty: document.getElementById('quickplayDifficulty'),
    quickplayStartButton: document.getElementById('quickplayStartButton'),
    quickplayBackButton: document.getElementById('quickplayBackButton'),
    menuMedalsButton: document.getElementById('menuMedalsButton'),
    menuStatisticsButton: document.getElementById('menuStatisticsButton'),
    medalsMenuPanel: document.getElementById('medalsMenuPanel'),
    medalsMosaic: document.getElementById('medalsMosaic'),
    medalsGrid: document.getElementById('medalsGrid'),
    medalsPreview: document.getElementById('medalsPreview'),
    medalsFighterName: document.getElementById('medalsFighterName'),
    medalsDifficulty: document.getElementById('medalsDifficulty'),
    medalsStatusStamp: document.getElementById('medalsStatusStamp'),
    medalsCollectionText: document.getElementById('medalsCollectionText'),
    medalsBackButton: document.getElementById('medalsBackButton'),
    medalsFighterRecord: document.getElementById('medalsFighterRecord'),
    statisticsMenuPanel: document.getElementById('statisticsMenuPanel'),
    statisticsList: document.getElementById('statisticsList'),
    statisticsScrollUp: document.getElementById('statisticsScrollUp'),
    statisticsScrollDown: document.getElementById('statisticsScrollDown'),
    statisticsMosaic: document.getElementById('statisticsMosaic'),
    statisticsBackButton: document.getElementById('statisticsBackButton'),
    statisticsRecord: document.getElementById('statisticsRecord'),
    statisticsBestKoRow: document.getElementById('statisticsBestKoRow'),
    statisticsBestKo: document.getElementById('statisticsBestKo'),
    statisticsFightCount: document.getElementById('statisticsFightCount'),
    statisticsPerfectWins: document.getElementById('statisticsPerfectWins'),
    statisticsMedals: document.getElementById('statisticsMedals'),
    statisticsMostFought: document.getElementById('statisticsMostFought'),
    statisticsChallenge: document.getElementById('statisticsChallenge'),
    statisticsTower: document.getElementById('statisticsTower'),
    statisticsPlayerName: document.getElementById('statisticsPlayerName'),
    statisticsPlayerPreview: document.getElementById('statisticsPlayerPreview'),
    statisticsEditNameButton: document.getElementById('statisticsEditNameButton'),
    exportSaveButton: document.getElementById('exportSaveButton'),
    importSaveButton: document.getElementById('importSaveButton'),
    importSaveInput: document.getElementById('importSaveInput'),
    deleteSaveButton: document.getElementById('deleteSaveButton'),
    deleteSaveMenuPanel: document.getElementById('deleteSaveMenuPanel'),
    deleteSaveMosaic: document.getElementById('deleteSaveMosaic'),
    deleteSaveCopy: document.getElementById('deleteSaveCopy'),
    deleteSaveConfirmButton: document.getElementById('deleteSaveConfirmButton'),
    deleteSaveCancelButton: document.getElementById('deleteSaveCancelButton'),
    statisticsSaveStatus: document.getElementById('statisticsSaveStatus'),
    nameEditMenuPanel: document.getElementById('nameEditMenuPanel'),
    nameEditMosaic: document.getElementById('nameEditMosaic'),
    statisticsNameInput: document.getElementById('statisticsNameInput'),
    statisticsNameConfirmButton: document.getElementById('statisticsNameConfirmButton'),
    fighterCardButton: document.getElementById('fighterCardButton'),
    menuOptionsButton: document.getElementById('menuOptionsButton'),
    menuOptionsBackButton: document.getElementById('menuOptionsBackButton'),
    menuInfoButton: document.getElementById('menuInfoButton'),
    informationMenuPanel: document.getElementById('informationMenuPanel'),
    infoBackButton: document.getElementById('infoBackButton'),
    infoCreditsButton: document.getElementById('infoCreditsButton'),
    infoLogo: document.getElementById('infoLogo'),
    creditsSequence: document.getElementById('creditsSequence'),
    creditsMenuBackground: document.getElementById('creditsMenuBackground'),
    creditsVideo: document.getElementById('creditsVideo'),
    creditsRoll: document.getElementById('creditsRoll'),
    creditsRollContent: document.getElementById('creditsRollContent'),
    creditsCloseButton: document.getElementById('creditsCloseButton'),
    tutorialUi: document.getElementById('tutorialUi'),
    tutorialSpeaker: document.getElementById('tutorialSpeaker'),
    tutorialSpeechText: document.getElementById('tutorialSpeechText'),
    tutorialProgress: document.getElementById('tutorialProgress'),
    tutorialActions: document.getElementById('tutorialActions'),
    tutorialNextButton: document.getElementById('tutorialNextButton'),
    tutorialPracticeAgainButton: document.getElementById('tutorialPracticeAgainButton'),
    tutorialFightButton: document.getElementById('tutorialFightButton'),
    menuReturnButton: document.getElementById('menuReturnButton'),
    startupOverlay: document.getElementById('startupOverlay'),
    startupProfileForm: document.getElementById('startupProfileForm'),
    startupProfileControls: document.getElementById('startupProfileControls'),
    startupStoryVideoLayer: document.getElementById('startupStoryVideoLayer'),
    startupStoryVideo: null, // Legacy video node; ambient startup now uses PNG frames.
    startupStoryBackdropImage: document.getElementById('startupStoryBackdropImage'),
    startupGenderMale: document.getElementById('startupGenderMale'),
    startupGenderFemale: document.getElementById('startupGenderFemale'),
    startupProfileError: document.getElementById('startupProfileError'),
    startupNoticeHint: document.getElementById('startupNoticeHint'),
    startupFullscreenHint: document.getElementById('startupFullscreenHint'),
    startupStoryStage: document.getElementById('startupStoryStage'),
    startupStoryScroll: document.getElementById('startupStoryScroll'),
    startupStoryText: document.getElementById('startupStoryText'),
    startupStoryError: document.getElementById('startupStoryError'),
    startupStoryHint: document.getElementById('startupStoryHint'),
    startupLoadingStage: document.getElementById('startupLoadingStage'),
    startupLoadingLabel: document.getElementById('startupLoadingLabel'),
    startupProgressBar: document.getElementById('startupProgressBar'),
    startupProgressText: document.getElementById('startupProgressText'),
    startupProgressSize: document.getElementById('startupProgressSize'),
    startupIOSAudioStage: document.getElementById('startupIOSAudioStage'),
    startupIOSAudioImage: document.getElementById('startupIOSAudioImage'),
    startupNoticeStage: document.getElementById('startupNoticeStage'),
    startupNameStage: document.getElementById('startupNameStage'),
    startupNameInput: document.getElementById('startupNameInput'),
    startupNameConfirmButton: document.getElementById('startupNameConfirmButton'),
    startupFullscreenStage: document.getElementById('startupFullscreenStage'),
    startupFullscreenImage: document.getElementById('startupFullscreenImage'),
    startupPresentStage: document.getElementById('startupPresentStage'),
    startupPresentLogo: document.getElementById('startupPresentLogo'),
    introSequence: document.getElementById('introSequence'),
    introVideo: document.getElementById('introVideo'),
    introSubtitles: document.getElementById('introSubtitles'),
    introSubtitleText: document.getElementById('introSubtitleText'),
    introSkipButton: document.getElementById('introSkipButton'),
    introWhiteout: document.querySelector('#introSequence .intro-whiteout'),
    pauseMenu: document.getElementById('pauseMenu'),
    pauseMainPanel: document.getElementById('pauseMainPanel'),
    pauseOptionsPanel: document.getElementById('pauseOptionsPanel'),
    pauseResumeButton: document.getElementById('pauseResumeButton'),
    pauseOptionsButton: document.getElementById('pauseOptionsButton'),
    pauseMenuButton: document.getElementById('pauseMenuButton'),
    pauseOptionsBackButton: document.getElementById('pauseOptionsBackButton'),
    pauseMenuConfirmPanel: document.getElementById('pauseMenuConfirmPanel'),
    pauseMenuConfirmButton: document.getElementById('pauseMenuConfirmButton'),
    pauseMenuCancelButton: document.getElementById('pauseMenuCancelButton'),
    overlay: document.getElementById('overlay'),
    overlayKicker: document.getElementById('overlayKicker'),
    overlayTitle: document.getElementById('overlayTitle'),
    overlayText: document.getElementById('overlayText'),
    overlayStats: document.getElementById('overlayStats'),
    startButton: document.getElementById('startButton'),
    playerHpBar: document.getElementById('playerHpBar'),
    opponentHpBar: document.getElementById('opponentHpBar'),
    playerHpText: document.getElementById('playerHpText'),
    playerNameText: document.getElementById('playerNameText'),
    opponentHpText: document.getElementById('opponentHpText'),
    opponentNameText: document.getElementById('opponentNameText'),
    opponentHudPortrait: document.getElementById('opponentHudPortrait'),
    staminaMeter: document.getElementById('staminaMeter'),
    staminaFill: document.getElementById('staminaFill'),
    staminaLabel: document.getElementById('staminaLabel'),
    roundText: document.getElementById('roundText'),
    timerText: document.getElementById('timerText'),
    fightStatus: document.getElementById('fightStatus'),
    comboBadge: document.getElementById('comboBadge')
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => min + Math.random() * (max - min);
  const approach = (value, target, maxDelta) => {
    if (value < target) return Math.min(value + maxDelta, target);
    if (value > target) return Math.max(value - maxDelta, target);
    return value;
  };

  const gameConfig = CONFIG.game;
  const introConfig = CONFIG.intro || {};
  const startupConfig = CONFIG.startup || {};
  const creditsConfig = CONFIG.credits || {};
  const audioRuntimeConfig = CONFIG.audioRuntime || {};
  const quickplayConfig = CONFIG.quickplay || {};
  const modeConfig = CONFIG.modes || {};
  const progression = window.PUNCHHUB_PROGRESS || null;

  const IBAI_CHALLENGE_ORDER = Array.isArray(modeConfig.ibaiChallenge?.order)
    ? modeConfig.ibaiChallenge.order.filter(Boolean)
    : ['ibai1', 'ibai2', 'ibai3', 'ibai4', 'ibai5', 'ibai6'];

  const runMode = {
    type: 'quickplay',
    challengeIndex: 0,
    towerFloor: 1,
    defeated: 0,
    elapsedFightMs: 0,
    difficultyMultiplier: 1,
    finished: false
  };


  // Roster jugable. El gameplay y la dificultad viven aqui; el manifest JSON de
  // cada personaje solo describe que sprites existen y donde estan.
  // size es un multiplicador visual del rival: 1 = normal, 1.15 = 15% mas alto,
  // 0.90 = 10% mas pequeno. Se mantiene anclado al suelo al escalar.
  // canon: true => se desbloquea en Partida Rapida solo al derrotarlo en Historia.
  // canon: false => se usa `unlock` (always, ibai-challenge, etc.).
const FIGHTERS = Object.freeze({

  carola: Object.freeze({
    id: 'carola',
    canon: false,
    unlock: Object.freeze({ type: 'always' }),
    name: 'Carola',
    stars: 1,
    manifest: 'assets/sprites/fighters/carola/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/carola/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/carola/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/carola/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/carola/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/Carola.mp3',
    selectVolume: 0.60,
    size: 0.98,
    damageTaken: 1.00,
    skills: Object.freeze(['technician']),
    stats: Object.freeze({
      power: 1.15,
      speed: 0.85,
      pressure: 1.00,
      defense: 1.15,
      reaction: 1.10,
      stamina: 1.00
    })
  }),

  westcol: Object.freeze({
    id: 'westcol',
    canon: true,
    unlock: Object.freeze({ type: 'always' }),
    name: 'Westcol',
    stars: 1.5,
    manifest: 'assets/sprites/fighters/westcol/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/westcol/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/westcol/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/westcol/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/westcol/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/westcol.mp3',
    selectVolume: 1.00,
    size: 0.85,
    damageTaken: 1.00,
    skills: Object.freeze(['faker', 'combo']),
    stats: Object.freeze({
      power: 0.75,
      speed: 0.90,
      pressure: 1.25,
      defense: 0.60,
      reaction: 1.45,
      stamina: 1.00
    })
  }),

  viruzz: Object.freeze({
    id: 'viruzz',
    canon: true,
    unlock: Object.freeze({ type: 'always' }),
    name: 'Viruzz',
    stars: 3,
    manifest: 'assets/sprites/fighters/viruzz/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/viruzz/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/viruzz/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/viruzz/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/viruzz/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/viruzz.mp3',
    selectVolume: 0.60,
    size: 1.10,
    damageTaken: 1.00,
    skills: Object.freeze(['combo', 'technician']),
    stats: Object.freeze({
      power: 1.10,
      speed: 1.20,
      pressure: 0.85,
      defense: 0.75,
      reaction: 1.10,
      stamina: 1.00
    })
  }),

  jagger: Object.freeze({
    id: 'jagger',
    canon: true,
    unlock: Object.freeze({ type: 'always' }),
    name: 'Mr. Jagger',
    stars: 3,
    manifest: 'assets/sprites/fighters/jagger/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/jagger/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/jagger/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/jagger/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/jagger/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/Mr. Jagger.mp3',
    selectVolume: 0.60,
    size: 1.20,
    damageTaken: 1.00,
    skills: Object.freeze(['super-punch', 'combo']),
    stats: Object.freeze({
      power: 1.15,
      speed: 0.85,
      pressure: 1.15,
      defense: 1.00,
      reaction: 0.75,
      stamina: 1.00
    })
  }),

  faceless: Object.freeze({
    id: 'faceless',
    canon: false,
    unlock: Object.freeze({ type: 'always' }),
    name: 'Faceless',
    stars: 1,
    manifest: 'assets/sprites/fighters/faceless/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/faceless/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/faceless/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/faceless/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/faceless/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/faceless.mp3',
    selectVolume: 0.60,
    size: 1,
    damageTaken: 1.00,
    skills: Object.freeze(['faker', 'quick-feet']),
    stats: Object.freeze({
      power: 1.00,
      speed: 1.00,
      pressure: 1.00,
      defense: 1.00,
      reaction: 1.00,
      stamina: 1.00
    })
  }),

  ishowspeed: Object.freeze({
    id: 'ishowspeed',
    canon: true,
    unlock: Object.freeze({ type: 'always' }),
    name: 'IShowSpeed',
    stars: 4,
    manifest: 'assets/sprites/fighters/ishowspeed/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/ishowspeed/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/ishowspeed/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/ishowspeed/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/ishowspeed/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/ishowspeed.mp3',
    selectVolume: 0.60,
    size: 1.07,
    damageTaken: 1.00,
    skills: Object.freeze(['quick-feet', 'combo']),
    stats: Object.freeze({
      power: 0.75,
      speed: 1.40,
      pressure: 1.35,
      defense: 0.70,
      reaction: 1.30,
      stamina: 1.00
    })
  }),

  misho: Object.freeze({
    id: 'misho',
    canon: true,
    unlock: Object.freeze({ type: 'always' }),
    name: 'Misho Amoli',
    stars: 4.5,
    manifest: 'assets/sprites/fighters/misho/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/misho/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/misho/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/misho/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/misho/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/misho-amoli.mp3',
    selectVolume: 0.60,
    size: 1.25,
    damageTaken: 1.00,
    skills: Object.freeze(['super-punch', 'technician']),
    stats: Object.freeze({
      power: 1.25,
      speed: 0.75,
      pressure: 0.85,
      defense: 1.25,
      reaction: 1.15,
      stamina: 1.05
    })
  }),

  ibai1: Object.freeze({
    id: 'ibai1',
    canon: false,
    unlock: Object.freeze({ type: 'ibai-challenge', stage: 1, requirement: 'defeat' }),
    name: 'Gigante noble',
    stars: 3,
    manifest: 'assets/sprites/fighters/IBAI/1-Gigante-noble/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/gigante noble.mp3',
    selectVolume: 0.60,
    size: 1.05,
    damageTaken: 1.00,
    skills: Object.freeze(['super-punch', 'technician']),
    stats: Object.freeze({
      power: 1.30,
      speed: 0.50,
      pressure: 0.65,
      defense: 1.30,
      reaction: 0.75,
      stamina: 1.00
    })
  }),

  ibai2: Object.freeze({
    id: 'ibai2',
    canon: false,
    unlock: Object.freeze({ type: 'ibai-challenge', stage: 2, requirement: 'defeat' }),
    name: 'Velada Ibai',
    stars: 3.5,
    manifest: 'assets/sprites/fighters/IBAI/2-Velada-Ibai/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/IBAI/2-Velada-Ibai/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/IBAI/2-Velada-Ibai/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/IBAI/2-Velada-Ibai/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/IBAI/2-Velada-Ibai/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/Velada ibai.mp3',
    selectVolume: 0.60,
    size: 1.05,
    damageTaken: 1.00,
    skills: Object.freeze(['technician', 'combo']),
    stats: Object.freeze({
      power: 1.05,
      speed: 0.90,
      pressure: 1.10,
      defense: 1.10,
      reaction: 0.95,
      stamina: 1.00
    })
  }),

  ibai3: Object.freeze({
    id: 'ibai3',
    canon: false,
    unlock: Object.freeze({ type: 'ibai-challenge', stage: 3, requirement: 'defeat' }),
    name: 'Ibai',
    stars: 4,
    manifest: 'assets/sprites/fighters/IBAI/3-Ibai/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/IBAI/3-Ibai/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/IBAI/3-Ibai/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/IBAI/3-Ibai/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/IBAI/3-Ibai/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/ibai.mp3',
    selectVolume: 0.60,
    size: 1.05,
    damageTaken: 1.00,
    skills: Object.freeze(['faker', 'technician']),
    stats: Object.freeze({
      power: 1.15,
      speed: 1.05,
      pressure: 1.00,
      defense: 1.15,
      reaction: 1.15,
      stamina: 1.00
    })
  }),

  ibai4: Object.freeze({
    id: 'ibai4',
    canon: false,
    unlock: Object.freeze({ type: 'ibai-challenge', stage: 4, requirement: 'defeat' }),
    name: 'Ibai flaco',
    stars: 1.5,
    manifest: 'assets/sprites/fighters/IBAI/4-Ibai-flaco/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/IBAI/4-Ibai-flaco/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/IBAI/4-Ibai-flaco/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/IBAI/4-Ibai-flaco/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/IBAI/4-Ibai-flaco/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/Ibai flaco.mp3',
    selectVolume: 0.60,
    size: 1.05,
    damageTaken: 1.00,
    skills: Object.freeze(['quick-feet', 'technician']),
    stats: Object.freeze({
      power: 0.80,
      speed: 1.10,
      pressure: 1.05,
      defense: 1.00,
      reaction: 1.15,
      stamina: 1.00
    })
  }),

  ibai5: Object.freeze({
    id: 'ibai5',
    canon: false,
    unlock: Object.freeze({ type: 'ibai-challenge', stage: 5, requirement: 'defeat' }),
    name: 'Ibai SSJ',
    stars: 1,
    manifest: 'assets/sprites/fighters/IBAI/5-Ibai-SSJ/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/IBAI/5-Ibai-SSJ/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/IBAI/5-Ibai-SSJ/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/IBAI/5-Ibai-SSJ/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/IBAI/5-Ibai-SSJ/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/ibai ssj.mp3',
    selectVolume: 0.60,
    size: 1.05,
    damageTaken: 1.00,
    skills: Object.freeze(['quick-feet', 'combo', 'faker']),
    stats: Object.freeze({
      power: 0.65,
      speed: 1.20,
      pressure: 1.15,
      defense: 1.00,
      reaction: 1.40,
      stamina: 1.00
    })
  }),

  ibai6: Object.freeze({
    id: 'ibai6',
    canon: false,
    unlock: Object.freeze({ type: 'ibai-challenge', stage: 6, requirement: 'defeat' }),
    name: 'Ibai SSJG',
    stars: 0.5,
    manifest: 'assets/sprites/fighters/IBAI/6-Ibai-SSJG/manifest.json',
    portraits: Object.freeze({
      selectLarge: 'assets/sprites/fighters/IBAI/6-Ibai-SSJG/portraits/select-large/01.png',
      hudSmall: 'assets/sprites/fighters/IBAI/6-Ibai-SSJG/portraits/hud-small/01.png',
      badgeWin: 'assets/sprites/fighters/IBAI/6-Ibai-SSJG/portraits/badge-win/01.png',
      badgeLose: 'assets/sprites/fighters/IBAI/6-Ibai-SSJG/portraits/badge-lose/01.png'
    }),
    selectAudio: 'assets/audio/select/ibai ssjg.mp3',
    selectVolume: 0.60,
    size: 1.05,
    damageTaken: 1.00,
    skills: Object.freeze(['super-punch', 'quick-feet', 'combo']),
    stats: Object.freeze({
      power: 0.25,
      speed: 1.75,
      pressure: 1.60,
      defense: 1.60,
      reaction: 1.40,
      stamina: 1.00
    })
  })

});

  // Personaje exclusivo del tutorial. No forma parte del roster normal,
  // Medallas, Historia, Ibai Challenge ni Torre Infinita.
  const TRAINER_ID = 'trainer';
  const TRAINER_PROFILE = Object.freeze({
    id: TRAINER_ID,
    name: 'Tony Burda',
    canon: false,
    unlock: Object.freeze({ type: 'tutorial-only' }),
    manifest: 'assets/sprites/trainer/manifest.json',
    size: 1.00,
    damageTaken: 1.00,
    skills: Object.freeze([]),
    stats: Object.freeze({
      power: 0.70,
      speed: 0.75,
      pressure: 0.60,
      defense: 0.70,
      reaction: 0.75,
      stamina: 1.00
    })
  });

  const FIGHTER_ORDER = Object.keys(FIGHTERS);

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

  function freshStats() {
    return {
      punchesThrown: 0,
      punchesLanded: 0,
      playerDamage: 0,
      opponentHits: 0,
      opponentDamage: 0,
      dodges: 0,
      counters: 0,
      blocked: 0,
      playerBlocks: 0,
      opponentBlocks: 0,
      opponentDodges: 0,
      opponentCounters: 0,
      maxCombo: 0
    };
  }

  function estimatedAssetBytes(path) {
    const clean = String(path || '').toLowerCase().split('?')[0];
    if (clean.includes('/select/') && clean.endsWith('.mp3')) return 180 * 1024;
    if (clean.endsWith('.mp4')) return 14 * 1024 * 1024;
    if (clean.endsWith('.aac')) return clean.includes('crowd') ? 3 * 1024 * 1024 : 2.2 * 1024 * 1024;
    if (clean.endsWith('.mp3')) return 140 * 1024;
    if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 420 * 1024;
    if (clean.endsWith('.webp')) return 220 * 1024;
    if (clean.endsWith('.png')) return 165 * 1024;
    if (clean.endsWith('.json')) return 8 * 1024;
    if (clean.startsWith('font:')) return 70 * 1024;
    return 64 * 1024;
  }

  function resetStartupByteProgress() {
    startupByteProgress.estimates.clear();
    startupByteProgress.loaded.clear();
    startupByteProgress.loadedBytes = 0;
    startupByteProgress.totalBytes = 0;
    startupByteProgress.active = true;
  }

  function registerStartupAsset(path, estimate = null) {
    if (!startupByteProgress.active || !path || startupByteProgress.estimates.has(path)) return;
    const bytes = Math.max(0, Number(estimate ?? estimatedAssetBytes(path)) || 0);
    startupByteProgress.estimates.set(path, bytes);
    startupByteProgress.totalBytes += bytes;
  }

  function performanceBytesFor(path) {
    if (!path || !performance?.getEntriesByName) return 0;
    try {
      const absolute = new URL(path, document.baseURI).href;
      const entries = performance.getEntriesByName(absolute);
      const entry = entries[entries.length - 1];
      if (!entry) return 0;
      return Math.max(0, Number(entry.encodedBodySize || entry.decodedBodySize || entry.transferSize || 0));
    } catch (_) {
      return 0;
    }
  }

  function markStartupAssetLoaded(path, explicitBytes = null) {
    if (!startupByteProgress.active || !path || startupByteProgress.loaded.has(path)) return;
    registerStartupAsset(path);
    const estimated = Number(startupByteProgress.estimates.get(path) || 0);
    const actual = Math.max(0, Number(explicitBytes || performanceBytesFor(path) || estimated));
    startupByteProgress.loaded.add(path);
    startupByteProgress.loadedBytes += actual;
    startupByteProgress.totalBytes += actual - estimated;
  }

  function formatMegabytes(bytes) {
    return `${(Math.max(0, Number(bytes || 0)) / (1024 * 1024)).toFixed(2)} MB`;
  }

  function updateStartupSizeText() {
    if (!dom.startupProgressSize) return;
    const loaded = startupByteProgress.loadedBytes;
    const total = Math.max(loaded, startupByteProgress.totalBytes);
    dom.startupProgressSize.textContent = total > 0
      ? `${formatMegabytes(loaded)} / ${formatMegabytes(total)}`
      : '0.00 MB / CALCULANDO...';
  }


  const commentators = ['Ibai', 'Luzu', 'Reven'];
  const commentaryLines = {
    playerMiss: [
      'Se ha quedado corto y {opponent} ni se ha inmutado.',
      'No ha encontrado la distancia contra {opponent}.',
      'Ese puño se ha ido al aire delante de {opponent}.'
    ],
    opponentBlock: [
      '{opponent} lo ha leído y se cubre muy bien.',
      'Buena guardia de {opponent}, no ha entrado limpio.',
      '{opponent} ha cerrado la defensa justo a tiempo.'
    ],
    counter: [
      '¡Ha cazado a {opponent} justo cuando iba a atacar!',
      '¡Contra perfecta sobre {opponent}, lo ha cortado en seco!',
      '¡Qué timing, ha entrado exactamente en la carga de {opponent}!'
    ],
    playerJab: [
      'Buen jab, ha entrado limpísimo sobre {opponent}.',
      'Ese jab ha pasado directo por la guardia de {opponent}.',
      'Muy rápido ahí, {opponent} no lo ha visto venir.'
    ],
    playerHard: [
      '¡Increíble derechazo que le ha pegado a {opponent}!',
      '¡Qué mano sobre {opponent}, ha sonado durísimo!',
      '¡Ese golpe ha entrado con toda la potencia contra {opponent}!'
    ],
    opponentChargeBody: [
      'Ojo, que {opponent} está cargando al cuerpo.',
      '{opponent} se prepara abajo, cuidado con ese golpe.',
      '{opponent} está buscando el cuerpo, hay que reaccionar.'
    ],
    opponentCharge: [
      'Ojo, que {opponent} está preparando la mano.',
      'Viene golpe de {opponent}, se nota la carga.',
      'Atención, que {opponent} está preparando el ataque.'
    ],
    playerBlock: [
      'Buena defensa ante {opponent}, ha absorbido casi todo.',
      'Se ha cubierto bien y reduce muchísimo el golpe de {opponent}.',
      'Bloqueo sólido, la mano de {opponent} no entra limpia.'
    ],
    opponentHit: [
      'Ojo, {opponent} ha conectado una mano clara.',
      '{opponent} le ha encontrado con ese golpe.',
      'Ha entrado el golpe de {opponent}, cuidado.'
    ],
    dodge: [
      '¡Qué buena esquiva, ha hecho fallar a {opponent}!',
      'Se ha salido justo a tiempo del golpe de {opponent}.',
      'Muy buena lectura, la mano de {opponent} pasa de largo.'
    ]
  };

  const state = {
    phase: 'menu',
    round: 1,
    roundTime: gameConfig.roundSeconds,
    phaseTime: 0,
    playerHealth: gameConfig.maxHealth,
    opponentHealth: gameConfig.maxHealth,
    result: null,
    roundClapperPlayed: false,
    halfHealthShoutPlayed: false,
    fightActiveMs: 0,
    player: {
      x: gameConfig.playerInitialX ?? 427,
      y: (gameConfig.camera?.playerGroundY || 466) - (gameConfig.spriteRender?.playerHeight || 174),
      stamina: gameConfig.staminaMax,
      action: null,
      hitTimer: 0,
      hitKind: null,
      hitVariant: 0,
      lastMoveX: 0,
      moveHoldTime: 0,
      blocking: false,
      sideSwitchCooldown: 0,
      lastMoveInput: 0,
      blockCooldown: 0,
      blockHoldTime: 0,
      attackCooldown: { left: 0, right: 0 }
    },
    opponent: {
      x: gameConfig.opponentInitialX ?? 421,
      y: (gameConfig.camera?.opponentGroundY || 378) - (gameConfig.spriteRender?.opponentHeight || 224),
      state: 'idle',
      stateTimer: 0,
      cooldown: 1.2,
      attack: null,
      guardAfterHit: 0,
      hitDuration: 0,
      round3Frenzy: false,
      moveDirection: 0,
      blockVariant: 0,
      hitVariant: 0,
      loseVariant: 0,
      victoryVariant: 0,
      cornerSitVariant: 0,
      activeSkills: new Set(),
      skillCooldowns: Object.create(null),
      superPunchesUsed: 0,
      comboQueue: [],
      quickFeetTimer: 0,
      fakerElapsed: 0,
      fakerDuration: 0,
      fakerStrikeAt: 0,
      fakerPulseTimer: 0,
      counterAfterGuard: false,
      evadeDirection: 0,
      tactic: 'balanced',
      tacticTimer: 0,
      actionStamina: 4,
      actionStaminaMax: 4,
      staminaResting: false
    },
    referee: {
      x: gameConfig.referee.xMin,
      groundY: gameConfig.referee.groundYMin,
      targetX: gameConfig.referee.xMax,
      targetGroundY: gameConfig.referee.groundYMax,
      moveTimer: 0,
      moving: true,
      fightTimer: 0,
      reaction: null,
      reactionTimer: 0,
      ambientTimer: 2.2
    },
    stats: freshStats()
  };

  // PunchHUB native player-combo system.
  // The combo recognises two valid patterns after the first clean hit:
  //   1) jab chain: J-J-J-J...
  //   2) alternating: J-K-J-K... (or the mirrored K-J-K-J...)
  // Any hit that violates the active pattern breaks that chain completely.
  const playerComboConfig = Object.freeze({
    windowSeconds: Math.max(0.1, Number(gameConfig.playerCombo?.windowSeconds ?? (Number(gameConfig.staminaRechargeSeconds || 2) + 0.5))),
    minimumVisibleCombo: Math.max(2, Math.floor(Number(gameConfig.playerCombo?.minimumVisibleCombo ?? 2))),
    damageBonusPerStep: clamp(Number(gameConfig.playerCombo?.damageBonusPerStep ?? 0.01), 0, 0.10),
    maxDamageBonus: clamp(Number(gameConfig.playerCombo?.maxDamageBonus ?? 0.10), 0, 0.30)
  });

  const playerComboState = {
    count: 0,
    maxCombo: 0,
    lastAttack: null,
    pattern: null,
    timeRemaining: 0
  };

  function playerComboEnabled() {
    // Tutorial is intentionally excluded from both gameplay bonus and visual UI.
    return runMode.type !== 'tutorial' && !tutorialIsActive?.();
  }

  function playerComboDamageMultiplier(count = playerComboState.count) {
    const steps = Math.max(0, Math.floor(Number(count) || 0) - 1);
    const bonus = Math.min(
      playerComboConfig.maxDamageBonus,
      steps * playerComboConfig.damageBonusPerStep
    );
    return 1 + bonus;
  }

  function playerComboSnapshot() {
    return Object.freeze({
      count: playerComboState.count,
      maxCombo: playerComboState.maxCombo,
      lastAttack: playerComboState.lastAttack,
      pattern: playerComboState.pattern,
      timeRemaining: playerComboState.timeRemaining,
      visible: playerComboEnabled() && playerComboState.count >= playerComboConfig.minimumVisibleCombo,
      damageMultiplier: playerComboEnabled() ? playerComboDamageMultiplier() : 1
    });
  }

  function renderPlayerComboBadge(pulse = false) {
    if (!dom.comboBadge) return;
    const snapshot = playerComboSnapshot();
    const visible = snapshot.visible && state.phase === 'fighting';
    dom.comboBadge.hidden = !visible;
    dom.comboBadge.classList.toggle('is-visible', visible);
    if (!visible) {
      dom.comboBadge.textContent = '';
      dom.comboBadge.classList.remove('is-pulse');
      return;
    }
    dom.comboBadge.textContent = `x${snapshot.count} COMBO`;
    if (pulse) {
      dom.comboBadge.classList.remove('is-pulse');
      void dom.comboBadge.offsetWidth;
      dom.comboBadge.classList.add('is-pulse');
    }
  }

  function playerComboStartFromHit(type) {
    playerComboState.count = 1;
    playerComboState.lastAttack = type;
    playerComboState.pattern = 'pending';
    playerComboState.timeRemaining = playerComboConfig.windowSeconds;
  }

  function playerComboBreak(reason = 'manual') {
    // maxCombo intentionally survives normal breaks until a completely new fight.
    playerComboState.count = 0;
    playerComboState.lastAttack = null;
    playerComboState.pattern = null;
    playerComboState.timeRemaining = 0;
    renderPlayerComboBadge(false);
    return playerComboSnapshot();
  }

  function playerComboResetFight() {
    playerComboState.count = 0;
    playerComboState.maxCombo = 0;
    playerComboState.lastAttack = null;
    playerComboState.pattern = null;
    playerComboState.timeRemaining = 0;
    if (state?.stats) state.stats.maxCombo = 0;
    renderPlayerComboBadge(false);
    return playerComboSnapshot();
  }

  function playerComboRegisterHit(attackType) {
    if (!playerComboEnabled()) return playerComboSnapshot();
    const type = String(attackType || '');
    if (type !== 'left' && type !== 'right') return playerComboSnapshot();

    let advanced = false;
    const chainActive = playerComboState.count > 0 && playerComboState.timeRemaining > 0;

    if (!chainActive) {
      playerComboStartFromHit(type);
    } else if (playerComboState.pattern === 'pending') {
      if (playerComboState.lastAttack === 'left' && type === 'left') {
        // J-J chooses the unlimited jab-chain pattern.
        playerComboState.pattern = 'jab-chain';
        playerComboState.count += 1;
        advanced = true;
      } else if (playerComboState.lastAttack !== type) {
        // J-K (or K-J) chooses the alternating pattern.
        playerComboState.pattern = 'alternating';
        playerComboState.count += 1;
        advanced = true;
      } else {
        // K-K is not a supported pattern.
        return playerComboBreak('invalid-pattern');
      }
    } else if (playerComboState.pattern === 'jab-chain') {
      if (type === 'left') {
        playerComboState.count += 1;
        advanced = true;
      } else {
        // A K breaks an established J-J-J... chain completely.
        return playerComboBreak('pattern-change');
      }
    } else if (playerComboState.pattern === 'alternating') {
      if (playerComboState.lastAttack !== type) {
        playerComboState.count += 1;
        advanced = true;
      } else {
        // Repeating either attack breaks an alternating chain completely.
        return playerComboBreak('repeated-alternating-hit');
      }
    } else {
      playerComboStartFromHit(type);
    }

    playerComboState.lastAttack = type;
    playerComboState.timeRemaining = playerComboConfig.windowSeconds;
    playerComboState.maxCombo = Math.max(playerComboState.maxCombo, playerComboState.count);
    if (state?.stats) state.stats.maxCombo = Math.max(Number(state.stats.maxCombo || 0), playerComboState.maxCombo);
    renderPlayerComboBadge(advanced && playerComboState.count >= playerComboConfig.minimumVisibleCombo);
    return playerComboSnapshot();
  }

  function updatePlayerCombo(dt) {
    if (!playerComboEnabled()) {
      if (playerComboState.count > 0) playerComboBreak('disabled-mode');
      else renderPlayerComboBadge(false);
      return;
    }
    if (state.phase !== 'fighting' || playerComboState.timeRemaining <= 0) return;
    playerComboState.timeRemaining = Math.max(0, playerComboState.timeRemaining - Math.max(0, Number(dt) || 0));
    if (playerComboState.timeRemaining <= 0 && playerComboState.count > 0) {
      playerComboBreak('timeout');
    }
  }
  function loadImage(path) {
    if (imageAssetCache.has(path)) return imageAssetCache.get(path);
    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`No se pudo cargar ${path}`));
      img.src = path;
    });
    imageAssetCache.set(path, promise);
    return promise;
  }

  async function fetchFighterManifest(fighter) {
    if (!fighter?.manifest) throw new Error('El personaje no tiene manifest JSON.');
    registerStartupAsset(fighter.manifest);
    const response = await fetch(fighter.manifest, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`No se pudo cargar ${fighter.manifest} (HTTP ${response.status}).`);
    const text = await response.text();
    const bytes = window.TextEncoder ? new TextEncoder().encode(text).byteLength : text.length;
    markStartupAssetLoaded(fighter.manifest, bytes);
    return JSON.parse(text);
  }

  function collectImageEntries() {
    const people = CONFIG.images.people || [];
    return [
      ['people1', people[0]],
      ['people2', people[1]],
      ['people3', people[2]],
      ['ring', CONFIG.images.ring],
      ['playerIdle1', CONFIG.images.player.idle[0]],
      ['playerIdle2', CONFIG.images.player.idle[1]],
      ['playerIdle3', CONFIG.images.player.idle[2]],
      ['playerIdle4', CONFIG.images.player.idle[3]],
      ['playerDodgeLeft', CONFIG.images.player.dodgeLeft],
      ['playerDodgeRight', CONFIG.images.player.dodgeRight],
      ['playerWalkLeft', CONFIG.images.player.walkLeft],
      ['playerWalkRight', CONFIG.images.player.walkRight],
      ['playerBlock', CONFIG.images.player.block],
      ['playerBlockHit', CONFIG.images.player.blockHit],
      ['playerHit1', CONFIG.images.player.hit[0]],
      ['playerHit2', CONFIG.images.player.hit[1]],
      ['playerJab1', CONFIG.images.player.jab[0]],
      ['playerJab2', CONFIG.images.player.jab[1]],
      ['playerHard1', CONFIG.images.player.hard[0]],
      ['playerHard2', CONFIG.images.player.hard[1]]
    ];
  }


  function fighterProfile() {
    return activeFighter || FIGHTERS[FIGHTER_ORDER[0]];
  }

  function fighterSizeMultiplier(fighter = fighterProfile()) {
    const value = Number(fighter?.size ?? 1);
    return Number.isFinite(value) && value > 0 ? value : 1;
  }

  function opponentRenderHeight(fighter = fighterProfile()) {
    const baseHeight = Number(gameConfig.spriteRender?.opponentHeight || 246);
    return baseHeight * fighterSizeMultiplier(fighter);
  }

  function spriteFrameCellHeightRatio(image) {
    const ratio = Number(image?.__spriteMeta?.cellHeightRatio ?? 1);
    return Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  }

  function spriteFrameVisualScale(image, fighter = null) {
    const fighterScale = fighter ? fighterSizeMultiplier(fighter) : 1;
    return fighterScale * spriteFrameCellHeightRatio(image);
  }

  function spriteTargetHeightForCell(image, cellHeight) {
    return Number(cellHeight || 0) * spriteFrameCellHeightRatio(image);
  }

  function resolveManifestAssetPath(manifestPath, assetPath) {
    const clean = String(assetPath || '').trim();
    if (!clean) return '';
    if (/^(?:https?:|data:|blob:|\/)/i.test(clean)) return clean;
    const base = String(manifestPath || '').split('?')[0].replace(/[^/]*$/, '');
    return `${base}${clean}`;
  }

  async function loadFighterAssets(fighter, suppliedManifest = null, onSpriteLoaded = null) {
    if (!fighter?.manifest) throw new Error('El personaje no tiene manifest JSON.');
    if (fighterAssetCache.has(fighter.id)) return fighterAssetCache.get(fighter.id);

    const manifest = suppliedManifest || await fetchFighterManifest(fighter);
    const source = manifest?.sprites || {};
    const spriteMeta = manifest?.spriteMeta || {};
    const categories = [
      'idle', 'block', 'moveLeft', 'moveRight', 'charge',
      'attack', 'hit', 'lose', 'victory', 'cornerSit',
      'trainerIdle', 'trainerBlink', 'trainerCommenting',
      'trainerNod', 'trainerArmsCrossed', 'trainerPointing'
    ];
    const required = ['idle', 'block', 'charge', 'attack', 'hit'];
    const loadedSprites = Object.create(null);

    for (const category of categories) {
      const raw = Array.isArray(source[category]) ? source[category] : [];
      const entries = raw.map((entry) => {
        const manifestPath = typeof entry === 'string' ? entry : String(entry?.src || entry?.path || '');
        if (!manifestPath) return null;
        const path = resolveManifestAssetPath(fighter.manifest, manifestPath);
        const meta = (typeof entry === 'object' && entry?.meta) || spriteMeta[manifestPath] || null;
        return path ? { path, manifestPath, meta } : null;
      }).filter(Boolean);
      if (required.includes(category) && !entries.length) {
        throw new Error(`El manifest de ${fighter.name} no contiene sprites obligatorios para ${category}.`);
      }
      loadedSprites[category] = await Promise.all(entries.map(async ({ path, manifestPath, meta }) => {
        const image = await loadImage(path);
        if (meta && typeof meta === 'object') {
          image.__spriteMeta = Object.freeze({ ...meta, manifestPath });
        }
        if (onSpriteLoaded) onSpriteLoaded(path);
        return image;
      }));
    }

    const bundle = { manifest, sprites: loadedSprites };
    fighterAssetCache.set(fighter.id, bundle);
    return bundle;
  }

  async function activateFighter(fighter) {
    const bundle = await loadFighterAssets(fighter);
    activeFighter = fighter;
    activeOpponentSprites = bundle.sprites;
    syncSelectedOpponentUi();
    return bundle;
  }


  function collectOptionalImageEntries() {
    const referee = CONFIG.images.referee || {};
    return [
      ['refereeWalk', referee.walk],
      ['refereeStand', referee.stand],
      ['refereeThree', referee.three],
      ['refereeTwo', referee.two],
      ['refereeOne', referee.one],
      ['refereeFight', referee.fight],
      ['refereeSerious', referee.serious],
      ['refereeBrows', referee.brows],
      ['refereeAlert', referee.alert],
      ['refereeBlink', referee.blink],
      ['refereeCrossarms', referee.crossarms],
      ['refereeHappy', referee.happy],
      ['refereeHappyMax', referee.happyMax],
      ['refereeSurprise', referee.surprise],
      ['refereeSurpriseMax', referee.surpriseMax]
    ].filter(([, path]) => Boolean(path));
  }

  const IOS_AUDIO_NOTICE_KEY = 'streamhub-ios-audio-notice-v1';
  const decodedAudioBuffers = new Map();
  const audioDecodeFallbackPaths = new Set();
  const audioPreloadPromises = new Map();
  let audioContext = null;
  const audioBuses = Object.create(null);
  let introVideoAudioSource = null;
  let introVideoAudioGain = null;
  let audioUnlockHandlersInstalled = false;

  // Phase 3-4: player protagonists are independent from the opponent roster.
  // The profile created during startup stores one of these stable IDs.
  const playerProtagonistConfig = CONFIG.playerProtagonists || {};
  const PLAYER_PROTAGONISTS = Object.freeze(Object.fromEntries(
    Object.entries(playerProtagonistConfig).map(([id, raw]) => [id, Object.freeze({
      id,
      manifest: raw?.manifest || '',
      portraits: Object.freeze({ ...(raw?.portraits || {}) }),
      renderScaleByCategory: Object.freeze({ ...(raw?.renderScaleByCategory || {}) })
    })])
  ));

  const PLAYER_PROTAGONIST_SPRITE_CATEGORIES = Object.freeze([
    'idle', 'frontIdle', 'attackLight', 'attackHeavy', 'block', 'blockHit',
    'dodgeLeft', 'dodgeRight', 'hit', 'moveLeft', 'moveRight',
    'lose', 'victory', 'beltIdle', 'beltShoulder01', 'beltShoulder02',
    'beltShoulderIdle', 'beltShoulderRise', 'beltVictoryRaise'
  ]);
  const PLAYER_PROTAGONIST_REQUIRED_CATEGORIES = Object.freeze([
    'idle', 'frontIdle', 'attackLight', 'attackHeavy', 'block', 'dodgeLeft',
    'dodgeRight', 'hit', 'moveLeft', 'moveRight', 'lose', 'victory'
  ]);
  const PLAYER_PROTAGONIST_ANIMATION_MODES = Object.freeze(['loop', 'random', 'sequence']);
  const PLAYER_PROTAGONIST_DEFAULT_ANIMATION_MODES = Object.freeze({
    idle: 'loop',
    frontIdle: 'loop',
    moveLeft: 'loop',
    moveRight: 'loop',
    attackLight: 'random',
    attackHeavy: 'random',
    block: 'sequence',
    blockHit: 'random',
    dodgeLeft: 'sequence',
    dodgeRight: 'sequence',
    hit: 'random',
    lose: 'sequence',
    victory: 'sequence',
    beltVictoryRaise: 'sequence',
    beltShoulder01: 'sequence',
    beltShoulder02: 'sequence',
    beltIdle: 'sequence',
    beltShoulderIdle: 'sequence',
    beltShoulderRise: 'sequence'
  });

  const playerProtagonistAssetCache = new Map();
  const playerProtagonistPortraitCache = new Map();
  let activePlayerProtagonist = null;
  let activePlayerSprites = Object.create(null);
  let activePlayerAnimationModes = Object.create(null);

  function playerProtagonistById(id) {
    return PLAYER_PROTAGONISTS[String(id || '')] || null;
  }

  function selectedPlayerProtagonist() {
    const id = progression?.getProfile?.().protagonistId;
    return playerProtagonistById(id);
  }

  function playerProtagonistsForStartup() {
    const selected = selectedPlayerProtagonist();
    if (selected) return [selected];
    return Object.values(PLAYER_PROTAGONISTS);
  }

  async function fetchPlayerProtagonistManifest(profile) {
    if (!profile?.manifest) throw new Error('El protagonista no tiene manifest JSON.');
    registerStartupAsset(profile.manifest);
    const response = await fetch(profile.manifest, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`No se pudo cargar ${profile.manifest} (HTTP ${response.status}).`);
    const text = await response.text();
    const bytes = window.TextEncoder ? new TextEncoder().encode(text).byteLength : text.length;
    markStartupAssetLoaded(profile.manifest, bytes);
    const manifest = JSON.parse(text);
    if (manifest?.id && manifest.id !== profile.id) {
      throw new Error(`El manifest ${profile.manifest} declara ${manifest.id}, se esperaba ${profile.id}.`);
    }
    return manifest;
  }

  function playerProtagonistSpriteDiscoverySpec(raw) {
    if (!raw || Array.isArray(raw) || typeof raw !== 'object' || raw.discoverFrames !== true) return null;
    const directory = String(raw.directory || '').replace(/^\/+|\/+$/g, '');
    if (!directory) return null;
    const start = Math.max(0, Math.floor(Number(raw.start ?? 1) || 1));
    const pad = Math.max(1, Math.min(6, Math.floor(Number(raw.pad ?? 2) || 2)));
    const maxFrames = Math.max(1, Math.min(256, Math.floor(Number(raw.maxFrames ?? 64) || 64)));
    const rawExtension = String(raw.extension || '.png').trim() || '.png';
    const extension = rawExtension.startsWith('.') ? rawExtension : `.${rawExtension}`;
    return Object.freeze({ directory, start, pad, maxFrames, extension });
  }

  function playerProtagonistSpriteSpecHasFrames(raw) {
    return (Array.isArray(raw) && raw.length > 0) || Boolean(playerProtagonistSpriteDiscoverySpec(raw));
  }

  function playerProtagonistAssetPaths(profile, manifest) {
    if (!profile || !manifest) return [];
    const source = manifest.sprites || {};
    const spritePaths = PLAYER_PROTAGONIST_SPRITE_CATEGORIES.flatMap((category) => {
      const entries = Array.isArray(source[category]) ? source[category] : [];
      return entries.map((entry) => {
        const raw = typeof entry === 'string' ? entry : String(entry?.src || entry?.path || '');
        return resolveManifestAssetPath(profile.manifest, raw);
      }).filter(Boolean);
    });
    // Discovered folders (currently front-idle) are registered while probing the
    // contiguous numbered frames, because their real frame count belongs to the
    // asset pack and is deliberately not hard-coded in JS.
    const portraitPaths = Object.values(profile.portraits || {}).filter(Boolean);
    return [...new Set([...spritePaths, ...portraitPaths])];
  }

  function normalizePlayerProtagonistAnimationModes(manifest) {
    const declared = manifest?.animationModes || {};
    const modes = Object.create(null);
    for (const category of PLAYER_PROTAGONIST_SPRITE_CATEGORIES) {
      const raw = String(declared[category] || PLAYER_PROTAGONIST_DEFAULT_ANIMATION_MODES[category] || 'sequence').toLowerCase();
      if (!PLAYER_PROTAGONIST_ANIMATION_MODES.includes(raw)) {
        throw new Error(`Modo de animacion invalido para ${manifest?.id || 'protagonista'}:${category}: ${raw}.`);
      }
      modes[category] = raw;
    }
    return Object.freeze(modes);
  }

  function playerProtagonistAnimationMode(category) {
    return activePlayerAnimationModes?.[category]
      || PLAYER_PROTAGONIST_DEFAULT_ANIMATION_MODES[category]
      || 'sequence';
  }

  function playerProtagonistRandomFrameIndex(category) {
    const frames = (activePlayerSprites?.[category] || []).filter(Boolean);
    if (frames.length <= 1) return 0;
    return Math.floor(Math.random() * frames.length);
  }

  function median(values) {
    const sorted = values.filter((value) => Number.isFinite(value) && value > 0).sort((a, b) => a - b);
    if (!sorted.length) return 1;
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  }

  function annotatePlayerProtagonistFrames(sprites, profile) {
    const idleHeights = (sprites.idle || []).map((image) => Number(image?.naturalHeight || image?.height || 0));
    const referenceHeight = Math.max(1, median(idleHeights));
    Object.entries(sprites).forEach(([category, frames]) => {
      const sourceScale = clamp(Number(profile?.renderScaleByCategory?.[category] ?? 1), 0.35, 1.25);
      (frames || []).forEach((image, index) => {
        if (!image) return;
        const naturalHeight = Math.max(1, Number(image.naturalHeight || image.height || referenceHeight));
        // First normalize inconsistent source pixel density per pose family; only
        // then preserve the natural frame height. This keeps standing poses at
        // one body scale while crouched/kneeling frames remain genuinely shorter.
        const heightRatio = clamp((naturalHeight / referenceHeight) * sourceScale, 0.38, 1.35);
        image.__playerProtagonistMeta = Object.freeze({
          protagonistId: profile.id,
          category,
          index,
          referenceHeight,
          naturalHeight,
          sourceScale,
          heightRatio
        });
      });
    });
  }

  async function loadDiscoveredPlayerProtagonistFrames(profile, category, rawSpec) {
    const spec = playerProtagonistSpriteDiscoverySpec(rawSpec);
    if (!spec) return [];

    const frames = [];
    for (let offset = 0; offset < spec.maxFrames; offset += 1) {
      const frameNumber = spec.start + offset;
      const fileName = `${String(frameNumber).padStart(spec.pad, '0')}${spec.extension}`;
      const manifestPath = `${spec.directory}/${fileName}`;
      const path = resolveManifestAssetPath(profile.manifest, manifestPath);
      if (!path) break;
      try {
        // Probe first with fetch so the normal contiguous terminator does not assign
        // a missing filename to an <img>. Browsers otherwise print a noisy 404 such
        // as front-idle/04.png even though the missing frame only means "end".
        const response = await fetch(path, { cache: 'force-cache' });
        if (!response.ok) {
          if (!frames.length) {
            throw new Error(`No se pudo cargar ${profile.id}:${category} desde ${manifestPath} (HTTP ${response.status}).`);
          }
          break;
        }
        // The fetch above validates the contiguous frame without assigning a missing
        // filename to an <img>. Load the confirmed path itself afterwards so image.src
        // stays reusable by other UI <img> elements (Statistics copies frame.src).
        const image = await loadImage(path);
        registerStartupAsset(path);
        markStartupAssetLoaded(path);
        frames.push(image);
      } catch (error) {
        if (!frames.length) {
          throw new Error(`No se pudo cargar ${profile.id}:${category} desde ${manifestPath}.`);
        }
        break;
      }
    }

    if (!frames.length) throw new Error(`No se encontraron frames para ${profile.id}:${category}.`);
    return frames;
  }

  async function loadPlayerProtagonistAssets(profile, suppliedManifest = null, onAssetLoaded = null) {
    if (!profile?.id || !profile?.manifest) throw new Error('Perfil de protagonista incompleto.');
    if (playerProtagonistAssetCache.has(profile.id)) return playerProtagonistAssetCache.get(profile.id);

    const manifest = suppliedManifest || await fetchPlayerProtagonistManifest(profile);
    const source = manifest?.sprites || {};
    const sprites = Object.create(null);

    for (const category of PLAYER_PROTAGONIST_SPRITE_CATEGORIES) {
      const raw = source[category];
      if (PLAYER_PROTAGONIST_REQUIRED_CATEGORIES.includes(category) && !playerProtagonistSpriteSpecHasFrames(raw)) {
        throw new Error(`El manifest de ${profile.id} no contiene sprites obligatorios para ${category}.`);
      }

      const discoverySpec = playerProtagonistSpriteDiscoverySpec(raw);
      if (discoverySpec) {
        sprites[category] = await loadDiscoveredPlayerProtagonistFrames(profile, category, raw);
        continue;
      }

      const entries = Array.isArray(raw) ? raw : [];
      sprites[category] = await Promise.all(entries.map(async (entry) => {
        const manifestPath = typeof entry === 'string' ? entry : String(entry?.src || entry?.path || '');
        const path = resolveManifestAssetPath(profile.manifest, manifestPath);
        if (!path) return null;
        const image = await loadImage(path);
        onAssetLoaded?.(path);
        return image;
      }));
      sprites[category] = sprites[category].filter(Boolean);
    }

    annotatePlayerProtagonistFrames(sprites, profile);

    const portraits = Object.create(null);
    await Promise.all(Object.entries(profile.portraits || {}).map(async ([kind, path]) => {
      if (!path) return;
      try {
        portraits[kind] = await loadImage(path);
        onAssetLoaded?.(path);
      } catch (error) {
        console.warn(`[player-portraits] Asset opcional no disponible: ${path}`, error);
      }
    }));
    playerProtagonistPortraitCache.set(profile.id, portraits);

    const animationModes = normalizePlayerProtagonistAnimationModes(manifest);
    const bundle = Object.freeze({ profile, manifest, sprites, portraits, animationModes });
    playerProtagonistAssetCache.set(profile.id, bundle);
    return bundle;
  }

  async function activatePlayerProtagonist(id = null) {
    const profile = playerProtagonistById(id || progression?.getProfile?.().protagonistId);
    if (!profile) throw new Error('No hay protagonista asociado al perfil guardado.');
    const bundle = await loadPlayerProtagonistAssets(profile);
    activePlayerProtagonist = profile;
    activePlayerSprites = bundle.sprites;
    activePlayerAnimationModes = bundle.animationModes;
    return bundle;
  }

  function playerProtagonistPoseScale(image) {
    const ratio = Number(image?.__playerProtagonistMeta?.heightRatio ?? 1);
    return Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  }

  function playerProtagonistFrameTargetHeight(image, baseHeight) {
    return Math.max(1, Number(baseHeight || 1)) * playerProtagonistPoseScale(image);
  }

  function playerProtagonistPortraitImage(kind = 'selectLarge') {
    const id = activePlayerProtagonist?.id || progression?.getProfile?.().protagonistId;
    const portraits = playerProtagonistPortraitCache.get(String(id || ''));
    return portraits?.[kind] || null;
  }

  function playerProtagonistIsChampion() {
    if (progression?.isStoryEndingSeen) return Boolean(progression.isStoryEndingSeen());
    return Boolean(progression?.snapshot?.().story?.endingSeen);
  }
  function isIOSDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1);
  }

  function shouldShowIOSAudioNotice() {
    if (!isIOSDevice()) return false;
    try {
      return localStorage.getItem(IOS_AUDIO_NOTICE_KEY) !== '1';
    } catch (_) {
      return true;
    }
  }

  function markIOSAudioNoticeSeen() {
    try {
      localStorage.setItem(IOS_AUDIO_NOTICE_KEY, '1');
    } catch (_) {}
  }

  function configureAudioSession() {
    if (!('audioSession' in navigator)) return false;
    try {
      navigator.audioSession.type = String(audioRuntimeConfig.sessionType || 'ambient');
      return true;
    } catch (error) {
      console.warn('[audio] No se pudo configurar navigator.audioSession.', error);
      return false;
    }
  }

  function channelVolume(channel) {
    return clamp(Number(volumeLevels[channel] ?? 1), 0, 1);
  }

  function ensureAudioEngine() {
    configureAudioSession();
    if (audioContext) return audioContext;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    try {
      audioContext = new AudioContextClass();
      for (const channel of ['music', 'crowd', 'sfx']) {
        const gain = audioContext.createGain();
        gain.gain.value = muted ? 0 : channelVolume(channel);
        gain.connect(audioContext.destination);
        audioBuses[channel] = gain;
      }
      return audioContext;
    } catch (error) {
      console.warn('[audio] Web Audio no pudo inicializarse; se usará fallback de media.', error);
      audioContext = null;
      return null;
    }
  }

  function setAudioBusGain(channel) {
    const ctx = audioContext;
    const bus = audioBuses[channel];
    if (!ctx || !bus) return;
    const target = muted ? 0 : channelVolume(channel);
    try {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setTargetAtTime(target, ctx.currentTime, 0.01);
    } catch (_) {
      bus.gain.value = target;
    }
  }

  function refreshAudioBusGains() {
    for (const channel of ['music', 'crowd', 'sfx']) setAudioBusGain(channel);
  }

  async function ensureAudioReady() {
    configureAudioSession();
    const ctx = ensureAudioEngine();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (_) {
        return false;
      }
    }
    return ctx.state === 'running';
  }

  function installAudioUnlockHandlers() {
    if (audioUnlockHandlersInstalled) return;
    audioUnlockHandlersInstalled = true;
    const unlock = () => { ensureAudioReady().catch(() => {}); };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('touchend', unlock, { passive: true });
    document.addEventListener('keydown', unlock);
    window.addEventListener('pageshow', () => configureAudioSession(), { passive: true });
  }

  function attachIntroVideoToAudioEngine() {
    if (!dom.introVideo || introVideoAudioSource) return Boolean(introVideoAudioSource);
    const ctx = ensureAudioEngine();
    if (!ctx || !audioBuses.music) return false;
    try {
      introVideoAudioSource = ctx.createMediaElementSource(dom.introVideo);
      introVideoAudioGain = ctx.createGain();
      introVideoAudioGain.gain.value = 1;
      introVideoAudioSource.connect(introVideoAudioGain);
      introVideoAudioGain.connect(audioBuses.music);
      dom.introVideo.volume = 1;
      return true;
    } catch (error) {
      console.warn('[audio] El video seguirá usando control de volumen HTMLMediaElement.', error);
      introVideoAudioSource = null;
      introVideoAudioGain = null;
      return false;
    }
  }

  class ManagedAudioTrack {
    constructor(name, path, channel, buffer = null) {
      this.name = name;
      this.path = path;
      this._streamhubChannel = channel || 'sfx';
      this._streamhubRelativeVolume = 1;
      this._buffer = buffer || null;
      this._loop = false;
      this._playing = false;
      this._offset = 0;
      this._startedAt = 0;
      this._startedOffset = 0;
      this._source = null;
      this._gain = null;
      this._media = null;
      this._mediaSource = null;
      this._mediaGain = null;
      this._generation = 0;
      this._listeners = { ended: [], error: [] };
    }

    get paused() {
      return this._media ? this._media.paused : !this._playing;
    }

    get loop() {
      return this._loop;
    }

    set loop(value) {
      this._loop = Boolean(value);
      if (this._source) this._source.loop = this._loop;
      if (this._media) this._media.loop = this._loop;
    }

    get volume() {
      return this._streamhubRelativeVolume;
    }

    set volume(value) {
      this._streamhubRelativeVolume = clamp(Number(value) || 0, 0, 1);
      this.refreshOutputGain();
    }

    get duration() {
      if (this._buffer?.duration) return this._buffer.duration;
      if (Number.isFinite(this._media?.duration)) return this._media.duration;
      return 0;
    }

    get currentTime() {
      if (this._media) return Number(this._media.currentTime || 0);
      if (!this._playing || !audioContext) return this._offset;
      const duration = this.duration;
      const elapsed = Math.max(0, audioContext.currentTime - this._startedAt);
      const raw = this._startedOffset + elapsed;
      if (this._loop && duration > 0) return raw % duration;
      return duration > 0 ? Math.min(raw, duration) : raw;
    }

    set currentTime(value) {
      const numeric = Math.max(0, Number(value) || 0);
      const duration = this.duration;
      this._offset = duration > 0 ? Math.min(numeric, duration) : numeric;
      if (this._media) {
        try { this._media.currentTime = this._offset; } catch (_) {}
      } else if (this._playing) {
        this._restartBufferAt(this._offset);
      }
    }

    addEventListener(type, callback, options = {}) {
      if (!this._listeners[type] || typeof callback !== 'function') return;
      this._listeners[type].push({ callback, once: Boolean(options?.once) });
    }

    removeEventListener(type, callback) {
      if (!this._listeners[type]) return;
      this._listeners[type] = this._listeners[type].filter((item) => item.callback !== callback);
    }

    _emit(type, detail = null) {
      const listeners = this._listeners[type] || [];
      if (!listeners.length) return;
      this._listeners[type] = listeners.filter((item) => {
        try { item.callback({ type, target: this, detail }); } catch (error) { console.error(error); }
        return !item.once;
      });
    }

    refreshOutputGain() {
      const relative = clamp(Number(this._streamhubRelativeVolume ?? 1), 0, 1);
      if (this._gain && audioContext) {
        try { this._gain.gain.setTargetAtTime(relative, audioContext.currentTime, 0.01); }
        catch (_) { this._gain.gain.value = relative; }
      }
      if (this._mediaGain && audioContext) {
        try { this._mediaGain.gain.setTargetAtTime(relative, audioContext.currentTime, 0.01); }
        catch (_) { this._mediaGain.gain.value = relative; }
      } else if (this._media) {
        // No Web Audio available: retain functional volume control as a fallback.
        this._media.volume = muted ? 0 : clamp(relative * channelVolume(this._streamhubChannel), 0, 1);
      }
    }

    _ensureMediaFallback() {
      if (this._media) return this._media;
      const media = new Audio(this.path);
      media.preload = 'auto';
      media.loop = this._loop;
      media.volume = 1;
      media.addEventListener('ended', () => {
        this._playing = false;
        this._offset = 0;
        this._emit('ended');
      });
      media.addEventListener('error', () => this._emit('error'));
      this._media = media;

      const ctx = ensureAudioEngine();
      if (ctx && audioBuses[this._streamhubChannel]) {
        try {
          this._mediaSource = ctx.createMediaElementSource(media);
          this._mediaGain = ctx.createGain();
          this._mediaSource.connect(this._mediaGain);
          this._mediaGain.connect(audioBuses[this._streamhubChannel]);
          media.volume = 1;
        } catch (error) {
          console.warn(`[audio] Fallback HTML para ${this.name}; Web Audio media source no disponible.`, error);
          this._mediaSource = null;
          this._mediaGain = null;
        }
      }
      this.refreshOutputGain();
      return media;
    }

    _restartBufferAt(offset) {
      if (!this._buffer) return;
      this._stopBuffer(false);
      this._offset = Math.max(0, Number(offset) || 0);
      this._startBuffer();
    }

    _startBuffer() {
      const ctx = ensureAudioEngine();
      const bus = audioBuses[this._streamhubChannel];
      if (!ctx || !bus || !this._buffer) return false;

      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = this._buffer;
      source.loop = this._loop;
      gain.gain.value = clamp(Number(this._streamhubRelativeVolume ?? 1), 0, 1);
      source.connect(gain);
      gain.connect(bus);

      const duration = this._buffer.duration || 0;
      const offset = duration > 0
        ? (this._loop ? this._offset % duration : Math.min(this._offset, Math.max(0, duration - 0.001)))
        : 0;
      const generation = ++this._generation;
      this._source = source;
      this._gain = gain;
      this._playing = true;
      this._startedAt = ctx.currentTime;
      this._startedOffset = offset;

      source.onended = () => {
        if (generation !== this._generation) return;
        this._source = null;
        this._gain = null;
        if (!this._loop) {
          this._playing = false;
          this._offset = 0;
          this._emit('ended');
        }
      };

      try {
        source.start(0, offset);
        return true;
      } catch (error) {
        this._playing = false;
        this._source = null;
        this._gain = null;
        this._emit('error', error);
        return false;
      }
    }

    _stopBuffer(preservePosition = true) {
      if (!this._source) return;
      if (preservePosition) this._offset = this.currentTime;
      ++this._generation;
      const source = this._source;
      this._source = null;
      this._gain = null;
      this._playing = false;
      source.onended = null;
      try { source.stop(); } catch (_) {}
      try { source.disconnect(); } catch (_) {}
    }

    play() {
      configureAudioSession();
      ensureAudioReady().catch(() => {});

      if (this._buffer) {
        if (!this._playing) this._startBuffer();
        return Promise.resolve();
      }

      const media = this._ensureMediaFallback();
      this._playing = true;
      this.refreshOutputGain();
      const promise = media.play();
      if (promise?.catch) {
        return promise.catch((error) => {
          this._playing = false;
          this._emit('error', error);
          throw error;
        });
      }
      return Promise.resolve();
    }

    pause() {
      if (this._buffer) {
        this._stopBuffer(true);
        return;
      }
      if (!this._media) return;
      try {
        this._media.pause();
        this._offset = Number(this._media.currentTime || 0);
      } catch (_) {}
      this._playing = false;
    }

    stop(reset = true) {
      if (this._buffer) {
        this._stopBuffer(!reset);
        if (reset) this._offset = 0;
        return;
      }
      if (!this._media) return;
      try {
        this._media.pause();
        if (reset) this._media.currentTime = 0;
      } catch (_) {}
      this._offset = reset ? 0 : Number(this._media.currentTime || 0);
      this._playing = false;
    }
  }

  function configuredAudioChannel(name) {
    const channels = CONFIG.audioChannels || {};
    for (const channel of ['music', 'crowd', 'sfx']) {
      if (Array.isArray(channels[channel]) && channels[channel].includes(name)) return channel;
    }
    return null;
  }

  function audioChannelFor(name, fallback = 'sfx') {
    return configuredAudioChannel(name) || fallback;
  }

  function applyManagedAudioVolume(sound, channel = null, relativeVolume = null) {
    if (!sound) return;
    const resolvedChannel = channel || sound._streamhubChannel || 'sfx';
    const resolvedRelative = relativeVolume == null
      ? Number(sound._streamhubRelativeVolume ?? 1)
      : Number(relativeVolume);
    sound._streamhubChannel = resolvedChannel;
    sound._streamhubRelativeVolume = clamp(Number.isFinite(resolvedRelative) ? resolvedRelative : 1, 0, 1);
    sound.volume = sound._streamhubRelativeVolume;
    setAudioBusGain(resolvedChannel);
  }

  function applyCrowdVolume() {
    if (!audio.crowd) return;
    audio.crowd._streamhubChannel = 'crowd';
    audio.crowd._streamhubRelativeVolume = crowdBaseGain * crowdDuckFactor;
    audio.crowd.volume = audio.crowd._streamhubRelativeVolume;
    setAudioBusGain('crowd');
  }

  function applyChannelVolume(channel) {
    setAudioBusGain(channel);

    Object.entries(audio).forEach(([name, sound]) => {
      if (!sound) return;
      const soundChannel = sound._streamhubChannel || audioChannelFor(name);
      if (soundChannel === channel) sound.refreshOutputGain?.();
    });

    selectAudioCache.forEach((sound) => {
      if ((sound?._streamhubChannel || 'sfx') === channel) sound.refreshOutputGain?.();
    });

    // sequence.mp4 and ibaichallenge.mp4 use the MUSIC bus when Web Audio can
    // attach to the shared video element. The volume property is only fallback.
    if (channel === 'music' && dom.introVideo) {
      dom.introVideo.volume = introVideoAudioSource ? 1 : (muted ? 0 : channelVolume('music'));
    }
  }

  function createFighterSelectAudio() {
    FIGHTER_ORDER.forEach((id) => {
      const fighter = FIGHTERS[id];
      if (!fighter?.selectAudio || selectAudioCache.has(fighter.id)) return;
      const track = new ManagedAudioTrack(
        `select:${fighter.id}`,
        fighter.selectAudio,
        'sfx',
        decodedAudioBuffers.get(fighter.selectAudio) || null
      );
      track._streamhubRelativeVolume = clamp(
        Number(fighter.selectVolume ?? quickplayConfig.selectionAudioVolume ?? 0.60),
        0,
        1
      );
      track.volume = track._streamhubRelativeVolume;
      track.addEventListener('error', () => {
        console.warn(`[quickplay] No se pudo cargar audio de seleccion: ${fighter.selectAudio}`);
      }, { once: true });
      selectAudioCache.set(fighter.id, track);
    });
  }

  function createAudio() {
    ensureAudioEngine();
    attachIntroVideoToAudioEngine();
    refreshAudioBusGains();

    const uncategorized = [];
    Object.entries(CONFIG.audio || {}).forEach(([name, path]) => {
      if (!path) return;
      const channel = audioChannelFor(name);
      const track = new ManagedAudioTrack(name, path, channel, decodedAudioBuffers.get(path) || null);
      track._streamhubRelativeVolume = 1;
      track.volume = 1;
      if (!configuredAudioChannel(name)) uncategorized.push(name);
      audio[name] = track;
    });

    if (uncategorized.length) {
      console.warn(`[audio] Sin categoria explicita; asignados a EFECTOS: ${uncategorized.join(', ')}`);
    }

    if (audio.crowd) {
      audio.crowd.loop = true;
      applyCrowdVolume();
    }
    if (audio.menuMusic) {
      audio.menuMusic.loop = true;
      audio.menuMusic._streamhubChannel = 'music';
      audio.menuMusic._streamhubRelativeVolume = clamp(Number(CONFIG.audioMix?.menuBaseGain ?? 0.55), 0, 1);
      applyManagedAudioVolume(audio.menuMusic, 'music');
    }

    createFighterSelectAudio();
  }

  function playSfx(name, relativeVolume = 0.65, channel = null) {
    if (muted || !audio[name]) return null;
    const sound = audio[name];
    const resolvedChannel = audioChannelFor(name, channel || 'sfx');
    try {
      sound.pause();
      sound.currentTime = 0;
      applyManagedAudioVolume(sound, resolvedChannel, relativeVolume);
      const promise = sound.play();
      if (promise?.catch) promise.catch(() => {});
      return sound;
    } catch (_) {
      return null;
    }
  }

  function playRandomSfx(names, relativeVolume = 0.65, channel = null) {
    const valid = names.filter((name) => audio[name]);
    if (!valid.length) return null;
    return playSfx(valid[Math.floor(Math.random() * valid.length)], relativeVolume, channel);
  }

  function playMenuClickSound() {
    return playSfx(
      'click',
      clamp(Number(CONFIG.audioMix?.menuClickGain ?? 0.65), 0, 1),
      'sfx'
    );
  }

  function stopSfx(name) {
    const sound = audio[name];
    if (!sound) return;
    try { sound.stop?.(true); }
    catch (_) {
      try {
        sound.pause();
        sound.currentTime = 0;
      } catch (_) {}
    }
  }

  function playMenuMusic() {
    const sound = audio.menuMusic;
    if (muted || !sound || state.phase !== 'menu' || dom.gameMenu?.classList.contains('hidden')) return;
    try {
      sound.loop = true;
      applyManagedAudioVolume(sound, 'music', clamp(Number(CONFIG.audioMix?.menuBaseGain ?? 0.55), 0, 1));
      if (sound.paused) {
        const promise = sound.play();
        if (promise?.catch) promise.catch(() => {});
      }
    } catch (_) {}
  }

  function stopMenuMusic(reset = false) {
    const sound = audio.menuMusic;
    if (!sound) return;
    try {
      sound.pause();
      if (reset) sound.currentTime = 0;
    } catch (_) {}
  }

  function playFighterSelectAudio(fighter) {
    if (!fighter?.selectAudio || muted) return;
    const sound = selectAudioCache.get(fighter.id);
    if (!sound) return;
    try {
      if (activeSelectAudio && activeSelectAudio !== sound) activeSelectAudio.stop?.(true);
      sound.stop?.(true);
      applyManagedAudioVolume(
        sound,
        'sfx',
        clamp(Number(fighter.selectVolume ?? quickplayConfig.selectionAudioVolume ?? 0.60), 0, 1)
      );
      activeSelectAudio = sound;
      const promise = sound.play();
      if (promise?.catch) promise.catch(() => {});
    } catch (_) {}
  }

  function stopFighterSelectAudio() {
    if (!activeSelectAudio) return;
    try { activeSelectAudio.stop?.(true); } catch (_) {}
    activeSelectAudio = null;
  }

  function playTheme() {
    if (tutorialIsActive?.()) return;
    if (muted || !audio.crowd) return;
    try {
      crowdDuckFactor = 1;
      applyCrowdVolume();
      audio.crowd.currentTime = 0;
      const promise = audio.crowd.play();
      if (promise?.catch) promise.catch(() => {});
    } catch (_) {}
  }

  function stopTheme() {
    crowdDuckToken += 1;
    crowdDuckFactor = 1;
    if (!audio.crowd) return;
    audio.crowd.stop?.(true);
    applyCrowdVolume();
  }

  function pauseTheme() {
    if (!audio.crowd) return;
    audio.crowd.pause();
  }

  function resumeTheme() {
    if (tutorialIsActive?.()) return;
    if (muted || !audio.crowd) return;
    try {
      applyCrowdVolume();
      const promise = audio.crowd.play();
      if (promise?.catch) promise.catch(() => {});
    } catch (_) {}
  }

  function triggerHalfHealthCrowdMoment() {
    if (tutorialIsActive?.()) return;
    if (state.halfHealthShoutPlayed) return;
    state.halfHealthShoutPlayed = true;
    const token = ++crowdDuckToken;
    crowdDuckFactor = 0.70;
    applyCrowdVolume();

    const restore = () => {
      if (token !== crowdDuckToken) return;
      crowdDuckFactor = 1;
      applyCrowdVolume();
    };

    const shout = playSfx('shout', 0.50, 'crowd');
    if (!shout) {
      window.setTimeout(restore, 900);
      return;
    }
    shout.addEventListener('ended', restore, { once: true });
    shout.addEventListener('error', restore, { once: true });
    window.setTimeout(restore, 8000);
  }


  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, Math.max(0, ms)));

  async function preloadIntroVideo() {
    if (!dom.introVideo || !introConfig.video) {
      introVideoReady = false;
      return false;
    }

    const videoPath = introConfig.video;
    registerStartupAsset(videoPath);
    let source = videoPath;

    if (introConfig.preloadFully !== false && window.fetch) {
      try {
        const response = await fetch(videoPath, { cache: 'force-cache' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const blob = await response.blob();
        markStartupAssetLoaded(videoPath, blob.size);
        introVideoBlobUrl = URL.createObjectURL(blob);
        source = introVideoBlobUrl;
      } catch (error) {
        // file:// and unfinished local builds may not allow fetch. Fall back to a
        // regular video src so the game still starts and can be tested.
        console.warn(`[intro] No se pudo precargar completamente ${videoPath}`, error);
      }
    }

    dom.introVideo.src = source;
    dom.introVideo.preload = 'auto';
    dom.introVideo.load();

    introVideoReady = await new Promise((resolve) => {
      if (dom.introVideo.readyState >= 2) {
        resolve(true);
        return;
      }
      const done = (value) => {
        dom.introVideo.removeEventListener('loadeddata', onLoaded);
        dom.introVideo.removeEventListener('error', onError);
        resolve(value);
      };
      const onLoaded = () => done(true);
      const onError = () => done(false);
      dom.introVideo.addEventListener('loadeddata', onLoaded, { once: true });
      dom.introVideo.addEventListener('error', onError, { once: true });
      window.setTimeout(() => done(dom.introVideo.readyState >= 2), 5000);
    });

    return introVideoReady;
  }

  function selectedOpponentProfile() {
    const fighter = fighterProfile();
    return {
      id: fighter.id,
      name: fighter.name,
      stars: fighter.stars,
      manifest: fighter.manifest,
      stats: fighter.stats
    };
  }

  function currentIntroStreamerName() {
    const injectedName = typeof window.STREAMHUB_STREAMER_NAME === 'string'
      ? window.STREAMHUB_STREAMER_NAME.trim()
      : '';
    if (injectedName) return injectedName;
    const configuredName = String(introConfig.subtitles?.streamerName || '').trim();
    return configuredName || '(inaudible)';
  }

  function introTimecodeToSeconds(timecode) {
    const fps = Math.max(1, Number(introConfig.subtitles?.fps || 30));
    const parts = String(timecode || '').trim().split(':').map(Number);
    if (parts.length !== 4 || parts.some((part) => !Number.isFinite(part))) return 0;
    const [hours, minutes, seconds, frames] = parts;
    return hours * 3600 + minutes * 60 + seconds + frames / fps;
  }

  const introSubtitleCues = (introConfig.subtitles?.cues || []).map((cue, index) => ({
    ...cue,
    index,
    startSeconds: introTimecodeToSeconds(cue.start),
    endSeconds: introTimecodeToSeconds(cue.end)
  }));

  function resolveIntroSubtitleText(text) {
    const opponentName = selectedOpponentProfile().name;
    return String(text || '')
      .split('{streamerName}').join(currentIntroStreamerName())
      .split('{opponent}').join(opponentName);
  }

  function clearIntroSubtitles() {
    introSubtitleKey = '';
    if (dom.introSubtitleText) dom.introSubtitleText.textContent = '';
    if (dom.introSubtitles) {
      dom.introSubtitles.classList.remove('is-visible');
      dom.introSubtitles.setAttribute('aria-hidden', 'true');
    }
  }

  function updateIntroSubtitles() {
    if (!dom.introVideo || !dom.introSubtitles || !dom.introSubtitleText) return;
    if (introConfig.subtitles?.enabled === false) {
      clearIntroSubtitles();
      return;
    }

    const time = Number(dom.introVideo.currentTime || 0);
    const activeCues = introSubtitleCues.filter((cue) => time >= cue.startSeconds && time < cue.endSeconds);
    const key = activeCues.map((cue) => cue.index).join(',');
    if (key === introSubtitleKey) return;
    introSubtitleKey = key;

    if (!activeCues.length) {
      clearIntroSubtitles();
      return;
    }

    const text = activeCues.map((cue) => resolveIntroSubtitleText(cue.text)).join('\n');
    dom.introSubtitleText.textContent = text;
    dom.introSubtitles.classList.add('is-visible');
    dom.introSubtitles.setAttribute('aria-hidden', 'false');
  }

  function stopIntroSubtitleLoop(clear = true) {
    if (introSubtitleRaf) cancelAnimationFrame(introSubtitleRaf);
    introSubtitleRaf = 0;
    if (clear) clearIntroSubtitles();
  }

  function startIntroSubtitleLoop() {
    stopIntroSubtitleLoop(true);
    if (!introSubtitleCues.length || introConfig.subtitles?.enabled === false) return;
    const tick = () => {
      if (state.phase !== 'intro' || !dom.introVideo) {
        stopIntroSubtitleLoop(true);
        return;
      }
      updateIntroSubtitles();
      introSubtitleRaf = requestAnimationFrame(tick);
    };
    updateIntroSubtitles();
    introSubtitleRaf = requestAnimationFrame(tick);
  }

  function renderDifficultyStars(container, value) {
    if (!container) return;
    const stars = clamp(Number(value == null ? 1 : value), 0, 5);
    container.setAttribute('aria-label', `Dificultad: ${stars} de 5 estrellas`);
    [...container.querySelectorAll('.difficulty-star')].forEach((star, index) => {
      const remaining = stars - index;
      star.classList.toggle('active', remaining >= 1);
      star.classList.toggle('half', remaining > 0 && remaining < 1);
    });
  }

  function portraitImageKey(fighter, kind) {
    return fighter ? `portrait:${fighter.id}:${kind}` : '';
  }

  function fighterPortraitImage(fighter, kind) {
    if (!fighter) return null;
    return images[portraitImageKey(fighter, kind)] || null;
  }

  function fighterIdentityLocked(fighter) {
    return Boolean(fighter && !fighterUnlockedForQuickplay(fighter));
  }

  function maskedFighterProfile(fighter) {
    if (!fighterIdentityLocked(fighter)) return fighter;
    return FIGHTERS.faceless || fighter;
  }

  function syncFighterSlotIdentity(slot, fighter, portraitKind = 'selectLarge', portraitClass = 'quickplay-slot-portrait') {
    if (!slot || !fighter) return false;
    const locked = fighterIdentityLocked(fighter);
    const displayFighter = maskedFighterProfile(fighter);
    const portraitAsset = fighterPortraitImage(displayFighter, portraitKind);
    let portrait = slot.querySelector('.quickplay-slot-portrait');
    let fallback = slot.querySelector('.quickplay-slot-fallback');

    if (portraitAsset?.src) {
      if (!portrait) {
        portrait = document.createElement('img');
        slot.prepend(portrait);
      }
      portrait.className = portraitClass;
      portrait.src = portraitAsset.src;
      portrait.alt = '';
      if (fallback) fallback.remove();
    } else {
      if (portrait) portrait.remove();
      if (!fallback) {
        fallback = document.createElement('span');
        fallback.className = 'quickplay-slot-fallback';
        slot.prepend(fallback);
      }
      fallback.textContent = locked ? '????' : fighter.name.toUpperCase();
    }

    let question = slot.querySelector('.fighter-lock-question');
    if (locked) {
      if (!question) {
        question = document.createElement('span');
        question.className = 'fighter-lock-question';
        question.setAttribute('aria-hidden', 'true');
        question.textContent = '?';
        slot.appendChild(question);
      }
      question.hidden = false;
    } else if (question) {
      question.hidden = true;
    }
    return locked;
  }

  function syncOpponentHudPortrait(fighter = fighterProfile()) {
    if (!dom.opponentHudPortrait || !fighter) return;
    const portrait = fighterPortraitImage(fighter, 'hudSmall');
    if (portrait?.src) {
      dom.opponentHudPortrait.src = portrait.src;
      dom.opponentHudPortrait.alt = fighter.name;
      dom.opponentHudPortrait.hidden = false;
    } else {
      dom.opponentHudPortrait.removeAttribute('src');
      dom.opponentHudPortrait.alt = '';
      dom.opponentHudPortrait.hidden = true;
    }
  }

  function syncSelectedOpponentUi() {
    const profile = selectedOpponentProfile();
    if (dom.opponentNameText) dom.opponentNameText.textContent = profile.name.toUpperCase();
    renderDifficultyStars(dom.quickplayDifficulty, profile.stars);
    if (dom.quickplayFighterName) dom.quickplayFighterName.textContent = profile.name.toUpperCase();
    syncOpponentHudPortrait(fighterProfile());
    return profile;
  }

  function quickplayIsOpen() {
    return Boolean(dom.quickplayMenuPanel && !dom.quickplayMenuPanel.hidden && state.phase === 'menu');
  }

  function fighterAt(index) {
    if (index < 0 || index >= FIGHTER_ORDER.length) return null;
    return FIGHTERS[FIGHTER_ORDER[index]] || null;
  }

  function stopQuickplayPreview() {
    quickplayPreviewToken += 1;
    if (quickplayPreviewTimer) window.clearTimeout(quickplayPreviewTimer);
    quickplayPreviewTimer = 0;
  }

  function drawQuickplayPreviewFrame(fighter, frame) {
    if (!dom.quickplayPreview || !fighter) return;
    const locked = fighterIdentityLocked(fighter);
    const displayFighter = maskedFighterProfile(fighter);
    if (frame?.src) dom.quickplayPreview.src = frame.src;
    else dom.quickplayPreview.removeAttribute('src');
    dom.quickplayPreview.alt = locked ? 'Oponente bloqueado' : fighter.name;
    dom.quickplayPreview.style.setProperty('--fighter-size', String(fighterSizeMultiplier(displayFighter)));
    dom.quickplayPreview.style.setProperty('--sprite-visual-scale', String(spriteFrameVisualScale(frame, displayFighter)));
    dom.quickplayPreview.classList.toggle('fighter-silhouette', locked);
    dom.quickplayPreview.closest('.quickplay-preview-panel')?.classList.toggle('identity-locked', locked);
  }

  function startQuickplayPreview(fighter, mode = 'idle') {
    stopQuickplayPreview();
    if (!dom.quickplayPreview || !fighter) return;
    const displayFighter = maskedFighterProfile(fighter);
    const bundle = fighterAssetCache.get(displayFighter?.id);
    const idleFrames = (bundle?.sprites?.idle || []).filter(Boolean);
    const victoryFrames = (bundle?.sprites?.victory || []).filter(Boolean);
    const token = quickplayPreviewToken;

    if (!idleFrames.length && !victoryFrames.length) {
      drawQuickplayPreviewFrame(fighter, null);
      return;
    }

    if (mode === 'victory' && victoryFrames.length) {
      const frameMs = Math.max(90, Number(quickplayConfig.victoryFrameMs || 220));
      let frameIndex = 0;
      const drawVictoryFrame = () => {
        if (token !== quickplayPreviewToken || !quickplayIsOpen()) return;
        drawQuickplayPreviewFrame(fighter, victoryFrames[frameIndex]);
        frameIndex += 1;
        if (frameIndex < victoryFrames.length) {
          quickplayPreviewTimer = window.setTimeout(drawVictoryFrame, frameMs);
          return;
        }
        // En QUICKPLAY victory se usa excepcionalmente como SEQUENCE visual.
        // Termina una vez y luego vuelve al idle LOOP del personaje preseleccionado.
        quickplayPreviewTimer = window.setTimeout(() => {
          if (token !== quickplayPreviewToken || quickplayCursorIndex !== selectedFighterIndex) return;
          startQuickplayPreview(fighterAt(selectedFighterIndex), 'idle');
        }, Math.max(180, Number(quickplayConfig.victoryHoldMs || 360)));
      };
      drawVictoryFrame();
      return;
    }

    const frames = idleFrames.length ? idleFrames : victoryFrames;
    const frameMs = Math.max(90, Number(quickplayConfig.idleFrameMs || 250));
    let frameIndex = 0;
    const drawIdleFrame = () => {
      if (token !== quickplayPreviewToken || !quickplayIsOpen()) return;
      drawQuickplayPreviewFrame(fighter, frames[frameIndex % frames.length]);
      frameIndex += 1;
      quickplayPreviewTimer = window.setTimeout(drawIdleFrame, frameMs);
    };
    drawIdleFrame();
  }

  function syncQuickplayPreviewUi(fighter) {
    if (!fighter) return;
    const unlocked = fighterUnlockedForQuickplay(fighter);
    if (dom.quickplayFighterName) dom.quickplayFighterName.textContent = unlocked ? fighter.name.toUpperCase() : '????';
    renderDifficultyStars(dom.quickplayDifficulty, unlocked ? fighter.stars : 0);
    if (dom.quickplayDifficulty) {
      dom.quickplayDifficulty.setAttribute('aria-label', unlocked ? `Dificultad: ${fighter.stars} de 5 estrellas` : 'Dificultad desconocida');
    }
    dom.quickplayPreview?.closest('.quickplay-preview-panel')?.classList.toggle('identity-locked', !unlocked);
    if (dom.quickplayPreviewLockMessage) {
      dom.quickplayPreviewLockMessage.textContent = unlocked ? '' : fighterUnlockDescription(fighter);
      dom.quickplayPreviewLockMessage.hidden = unlocked;
    }
  }

  function updateQuickplayActionButton() {
    if (!dom.quickplayStartButton) return;
    const fighter = fighterAt(quickplayCursorIndex);
    const unlocked = fighterUnlockedForQuickplay(fighter);
    const viewingSelected = quickplayCursorIndex === selectedFighterIndex;
    dom.quickplayStartButton.disabled = !assetsReady || !unlocked;
    dom.quickplayStartButton.textContent = !unlocked ? 'BLOQUEADO' : (viewingSelected ? 'JUGAR' : 'SELECCIONAR');
    dom.quickplayStartButton.classList.toggle('is-play', unlocked && viewingSelected);
    dom.quickplayStartButton.classList.toggle('is-select', unlocked && !viewingSelected);
    dom.quickplayStartButton.classList.toggle('is-locked', !unlocked);
    dom.quickplayStartButton.setAttribute(
      'aria-label',
      !unlocked
        ? fighterUnlockDescription(fighter)
        : viewingSelected
          ? `Jugar contra ${fighter?.name || 'oponente seleccionado'}`
          : `Seleccionar a ${fighter?.name || 'este oponente'}`
    );
  }

  function refreshQuickplayGridSelection() {
    if (!dom.quickplayGrid) return;
    [...dom.quickplayGrid.querySelectorAll('.quickplay-slot[data-fighter-id]')].forEach((slot) => {
      const index = Number(slot.dataset.fighterIndex);
      const fighter = fighterAt(index);
      const unlocked = fighterUnlockedForQuickplay(fighter);
      const selected = unlocked && index === selectedFighterIndex;
      const focused = index === quickplayCursorIndex;
      slot.classList.toggle('selected', selected);
      slot.classList.toggle('focused', focused);
      slot.classList.toggle('fighter-locked', !unlocked);
      slot.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
      slot.setAttribute('aria-label', unlocked ? fighter.name : `????. ${fighterUnlockDescription(fighter)}`);
      syncFighterSlotIdentity(slot, fighter, 'selectLarge', 'quickplay-slot-portrait');
      slot.setAttribute('aria-selected', selected ? 'true' : 'false');
      slot.setAttribute('aria-current', focused ? 'true' : 'false');
      slot.tabIndex = focused ? 0 : -1;
    });
  }

  function previewQuickplayFighter(index, focusSlot = false) {
    const fighter = fighterAt(index);
    if (!fighter || !fighterAssetCache.has(fighter.id)) return;
    quickplayCursorIndex = index;
    syncQuickplayPreviewUi(fighter);
    refreshQuickplayGridSelection();
    updateQuickplayActionButton();
    startQuickplayPreview(fighter, 'idle');

    if (focusSlot && dom.quickplayGrid) {
      const slot = dom.quickplayGrid.querySelector(`.quickplay-slot[data-fighter-index="${index}"]`);
      if (slot && document.activeElement !== slot) slot.focus({ preventScroll: true });
    }
  }

  function preselectQuickplayFighter(index) {
    const fighter = fighterAt(index);
    const bundle = fighter ? fighterAssetCache.get(fighter.id) : null;
    if (!fighter || !bundle || !fighterUnlockedForQuickplay(fighter)) return;

    selectedFighterIndex = index;
    quickplayCursorIndex = index;
    activeFighter = fighter;
    activeOpponentSprites = bundle.sprites;
    syncSelectedOpponentUi();
    syncQuickplayPreviewUi(fighter);
    refreshQuickplayGridSelection();
    updateQuickplayActionButton();

    playFighterSelectAudio(fighter);
    startQuickplayPreview(fighter, 'victory');
  }

  function handleQuickplayAction() {
    if (!quickplayIsOpen() || !assetsReady) return;
    const fighter = fighterAt(quickplayCursorIndex);
    if (!fighterUnlockedForQuickplay(fighter)) return;
    if (quickplayCursorIndex !== selectedFighterIndex) {
      preselectQuickplayFighter(quickplayCursorIndex);
      return;
    }
    stopFighterSelectAudio();
    startFightFromMenu();
  }

  function selectQuickplayVisibleFighter() {
    if (!quickplayIsOpen() || !assetsReady) return;
    if (!fighterUnlockedForQuickplay(fighterAt(quickplayCursorIndex))) return;
    if (quickplayCursorIndex !== selectedFighterIndex) {
      preselectQuickplayFighter(quickplayCursorIndex);
    }
  }

  function moveQuickplayCursor(dx, dy) {
    if (!quickplayIsOpen()) return;
    const columns = Math.max(1, Number(quickplayConfig.gridColumns || 4));
    const current = clamp(Number(quickplayCursorIndex || 0), 0, Math.max(0, FIGHTER_ORDER.length - 1));
    const currentRow = Math.floor(current / columns);
    const currentColumn = current % columns;
    const targetRow = currentRow + dy;
    const targetColumn = currentColumn + dx;
    if (targetRow < 0 || targetColumn < 0 || targetColumn >= columns) return;
    const targetIndex = targetRow * columns + targetColumn;
    if (targetIndex < 0 || targetIndex >= FIGHTER_ORDER.length) return;
    previewQuickplayFighter(targetIndex, true);
  }

  function firstUnlockedQuickplayIndex() {
    return FIGHTER_ORDER.findIndex((id) => fighterUnlockedForQuickplay(FIGHTERS[id]));
  }

  function normalizeQuickplaySelectionForUnlocks() {
    const selected = fighterAt(selectedFighterIndex);
    if (fighterUnlockedForQuickplay(selected)) return selectedFighterIndex;
    const first = firstUnlockedQuickplayIndex();
    if (first >= 0) {
      selectedFighterIndex = first;
      quickplayCursorIndex = first;
      const fighter = fighterAt(first);
      const bundle = fighter ? fighterAssetCache.get(fighter.id) : null;
      if (fighter && bundle) {
        activeFighter = fighter;
        activeOpponentSprites = bundle.sprites;
        syncSelectedOpponentUi();
      }
      return first;
    }
    quickplayCursorIndex = clamp(quickplayCursorIndex, 0, Math.max(0, FIGHTER_ORDER.length - 1));
    return -1;
  }

  function buildQuickplayGrid() {
    if (!dom.quickplayGrid || quickplayGridBuilt) return;
    const columns = Math.max(1, Number(quickplayConfig.gridColumns || 4));
    const rows = Math.max(1, Number(quickplayConfig.gridRows || 4));
    const slotCount = columns * rows;
    dom.quickplayGrid.style.setProperty('--quickplay-columns', String(columns));
    dom.quickplayGrid.innerHTML = '';

    for (let index = 0; index < slotCount; index += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quickplay-slot';
      button.setAttribute('role', 'gridcell');

      if (index < FIGHTER_ORDER.length) {
        const fighter = fighterAt(index);
        button.dataset.fighterId = fighter.id;
        button.dataset.fighterIndex = String(index);
        const unlocked = fighterUnlockedForQuickplay(fighter);
        button.classList.toggle('fighter-locked', !unlocked);
        button.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
        button.setAttribute('aria-label', unlocked ? fighter.name : `????. ${fighterUnlockDescription(fighter)}`);
        button.setAttribute('aria-selected', 'false');
        button.tabIndex = -1;
        syncFighterSlotIdentity(button, fighter, 'selectLarge', 'quickplay-slot-portrait');

        button.addEventListener('mouseenter', () => previewQuickplayFighter(index));
        button.addEventListener('mouseleave', () => {
          if (!quickplayIsOpen()) return;
          previewQuickplayFighter(selectedFighterIndex);
        });
        button.addEventListener('focus', () => previewQuickplayFighter(index));
        // Hover/focus only previews. Leaving a portrait with the mouse restores
        // the currently selected fighter so the selection remains the visual anchor.
        // Click on the creator portrait also PRESELECTS it.
        // Clicking an already preselected portrait never starts the fight; JUGAR remains
        // an explicit second action through the main button or J/K.
        button.addEventListener('click', () => {
          previewQuickplayFighter(index, true);
          if (index !== selectedFighterIndex) preselectQuickplayFighter(index);
        });
      } else {
        button.classList.add('empty');
        button.disabled = true;
        button.setAttribute('aria-label', 'Espacio vacío');
      }

      dom.quickplayGrid.appendChild(button);
    }

    quickplayGridBuilt = true;
    refreshQuickplayGridSelection();
  }

  const STORY_ROUTE_IDS = Object.freeze(['westcol', 'viruzz', 'jagger', 'ishowspeed', 'misho']);
  let storyRouteBuilt = false;
  let storyCursorIndex = 0;

  function storyIsOpen() {
    return Boolean(dom.historyMenuPanel && !dom.historyMenuPanel.hidden && state.phase === 'menu');
  }

  function storyFighterAt(index) {
    const i = Number(index);
    if (!Number.isFinite(i) || i < 0 || i >= STORY_ROUTE_IDS.length) return null;
    return FIGHTERS[STORY_ROUTE_IDS[i]] || null;
  }

  function storyConsecutiveDefeatedCount() {
    let count = 0;
    while (count < STORY_ROUTE_IDS.length && progression?.hasStoryDefeated?.(STORY_ROUTE_IDS[count])) count += 1;
    return count;
  }

  function storyHighestAvailableIndex() {
    if (!STORY_ROUTE_IDS.length) return -1;
    return clamp(storyConsecutiveDefeatedCount(), 0, STORY_ROUTE_IDS.length - 1);
  }

  function storyNodeUnlocked(index) {
    return index >= 0 && index <= storyHighestAvailableIndex();
  }

  function storyNodeCleared(index) {
    const fighter = storyFighterAt(index);
    return Boolean(fighter && progression?.hasStoryDefeated?.(fighter.id));
  }

  function storyCurrentFrontierIndex() {
    if (!STORY_ROUTE_IDS.length) return 0;
    return clamp(storyConsecutiveDefeatedCount(), 0, STORY_ROUTE_IDS.length - 1);
  }

  function normalizeStoryCursor() {
    if (!STORY_ROUTE_IDS.length) {
      storyCursorIndex = 0;
      return 0;
    }
    storyCursorIndex = clamp(storyCursorIndex, 0, STORY_ROUTE_IDS.length - 1);
    if (!storyNodeUnlocked(storyCursorIndex)) storyCursorIndex = storyHighestAvailableIndex();
    return storyCursorIndex;
  }

  function buildStoryRoute() {
    if (!dom.historyRoute || storyRouteBuilt) return;
    dom.historyRoute.innerHTML = '';
    STORY_ROUTE_IDS.forEach((id, index) => {
      const fighter = FIGHTERS[id];
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'history-node';
      node.dataset.storyIndex = String(index);
      node.innerHTML = [
        '<span class="history-node-dot" aria-hidden="true"></span>',
        `<span class="history-node-name">${fighter?.name || 'Rival'}</span>`
      ].join('');
      node.addEventListener('mouseenter', () => { if (storyNodeUnlocked(index)) previewStoryStage(index); });
      node.addEventListener('focus', () => { if (storyNodeUnlocked(index)) previewStoryStage(index); });
      node.addEventListener('click', () => {
        if (!storyNodeUnlocked(index)) return;
        previewStoryStage(index, true);
      });
      dom.historyRoute.appendChild(node);

      if (index < STORY_ROUTE_IDS.length - 1) {
        const connector = document.createElement('div');
        connector.className = 'history-route-connector';
        connector.dataset.connectorAfter = String(index);
        connector.setAttribute('aria-hidden', 'true');
        dom.historyRoute.appendChild(connector);
      }
    });
    storyRouteBuilt = true;
  }

  function refreshStoryRouteSelection() {
    if (!dom.historyRoute) return;
    const frontier = storyCurrentFrontierIndex();
    [...dom.historyRoute.querySelectorAll('.history-node[data-story-index]')].forEach((node) => {
      const index = Number(node.dataset.storyIndex);
      const fighter = storyFighterAt(index);
      const unlocked = storyNodeUnlocked(index);
      const cleared = storyNodeCleared(index);
      const selected = index === storyCursorIndex;
      const isFrontier = index === frontier;
      node.disabled = !unlocked;
      node.classList.toggle('is-unlocked', unlocked);
      node.classList.toggle('is-cleared', cleared);
      node.classList.toggle('is-frontier', unlocked && !cleared && isFrontier);
      node.classList.toggle('is-locked', !unlocked);
      node.classList.toggle('is-selected', selected);
      node.setAttribute('aria-current', selected ? 'true' : 'false');
      node.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
      node.tabIndex = selected && unlocked ? 0 : -1;
      const nodeName = node.querySelector('.history-node-name');
      if (nodeName) nodeName.textContent = unlocked ? String(fighter?.name || 'Rival').toUpperCase() : '?';
      node.setAttribute('aria-label', `${index + 1}. ${fighter?.name || 'Rival'}${cleared ? ', superado' : unlocked ? ', disponible' : ', bloqueado'}`);
    });
    [...dom.historyRoute.querySelectorAll('.history-route-connector[data-connector-after]')].forEach((connector) => {
      const index = Number(connector.dataset.connectorAfter);
      const nextUnlocked = storyNodeUnlocked(index + 1);
      connector.classList.toggle('is-active', nextUnlocked);
    });
  }

  function syncHistoryPortrait(img, imageOrPath, alt, fallbackLabel) {
    if (!img) return;
    const src = typeof imageOrPath === 'string' ? imageOrPath : String(imageOrPath?.src || '');
    if (src) {
      img.src = src;
      img.alt = alt || '';
      img.classList.remove('portrait-missing');
    } else {
      img.removeAttribute('src');
      img.alt = alt || fallbackLabel || '';
      img.classList.add('portrait-missing');
    }
  }

  function storyBestKoText(ms) {
    if (!Number.isFinite(Number(ms)) || Number(ms) <= 0) return '--:--';
    return typeof formatFightTime === 'function' ? formatFightTime(ms) : `${Math.max(0, Math.round(Number(ms) / 1000))}S`;
  }

  function updateStorySummary() {
    const index = normalizeStoryCursor();
    const fighter = storyFighterAt(index);
    if (!fighter) return;
    const unlocked = storyNodeUnlocked(index);
    const cleared = storyNodeCleared(index);
    const progress = progression?.fighterProgress?.(fighter.id) || { wins: 0, losses: 0, fights: 0, bestKoMs: null, koWins: 0 };
    const protagonist = selectedPlayerProtagonist?.() || activePlayerProtagonist || null;
    const playerImage = playerProtagonistPortraitImage?.('selectLarge') || protagonist?.portraits?.selectLarge || null;
    const opponentImage = fighterPortraitImage(fighter, 'selectLarge') || fighter?.portraits?.selectLarge || null;
    const playerProfile = progression?.getProfile?.() || progression?.snapshot?.().profile || null;
    const playerName = progression?.getPlayerName?.() || playerProfile?.name || 'TÚ';

    if (dom.historyStageText) dom.historyStageText.textContent = `STAGE ${index + 1}`;
    if (dom.historyFighterName) dom.historyFighterName.textContent = fighter.name.toUpperCase();
    renderDifficultyStars(dom.historyDifficulty, fighter.stars);
    if (dom.historyRecord) dom.historyRecord.textContent = `${progress.wins || 0}W - ${progress.losses || 0}L`;
    if (dom.historyBestKo) dom.historyBestKo.textContent = storyBestKoText(progress.bestKoMs);
    if (dom.historyKoCount) dom.historyKoCount.textContent = String(progress.koWins || 0);
    syncHistoryPortrait(dom.historyPlayerPortrait, playerImage, playerName, 'Tú');
    syncHistoryPortrait(dom.historyOpponentPortrait, opponentImage, fighter.name, fighter.name);
    if (dom.historyPlayerLabel) dom.historyPlayerLabel.textContent = String(playerName || 'TÚ').toUpperCase();
    if (dom.historyOpponentLabel) dom.historyOpponentLabel.textContent = String(fighter.name || 'RIVAL').toUpperCase();

    if (dom.historyStatus) {
      dom.historyStatus.hidden = false;
      if (cleared) {
        dom.historyStatus.textContent = '';
        dom.historyStatus.hidden = true;
      } else if (unlocked) dom.historyStatus.textContent = 'Listo para combatir.';
      else dom.historyStatus.textContent = 'Debes derrotar al rival anterior para avanzar.';
    }

    if (dom.historyStartButton) {
      dom.historyStartButton.disabled = !assetsReady || !unlocked;
      dom.historyStartButton.textContent = unlocked ? 'JUGAR' : 'BLOQUEADO';
      dom.historyStartButton.classList.toggle('is-locked', !unlocked);
      dom.historyStartButton.setAttribute('aria-label', unlocked ? `Jugar Stage ${index + 1} contra ${fighter.name}` : 'Combate bloqueado');
    }
  }

  function previewStoryStage(index, focusNode = false) {
    if (!storyNodeUnlocked(index)) return;
    storyCursorIndex = clamp(index, 0, STORY_ROUTE_IDS.length - 1);
    refreshStoryRouteSelection();
    updateStorySummary();
    if (focusNode && dom.historyRoute) {
      const node = dom.historyRoute.querySelector(`.history-node[data-story-index="${storyCursorIndex}"]`);
      if (node && document.activeElement !== node) node.focus({ preventScroll: true });
    }
  }

  function moveStoryCursor(direction) {
    if (!storyIsOpen()) return;
    const target = clamp(storyCursorIndex + Number(direction || 0), 0, storyHighestAvailableIndex());
    if (target === storyCursorIndex) return;
    previewStoryStage(target, true);
  }

  async function startStoryFight() {
    if (!assetsReady) return;
    const fighter = storyFighterAt(storyCursorIndex);
    if (!fighter || !storyNodeUnlocked(storyCursorIndex)) return;
    stopFighterSelectAudio?.();
    resetRunMode('story');
    runMode.storyIndex = storyCursorIndex;
    runMode.finished = false;
    await activateFighterById(fighter.id);
    startFight();
  }

  function handleStoryAction() {
    if (!storyIsOpen() || !assetsReady) return;
    startStoryFight();
  }

  function openStoryMenu() {
    if (!assetsReady || !tutorialCompleted()) return;
    stopQuickplayPreview?.();
    stopMedalsPreview?.();
    stopStatisticsPreview?.();
    stopFighterSelectAudio?.();
    hidePrimaryMenuPanels?.();
    if (dom.historyMenuPanel) dom.historyMenuPanel.hidden = false;
    dom.gameMenu.classList.add('history-open');
    buildStoryRoute();
    storyCursorIndex = storyCurrentFrontierIndex();
    refreshStoryRouteSelection();
    updateStorySummary();
    playMenuMusic?.();
  }

  function closeStoryMenu() {
    hidePrimaryMenuPanels?.();
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = false;
    playMenuMusic?.();
  }
  function medalsIsOpen() {
    return Boolean(dom.medalsMenuPanel && !dom.medalsMenuPanel.hidden && state.phase === 'menu');
  }

  function progressSnapshot() {
    return progression?.snapshot?.() || {
      profile: { name: '' },
      record: { wins: 0, losses: 0 },
      totalFights: 0,
      totalFightMs: 0,
      bestKoMs: null,
      perfectWins: 0,
      fighters: {}
    };
  }

  function fighterProgress(fighter) {
    if (!fighter) return { wins: 0, losses: 0, beaten: false, bestKoMs: null };
    return progression?.fighterProgress?.(fighter.id) || { wins: 0, losses: 0, beaten: false, bestKoMs: null };
  }

  function stopMedalsPreview() {
    medalsPreviewToken += 1;
    if (medalsPreviewTimer) window.clearTimeout(medalsPreviewTimer);
    medalsPreviewTimer = 0;
  }

  function drawMedalsPreviewFrame(fighter, frame) {
    if (!dom.medalsPreview || !fighter) return;
    const locked = fighterIdentityLocked(fighter);
    const displayFighter = maskedFighterProfile(fighter);
    if (frame?.src) dom.medalsPreview.src = frame.src;
    else dom.medalsPreview.removeAttribute('src');
    dom.medalsPreview.alt = locked ? 'Oponente bloqueado' : fighter.name;
    dom.medalsPreview.style.setProperty('--fighter-size', String(fighterSizeMultiplier(displayFighter)));
    dom.medalsPreview.style.setProperty('--sprite-visual-scale', String(spriteFrameVisualScale(frame, displayFighter)));
    dom.medalsPreview.classList.toggle('fighter-silhouette', locked);
    dom.medalsPreview.closest('.medals-preview-panel')?.classList.toggle('identity-locked', locked);
  }

  function updateMedalsCollectionText() {
    if (!dom.medalsCollectionText) return;
    const earned = FIGHTER_ORDER.reduce((total, id) => total + (fighterProgress(FIGHTERS[id]).beaten ? 1 : 0), 0);
    dom.medalsCollectionText.textContent = `${earned} / ${FIGHTER_ORDER.length} CONSEGUIDAS`;
  }

  function startMedalsPreview(index = medalsCursorIndex) {
    stopMedalsPreview();
    const fighter = fighterAt(index);
    if (!fighter || !dom.medalsPreview) return;

    medalsCursorIndex = index;
    const progress = fighterProgress(fighter);
    const beaten = Boolean(progress.beaten);
    const identityLocked = fighterIdentityLocked(fighter);
    const displayFighter = maskedFighterProfile(fighter);
    const bundle = fighterAssetCache.get(displayFighter?.id);
    const sequenceName = beaten ? 'lose' : 'victory';
    const sequence = (bundle?.sprites?.[sequenceName] || []).filter(Boolean);
    const fallback = (bundle?.sprites?.idle || []).filter(Boolean);
    const frames = sequence.length ? sequence : fallback;
    const token = medalsPreviewToken;

    if (dom.medalsFighterName) dom.medalsFighterName.textContent = identityLocked ? '????' : fighter.name.toUpperCase();
    renderDifficultyStars(dom.medalsDifficulty, identityLocked ? 0 : fighter.stars);
    if (dom.medalsDifficulty) dom.medalsDifficulty.setAttribute('aria-label', identityLocked ? 'Dificultad desconocida' : `Dificultad: ${fighter.stars} de 5 estrellas`);
    if (dom.medalsFighterRecord) dom.medalsFighterRecord.textContent = identityLocked ? 'BLOQUEADO' : `RECORD ${progress.wins || 0}W${progress.losses || 0}L`;
    if (dom.medalsStatusStamp) {
      dom.medalsStatusStamp.textContent = identityLocked ? 'BLOQUEADO' : (beaten ? 'LE GANASTE' : 'NO LE HAS GANADO');
      dom.medalsStatusStamp.classList.toggle('earned', !identityLocked && beaten);
      dom.medalsStatusStamp.classList.toggle('locked', identityLocked || !beaten);
    }
    dom.medalsPreview.closest('.medals-preview-panel')?.classList.toggle('identity-locked', identityLocked);

    refreshMedalsGridSelection();
    updateMedalsCollectionText();

    if (!frames.length) {
      drawMedalsPreviewFrame(fighter, null);
      return;
    }

    let frameIndex = 0;
    const frameMs = Math.max(100, Number(quickplayConfig.victoryFrameMs || 220));
    const drawNext = () => {
      if (token !== medalsPreviewToken || !medalsIsOpen()) return;
      drawMedalsPreviewFrame(fighter, frames[Math.min(frameIndex, frames.length - 1)]);
      frameIndex += 1;
      if (frameIndex < frames.length) {
        medalsPreviewTimer = window.setTimeout(drawNext, frameMs);
      }
      // SEQUENCE: al terminar se mantiene el ultimo frame, no hace loop.
    };
    drawNext();
  }

  function refreshMedalsGridSelection() {
    if (!dom.medalsGrid) return;
    [...dom.medalsGrid.querySelectorAll('.medals-slot[data-fighter-index]')].forEach((slot) => {
      const index = Number(slot.dataset.fighterIndex);
      const fighter = fighterAt(index);
      const progress = fighterProgress(fighter);
      const beaten = Boolean(progress.beaten);
      const identityLocked = fighterIdentityLocked(fighter);
      slot.classList.toggle('selected', index === medalsSelectedIndex);
      slot.classList.toggle('focused', index === medalsCursorIndex);
      slot.classList.toggle('earned', !identityLocked && beaten);
      slot.classList.toggle('locked', identityLocked || !beaten);
      slot.classList.toggle('fighter-locked', identityLocked);
      slot.setAttribute('aria-current', index === medalsCursorIndex ? 'true' : 'false');
      slot.setAttribute('aria-label', identityLocked ? '????: bloqueado' : `${fighter?.name || 'Oponente'}: ${beaten ? 'le ganaste' : 'no le has ganado'}`);
      syncFighterSlotIdentity(slot, fighter, beaten ? 'badgeLose' : 'badgeWin', 'quickplay-slot-portrait medals-slot-portrait');
    });
  }

  function previewMedalsFighter(index, focusSlot = false) {
    if (index < 0 || index >= FIGHTER_ORDER.length) return;
    medalsCursorIndex = index;
    refreshMedalsGridSelection();
    if (focusSlot && dom.medalsGrid) {
      const slot = dom.medalsGrid.querySelector(`.medals-slot[data-fighter-index="${index}"]`);
      slot?.focus?.({ preventScroll: true });
    }
  }

  function selectMedalsFighter(index, focusSlot = false) {
    if (index < 0 || index >= FIGHTER_ORDER.length) return;
    medalsSelectedIndex = index;
    medalsCursorIndex = index;
    startMedalsPreview(index);
    if (focusSlot && dom.medalsGrid) {
      const slot = dom.medalsGrid.querySelector(`.medals-slot[data-fighter-index="${index}"]`);
      slot?.focus?.({ preventScroll: true });
    }
  }

  function selectFocusedMedalsFighter() {
    if (!medalsIsOpen()) return;
    selectMedalsFighter(medalsCursorIndex, true);
  }

  function moveMedalsCursor(dx, dy) {
    if (!medalsIsOpen()) return;
    const columns = Math.max(1, Number(quickplayConfig.gridColumns || 4));
    const current = clamp(Number(medalsCursorIndex || 0), 0, Math.max(0, FIGHTER_ORDER.length - 1));
    const row = Math.floor(current / columns);
    const column = current % columns;
    const targetRow = row + dy;
    const targetColumn = column + dx;
    if (targetRow < 0 || targetColumn < 0 || targetColumn >= columns) return;
    const target = targetRow * columns + targetColumn;
    if (target < 0 || target >= FIGHTER_ORDER.length) return;
    previewMedalsFighter(target, true);
  }

  function buildMedalsGrid() {
    if (!dom.medalsGrid || medalsGridBuilt) return;
    const columns = Math.max(1, Number(quickplayConfig.gridColumns || 4));
    const rows = Math.max(1, Number(quickplayConfig.gridRows || 4));
    const slotCount = columns * rows;
    dom.medalsGrid.style.setProperty('--quickplay-columns', String(columns));
    dom.medalsGrid.innerHTML = '';

    for (let index = 0; index < slotCount; index += 1) {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'quickplay-slot medals-slot';
      slot.setAttribute('role', 'gridcell');

      if (index < FIGHTER_ORDER.length) {
        const fighter = fighterAt(index);
        const beaten = Boolean(fighterProgress(fighter).beaten);
        slot.dataset.fighterId = fighter.id;
        slot.dataset.fighterIndex = String(index);
        slot.tabIndex = -1;
        syncFighterSlotIdentity(slot, fighter, beaten ? 'badgeLose' : 'badgeWin', 'quickplay-slot-portrait medals-slot-portrait');

        slot.addEventListener('mouseenter', () => previewMedalsFighter(index));
        slot.addEventListener('mouseleave', () => {
          if (!medalsIsOpen()) return;
          medalsCursorIndex = medalsSelectedIndex;
          refreshMedalsGridSelection();
        });
        slot.addEventListener('focus', () => previewMedalsFighter(index));
        slot.addEventListener('click', () => selectMedalsFighter(index, true));
      } else {
        slot.classList.add('empty');
        slot.disabled = true;
        slot.setAttribute('aria-label', 'Espacio vacio');
      }
      dom.medalsGrid.appendChild(slot);
    }

    medalsGridBuilt = true;
    refreshMedalsGridSelection();
  }

  function formatFightTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(Number(ms || 0) / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
    return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  }

  function formatKoTime(ms) {
    if (!(Number(ms) > 0)) return '';
    const totalSeconds = Math.max(1, Math.round(Number(ms) / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}m${String(seconds).padStart(2, '0')}s`;
  }

  function sanitizePlayerNameInput(value) {
    if (progression?.sanitizePlayerName) return progression.sanitizePlayerName(value);
    return String(value || '')
      .normalize('NFC')
      .replace(/[^\p{L}\p{N} ]/gu, '')
      .replace(/\s+/g, ' ')
      .trimStart()
      .slice(0, 25);
  }

  function currentPlayerName() {
    return progression?.getPlayerName?.() || progressSnapshot().profile?.name || '';
  }

  function stopStatisticsPreview() {
    statisticsPreviewToken += 1;
    if (statisticsPreviewTimer) window.clearTimeout(statisticsPreviewTimer);
    statisticsPreviewTimer = 0;
  }

  function statisticsIsOpen() {
    return Boolean(dom.statisticsMenuPanel && !dom.statisticsMenuPanel.hidden && state.phase === 'menu');
  }

  let statisticsChampionSelection = null;

  function resetStatisticsChampionSelection() {
    statisticsChampionSelection = null;
  }

  function statisticsChampionAnimationOptions(bundle) {
    const sprites = bundle?.sprites || {};
    const configured = Array.isArray(bundle?.manifest?.statisticsChampionAnimations)
      ? bundle.manifest.statisticsChampionAnimations
      : [];
    return configured.map((category) => ({
      category,
      frames: (sprites?.[category] || []).filter(Boolean),
      mode: bundle?.animationModes?.[category] || playerProtagonistAnimationMode(category)
    })).filter((entry) => entry.frames.length && entry.mode === 'sequence');
  }

  function statisticsChampionFrames(bundle, { reroll = false } = {}) {
    const options = statisticsChampionAnimationOptions(bundle);
    if (!options.length) {
      resetStatisticsChampionSelection();
      return [];
    }

    const protagonistId = String(bundle?.profile?.id || '');
    const selected = options.find((entry) => (
      statisticsChampionSelection?.protagonistId === protagonistId
      && statisticsChampionSelection?.category === entry.category
    ));

    if (reroll || !selected) {
      const choice = options[Math.floor(Math.random() * options.length)];
      statisticsChampionSelection = Object.freeze({ protagonistId, category: choice.category });
      return choice.frames;
    }
    return selected.frames;
  }

  function startStatisticsPlayerPreview({ rerollChampion = false } = {}) {
    stopStatisticsPreview();
    if (!dom.statisticsPlayerPreview) return;

    const protagonist = activePlayerProtagonist || selectedPlayerProtagonist();
    const bundle = protagonist ? playerProtagonistAssetCache.get(protagonist.id) : null;
    const champion = playerProtagonistIsChampion();
    if (!champion) resetStatisticsChampionSelection();
    const frames = champion
      ? statisticsChampionFrames(bundle, { reroll: rerollChampion })
      : (bundle?.sprites?.frontIdle || []).filter(Boolean);
    const token = statisticsPreviewToken;

    dom.statisticsPlayerPreview.classList.toggle('is-main-protagonist', Boolean(protagonist));
    dom.statisticsPlayerPreview.classList.toggle('is-champion', champion);

    if (!frames.length) {
      const portrait = playerProtagonistPortraitImage('selectLarge');
      if (portrait?.src) {
        dom.statisticsPlayerPreview.src = portrait.src;
        dom.statisticsPlayerPreview.style.setProperty('--sprite-visual-scale', '1');
        dom.statisticsPlayerPreview.alt = currentPlayerName() || 'Protagonista';
      } else {
        dom.statisticsPlayerPreview.removeAttribute('src');
        dom.statisticsPlayerPreview.alt = currentPlayerName() || 'Protagonista';
      }
      return;
    }

    let index = 0;
    const baseFrameMs = Math.max(110, Number(quickplayConfig.idleFrameMs || 250));
    const frameMs = champion ? Math.max(130, Math.round(baseFrameMs * 0.82)) : baseFrameMs;
    const draw = () => {
      if (token !== statisticsPreviewToken || !statisticsIsOpen()) return;
      const frame = frames[index % frames.length];
      if (frame?.src) dom.statisticsPlayerPreview.src = frame.src;
      dom.statisticsPlayerPreview.style.setProperty('--sprite-visual-scale', String(playerProtagonistPoseScale(frame)));
      dom.statisticsPlayerPreview.alt = champion
        ? `${currentPlayerName() || 'Protagonista'} · campeón`
        : (currentPlayerName() || 'Protagonista');
      if (champion) {
        // Una unica celebracion SEQUENCE por entrada: termina y conserva su ultimo frame.
        if (index < frames.length - 1) {
          index += 1;
          statisticsPreviewTimer = window.setTimeout(draw, frameMs);
        } else {
          statisticsPreviewTimer = 0;
        }
      } else {
        // FRONT-IDLE es LOOP mientras Estadisticas permanezca abierta.
        index = (index + 1) % frames.length;
        statisticsPreviewTimer = window.setTimeout(draw, frameMs);
      }
    };
    draw();
  }

  function currentMedalCount() {
    return FIGHTER_ORDER.reduce((total, id) => total + (fighterProgress(FIGHTERS[id]).beaten ? 1 : 0), 0);
  }

  function updateStatisticsScrollIndicators() {
    const list = dom.statisticsList;
    if (!list) return;
    const maxScroll = Math.max(0, list.scrollHeight - list.clientHeight);
    const canScrollUp = list.scrollTop > 4;
    const canScrollDown = maxScroll - list.scrollTop > 4;
    dom.statisticsScrollUp?.classList.toggle('is-visible', canScrollUp);
    dom.statisticsScrollDown?.classList.toggle('is-visible', canScrollDown);
  }

  function updateStatisticsUi() {
    const snapshot = progressSnapshot();
    const wins = Number(snapshot.record?.wins || 0);
    const losses = Number(snapshot.record?.losses || 0);
    const name = currentPlayerName() || 'BOXEADOR';

    if (dom.statisticsPlayerName) dom.statisticsPlayerName.textContent = name.toUpperCase();
    if (dom.statisticsRecord) dom.statisticsRecord.textContent = `${wins}W${losses}L`;
    if (dom.statisticsBestKo) dom.statisticsBestKo.textContent = snapshot.bestKoMs ? formatKoTime(snapshot.bestKoMs) : 'SIN K/O';
    if (dom.statisticsFightCount) dom.statisticsFightCount.textContent = String(Math.max(0, Number(snapshot.totalFights || wins + losses)));
    if (dom.statisticsPerfectWins) dom.statisticsPerfectWins.textContent = String(Math.max(0, Number(snapshot.perfectWins || 0)));
    if (dom.statisticsMedals) dom.statisticsMedals.textContent = String(currentMedalCount());

    const most = progression?.mostFoughtFighter?.() || (() => {
      let best = { id: null, fights: 0 };
      Object.entries(snapshot.fighters || {}).forEach(([id, value]) => {
        const fights = Math.max(0, Number(value?.fights || 0));
        if (fights > best.fights) best = { id, fights };
      });
      return best;
    })();
    if (dom.statisticsMostFought) {
      const fighter = most?.id ? FIGHTERS[most.id] : null;
      dom.statisticsMostFought.textContent = fighter && most.fights > 0 ? `${fighter.name} (${most.fights})` : '--';
    }

    const challenge = snapshot.modes?.ibaiChallenge || {};
    const challengeStage = Math.max(0, Math.min(6, Math.floor(Number(challenge.bestStage || 0))));
    if (dom.statisticsChallenge) {
      if (challenge.completed) {
        dom.statisticsChallenge.textContent = `COMPLETADO · ${formatFightTime(challenge.bestTimeMs || 0)}`;
      } else if (challengeStage > 0) {
        dom.statisticsChallenge.textContent = `PERDIDO (${challengeStage}/6)`;
      } else {
        dom.statisticsChallenge.textContent = 'NO JUGADO';
      }
    }
    if (dom.statisticsTower) {
      const towerFloor = Math.max(0, Math.floor(Number(snapshot.modes?.tower?.bestFloor || 0)));
      dom.statisticsTower.textContent = towerFloor > 0 ? `PISO ${towerFloor}` : 'NO JUGADO';
    }
  }

  function setStatisticsSaveStatus(text, isError = false) {
    if (!dom.statisticsSaveStatus) return;
    dom.statisticsSaveStatus.textContent = text || '';
    dom.statisticsSaveStatus.classList.toggle('is-error', Boolean(isError));
  }

  function exportProgressSave() {
    try {
      const text = progression?.exportSaveText?.() || JSON.stringify(progressSnapshot(), null, 2);
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeName = (currentPlayerName() || 'PunchHub').replace(/\s+/g, '-');
      link.href = url;
      link.download = `${safeName}-save.shub`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatisticsSaveStatus('PARTIDA EXPORTADA');
    } catch (error) {
      console.error('[progression] Error exportando partida.', error);
      setStatisticsSaveStatus('NO SE PUDO EXPORTAR', true);
    }
  }

  async function importProgressSaveFromFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      progression?.importSave?.(text);
      updateStatisticsUi();
      refreshMedalsGridSelection();
      updateMedalsCollectionText();
      startMedalsPreview(medalsCursorIndex);
      setStatisticsSaveStatus('PARTIDA IMPORTADA. RECARGANDO...');
      window.setTimeout(() => window.location.reload(), 350);
    } catch (error) {
      console.error('[progression] Error importando partida.', error);
      setStatisticsSaveStatus(error.message || 'ARCHIVO DE PARTIDA INVALIDO', true);
    } finally {
      if (dom.importSaveInput) dom.importSaveInput.value = '';
    }
  }

  function deleteProgressSave() {
    stopStatisticsPreview();
    resetStatisticsChampionSelection();
    hidePrimaryMenuPanels();
    if (!dom.deleteSaveMenuPanel) return;
    dom.deleteSaveMenuPanel.hidden = false;
    dom.gameMenu.classList.add('delete-save-open');
    if (dom.deleteSaveCopy) {
      dom.deleteSaveCopy.textContent = 'ESTO ELIMINARÁ TODO TU PROGRESO, ESTADÍSTICAS E IDENTIDAD. ESTA ACCIÓN NO SE PUEDE DESHACER.';
      dom.deleteSaveCopy.classList.remove('is-done');
    }
    if (dom.deleteSaveConfirmButton) dom.deleteSaveConfirmButton.disabled = false;
    if (dom.deleteSaveCancelButton) dom.deleteSaveCancelButton.disabled = false;
  }

  function cancelDeleteProgressSave() {
    hidePrimaryMenuPanels();
    if (dom.statisticsMenuPanel) dom.statisticsMenuPanel.hidden = false;
    dom.gameMenu.classList.add('statistics-open');
    updateStatisticsUi();
    window.requestAnimationFrame(updateStatisticsScrollIndicators);
    startStatisticsPlayerPreview({ rerollChampion: true });
  }

  function confirmDeleteProgressSave() {
    if (!progression?.resetSave?.()) {
      if (dom.deleteSaveCopy) dom.deleteSaveCopy.textContent = 'NO SE PUDO BORRAR LA PARTIDA. REVISA EL ALMACENAMIENTO DEL NAVEGADOR E INTENTA DE NUEVO.';
      return;
    }
    if (dom.deleteSaveCopy) {
      dom.deleteSaveCopy.textContent = 'PARTIDA BORRADA. RECARGANDO...';
      dom.deleteSaveCopy.classList.add('is-done');
    }
    if (dom.deleteSaveConfirmButton) dom.deleteSaveConfirmButton.disabled = true;
    if (dom.deleteSaveCancelButton) dom.deleteSaveCancelButton.disabled = true;
    window.setTimeout(() => window.location.reload(), 850);
  }

  function openStatisticsNameEditor() {
    stopStatisticsPreview();
    resetStatisticsChampionSelection();
    hidePrimaryMenuPanels();
    if (!dom.nameEditMenuPanel) return;
    dom.nameEditMenuPanel.hidden = false;
    dom.gameMenu.classList.add('name-edit-open');
    if (dom.statisticsNameInput) {
      dom.statisticsNameInput.value = currentPlayerName();
      dom.statisticsNameInput.classList.remove('invalid');
      window.setTimeout(() => dom.statisticsNameInput?.focus?.(), 0);
    }
  }

  function confirmStatisticsPlayerName() {
    if (!dom.statisticsNameInput) return;
    const safe = sanitizePlayerNameInput(dom.statisticsNameInput.value).trim();
    dom.statisticsNameInput.value = safe;
    if (!safe || !progression?.setPlayerName?.(safe)) {
      dom.statisticsNameInput.classList.add('invalid');
      return;
    }
    dom.statisticsNameInput.classList.remove('invalid');
    openStatisticsMenu();
  }

  function drawContainToCanvas(context, image, x, y, width, height) {
    if (!image) return;
    const naturalWidth = image.naturalWidth || image.width || 1;
    const naturalHeight = image.naturalHeight || image.height || 1;
    const scale = Math.min(width / naturalWidth, height / naturalHeight);
    const drawWidth = naturalWidth * scale;
    const drawHeight = naturalHeight * scale;
    context.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
  }

  function drawFighterCardText(context, text, x, y, size = 18, align = 'left', color = '#fff4c7') {
    context.save();
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'middle';
    context.font = `${size}px PressStart2P, monospace`;
    context.fillText(text, x, y);
    context.restore();
  }

  function downloadTrainerCard() {
    const snapshot = progressSnapshot();
    const playerName = (currentPlayerName() || 'BOXEADOR').toUpperCase();
    const site = String(CONFIG.meta?.site || 'velada.streamhub.com.es');
    const version = String(CONFIG.meta?.version || '0.9');
    const wins = Math.max(0, Number(snapshot.record?.wins || 0));
    const losses = Math.max(0, Number(snapshot.record?.losses || 0));
    const totalFights = Math.max(0, Number(snapshot.totalFights || wins + losses));
    const perfectWins = Math.max(0, Number(snapshot.perfectWins || 0));
    const medalsEarned = currentMedalCount();

    const most = progression?.mostFoughtFighter?.() || (() => {
      let best = { id: null, fights: 0 };
      Object.entries(snapshot.fighters || {}).forEach(([id, value]) => {
        const fights = Math.max(0, Number(value?.fights || 0));
        if (fights > best.fights) best = { id, fights };
      });
      return best;
    })();
    const mostFighter = most?.id ? FIGHTERS[most.id] : null;
    const mostText = mostFighter && most.fights > 0 ? `${mostFighter.name} (${most.fights})` : '--';

    const challenge = snapshot.modes?.ibaiChallenge || {};
    const challengeStage = Math.max(0, Math.min(6, Math.floor(Number(challenge.bestStage || 0))));
    let challengeText = 'NO JUGADO';
    if (challenge.completed) challengeText = `COMPLETADO · ${formatFightTime(challenge.bestTimeMs || 0)}`;
    else if (challengeStage > 0) challengeText = `PERDIDO (${challengeStage}/6)`;

    const towerFloor = Math.max(0, Math.floor(Number(snapshot.modes?.tower?.bestFloor || 0)));
    const towerText = towerFloor > 0 ? `PISO ${towerFloor}` : 'NO JUGADO';

    const statRows = [
      ['RECORD DE PELEAS', `${wins}W${losses}L`],
      ['MEJOR TIEMPO DE K/O', snapshot.bestKoMs ? formatKoTime(snapshot.bestKoMs) : 'SIN K/O'],
      ['CANTIDAD DE COMBATES', String(totalFights)],
      ['WINS PERFECTAS', String(perfectWins)],
      ['MEDALLAS', `${medalsEarned}/${FIGHTER_ORDER.length}`],
      ['MÁS PELEADO', mostText],
      ['IBAI CHALLENGE', challengeText],
      ['TORRE', towerText]
    ];

    const canvasCard = document.createElement('canvas');
    const cardWidth = 1200;
    const padding = 48;
    const headerH = 176;
    const topGap = 28;
    const panelGap = 24;
    const statsColumns = 2;
    const statRowsPerColumn = Math.ceil(statRows.length / statsColumns);
    const statRowH = 62;
    const statsPanelH = 86 + statRowsPerColumn * statRowH + 28;

    const medalColumns = 4;
    const medalGap = 18;
    const medalGridW = cardWidth - padding * 2 - 40;
    const medalCellW = Math.floor((medalGridW - medalGap * (medalColumns - 1)) / medalColumns);
    const medalImageH = Math.round(medalCellW * 0.78);
    const medalCellH = medalImageH + 54;
    const medalRows = Math.max(1, Math.ceil(FIGHTER_ORDER.length / medalColumns));
    const medalsPanelH = 92 + medalRows * medalCellH + Math.max(0, medalRows - 1) * medalGap + 24;
    const footerH = 28;
    const cardHeight = headerH + topGap + statsPanelH + panelGap + medalsPanelH + footerH + padding;

    canvasCard.width = cardWidth;
    canvasCard.height = cardHeight;
    const card = canvasCard.getContext('2d');
    card.imageSmoothingEnabled = false;

    function makeTintedImage(image, tint = '#e6ddff') {
      if (!image) return null;
      const w = Math.max(1, image.naturalWidth || image.width || 1);
      const h = Math.max(1, image.naturalHeight || image.height || 1);
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const ctx = off.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0, w, h);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      return off;
    }

    function drawPatternBackground(x, y, w, h, baseColor = '#220f37', alpha = 0.08) {
      card.fillStyle = baseColor;
      card.fillRect(x, y, w, h);
      const tile = images.quickplayTileLogo;
      if (!tile) return;
      const tileW = 168;
      const tileH = tileW * ((tile.naturalHeight || tile.height || 1) / (tile.naturalWidth || tile.width || 1));
      card.save();
      card.beginPath();
      card.rect(x, y, w, h);
      card.clip();
      card.globalAlpha = alpha;
      for (let py = y - 20; py < y + h + tileH; py += tileH + 46) {
        for (let px = x - 34; px < x + w + tileW; px += tileW + 58) {
          card.drawImage(tile, px, py, tileW, tileH);
        }
      }
      card.restore();
    }

    function drawPanel(x, y, w, h, title, stroke = '#d6a93d') {
      card.fillStyle = 'rgba(15, 7, 27, 0.74)';
      card.fillRect(x, y, w, h);
      card.strokeStyle = stroke;
      card.lineWidth = 4;
      card.strokeRect(x + 2, y + 2, w - 4, h - 4);
      card.fillStyle = 'rgba(255,255,255,0.035)';
      card.fillRect(x, y, w, 44);
      drawFighterCardText(card, title, x + 24, y + 29, 17, 'left', '#f7d765');
    }

    // Header
    const headerGradient = card.createLinearGradient(0, 0, 0, headerH);
    headerGradient.addColorStop(0, '#16091f');
    headerGradient.addColorStop(1, '#26103a');
    card.fillStyle = headerGradient;
    card.fillRect(0, 0, cardWidth, headerH);
    card.fillStyle = '#e2b44f';
    card.fillRect(0, headerH - 4, cardWidth, 4);
    drawFighterCardText(card, 'VELADA STREAMHUB · TARJETA DE BOXEADO', padding, 42, 18, 'left', '#f7d765');
    drawFighterCardText(card, playerName, padding, 102, 34, 'left', '#fff4c7');
    drawFighterCardText(card, site, padding, 142, 13, 'left', '#d9c6e7');
    drawFighterCardText(card, `VERSIÓN ${version}`, cardWidth - padding, 42, 12, 'right', '#cfbddc');

    const logo = makeTintedImage(images.menuLogo || null, '#e1dcff');
    if (logo) {
      card.save();
      card.globalAlpha = 0.96;
      drawContainToCanvas(card, logo, cardWidth - 312, 24, 256, 118);
      card.restore();
    }

    // Body background uses the same patterned language as the statistics screen.
    drawPatternBackground(0, headerH, cardWidth, cardHeight - headerH, '#220f37', 0.08);

    // Statistics panel.
    const statsX = padding;
    const statsY = headerH + topGap;
    const statsW = cardWidth - padding * 2;
    drawPanel(statsX, statsY, statsW, statsPanelH, 'ESTADÍSTICAS', '#d6a93d');

    const statsInnerX = statsX + 22;
    const statsInnerY = statsY + 60;
    const statsInnerW = statsW - 44;
    const statGap = 16;
    const statColW = Math.floor((statsInnerW - statGap) / 2);

    statRows.forEach(([label, value], index) => {
      const col = Math.floor(index / statRowsPerColumn);
      const row = index % statRowsPerColumn;
      const x = statsInnerX + col * (statColW + statGap);
      const y = statsInnerY + row * statRowH;
      card.fillStyle = row % 2 === 0 ? 'rgba(92, 56, 119, 0.34)' : 'rgba(255,255,255,0.028)';
      card.fillRect(x, y, statColW, 46);
      drawFighterCardText(card, label, x + 14, y + 15, 10, 'left', '#cbbcdc');
      drawFighterCardText(card, String(value).toUpperCase(), x + 14, y + 33, 12, 'left', '#fff0a8');
    });

    // Medals panel.
    const medalsX = padding;
    const medalsY = statsY + statsPanelH + panelGap;
    const medalsW = cardWidth - padding * 2;
    drawPanel(medalsX, medalsY, medalsW, medalsPanelH, `MEDALLAS · ${medalsEarned}/${FIGHTER_ORDER.length}`, '#8d6aa4');

    const gridX = medalsX + 20;
    const gridY = medalsY + 58;

    FIGHTER_ORDER.forEach((id, index) => {
      const fighter = FIGHTERS[id];
      const beaten = Boolean(fighterProgress(fighter).beaten);
      const col = index % medalColumns;
      const row = Math.floor(index / medalColumns);
      const x = gridX + col * (medalCellW + medalGap);
      const y = gridY + row * (medalCellH + medalGap);

      card.fillStyle = beaten ? 'rgba(87, 43, 112, 0.96)' : 'rgba(25, 16, 36, 0.92)';
      card.fillRect(x, y, medalCellW, medalCellH);
      card.strokeStyle = beaten ? '#f3cf62' : '#5c4a68';
      card.lineWidth = 3;
      card.strokeRect(x + 1.5, y + 1.5, medalCellW - 3, medalCellH - 3);

      const portrait = fighterPortraitImage(fighter, 'selectLarge') || fighterPortraitImage(fighter, 'badgeWin') || fighterPortraitImage(fighter, 'badgeLose');
      if (portrait) {
        card.save();
        if (!beaten) card.filter = 'grayscale(1) brightness(.48)';
        drawContainToCanvas(card, portrait, x + 10, y + 8, medalCellW - 20, medalImageH - 8);
        card.restore();
      }

      drawFighterCardText(card, fighter.name.toUpperCase(), x + medalCellW / 2, y + medalCellH - 22, 10, 'center', beaten ? '#fff2a7' : '#9a8ea0');
    });

    // Tiny bottom spacer for nicer finishing edge.
    drawFighterCardText(card, site, padding, cardHeight - 14, 10, 'left', 'rgba(220,210,232,0.72)');

    const save = (blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeName = (currentPlayerName() || 'Velada').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'Velada';
      link.href = url;
      link.download = `${safeName}-trainer-card.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatisticsSaveStatus('TRAINER CARD DESCARGADA');
    };

    if (canvasCard.toBlob) canvasCard.toBlob(save, 'image/png');
    else {
      const link = document.createElement('a');
      const safeName = (currentPlayerName() || 'Velada').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'Velada';
      link.href = canvasCard.toDataURL('image/png');
      link.download = `${safeName}-trainer-card.png`;
      link.click();
      setStatisticsSaveStatus('TRAINER CARD DESCARGADA');
    }
  }

  function completedFightCount() {
    if (progression?.completedFights) return progression.completedFights();
    const snapshot = progression?.snapshot?.();
    return Math.max(0, Number(snapshot?.record?.wins || 0)) + Math.max(0, Number(snapshot?.record?.losses || 0));
  }

  function tutorialCompleted() {
    return progression?.isTutorialCompleted?.() ?? true;
  }

  function canonFighterIds() {
    return FIGHTER_ORDER.filter((id) => Boolean(FIGHTERS[id]?.canon));
  }

  function fighterUnlockRule(fighter) {
    // IBAI fighters are a special category outside CANON/NOCANON and always obey
    // the Ibai Challenge rule. For the rest, canon:true means Historia; canon:false
    // is available from the beginning unless another explicit unlock rule exists.
    if (fighter?.unlock?.type === 'ibai-challenge') return fighter.unlock;
    if (fighter?.canon) return { type: 'story', requirement: 'defeat' };
    if (fighter?.unlock) return fighter.unlock;
    return { type: 'always' };
  }

  function fighterUnlockedForQuickplay(fighter) {
    if (!fighter) return false;
    const rule = fighterUnlockRule(fighter);
    if (rule.type === 'always') return true;
    if (rule.type === 'story') return Boolean(progression?.hasStoryDefeated?.(fighter.id));
    if (rule.type === 'ibai-challenge') return Boolean(progression?.hasIbaiChallengeDefeated?.(fighter.id));
    return Boolean(progression?.isFighterUnlocked?.(fighter.id));
  }

  function fighterUnlockDescription(fighter) {
    const rule = fighterUnlockRule(fighter);
    if (rule.type === 'story') return 'Bloqueado: Juega el modo historia';
    if (rule.type === 'ibai-challenge') return 'Bloqueado: Juega el Ibai challenge';
    return 'BLOQUEADO';
  }

  function setModeButtonState(button, bubble, unlocked, unlockedText, lockedText) {
    if (!button) return;
    button.disabled = !unlocked;
    button.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    button.classList.toggle('is-locked', !unlocked);
    if (bubble) bubble.textContent = unlocked ? unlockedText : lockedText;
  }

  function updatePlayModeLocks() {
    const tutorialDone = tutorialCompleted();
    const completed = completedFightCount();

    if (dom.menuTutorialRow) dom.menuTutorialRow.hidden = tutorialDone;

    setModeButtonState(
      dom.menuHistoryButton,
      null,
      tutorialDone,
      'Ruta fija de 5 combates.',
      'Completa el tutorial'
    );

    setModeButtonState(
      dom.menuQuickplayButton,
      null,
      tutorialDone,
      'Elige tu oponente.',
      'Completa el tutorial'
    );

    setModeButtonState(
      dom.menuIbaiChallengeButton,
      dom.menuIbaiChallengeHelpBubble,
      tutorialDone && completed >= 5,
      '¿Puedes derrotar todas las fases?',
      'Completa 5 combates'
    );

    // Torre ya no depende de una cantidad de combates. El punto exacto de Historia
    // se definirá más adelante; mientras no exista un milestone configurado, permanece bloqueada.
    const towerMilestone = modeConfig.tower?.unlockStoryMilestone;
    const towerUnlocked = tutorialDone
      && Boolean(towerMilestone)
      && Boolean(progression?.hasStoryMilestone?.(towerMilestone));
    setModeButtonState(
      dom.menuTowerButton,
      dom.menuTowerHelpBubble,
      towerUnlocked,
      'El último desafío, la torre infinita... ¿Hasta qué piso puedes llegar?',
      'Avanza en la historia'
    );
  }

  function registerStoryVictory(fighterId) {
    const fighter = FIGHTERS[String(fighterId || '')];
    if (!fighter?.canon) return false;
    progression?.recordStoryDefeat?.(fighter.id);
    refreshQuickplayGridSelection?.();

    const completed = progression?.allStoryFightersDefeated?.(canonFighterIds());
    if (completed && !progression?.isStoryEndingSeen?.()) {
      progression?.markStoryEndingSeen?.();
      if (typeof launchCompletionCredits === 'function') launchCompletionCredits();
    }
    return true;
  }
  function shouldPlayIntroFromMenu() {
    // Any fight launched from the home menu always runs the complete cinematic.
    // Only the REPEAT FIGHT action from the result screen bypasses the intro.
    return Boolean(introConfig && introConfig.enabled !== false);
  }

  function stopIntroVideo() {
    stopIntroSubtitleLoop(true);
    if (!dom.introVideo) return;
    try {
      dom.introVideo.pause();
      dom.introVideo.currentTime = 0;
    } catch (_) {}
  }

  function resetIntroSkipUi() {
    if (introSkipHoldRaf) cancelAnimationFrame(introSkipHoldRaf);
    introSkipHoldRaf = 0;
    introSkipHoldStartedAt = 0;
    introSkipHolding = false;
    introSkipHoldSource = '';
    if (!dom.introSkipButton) return;
    dom.introSkipButton.classList.remove('is-holding', 'is-complete');
    dom.introSkipButton.style.setProperty('--skip-progress', '0%');
    const label = dom.introSkipButton.querySelector('.intro-skip-label');
    if (label) label.textContent = 'MANTÉN PARA SALTAR';
  }

  function cancelIntroSkipHold(source = '') {
    if (source && introSkipHoldSource && source !== introSkipHoldSource) return;
    if (!introSkipHolding && !introSkipHoldRaf) return;
    resetIntroSkipUi();
  }

  function completeIntroSkipHold() {
    if (!introSkipHolding) return;
    introSkipHolding = false;
    introSkipHoldSource = '';
    if (introSkipHoldRaf) cancelAnimationFrame(introSkipHoldRaf);
    introSkipHoldRaf = 0;
    if (dom.introSkipButton) {
      dom.introSkipButton.classList.remove('is-holding');
      dom.introSkipButton.classList.add('is-complete');
      dom.introSkipButton.style.setProperty('--skip-progress', '100%');
      const label = dom.introSkipButton.querySelector('.intro-skip-label');
      if (label) label.textContent = 'SALTANDO...';
    }
    const resolveSkip = introSkipResolve;
    introSkipResolve = null;
    if (resolveSkip) resolveSkip();
  }

  function updateIntroSkipHold(now) {
    if (!introSkipHolding) return;
    const holdMs = Math.max(500, Number(introConfig.skipHoldSeconds || 3) * 1000);
    const progress = clamp((now - introSkipHoldStartedAt) / holdMs, 0, 1);
    if (dom.introSkipButton) {
      dom.introSkipButton.style.setProperty('--skip-progress', `${Math.round(progress * 100)}%`);
    }
    if (progress >= 1) {
      completeIntroSkipHold();
      return;
    }
    introSkipHoldRaf = requestAnimationFrame(updateIntroSkipHold);
  }

  function beginIntroSkipHold(event) {
    if (!dom.introSkipButton || state.phase !== 'intro' || !introSkipResolve) return;
    event?.preventDefault?.();
    if (introSkipHolding) return;
    resetIntroSkipUi();
    introSkipHolding = true;
    introSkipHoldSource = 'pointer';
    introSkipHoldStartedAt = performance.now();
    dom.introSkipButton.classList.add('is-holding');
    introSkipHoldRaf = requestAnimationFrame(updateIntroSkipHold);
  }

  function beginIntroKeyboardSkipHold(code, event) {
    if (!dom.introSkipButton || state.phase !== 'intro' || !introSkipResolve) return;
    event?.preventDefault?.();
    if (introSkipHolding) return;
    resetIntroSkipUi();
    introSkipHolding = true;
    introSkipHoldSource = `key:${code}`;
    introSkipHoldStartedAt = performance.now();
    dom.introSkipButton.classList.add('is-holding');
    introSkipHoldRaf = requestAnimationFrame(updateIntroSkipHold);
  }

  function cancelIntroKeyboardSkipHold(code) {
    cancelIntroSkipHold(`key:${code}`);
  }

  function resetIntroOverlay() {
    introSkipResolve = null;
    resetIntroSkipUi();
    if (!dom.introSequence) return;
    dom.introSequence.className = 'intro-sequence hidden';
    dom.introSequence.setAttribute('aria-hidden', 'true');
    stopIntroVideo();
    dom.gameMenu.classList.remove('intro-launching');
  }

  function cancelIntroSequence() {
    introRunToken += 1;
    stopIntroVideo();
    resetIntroOverlay();
  }

  function playIntroVideoToEnd(token) {
    return new Promise((resolve) => {
      if (!dom.introVideo || !introConfig.video) {
        resolve(false);
        return;
      }

      let settled = false;
      resetIntroSkipUi();
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        dom.introVideo.removeEventListener('ended', onEnded);
        dom.introVideo.removeEventListener('error', onError);
        stopIntroSubtitleLoop(true);
        introSkipResolve = null;
        dom.introSequence?.classList.remove('can-skip');
        resetIntroSkipUi();
        resolve(ok && token === introRunToken);
      };
      const onEnded = () => finish(true);
      const onError = () => finish(false);

      introSkipResolve = () => {
        stopIntroVideo();
        finish(true);
      };
      dom.introSequence?.classList.add('can-skip');

      dom.introVideo.addEventListener('ended', onEnded, { once: true });
      dom.introVideo.addEventListener('error', onError, { once: true });
      try {
        ensureAudioReady().catch(() => {});
        dom.introVideo.currentTime = 0;
        dom.introVideo.volume = introVideoAudioSource ? 1 : (muted ? 0 : channelVolume('music'));
        startIntroSubtitleLoop();
        const promise = dom.introVideo.play();
        if (promise?.catch) promise.catch(() => finish(false));
      } catch (_) {
        finish(false);
      }
    });
  }

  function restoreMainIntroVideoSource() {
    if (!dom.introVideo || !introConfig.video) return;
    const source = introVideoBlobUrl || introConfig.video;
    if (dom.introVideo.src !== source) {
      dom.introVideo.src = source;
      dom.introVideo.preload = 'auto';
      dom.introVideo.load();
    }
  }

  function playModeVideoToEnd(token, videoPath) {
    return new Promise((resolve) => {
      if (!dom.introVideo || !videoPath) {
        resolve(false);
        return;
      }

      let settled = false;
      resetIntroSkipUi();
      stopIntroSubtitleLoop(true);
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        dom.introVideo.removeEventListener('ended', onEnded);
        dom.introVideo.removeEventListener('error', onError);
        introSkipResolve = null;
        dom.introSequence?.classList.remove('can-skip');
        resetIntroSkipUi();
        resolve(ok && token === introRunToken);
      };
      const onEnded = () => finish(true);
      const onError = () => finish(false);

      introSkipResolve = () => {
        stopIntroVideo();
        finish(true);
      };
      dom.introSequence?.classList.add('can-skip');
      dom.introVideo.addEventListener('ended', onEnded, { once: true });
      dom.introVideo.addEventListener('error', onError, { once: true });

      try {
        dom.introVideo.pause();
        dom.introVideo.src = videoPath;
        dom.introVideo.preload = 'auto';
        dom.introVideo.load();
        ensureAudioReady().catch(() => {});
        dom.introVideo.currentTime = 0;
        dom.introVideo.volume = introVideoAudioSource ? 1 : (muted ? 0 : channelVolume('music'));
        const promise = dom.introVideo.play();
        if (promise?.catch) promise.catch(() => finish(false));
      } catch (_) {
        finish(false);
      }
    });
  }

  async function playModeCinematic(videoPath) {
    if (!videoPath || !dom.introSequence) return;
    const token = ++introRunToken;
    const blackoutMs = (Number(introConfig.blackoutSeconds) || 0.85) * 1000;
    const whiteRevealMs = (Number(introConfig.whiteRevealSeconds) || 0.52) * 1000;

    state.phase = 'intro';
    keys.clear();
    stopMenuMusic();
    stopFighterSelectAudio();
    stopTheme();
    hidePauseMenu();
    hideOverlay();
    dom.gameCard.classList.remove('is-playing');
    dom.menuPlayButton.disabled = true;
    dom.gameMenu.classList.add('intro-launching');

    dom.introSequence.style.setProperty('--intro-blackout-duration', `${blackoutMs}ms`);
    dom.introSequence.style.setProperty('--intro-white-reveal-duration', `${whiteRevealMs}ms`);
    dom.introSequence.className = 'intro-sequence closing';
    dom.introSequence.setAttribute('aria-hidden', 'false');

    await wait(blackoutMs);
    if (token !== introRunToken) return;
    dom.introSequence.className = 'intro-sequence black video-mode';
    dom.gameMenu.classList.add('hidden');
    await playModeVideoToEnd(token, videoPath);
    if (token !== introRunToken) return;
    stopIntroVideo();
    restoreMainIntroVideoSource();
    resetIntroOverlay();
    dom.menuPlayButton.disabled = !assetsReady;
  }

  async function activateFighterById(id) {
    const index = FIGHTER_ORDER.indexOf(id);
    if (index < 0) throw new Error(`Fighter desconocido: ${id}`);
    selectedFighterIndex = index;
    const fighter = FIGHTERS[id];
    await activateFighter(fighter);
    return fighter;
  }

  async function startIbaiChallenge() {
    if (!assetsReady || !IBAI_CHALLENGE_ORDER.length || !tutorialCompleted() || completedFightCount() < 3) return;
    resetRunMode('ibaiChallenge');
    const videoPath = modeConfig.ibaiChallenge?.video || '';
    await playModeCinematic(videoPath);
    runMode.challengeIndex = 0;
    runMode.difficultyMultiplier = 1;
    progression?.recordIbaiChallengeStage?.(1);
    await activateFighterById(IBAI_CHALLENGE_ORDER[0]);
    startFight();
  }

  async function startTowerMode() {
    if (!assetsReady || !tutorialCompleted() || completedFightCount() < 5) return;
    resetRunMode('tower');
    runMode.towerFloor = 1;
    runMode.difficultyMultiplier = 1;
    const id = randomTowerFighterId();
    if (!id) return;
    await activateFighterById(id);
    startFight();
  }

  async function advanceModeAfterResult() {
    if (runMode.type === 'tutorial' && tutorialIsSparring?.()) {
      restartTutorialSparFight?.();
      return;
    }

    if (runMode.type === 'story') {
      openStoryMenu?.();
      return;
    }

    if (runMode.type === 'ibaiChallenge') {
      if (runMode.finished || state.result?.winner !== 'player') {
        showGameMenu();
        return;
      }
      runMode.challengeIndex += 1;
      const nextId = IBAI_CHALLENGE_ORDER[runMode.challengeIndex];
      if (!nextId) {
        showGameMenu();
        return;
      }
      const step = Math.max(0, Number(modeConfig.ibaiChallenge?.difficultyStep ?? 0.05));
      runMode.difficultyMultiplier = 1 + runMode.challengeIndex * step;
      progression?.recordIbaiChallengeStage?.(runMode.challengeIndex + 1);
      await activateFighterById(nextId);
      startFight();
      return;
    }

    if (runMode.type === 'tower') {
      if (runMode.finished || state.result?.winner !== 'player') {
        showGameMenu();
        return;
      }
      runMode.towerFloor += 1;
      // Tower bonuses are derived from the floor in currentTowerStackCount().
      // Both player and opponent stop stacking after the configured maximum.
      runMode.difficultyMultiplier = 1;
      const id = randomTowerFighterId();
      if (!id) {
        showGameMenu();
        return;
      }
      await activateFighterById(id);
      startFight();
      return;
    }

    restartFightFromResults();
  }

  async function playIntroSequence() {
    if (!dom.introSequence) {
      startFight();
      return;
    }

    const token = ++introRunToken;
    const blackoutMs = (Number(introConfig.blackoutSeconds) || 0.85) * 1000;
    const fallbackHoldMs = (Number(introConfig.fallbackBlackHoldSeconds) || 0.30) * 1000;
    const whiteRevealMs = (Number(introConfig.whiteRevealSeconds) || 0.52) * 1000;

    state.phase = 'intro';
    keys.clear();
    stopMenuMusic();
    stopFighterSelectAudio();
    stopTheme();
    hidePauseMenu();
    hideOverlay();
    closeOptionsMenu();
    closeInformationMenu();
    dom.gameCard.classList.remove('is-playing');
    dom.menuPlayButton.disabled = true;
    dom.gameMenu.classList.add('intro-launching');

    dom.introSequence.style.setProperty('--intro-blackout-duration', `${blackoutMs}ms`);
    dom.introSequence.style.setProperty('--intro-white-reveal-duration', `${whiteRevealMs}ms`);
    dom.introSequence.className = 'intro-sequence closing';
    dom.introSequence.setAttribute('aria-hidden', 'false');
    setStatus('Iniciando presentacion.');

    await wait(blackoutMs);
    if (token !== introRunToken) return;

    dom.introSequence.className = 'intro-sequence black video-mode';
    dom.gameMenu.classList.add('hidden');

    let videoPlayed = false;
    if (introConfig.video && (introVideoReady || dom.introVideo?.src)) {
      videoPlayed = await playIntroVideoToEnd(token);
    }
    if (!videoPlayed) {
      await wait(fallbackHoldMs);
    }
    if (token !== introRunToken) return;

    stopIntroVideo();

    // sequence.mp4 finishes on white. Hold that white frame, start the fight
    // underneath it, then reveal the canvas with an inverse white flash.
    dom.introSequence.className = 'intro-sequence white-hold';
    startFight();
    if (token !== introRunToken) return;
    await wait(34);
    dom.introSequence.className = 'intro-sequence white-opening';
    await wait(whiteRevealMs);
    if (token !== introRunToken) return;

    resetIntroOverlay();
    dom.menuPlayButton.disabled = !assetsReady;
  }

  function startFightFromMenu() {
    if (!assetsReady) return;
    resetRunMode('quickplay');
    syncSelectedOpponentUi();
    if (shouldPlayIntroFromMenu()) {
      playIntroSequence();
      return;
    }
    startFight();
  }

  function setStatus(text, narrated = false) {
    if (!dom.fightStatus) return;
    dom.fightStatus.textContent = text;
    dom.fightStatus.classList.toggle('narrated', narrated);
    dom.fightStatus.classList.remove('is-visible');
    // Force animation restart so consecutive combat messages always fade independently.
    void dom.fightStatus.offsetWidth;
    dom.fightStatus.classList.add('is-visible');
  }

  function announceCombat(kind) {
    if (tutorialIsActive?.()) return;
    const lines = commentaryLines[kind];
    if (!lines || !lines.length) return;
    const speaker = commentators[Math.floor(Math.random() * commentators.length)];
    const opponentName = selectedOpponentProfile().name;
    const template = lines[Math.floor(Math.random() * lines.length)];
    const line = template.split('{opponent}').join(opponentName);
    setStatus(`${speaker}: ${line}`, true);
  }

  const tutorialConfig = modeConfig.tutorial || {};

  const TUTORIAL_INTRO_CONVERSATION = Object.freeze([
    Object.freeze({
      text: 'Aquí vas a tener que hacer las cosas bien antes de poderte dar por entrenado.',
      pose: 'trainerArmsCrossed'
    }),
    Object.freeze({
      text: 'No necesito que llegues sabiendo pelear. Necesito que prestes atención, repitas lo que haga falta y no te rindas cuando algo no salga a la primera.',
      pose: 'trainerCommenting'
    }),
    Object.freeze({
      text: 'En este gimnasio equivocarse no es perder el tiempo. Es la forma de descubrir qué tienes que corregir antes de subir a un ring de verdad.',
      pose: 'trainerPointing'
    }),
    Object.freeze({
      text: 'Haz bien lo básico, mantén la cabeza fría y lo demás se construye encima. Si estás dispuesto a trabajar, yo estoy dispuesto a entrenarte.',
      pose: 'trainerCommenting'
    }),
    Object.freeze({
      text: 'Bien. Empecemos por lo más importante: moverte, administrar tu estamina y saber cuándo golpear o salir de la línea de ataque.',
      pose: 'trainerPointing'
    })
  ]);

  let tutorialState = null;
  let tutorialTrainerBundle = null;
  let tutorialGymBackground = null;
  let tutorialGymRing = null;
  let tutorialRestoreFighterIndex = null;
  let tutorialPoseTimer = 0;
  let tutorialStepTimer = 0;
  let tutorialVisual = null;

  let creditsRunToken = 0;
  let creditsScrollRaf = 0;
  let creditsSource = 'information';

  function tutorialIsActive() {
    return Boolean(tutorialState?.active && runMode.type === 'tutorial');
  }

  function tutorialIsLesson() {
    return Boolean(tutorialIsActive() && tutorialState?.mode === 'lesson');
  }

  function tutorialIsSparring() {
    return Boolean(tutorialIsActive() && tutorialState?.mode === 'spar');
  }

  function currentRoundDurationSeconds() {
    if (tutorialIsSparring()) return Math.max(10, Number(tutorialConfig.sparRoundSeconds || 30));
    return gameConfig.roundSeconds;
  }

  function tutorialInputAllowed(kind) {
    if (!tutorialIsActive()) return true;
    if (tutorialIsSparring()) return true;
    if (!tutorialIsLesson()) return false;
    if (kind === 'move') return tutorialState.step === 'movement' || tutorialState.step === 'dodge';
    if (kind === 'attack') return tutorialState.step === 'stamina' || tutorialState.step === 'punches';
    if (kind === 'block') return false;
    return false;
  }

  function clearTutorialTimers() {
    if (tutorialPoseTimer) window.clearTimeout(tutorialPoseTimer);
    if (tutorialStepTimer) window.clearTimeout(tutorialStepTimer);
    tutorialPoseTimer = 0;
    tutorialStepTimer = 0;
  }

  function resetTutorialVisual() {
    clearTutorialTimers();
    tutorialVisual = {
      pose: 'trainerIdle',
      poolIndex: 0,
      sequence: null,
      sequenceStartedAt: 0,
      sequenceFrameMs: 135,
      sequenceCallback: null,
      commentingIndex: chooseTrainerPoolIndex('trainerCommenting'),
      commentingChangeAt: Math.random() < 0.5 ? 2 : 3,
      nextBlinkAt: performance.now() + rand(4500, 9000)
    };
  }

  function trainerFrames(name) {
    return (activeOpponentSprites?.[name] || []).filter(Boolean);
  }

  function chooseTrainerPoolIndex(name) {
    const frames = trainerFrames(name);
    return frames.length ? Math.floor(Math.random() * frames.length) : 0;
  }

  function setTrainerIdle() {
    if (!tutorialVisual) resetTutorialVisual();
    tutorialVisual.pose = 'trainerIdle';
    tutorialVisual.poolIndex = 0;
    tutorialVisual.nextBlinkAt = performance.now() + rand(4500, 9000);
  }

  function setTrainerPoolPose(name, holdMs = 850) {
    if (!tutorialVisual) resetTutorialVisual();
    if (tutorialPoseTimer) window.clearTimeout(tutorialPoseTimer);
    tutorialVisual.sequence = null;
    tutorialVisual.pose = name;

    if (name === 'trainerCommenting') tutorialVisual.poolIndex = tutorialVisual.commentingIndex;
    else tutorialVisual.poolIndex = chooseTrainerPoolIndex(name);

    tutorialPoseTimer = window.setTimeout(() => {
      tutorialPoseTimer = 0;
      if (tutorialIsLesson() && tutorialVisual?.pose === name && !tutorialVisual.sequence) setTrainerIdle();
    }, Math.max(250, Number(holdMs || 850)));
  }

  function playTrainerSequence(name, callback = null, frameMs = 135) {
    if (!tutorialVisual) resetTutorialVisual();
    if (tutorialPoseTimer) window.clearTimeout(tutorialPoseTimer);
    tutorialPoseTimer = 0;
    tutorialVisual.sequence = name;
    tutorialVisual.sequenceStartedAt = performance.now();
    tutorialVisual.sequenceFrameMs = Math.max(70, Number(frameMs || 135));
    tutorialVisual.sequenceCallback = typeof callback === 'function' ? callback : null;
  }

  function completeTrainerSequence() {
    if (!tutorialVisual?.sequence) return;
    const callback = tutorialVisual.sequenceCallback;
    tutorialVisual.sequence = null;
    tutorialVisual.sequenceCallback = null;
    setTrainerIdle();
    if (callback) window.setTimeout(callback, 0);
  }

  function currentTrainerTutorialImage() {
    if (!tutorialIsLesson()) return null;
    if (!tutorialVisual) resetTutorialVisual();

    const now = performance.now();
    if (!tutorialVisual.sequence && tutorialVisual.pose === 'trainerIdle' && now >= tutorialVisual.nextBlinkAt) {
      playTrainerSequence('trainerBlink', null, 110);
    }

    if (tutorialVisual.sequence) {
      const frames = trainerFrames(tutorialVisual.sequence);
      if (frames.length) {
        const elapsed = Math.max(0, now - tutorialVisual.sequenceStartedAt);
        const index = Math.floor(elapsed / tutorialVisual.sequenceFrameMs);
        if (index < frames.length) return frames[index];
        completeTrainerSequence();
      } else {
        completeTrainerSequence();
      }
    }

    if (tutorialVisual.pose === 'trainerIdle') {
      const frames = trainerFrames('trainerIdle');
      if (frames.length) return frames[Math.floor(animationClock * 4) % frames.length];
    }

    const pool = trainerFrames(tutorialVisual.pose);
    if (pool.length) return pool[tutorialVisual.poolIndex % pool.length];
    return pickAnimatedFrame(activeOpponentSprites?.idle, 4);
  }

  function currentTrainerSparResultImage() {
    if (!tutorialIsSparring() || state.phase !== 'finished' || !tutorialState?.resultSequenceName) return null;
    const frames = trainerFrames(tutorialState.resultSequenceName);
    if (!frames.length) return null;
    const elapsed = Math.max(0, performance.now() - Number(tutorialState.resultSequenceStartedAt || 0));
    const frameMs = 170;
    return frames[Math.min(frames.length - 1, Math.floor(elapsed / frameMs))];
  }

  function tutorialDialogue(text, pose = 'trainerCommenting') {
    if (!tutorialIsLesson()) return;
    tutorialState.bubbles += 1;
    if (tutorialVisual && tutorialState.bubbles >= tutorialVisual.commentingChangeAt) {
      const frames = trainerFrames('trainerCommenting');
      let nextIndex = chooseTrainerPoolIndex('trainerCommenting');
      if (frames.length > 1 && nextIndex === tutorialVisual.commentingIndex) {
        nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (frames.length - 1))) % frames.length;
      }
      tutorialVisual.commentingIndex = nextIndex;
      tutorialVisual.commentingChangeAt = tutorialState.bubbles + (Math.random() < 0.5 ? 2 : 3);
    }
    if (dom.tutorialSpeechText) dom.tutorialSpeechText.textContent = text;
    setTrainerPoolPose(pose, 1050);
  }

  function tutorialProgressLines(lines = []) {
    if (!dom.tutorialProgress) return;
    dom.tutorialProgress.innerHTML = lines
      .filter(Boolean)
      .map((line) => `<div class="tutorial-progress-line">${line}</div>`)
      .join('');
    dom.tutorialProgress.hidden = !lines.filter(Boolean).length;
  }

  function hideTutorialActionButtons() {
    if (dom.tutorialNextButton) dom.tutorialNextButton.hidden = true;
    if (dom.tutorialPracticeAgainButton) dom.tutorialPracticeAgainButton.hidden = true;
    if (dom.tutorialFightButton) dom.tutorialFightButton.hidden = true;
  }

  function showTutorialNextButton(label = 'CONTINUAR') {
    hideTutorialActionButtons();
    if (!dom.tutorialNextButton) return;
    dom.tutorialNextButton.textContent = label;
    dom.tutorialNextButton.hidden = false;
  }

  function showTutorialDecisionButtons() {
    hideTutorialActionButtons();
    if (dom.tutorialPracticeAgainButton) dom.tutorialPracticeAgainButton.hidden = false;
    if (dom.tutorialFightButton) dom.tutorialFightButton.hidden = false;
  }

  function showTutorialUi() {
    if (!dom.tutorialUi) return;
    dom.tutorialUi.classList.remove('hidden');
    dom.tutorialUi.setAttribute('aria-hidden', 'false');
    if (dom.tutorialSpeaker) dom.tutorialSpeaker.textContent = TRAINER_PROFILE.name.toUpperCase();
  }

  function hideTutorialUi() {
    hideTutorialActionButtons();
    if (!dom.tutorialUi) return;
    dom.tutorialUi.classList.add('hidden');
    dom.tutorialUi.setAttribute('aria-hidden', 'true');
  }

  function tutorialCenterFighters() {
    state.player.x = gameConfig.playerInitialX ?? 427;
    state.opponent.x = gameConfig.opponentInitialX ?? 421;
    state.player.lastMoveX = 0;
    state.player.moveHoldTime = 0;
    keys.clear();
  }

  function tutorialStepReaction(next) {
    if (!tutorialIsLesson() || tutorialState.transitioning) return;
    tutorialState.transitioning = true;
    if (Math.random() < 0.33 && trainerFrames('trainerNod').length) {
      playTrainerSequence('trainerNod', next, 125);
    } else {
      tutorialStepTimer = window.setTimeout(next, 260);
    }
  }

  function resetTutorialPracticeCounters() {
    if (!tutorialState) return;
    tutorialState.movesTotal = 0;
    tutorialState.movesLeft = 0;
    tutorialState.movesRight = 0;
    tutorialState.staminaPunchDone = false;
    tutorialState.punchLeft = 0;
    tutorialState.punchRight = 0;
    tutorialState.receivedHit = false;
    tutorialState.dodgeLeft = 0;
    tutorialState.dodgeRight = 0;
    tutorialState.dodgeIntent = '';
    tutorialState.expectedDodge = '';
    tutorialState.attackScheduledAt = 0;
    tutorialState.transitioning = false;
  }

  function tutorialShowConversationLine() {
    if (!tutorialIsLesson() || tutorialState.step !== 'conversation') return;
    const index = clamp(Number(tutorialState.conversationIndex || 0), 0, TUTORIAL_INTRO_CONVERSATION.length - 1);
    const line = TUTORIAL_INTRO_CONVERSATION[index];
    tutorialDialogue(line.text, line.pose);
    tutorialProgressLines([]);
    const finalLine = index >= TUTORIAL_INTRO_CONVERSATION.length - 1;
    showTutorialNextButton(finalLine ? 'EMPEZAR' : 'CONTINUAR');
  }

  function tutorialAdvanceConversation() {
    if (!tutorialIsLesson() || tutorialState.step !== 'conversation') return;
    if (tutorialState.conversationIndex < TUTORIAL_INTRO_CONVERSATION.length - 1) {
      tutorialState.conversationIndex += 1;
      tutorialShowConversationLine();
      return;
    }
    hideTutorialActionButtons();
    resetTutorialPracticeCounters();
    tutorialSetStep('movement');
  }

  function tutorialSetStep(step) {
    if (!tutorialIsLesson()) return;
    tutorialState.step = step;
    tutorialState.transitioning = false;
    tutorialState.dodgeIntent = '';
    tutorialState.expectedDodge = '';
    tutorialState.attackScheduledAt = 0;
    hideTutorialActionButtons();
    tutorialCenterFighters();

    if (step === 'movement') {
      tutorialDialogue('Primero, muévete con A y D. Haz al menos seis movimientos y asegúrate de ir como mínimo dos veces hacia cada lado.', 'trainerPointing');
      tutorialProgressLines([
        `MOVIMIENTOS ${tutorialState.movesTotal}/6`,
        `A · IZQUIERDA ${tutorialState.movesLeft}/2`,
        `D · DERECHA ${tutorialState.movesRight}/2`
      ]);
      return;
    }

    if (step === 'stamina') {
      tutorialDialogue('La barra de ESTAMINA limita tus acciones. Lanza un golpe con J o K y fíjate en cómo baja y luego vuelve a recuperarse.', 'trainerPointing');
      tutorialProgressLines(['LANZA 1 GOLPE']);
      return;
    }

    if (step === 'punches') {
      tutorialDialogue('Ahora practica el golpeo básico. Necesito seis golpes con J y seis golpes con K.', 'trainerCommenting');
      tutorialProgressLines([
        `J ${tutorialState.punchLeft}/6`,
        `K ${tutorialState.punchRight}/6`
      ]);
      return;
    }

    if (step === 'receive') {
      tutorialDialogue('Cuando recibes un golpe también pierdes estamina. No hace falta memorizar una cantidad: solo recuerda que recibir daño también te cansa.', 'trainerArmsCrossed');
      tutorialProgressLines(['RECIBE 1 GOLPE']);
      tutorialState.attackScheduledAt = performance.now() + 1250;
      return;
    }

    if (step === 'dodge') {
      tutorialDialogue('Por último, vamos a practicar las esquivas. Te atacaré hacia un lado al azar. Esquiva tres veces hacia cada lado.', 'trainerPointing');
      tutorialProgressLines([
        `IZQUIERDA ${tutorialState.dodgeLeft}/3`,
        `DERECHA ${tutorialState.dodgeRight}/3`,
        'PREPÁRATE...'
      ]);
      tutorialState.attackScheduledAt = performance.now() + 1250;
      return;
    }

    if (step === 'decision') {
      tutorialDialogue('¿Entendiste todo? Si quieres, practicamos otra vez. Si estás listo, demuéstramelo peleando conmigo.', 'trainerArmsCrossed');
      tutorialProgressLines([]);
      showTutorialDecisionButtons();
    }
  }

  async function prepareTutorialAssets() {
    tutorialTrainerBundle = await loadFighterAssets(TRAINER_PROFILE);
    const [background, ring] = await Promise.all([
      tutorialConfig.gymBackground
        ? loadImage(tutorialConfig.gymBackground).catch(() => null)
        : Promise.resolve(null),
      tutorialConfig.gymRing
        ? loadImage(tutorialConfig.gymRing).catch(() => null)
        : Promise.resolve(null)
    ]);
    tutorialGymBackground = background;
    tutorialGymRing = ring;
    return Boolean(tutorialTrainerBundle);
  }

  async function startTutorialMode() {
    if (!assetsReady || tutorialCompleted() || tutorialIsActive()) return;

    tutorialRestoreFighterIndex = selectedFighterIndex;
    const assetsPromise = prepareTutorialAssets();
    const videoPath = String(tutorialConfig.video || '').trim();
    if (videoPath) await playModeCinematic(videoPath);

    try {
      await assetsPromise;
    } catch (error) {
      console.error('[tutorial] No se pudieron cargar los assets del entrenador.', error);
      setStatus('No se pudieron cargar los assets del tutorial.');
      return;
    }

    resetRunMode('tutorial');
    activeFighter = TRAINER_PROFILE;
    activeOpponentSprites = tutorialTrainerBundle.sprites;
    stopMenuMusic();
    stopFighterSelectAudio();
    stopTheme();
    stopTransientFightAudio();
    hidePauseMenu();
    hideOverlay();
    hideGameMenu();
    keys.clear();
    resetFight();

    state.phase = 'fighting';
    state.round = 1;
    state.roundTime = currentRoundDurationSeconds();
    state.playerHealth = gameConfig.maxHealth;
    state.opponentHealth = gameConfig.maxHealth;
    state.player.stamina = gameConfig.staminaMax;
    state.opponent.state = 'idle';
    state.opponent.attack = null;
    state.opponent.cooldown = 999;
    lastTime = performance.now();

    tutorialState = {
      active: true,
      mode: 'lesson',
      step: 'conversation',
      conversationIndex: 0,
      bubbles: 0,
      movesTotal: 0,
      movesLeft: 0,
      movesRight: 0,
      staminaPunchDone: false,
      punchLeft: 0,
      punchRight: 0,
      receivedHit: false,
      dodgeLeft: 0,
      dodgeRight: 0,
      dodgeIntent: '',
      expectedDodge: '',
      attackScheduledAt: 0,
      transitioning: false,
      resultSequenceName: '',
      resultSequenceStartedAt: 0
    };
    resetTutorialVisual();
    showTutorialUi();
    syncOpponentHudPortrait(TRAINER_PROFILE);
    if (dom.opponentNameText) dom.opponentNameText.textContent = TRAINER_PROFILE.name.toUpperCase();
    tutorialShowConversationLine();
    updateHud();
    setStatus('Tutorial.');
  }

  function abortTutorialMode() {
    if (!tutorialState?.active) return;
    clearTutorialTimers();
    tutorialState.active = false;
    hideTutorialUi();
    keys.clear();

    const restoreIndex = clamp(Number(tutorialRestoreFighterIndex ?? 0), 0, Math.max(0, FIGHTER_ORDER.length - 1));
    tutorialRestoreFighterIndex = null;
    const fighter = fighterAt(restoreIndex);
    const bundle = fighter ? fighterAssetCache.get(fighter.id) : null;
    if (fighter && bundle) {
      selectedFighterIndex = restoreIndex;
      quickplayCursorIndex = restoreIndex;
      activeFighter = fighter;
      activeOpponentSprites = bundle.sprites;
      syncSelectedOpponentUi();
    }
  }

  function restartTutorialPractice() {
    if (!tutorialIsLesson()) return;
    clearTutorialTimers();
    resetFight();
    state.phase = 'fighting';
    state.round = 1;
    state.roundTime = currentRoundDurationSeconds();
    state.opponent.cooldown = 999;
    resetTutorialPracticeCounters();
    resetTutorialVisual();
    showTutorialUi();
    tutorialSetStep('movement');
    updateHud();
  }

  function startTutorialSparFight() {
    if (!tutorialIsActive()) return;
    clearTutorialTimers();
    hideTutorialUi();
    tutorialState.mode = 'spar';
    tutorialState.step = 'spar';
    tutorialState.resultSequenceName = '';
    tutorialState.resultSequenceStartedAt = 0;
    keys.clear();
    stopTheme();
    stopTransientFightAudio();
    resetFight();
    state.roundTime = currentRoundDurationSeconds();
    lastTime = performance.now();
    startRound(1);
    if (dom.opponentNameText) dom.opponentNameText.textContent = TRAINER_PROFILE.name.toUpperCase();
    setStatus('Pelea de entrenamiento.');
  }

  function restartTutorialSparFight() {
    if (!tutorialIsSparring()) return;
    hideOverlay();
    startTutorialSparFight();
  }

  function finishTutorialSparFight(outcome, extra = {}) {
    if (!tutorialIsSparring() || state.phase === 'finished') return;
    state.phase = 'finished';
    state.player.action = null;
    state.opponent.attack = null;
    keys.clear();
    stopTheme();

    const playerWon = outcome === 'ko_win' || outcome === 'decision_win';
    tutorialState.resultSequenceName = playerWon ? 'lose' : 'victory';
    tutorialState.resultSequenceStartedAt = performance.now();
    if (playerWon) progression?.completeTutorial?.();

    const resultLabels = {
      ko_win: 'ENTRENAMIENTO SUPERADO',
      decision_win: 'ENTRENAMIENTO SUPERADO',
      decision_loss: 'ENTRENAMIENTO NO SUPERADO',
      ko_loss: 'ENTRENAMIENTO NO SUPERADO'
    };
    const title = resultLabels[outcome] || (playerWon ? 'ENTRENAMIENTO SUPERADO' : 'ENTRENAMIENTO NO SUPERADO');

    setOverlayMode('result');
    showOverlay();
    dom.overlayKicker.textContent = `PELEA CON ${TRAINER_PROFILE.name.toUpperCase()}`;
    dom.overlayTitle.textContent = title;
    dom.overlayText.textContent = playerWon
      ? 'Ya estás listo para pelear por tu cuenta.'
      : 'Todavía no. Puedes repetir la pelea o volver al menú y comenzar el entrenamiento desde cero.';
    dom.overlayStats.innerHTML = [
      statHtml(Math.round(state.stats.playerDamage), 'Daño hecho'),
      statHtml(state.stats.punchesLanded, 'Golpes conectados'),
      statHtml(state.stats.dodges, 'Esquivas'),
      statHtml(state.stats.counters, 'Contras'),
      statHtml(Math.max(0, Math.ceil(state.playerHealth)), 'Tu vida'),
      statHtml(Math.max(0, Number(state.stats.opponentHits || 0)), 'Golpes recibidos')
    ].join('');
    dom.overlayStats.classList.remove('hidden');
    dom.startButton.hidden = false;
    dom.startButton.textContent = 'REPETIR PELEA';
    dom.menuReturnButton.hidden = false;
    dom.menuReturnButton.textContent = 'IR AL MENÚ';

    state.result = {
      outcome,
      winner: playerWon ? 'player' : 'opponent',
      close: Boolean(extra.close),
      round: state.round,
      playerHealth: Math.max(0, state.playerHealth),
      opponentHealth: Math.max(0, state.opponentHealth),
      stats: { ...state.stats },
      tutorial: true,
      scores: extra.playerScore == null ? null : {
        player: extra.playerScore,
        opponent: extra.opponentScore
      }
    };
    updatePlayModeLocks?.();
    setStatus(title.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + '.');
    window.dispatchEvent(new CustomEvent('streamhub:boxing-result', { detail: state.result }));
  }

  function tutorialOnMove(direction) {
    if (!tutorialIsLesson()) return;
    if (tutorialState.step === 'movement') {
      tutorialState.movesTotal += 1;
      if (direction === 'left') tutorialState.movesLeft += 1;
      if (direction === 'right') tutorialState.movesRight += 1;
      tutorialProgressLines([
        `MOVIMIENTOS ${Math.min(tutorialState.movesTotal, 6)}/6`,
        `A · IZQUIERDA ${Math.min(tutorialState.movesLeft, 2)}/2`,
        `D · DERECHA ${Math.min(tutorialState.movesRight, 2)}/2`
      ]);
      if (tutorialState.movesTotal >= 6 && tutorialState.movesLeft >= 2 && tutorialState.movesRight >= 2) {
        tutorialStepReaction(() => tutorialSetStep('stamina'));
      }
      return;
    }

    if (tutorialState.step === 'dodge' && tutorialState.expectedDodge) tutorialState.dodgeIntent = direction;
  }

  function tutorialOnPlayerAttack(type) {
    if (!tutorialIsLesson()) return;
    if (tutorialState.step === 'stamina' && !tutorialState.staminaPunchDone) {
      tutorialState.staminaPunchDone = true;
      tutorialProgressLines(['ESTAMINA CONSUMIDA · OBSERVA CÓMO SE RECUPERA']);
      tutorialStepTimer = window.setTimeout(() => tutorialStepReaction(() => tutorialSetStep('punches')), 1200);
      return;
    }

    if (tutorialState.step !== 'punches') return;
    if (type === 'left') tutorialState.punchLeft += 1;
    if (type === 'right') tutorialState.punchRight += 1;
    tutorialProgressLines([
      `J ${Math.min(tutorialState.punchLeft, 6)}/6`,
      `K ${Math.min(tutorialState.punchRight, 6)}/6`
    ]);
    if (tutorialState.punchLeft >= 6 && tutorialState.punchRight >= 6) {
      tutorialStepReaction(() => tutorialSetStep('receive'));
    }
  }

  function tutorialPrepareTrainerAttack() {
    if (!tutorialIsLesson()) return;
    tutorialCenterFighters();
    state.opponent.state = 'idle';
    state.opponent.attack = null;

    if (tutorialState.step === 'receive') {
      tutorialState.attackScheduledAt = 0;
      beginOpponentAttack('jab', { telegraphMultiplier: 1.35 });
      return;
    }

    if (tutorialState.step === 'dodge') {
      const available = [];
      if (tutorialState.dodgeLeft < 3) available.push('left');
      if (tutorialState.dodgeRight < 3) available.push('right');
      if (!available.length) {
        tutorialSetStep('decision');
        return;
      }
      const direction = available[Math.floor(Math.random() * available.length)];
      tutorialState.expectedDodge = direction;
      tutorialState.dodgeIntent = '';
      tutorialState.attackScheduledAt = 0;
      tutorialProgressLines([
        `IZQUIERDA ${tutorialState.dodgeLeft}/3`,
        `DERECHA ${tutorialState.dodgeRight}/3`,
        direction === 'left' ? 'ESQUIVA HACIA LA IZQUIERDA · A' : 'ESQUIVA HACIA LA DERECHA · D'
      ]);
      beginOpponentAttack(direction === 'left' ? 'hookLeft' : 'hookRight', { telegraphMultiplier: 1.35 });
    }
  }

  function tutorialOverrideOpponentHit(hit) {
    if (!tutorialIsLesson()) return hit;
    if (tutorialState.step !== 'dodge' || !tutorialState.expectedDodge) return hit;
    return tutorialState.dodgeIntent === tutorialState.expectedDodge ? false : true;
  }

  function tutorialOnOpponentAttackResolved(hit, blocked = false) {
    if (!tutorialIsLesson()) return;

    if (tutorialState.step === 'receive') {
      if (hit && !blocked) {
        tutorialState.receivedHit = true;
        tutorialProgressLines(['GOLPE RECIBIDO · LA ESTAMINA TAMBIÉN BAJÓ']);
        tutorialStepReaction(() => tutorialSetStep('dodge'));
      } else {
        tutorialState.attackScheduledAt = performance.now() + 850;
      }
      return;
    }

    if (tutorialState.step !== 'dodge') return;
    if (!hit && tutorialState.dodgeIntent === tutorialState.expectedDodge) {
      if (tutorialState.expectedDodge === 'left') tutorialState.dodgeLeft += 1;
      if (tutorialState.expectedDodge === 'right') tutorialState.dodgeRight += 1;
    }
    tutorialState.expectedDodge = '';
    tutorialState.dodgeIntent = '';

    if (tutorialState.dodgeLeft >= 3 && tutorialState.dodgeRight >= 3) {
      tutorialStepReaction(() => tutorialSetStep('decision'));
      return;
    }

    tutorialProgressLines([
      `IZQUIERDA ${tutorialState.dodgeLeft}/3`,
      `DERECHA ${tutorialState.dodgeRight}/3`,
      hit ? 'INTÉNTALO DE NUEVO...' : 'BIEN · PREPÁRATE...'
    ]);
    tutorialState.attackScheduledAt = performance.now() + 900;
  }

  function updateTutorialTrainer(dt) {
    if (!tutorialIsLesson()) return;
    const opponent = state.opponent;

    if (opponent.state === 'telegraph' || opponent.state === 'directWindup') {
      opponent.moveDirection = 0;
      opponent.stateTimer -= dt;
      if (opponent.stateTimer <= 0) resolveOpponentAttack();
      return;
    }

    if (opponent.state === 'attack') {
      opponent.moveDirection = 0;
      opponent.stateTimer -= dt;
      if (opponent.stateTimer <= 0) {
        opponent.state = 'idle';
        opponent.attack = null;
      }
      return;
    }

    if (opponent.state === 'hit' || opponent.state === 'guard') {
      opponent.moveDirection = 0;
      opponent.stateTimer -= dt;
      if (opponent.stateTimer <= 0) {
        opponent.state = 'idle';
        opponent.attack = null;
        opponent.guardAfterHit = 0;
      }
      return;
    }

    opponent.state = 'idle';
    opponent.moveDirection = 0;
    opponent.cooldown = 999;

    if ((tutorialState.step === 'receive' || tutorialState.step === 'dodge')
      && tutorialState.attackScheduledAt > 0
      && performance.now() >= tutorialState.attackScheduledAt) {
      tutorialPrepareTrainerAttack();
    }
  }

  function creditsOpponentListHtml() {
    return FIGHTER_ORDER
      .map((id) => `<div>${FIGHTERS[id]?.name || id}</div>`)
      .join('');
  }

  function buildCreditsHtml() {
    return `
      <section class="credits-section">
        <h2>OPONENTES</h2>
        ${creditsOpponentListHtml()}
      </section>

      <section class="credits-section">
        <h2>PERSONAJES JUGABLES</h2>
        <div>Genérico #1</div>
        <div>Alessandro "Tibe" Tarantino ✝ 2013</div>
        <div>Alejandra "Nixxy" Diz ✝ 2026</div>
      </section>

      <section class="credits-section credits-dedication">
        <p>Alessandro fue y es uno de mis mejores amigos al que le arrebataron la vida injustamente en el 2013, para algunos simplemente un logo, para mí el mejor "loco" que podría haber conocido. La canción que suena de fondo una de sus canciones favoritas de ese momento (Don't You Worry Child - Swedish House Mafia)</p>

        <p>Alejandra era y es de las personas más bonitas que podría haber conocido, atenta, amable, preocupada e incondicional. Lamentablemente murió junto a su familia en el doble terremoto de La Guaira. Perdón por nunca haber terminado de cuadrar para jugar a los Backrooms con Tyler.</p>

        <p>"La vida es un minuto, para todo lo que queramos hacer y para todas las personas a nuestro alrededor, nunca te quedes sin decir lo que sientes"</p>

        <p>"No importa que tan inalcanzable sea lo que quieres lograr si realmente estás dispuesto a todo por lograrlo. Siempre es hoy el mejor día para hacer cosas imposibles".</p>
      </section>
    `;
  }

  function stopCreditsRoll() {
    if (creditsScrollRaf) cancelAnimationFrame(creditsScrollRaf);
    creditsScrollRaf = 0;
  }

  function closeCreditsSequence() {
    creditsRunToken += 1;
    stopCreditsRoll();
    if (dom.creditsVideo) {
      try {
        dom.creditsVideo.pause();
        dom.creditsVideo.removeAttribute('src');
        dom.creditsVideo.load();
      } catch (_) {}
      dom.creditsVideo.hidden = true;
    }
    if (dom.creditsRoll) dom.creditsRoll.hidden = true;
    if (dom.creditsSequence) {
      dom.creditsSequence.classList.add('hidden');
      dom.creditsSequence.setAttribute('aria-hidden', 'true');
    }
    dom.gameMenu.classList.remove('hidden');
    if (creditsSource === 'information') openInformationMenu();
    else showGameMenu();
  }

  function startCreditsRoll(token) {
    if (token !== creditsRunToken || !dom.creditsSequence || !dom.creditsRoll || !dom.creditsRollContent) return;
    if (dom.creditsVideo) dom.creditsVideo.hidden = true;
    dom.creditsRoll.hidden = false;
    dom.creditsRollContent.innerHTML = buildCreditsHtml();
    dom.creditsRollContent.style.transform = 'translate(-50%, 100vh)';

    const speed = Math.max(10, Number(creditsConfig.scrollPixelsPerSecond || 25));
    let offset = window.innerHeight;
    let last = performance.now();

    const tick = (now) => {
      if (token !== creditsRunToken) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      offset -= speed * dt;
      dom.creditsRollContent.style.transform = `translate(-50%, ${offset}px)`;
      const end = -dom.creditsRollContent.scrollHeight - Math.max(40, window.innerHeight * 0.08);
      if (offset <= end) {
        stopCreditsRoll();
        const holdMs = Math.max(0, Number(creditsConfig.endHoldSeconds || 1.4) * 1000);
        window.setTimeout(() => {
          if (token === creditsRunToken) closeCreditsSequence();
        }, holdMs);
        return;
      }
      creditsScrollRaf = requestAnimationFrame(tick);
    };
    creditsScrollRaf = requestAnimationFrame(tick);
  }

  function playOptionalCreditsVideo(token) {
    return new Promise((resolve) => {
      const video = dom.creditsVideo;
      const path = String(creditsConfig.video || '').trim();
      if (!video || !path) {
        resolve(false);
        return;
      }

      let settled = false;
      let startupTimer = 0;
      const finish = (played) => {
        if (settled) return;
        settled = true;
        if (startupTimer) window.clearTimeout(startupTimer);
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('error', onError);
        video.removeEventListener('playing', onPlaying);
        resolve(Boolean(played && token === creditsRunToken));
      };
      const onEnded = () => finish(true);
      const onError = () => finish(false);
      const onPlaying = () => {
        if (startupTimer) window.clearTimeout(startupTimer);
        startupTimer = 0;
      };
      video.addEventListener('ended', onEnded, { once: true });
      video.addEventListener('error', onError, { once: true });
      video.addEventListener('playing', onPlaying, { once: true });
      startupTimer = window.setTimeout(() => finish(false), 4000);

      try {
        video.src = path;
        video.preload = 'metadata';
        video.hidden = false;
        video.currentTime = 0;
        video.volume = muted ? 0 : channelVolume('music');
        video.load();
        const play = video.play();
        if (play?.catch) play.catch(() => finish(false));
      } catch (_) {
        finish(false);
      }
    });
  }

  async function launchCreditsSequence(source = 'information') {
    if (!dom.creditsSequence) return;
    const token = ++creditsRunToken;
    creditsSource = source;
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    stopMenuMusic();
    stopTheme();
    dom.gameMenu.classList.add('hidden');

    if (dom.creditsMenuBackground && CONFIG.images.menu) {
      dom.creditsMenuBackground.style.backgroundImage = `url("${CONFIG.images.menu}")`;
    }
    dom.creditsSequence.classList.remove('hidden');
    dom.creditsSequence.setAttribute('aria-hidden', 'false');
    if (dom.creditsRoll) dom.creditsRoll.hidden = true;

    await playOptionalCreditsVideo(token);
    if (token !== creditsRunToken) return;
    startCreditsRoll(token);
  }

  function launchCompletionCredits() {
    launchCreditsSequence('ending');
  }
  function opponentSpeedMultiplier(round = state.round) {
    const curves = gameConfig.opponentSpeed;
    const curve = curves[round] || curves[3];
    const roundDuration = Math.max(1, Number(currentRoundDurationSeconds?.() ?? gameConfig.roundSeconds));
    const progress = clamp(1 - state.roundTime / roundDuration, 0, 1);
    const end = round === 3 && state.opponent.round3Frenzy ? curve.frenzyEnd : curve.end;
    return lerp(curve.start, end, progress);
  }

  function difficulty(round = state.round) {
    const fighterStats = selectedOpponentProfile().stats || {};
    const modeBuff = currentModeDifficultyMultiplier();
    const speedStat = Math.max(0.25, Number(fighterStats.speed || 1) * modeBuff);
    const pressureStat = Math.max(0.25, Number(fighterStats.pressure || 1) * modeBuff);
    const defenseStat = Math.max(0.25, Number(fighterStats.defense || 1) * modeBuff);
    const reactionStat = Math.max(0.25, Number(fighterStats.reaction || 1) * modeBuff);
    const speed = opponentSpeedMultiplier(round) * speedStat;
    const guardByRound = [0, 0.16, 0.24, 0.30];
    const comboBase = [0, 0.08, 0.14, 0.18][round] || 0.18;
    return {
      speed,
      power: Math.max(0.25, Number(fighterStats.power || 1) * modeBuff),
      reaction: reactionStat,
      attackMin: 0.88 / speed / pressureStat,
      attackMax: 1.22 / speed / pressureStat,
      telegraph: 1 / (speed * reactionStat),
      trackSpeed: (gameConfig.opponentTrackSpeed || 122) * gameConfig.opponentHorizontalSpeedMultiplier * Math.sqrt(speed) * pressureStat,
      postHitGuard: (guardByRound[round] || 0.30) * defenseStat,
      combo: clamp((comboBase + Math.max(0, speed - 1) * 0.12) * pressureStat, 0.04, 0.45)
    };
  }

  function opponentStaminaStat() {
    const fighterStats = selectedOpponentProfile().stats || {};
    return Math.max(0.25, Number(fighterStats.stamina || 1));
  }

  function opponentActionStaminaConfig() {
    return gameConfig.opponentStamina || {};
  }

  function resetOpponentActionStamina() {
    const o = state.opponent;
    const cfg = opponentActionStaminaConfig();
    const baseBudget = Math.max(1, Number(cfg.baseActionBudget ?? 4));
    o.actionStaminaMax = baseBudget * opponentStaminaStat();
    o.actionStamina = o.actionStaminaMax;
    o.staminaResting = false;
  }

  function opponentNeedsStaminaBreak() {
    return Number(state.opponent.actionStamina || 0) <= 0;
  }

  function spendOpponentActionStamina(kind = 'attack') {
    if (tutorialIsLesson?.()) return;
    const cfg = opponentActionStaminaConfig();
    const cost = kind === 'guard'
      ? Math.max(0, Number(cfg.guardCost ?? 0.75))
      : Math.max(0, Number(cfg.attackCost ?? 1));
    state.opponent.actionStamina = Math.max(0, Number(state.opponent.actionStamina || 0) - cost);
  }

  function beginOpponentStaminaBreak() {
    const o = state.opponent;
    const cfg = opponentActionStaminaConfig();
    const min = Math.max(0.35, Number(cfg.restMinSeconds ?? 1.15));
    const max = Math.max(min, Number(cfg.restMaxSeconds ?? 1.65));

    // `staminaResting` is a logical flag, not an authoritative state. A clean
    // player hit can temporarily replace `staminaRest` with `hit`. Previously,
    // the early return below left the flag true while the opponent went back to
    // `idle`, so every future attack was rejected forever. Always restore the
    // actual rest state when the flag and the animation state become desynced.
    if (o.state === 'staminaRest' && o.stateTimer > 0) {
      o.staminaResting = true;
      return true;
    }

    o.state = 'staminaRest';
    o.stateTimer = rand(min, max);
    o.attack = null;
    o.comboQueue = [];
    o.counterAfterGuard = false;
    o.moveDirection = 0;
    o.staminaResting = true;
    return true;
  }

  function opponentSkillSettings(name) {
    const configKey = {
      'super-punch': 'superPunch',
      'quick-feet': 'quickFeet'
    }[name] || name;
    return gameConfig.opponentSkills?.[configKey] || {};
  }

  function opponentHasSkill(name) {
    return Boolean(state.opponent.activeSkills?.has?.(name));
  }

  function skillCooldownRange(name) {
    const cfg = opponentSkillSettings(name);
    return [Math.max(0.2, Number(cfg.cooldownMin ?? 5)), Math.max(0.3, Number(cfg.cooldownMax ?? 9))];
  }

  function armOpponentSkillCooldown(name, scale = 1) {
    const [min, max] = skillCooldownRange(name);
    state.opponent.skillCooldowns[name] = rand(min, Math.max(min, max)) * Math.max(0.2, scale);
  }

  function checkOpponentSkillTrigger(name) {
    const o = state.opponent;
    if (!opponentHasSkill(name) || Number(o.skillCooldowns[name] || 0) > 0) return false;
    const cfg = opponentSkillSettings(name);
    const chance = clamp(Number(cfg.triggerChance ?? 0.25), 0, 1);
    armOpponentSkillCooldown(name);
    return Math.random() < chance;
  }

  function rollOpponentSkills() {
    const o = state.opponent;
    const declared = Array.isArray(fighterProfile()?.skills) ? fighterProfile().skills : [];
    const chance = clamp(Number(gameConfig.opponentSkills?.activationChance ?? 0.33), 0, 1);
    o.activeSkills = new Set(declared.filter(() => Math.random() < chance));
    o.skillCooldowns = Object.create(null);
    o.activeSkills.forEach((name) => {
      // Give every active trait a short opening delay so the first seconds of
      // every fight remain readable and the trait feels like a match wrinkle.
      o.skillCooldowns[name] = rand(1.8, 4.0);
    });
  }

  function resetOpponentSkillRoundState() {
    const o = state.opponent;
    o.superPunchesUsed = 0;
    o.comboQueue = [];
    o.quickFeetTimer = 0;
    o.fakerElapsed = 0;
    o.fakerDuration = 0;
    o.fakerStrikeAt = 0;
    o.fakerPulseTimer = 0;
    o.counterAfterGuard = false;
    o.evadeDirection = 0;
    o.tactic = 'balanced';
    o.tacticTimer = rand(0.8, 1.5);
    resetOpponentActionStamina();
    o.activeSkills?.forEach?.((name) => {
      o.skillCooldowns[name] = rand(1.2, 3.2);
    });
  }

  function tickOpponentSkillTimers(dt) {
    const o = state.opponent;
    Object.keys(o.skillCooldowns || {}).forEach((name) => {
      o.skillCooldowns[name] = Math.max(0, Number(o.skillCooldowns[name] || 0) - dt);
    });
    o.quickFeetTimer = Math.max(0, Number(o.quickFeetTimer || 0) - dt);
  }

  function judgeScoresForStats(stats) {
    const source = stats || {};
    return {
      player: Number(source.playerDamage || 0)
        + Number(source.punchesLanded || 0) * 0.55
        + Number(source.dodges || 0) * 0.65
        + Number(source.counters || 0) * 1.5,
      opponent: Number(source.opponentDamage || 0)
        + Number(source.opponentHits || 0) * 0.55
        + Number(source.opponentDodges || 0) * 0.65
        + Number(source.opponentCounters || 0) * 1.5
        + Number(source.opponentBlocks || 0) * 0.20
    };
  }

  function currentJudgeScores() {
    return judgeScoresForStats(state.stats);
  }

  function opponentScoreLead() {
    const scores = currentJudgeScores();
    return scores.opponent - scores.player;
  }

  function beginOpponentGuard(duration, counterAfter = false) {
    const o = state.opponent;
    if (o.staminaResting || opponentNeedsStaminaBreak()) {
      beginOpponentStaminaBreak();
      return false;
    }
    const frames = (activeOpponentSprites?.block || []).filter(Boolean);
    o.blockVariant = Math.floor(Math.random() * Math.max(1, frames.length));
    o.state = 'guard';
    o.stateTimer = Math.max(0.12, Number(duration || 0.45));
    o.attack = null;
    o.moveDirection = 0;
    o.counterAfterGuard = Boolean(counterAfter);
    spendOpponentActionStamina('guard');
    return true;
  }

  function beginOpponentEvade(duration = 0.25) {
    const o = state.opponent;
    const opponentCenter = getOpponentCenterX();
    const playerCenter = getPlayerCenterX();
    o.state = 'evade';
    o.stateTimer = Math.max(0.12, Number(duration || 0.25));
    o.evadeDirection = opponentCenter >= playerCenter ? 1 : -1;
    o.moveDirection = o.evadeDirection;
    o.attack = null;
  }

  function maybeActivateQuickFeet() {
    const o = state.opponent;
    if (!opponentHasSkill('quick-feet') || Number(o.skillCooldowns['quick-feet'] || 0) > 0) return;
    const cfg = opponentSkillSettings('quick-feet');
    const trigger = Math.random() < clamp(Number(cfg.triggerChance ?? 0.34), 0, 1);
    armOpponentSkillCooldown('quick-feet');
    if (!trigger) return;
    o.quickFeetTimer = rand(
      Math.max(0.4, Number(cfg.durationMin ?? 1.2)),
      Math.max(0.5, Number(cfg.durationMax ?? 2.4))
    );
  }

  function beginOpponentFaker() {
    const o = state.opponent;
    const cfg = opponentSkillSettings('faker');
    o.state = 'faker';
    o.attack = null;
    o.moveDirection = 0;
    o.fakerElapsed = 0;
    o.fakerDuration = rand(
      Math.max(0.5, Number(cfg.durationMin ?? 0.8)),
      Math.max(0.6, Number(cfg.durationMax ?? 1.55))
    );
    o.fakerStrikeAt = rand(o.fakerDuration * 0.42, o.fakerDuration * 0.92);
    o.fakerPulseTimer = 0;
    o.stateTimer = o.fakerDuration;
  }

  function beginOpponentCombo() {
    const o = state.opponent;
    const finisher = Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
    o.comboQueue = ['jab', finisher];
    return beginOpponentAttack('jab', { skill: 'combo', telegraphMultiplier: 0.78 });
  }

  function maybeReactToPlayerAttack() {
    const action = state.player.action;
    const o = state.opponent;
    if (!action || action.impactDone || action.aiRead) return false;
    if (!['idle', 'recover'].includes(o.state)) return false;
    action.aiRead = true;

    const stats = selectedOpponentProfile().stats || {};
    const reaction = Math.max(0.25, Number(stats.reaction || 1));
    const defense = Math.max(0.25, Number(stats.defense || 1));
    const lead = opponentScoreLead();

    // Rare perfect block available to every rival, independent of traits.
    // Defense/reaction can improve it slightly, but it remains uncommon.
    const perfectBlockBase = Math.max(0, Number(gameConfig.opponentPerfectBlockChance ?? 0.055));
    const perfectBlockChance = clamp(
      perfectBlockBase + Math.max(0, reaction - 1) * 0.018 + Math.max(0, defense - 1) * 0.018,
      0.025,
      0.095
    );
    if (Math.random() < perfectBlockChance) {
      beginOpponentGuard(rand(0.17, 0.24) / Math.sqrt(reaction), false);
      return true;
    }

    if (checkOpponentSkillTrigger('technician')) {
      const cfg = opponentSkillSettings('technician');
      beginOpponentGuard(rand(
        Math.max(0.28, Number(cfg.guardMin ?? 0.42)),
        Math.max(0.34, Number(cfg.guardMax ?? 0.78))
      ), true);
      return true;
    }

    const leadGuardBonus = lead > 8 ? 0.10 : lead < -8 ? -0.03 : 0;
    const guardChance = clamp(0.08 + (defense - 0.75) * 0.16 + (reaction - 0.75) * 0.09 + leadGuardBonus, 0.06, 0.34);
    const evadeChance = clamp(0.05 + (reaction - 0.75) * 0.13 + (action.type === 'right' ? 0.06 : 0), 0.04, 0.26);
    const roll = Math.random();
    if (roll < guardChance) {
      beginOpponentGuard(rand(0.18, 0.34) / Math.sqrt(reaction));
      return true;
    }
    if (roll < guardChance + evadeChance) {
      beginOpponentEvade(rand(0.18, 0.31) / Math.sqrt(reaction));
      return true;
    }
    return false;
  }

  function updateOpponentTactic(dt) {
    const o = state.opponent;
    o.tacticTimer = Math.max(0, Number(o.tacticTimer || 0) - dt);
    if (o.tacticTimer > 0) return;
    o.tacticTimer = rand(1.0, 2.0);

    const lead = opponentScoreLead();
    const hpGap = state.opponentHealth - state.playerHealth;
    const profile = selectedOpponentProfile().stats || {};
    const defense = Math.max(0.25, Number(profile.defense || 1));
    const pressure = Math.max(0.25, Number(profile.pressure || 1));

    if (lead >= 8 || hpGap <= -22) {
      o.tactic = Math.random() < clamp(0.58 + (defense - 1) * 0.18, 0.42, 0.78) ? 'protectLead' : 'balanced';
    } else if (lead <= -8 || hpGap >= 22) {
      o.tactic = Math.random() < clamp(0.58 + (pressure - 1) * 0.18, 0.42, 0.82) ? 'pressure' : 'balanced';
    } else {
      const r = Math.random();
      o.tactic = r < 0.20 * defense ? 'protectLead' : (r > 0.78 / Math.max(0.65, pressure) ? 'pressure' : 'balanced');
    }
  }

  function resetPositions() {
    state.player.x = gameConfig.playerInitialX ?? 427;
    state.player.y = (gameConfig.camera?.playerGroundY || 466) - (gameConfig.spriteRender?.playerHeight || 174);
    state.player.stamina = gameConfig.staminaMax;
    state.player.action = null;
    state.player.hitTimer = 0;
    state.player.hitKind = null;
    state.player.hitVariant = 0;
    state.player.lastMoveX = 0;
    state.player.moveHoldTime = 0;
    state.player.blocking = false;
    state.player.sideSwitchCooldown = 0;
    state.player.lastMoveInput = 0;
    state.player.blockCooldown = 0;
    state.player.blockHoldTime = 0;
    state.player.attackCooldown.left = 0;
    state.player.attackCooldown.right = 0;

    state.opponent.x = gameConfig.opponentInitialX ?? 421;
    state.opponent.y = (gameConfig.camera?.opponentGroundY || 378) - opponentRenderHeight();
    state.opponent.state = 'idle';
    state.opponent.stateTimer = 0;
    state.opponent.cooldown = 1.15;
    state.opponent.attack = null;
    state.opponent.guardAfterHit = 0;
    state.opponent.hitDuration = 0;
    state.opponent.round3Frenzy = false;
    state.opponent.moveDirection = 0;
    state.opponent.blockVariant = 0;
    state.opponent.hitVariant = 0;
    state.opponent.loseVariant = 0;
    state.opponent.victoryVariant = 0;
    state.opponent.cornerSitVariant = 0;
    state.opponent.activeSkills = new Set();
    state.opponent.skillCooldowns = Object.create(null);
    state.opponent.superPunchesUsed = 0;
    state.opponent.comboQueue = [];
    state.opponent.quickFeetTimer = 0;
    state.opponent.fakerElapsed = 0;
    state.opponent.fakerDuration = 0;
    state.opponent.fakerStrikeAt = 0;
    state.opponent.fakerPulseTimer = 0;
    state.opponent.counterAfterGuard = false;
    state.opponent.evadeDirection = 0;
    state.opponent.tactic = 'balanced';
    state.opponent.tacticTimer = 0;
    state.opponent.actionStamina = 4;
    state.opponent.actionStaminaMax = 4;
    state.opponent.staminaResting = false;

    state.referee.x = gameConfig.referee.xMin;
    state.referee.groundY = gameConfig.referee.groundYMin;
    state.referee.targetX = gameConfig.referee.xMax;
    state.referee.targetGroundY = rand(gameConfig.referee.groundYMin, gameConfig.referee.groundYMax);
    state.referee.moveTimer = 0;
    state.referee.moving = true;
    state.referee.fightTimer = 0;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.ambientTimer = rand(
      Number(gameConfig.referee.ambientMinSeconds || 1.8),
      Number(gameConfig.referee.ambientMaxSeconds || 3.6)
    );
  }

  function resetFight() {
    state.round = 1;
    state.roundTime = gameConfig.roundSeconds;
    state.playerHealth = gameConfig.maxHealth;
    state.opponentHealth = gameConfig.maxHealth;
    state.result = null;
    state.roundClapperPlayed = false;
    state.halfHealthShoutPlayed = false;
    state.fightActiveMs = 0;
    crowdDuckToken += 1;
    crowdDuckFactor = 1;
    applyCrowdVolume();
    state.stats = freshStats();
    playerComboResetFight?.();
    floaters.length = 0;
    resetPositions();
    rollOpponentSkills();
    updateHud();
  }

  function stopTransientFightAudio() {
    [
      'win', 'lose', 'countGo', 'bell', 'bellEnd', 'clapper', 'shout', 'pause',
      'charge1', 'charge2', 'charge3', 'block1', 'block2', 'block3',
      'jab1', 'jab2', 'hard', 'dodge1', 'dodge2'
    ].forEach((name) => {
      const sound = audio[name];
      if (!sound) return;
      try {
        sound.pause();
        sound.currentTime = 0;
      } catch (_) {}
    });
  }

  function startFight() {
    if (!assetsReady) return;
    syncSelectedOpponentUi();
    hidePauseMenu();
    hideOverlay();
    hideGameMenu();
    stopTheme();
    stopTransientFightAudio();
    pausedPhase = null;
    keys.clear();
    crowdClock = 0;
    lastTime = performance.now();
    resetFight();
    progression?.recordFightStart?.(fighterProfile().id);
    updateStatisticsUi();
    playTheme();
    startRound(1);
  }

  function restartFightFromResults() {
    if (!assetsReady) return;
    // Rebuild the combat state from scratch instead of reusing any finished-round state.
    // REPEAT FIGHT is intentionally the only launch path that bypasses the cinematic intro.
    state.phase = 'restarting';
    state.phaseTime = 0;
    hideOverlay();
    startFight();
  }

  function startRound(round) {
    playerComboBreak?.('round-start');
    state.round = round;
    state.roundTime = currentRoundDurationSeconds?.() ?? gameConfig.roundSeconds;
    state.roundClapperPlayed = false;
    state.phase = 'countdown';
    state.phaseTime = gameConfig.countdownSeconds;
    state.player.action = null;
    state.player.stamina = gameConfig.staminaMax;
    state.player.hitTimer = 0;
    state.player.hitKind = null;
    state.player.hitVariant = 0;
    state.player.lastMoveX = 0;
    state.player.moveHoldTime = 0;
    state.player.blocking = false;
    state.player.sideSwitchCooldown = 0;
    state.player.lastMoveInput = 0;
    state.player.blockCooldown = 0;
    state.player.blockHoldTime = 0;
    state.player.attackCooldown.left = 0;
    state.player.attackCooldown.right = 0;
    state.opponent.state = 'idle';
    state.opponent.attack = null;
    state.opponent.cooldown = 0.8;
    resetOpponentSkillRoundState();
    const roundCenterX = Number(gameConfig.roundTransition?.centerX ?? gameConfig.opponentInitialX ?? 421);
    state.opponent.moveDirection = round > 1 && Math.abs(state.opponent.x - roundCenterX) > 0.75
      ? Math.sign(roundCenterX - state.opponent.x)
      : 0;
    state.referee.fightTimer = 0;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.ambientTimer = rand(
      Number(gameConfig.referee.ambientMinSeconds || 1.8),
      Number(gameConfig.referee.ambientMaxSeconds || 3.6)
    );
    state.referee.moving = false;
    if (round === 3 && !tutorialIsActive?.()) {
      state.opponent.round3Frenzy = Math.random() < gameConfig.round3FrenzyChance;
    }
    keys.clear();

    setOverlayMode('countdown');
    showOverlay();
    dom.overlayKicker.textContent = `COMIENZA ROUND ${round}`;
    dom.overlayTitle.textContent = '3';
    // The countdown is intentionally only ROUND + 3/2/1. No advice text.
    dom.overlayText.textContent = '';
    dom.overlayStats.classList.add('hidden');
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    playSfx('countGo', 0.40, 'sfx');
    setStatus(`Preparando round ${round}.`);
    updateHud();
  }

  function beginRoundCombat() {
    state.phase = 'fighting';
    const roundCenterX = Number(gameConfig.roundTransition?.centerX ?? gameConfig.opponentInitialX ?? 421);
    state.opponent.x = roundCenterX;
    state.opponent.moveDirection = 0;
    const diff = difficulty();
    state.opponent.cooldown = rand(0.72, 1.02) / diff.speed;
    state.referee.fightTimer = 0.68;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.moving = false;
    hideOverlay();
    playSfx('bell', 0.65, 'sfx');
    setStatus(`Round ${state.round}: pelea.`);
  }

  function endRound() {
    playerComboBreak?.('round-end');
    state.player.action = null;
    state.opponent.attack = null;
    state.opponent.state = 'idle';
    state.opponent.staminaResting = false;
    keys.clear();
    playSfx('bellEnd', 0.65, 'sfx');

    if (state.round >= gameConfig.rounds) {
      finishByDecision();
      return;
    }

    // cornerSit is selected once for the whole between-round sequence. During
    // FIN DE ROUND the opponent walks from its current position toward the left
    // corner. MIDROUND then keeps the selected corner pose for exactly 5 seconds.
    const cornerSitFrames = (activeOpponentSprites?.cornerSit || []).filter(Boolean);
    state.opponent.cornerSitVariant = Math.floor(Math.random() * Math.max(1, cornerSitFrames.length));

    const roundTransition = gameConfig.roundTransition || {};
    const cornerX = Number(roundTransition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
    state.opponent.moveDirection = state.opponent.x > cornerX + 0.75 ? -1 : 0;
    state.referee.reaction = null;
    state.referee.reactionTimer = 0;
    state.referee.moving = false;

    state.phase = 'round-end';
    state.phaseTime = Math.max(0.1, Number(gameConfig.roundEndSeconds ?? 3));
    setOverlayMode('round-summary');
    showOverlay();
    dom.overlayKicker.textContent = '';
    dom.overlayTitle.textContent = `FIN DE ROUND ${state.round}`;
    dom.overlayText.textContent = '';
    dom.overlayStats.classList.add('hidden');
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    setStatus(`Fin del round ${state.round}.`);
  }

  function beginMidround() {
    const roundTransition = gameConfig.roundTransition || {};
    state.opponent.x = Number(roundTransition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
    state.opponent.moveDirection = 0;
    state.opponent.state = 'idle';
    state.opponent.attack = null;
    state.phase = 'midround';
    state.phaseTime = Math.max(0.1, Number(gameConfig.breakSeconds ?? 5));
    setOverlayMode('round-summary');
    showOverlay();
    dom.overlayKicker.textContent = '';
    dom.overlayTitle.textContent = 'MIDROUND';
    dom.overlayText.textContent = '';
    dom.overlayStats.classList.add('hidden');
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    setStatus(`Midround ${state.round}: descanso.`);
  }

  function finishByDecision() {
    const scores = currentJudgeScores();
    const playerScore = scores.player;
    const opponentScore = scores.opponent;
    const diff = playerScore - opponentScore;
    finishFight(diff >= 0 ? 'decision_win' : 'decision_loss', {
      playerScore,
      opponentScore,
      close: Math.abs(diff) <= 12
    });
  }

  function finishFight(outcome, extra = {}) {
    if (tutorialIsSparring?.()) {
      finishTutorialSparFight?.(outcome, extra);
      return;
    }
    if (state.phase === 'finished') return;
    state.phase = 'finished';
    playerComboBreak?.('fight-finished');
    state.player.action = null;
    state.opponent.attack = null;
    keys.clear();
    stopTheme();

    const playerWon = outcome === 'ko_win' || outcome === 'decision_win';
    triggerRefereeReaction(playerWon ? 'happyMax' : 'surpriseMax', 1.35);
    if (playerWon) {
      // lose es RANDOM_POOL: elegir una pose de derrota y mantenerla fija.
      const loseFrames = (activeOpponentSprites?.lose || []).filter(Boolean);
      state.opponent.loseVariant = Math.floor(Math.random() * Math.max(1, loseFrames.length));
    } else {
      // victory es RANDOM_POOL: elegir una pose de victoria y mantenerla fija.
      const victoryFrames = (activeOpponentSprites?.victory || []).filter(Boolean);
      state.opponent.victoryVariant = Math.floor(Math.random() * Math.max(1, victoryFrames.length));
    }

    progression?.recordFight?.({
      fighterId: fighterProfile().id,
      outcome,
      koMs: outcome === 'ko_win' ? state.fightActiveMs : null,
      perfectWin: playerWon && Number(state.stats.opponentDamage || 0) <= 0
    });
    if (playerWon && runMode.type === 'ibaiChallenge') {
      progression?.recordIbaiChallengeDefeat?.(fighterProfile().id);
    }
    if (playerWon && runMode.type === 'story') {
      registerStoryVictory?.(fighterProfile().id);
    }
    runMode.elapsedFightMs += Math.max(0, Number(state.fightActiveMs || 0));

    if (runMode.type === 'tower' && playerWon) {
      runMode.defeated += 1;
      progression?.recordTowerFloor?.(runMode.defeated);
    }
    if (runMode.type === 'ibaiChallenge' && playerWon && runMode.challengeIndex >= IBAI_CHALLENGE_ORDER.length - 1) {
      runMode.finished = true;
      progression?.completeIbaiChallenge?.(runMode.elapsedFightMs);
    }
    if ((runMode.type === 'tower' || runMode.type === 'ibaiChallenge') && !playerWon) {
      runMode.finished = true;
    }

    refreshMedalsGridSelection();
    updateMedalsCollectionText();
    updateStatisticsUi();

    playSfx(playerWon ? 'win' : 'lose', 0.65, 'music');

    const resultLabels = {
      ko_win: 'VICTORIA POR KO',
      decision_win: 'VICTORIA POR DECISIÓN',
      decision_loss: 'DERROTA POR DECISIÓN',
      ko_loss: 'DERROTA POR KO'
    };

    const title = resultLabels[outcome] || (playerWon ? 'VICTORIA' : 'DERROTA');
    setOverlayMode('result');
    if (runMode.type === 'quickplay') dom.overlay.classList.add('quickplay-result-mode');
    showOverlay();
    dom.overlayKicker.textContent = '';
    dom.overlayTitle.textContent = title;
    dom.overlayText.textContent = '';
    dom.overlayStats.innerHTML = [
      statHtml(Math.round(state.stats.playerDamage), 'Daño hecho'),
      statHtml(state.stats.punchesLanded, 'Golpes conectados'),
      statHtml(state.stats.dodges, 'Esquivas'),
      statHtml(state.stats.counters, 'Contras'),
      statHtml(Math.max(0, Math.ceil(state.playerHealth)), 'Tu vida'),
      statHtml(Math.max(0, Number(state.stats.opponentHits || 0)), 'Golpes recibidos')
    ].join('');
    dom.overlayStats.classList.remove('hidden');
    dom.startButton.hidden = false;
    dom.menuReturnButton.hidden = false;
    dom.menuReturnButton.textContent = 'VOLVER AL MENÚ';

    if (runMode.type === 'ibaiChallenge') {
      if (playerWon && runMode.challengeIndex >= IBAI_CHALLENGE_ORDER.length - 1) {
        dom.startButton.textContent = 'VOLVER AL MENÚ';
        dom.menuReturnButton.hidden = true;
      } else if (playerWon) {
        dom.startButton.textContent = 'SIGUIENTE COMBATE';
      } else {
        dom.startButton.textContent = 'VOLVER AL MENÚ';
        dom.menuReturnButton.hidden = true;
      }
    } else if (runMode.type === 'story') {
      dom.startButton.textContent = 'VOLVER A HISTORIA';
      dom.menuReturnButton.hidden = true;
    } else if (runMode.type === 'tower') {
      if (playerWon) {
        dom.startButton.textContent = 'SIGUIENTE PISO';
      } else {
        dom.startButton.textContent = 'VOLVER AL MENÚ';
        dom.menuReturnButton.hidden = true;
      }
    } else {
      dom.startButton.textContent = 'REPETIR COMBATE';
    }
    setStatus(title.toLowerCase().replace(/^./, c => c.toUpperCase()) + '.');

    state.result = {
      outcome,
      winner: playerWon ? 'player' : 'opponent',
      close: Boolean(extra.close),
      round: state.round,
      playerHealth: Math.max(0, state.playerHealth),
      opponentHealth: Math.max(0, state.opponentHealth),
      stats: { ...state.stats },
      scores: extra.playerScore == null ? null : {
        player: extra.playerScore,
        opponent: extra.opponentScore
      }
    };

    window.dispatchEvent(new CustomEvent('streamhub:boxing-result', { detail: state.result }));
  }

  function statHtml(value, label) {
    return `<div class="overlay-stat"><strong>${value}</strong><span>${label}</span></div>`;
  }

  function setOverlayMode(mode = '') {
    if (!dom.overlay) return;
    dom.overlay.classList.remove('countdown-mode', 'round-summary-mode', 'result-mode', 'quickplay-result-mode');
    if (mode) dom.overlay.classList.add(`${mode}-mode`);
  }

  function showOverlay() {
    dom.overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    // Keep the current visual mode while the opacity transition finishes.
    // Removing it immediately made the default boxed overlay flash for a frame
    // between FIN DE ROUND / countdown / combat. The next show path always
    // calls setOverlayMode() explicitly, so no eager reset is necessary.
    dom.overlay.classList.add('hidden');
  }

  function hidePrimaryMenuPanels() {
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = true;
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = true;
    if (dom.optionsMenuPanel) dom.optionsMenuPanel.hidden = true;
    if (dom.informationMenuPanel) dom.informationMenuPanel.hidden = true;
    if (dom.historyMenuPanel) dom.historyMenuPanel.hidden = true;
    if (dom.quickplayMenuPanel) dom.quickplayMenuPanel.hidden = true;
    if (dom.medalsMenuPanel) dom.medalsMenuPanel.hidden = true;
    if (dom.statisticsMenuPanel) dom.statisticsMenuPanel.hidden = true;
    if (dom.nameEditMenuPanel) dom.nameEditMenuPanel.hidden = true;
    if (dom.deleteSaveMenuPanel) dom.deleteSaveMenuPanel.hidden = true;
    dom.gameMenu.classList.remove('information-open', 'history-open', 'quickplay-open', 'medals-open', 'statistics-open', 'name-edit-open', 'delete-save-open');
  }

  function showMainMenuPanel() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openPlayModeMenu() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    updatePlayModeLocks?.();
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openQuickplayMenu() {
    if (!assetsReady || !tutorialCompleted()) return;
    hidePrimaryMenuPanels();
    if (dom.quickplayMenuPanel) dom.quickplayMenuPanel.hidden = false;
    dom.gameMenu.classList.add('quickplay-open');
    buildQuickplayGrid();
    normalizeQuickplaySelectionForUnlocks?.();
    quickplayCursorIndex = clamp(quickplayCursorIndex, 0, Math.max(0, FIGHTER_ORDER.length - 1));
    previewQuickplayFighter(quickplayCursorIndex, true);
    playMenuMusic();
  }

  function closeQuickplayMenu() {
    stopQuickplayPreview();
    stopFighterSelectAudio();
    quickplayCursorIndex = selectedFighterIndex;
    hidePrimaryMenuPanels();
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openMedalsMenu() {
    if (!assetsReady) return;
    stopQuickplayPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.medalsMenuPanel) dom.medalsMenuPanel.hidden = false;
    dom.gameMenu.classList.add('medals-open');
    buildMedalsGrid();
    refreshMedalsGridSelection();
    medalsSelectedIndex = clamp(medalsSelectedIndex, 0, Math.max(0, FIGHTER_ORDER.length - 1));
    medalsCursorIndex = medalsSelectedIndex;
    startMedalsPreview(medalsSelectedIndex);
    playMenuMusic();
  }

  function closeMedalsMenu() {
    stopMedalsPreview();
    hidePrimaryMenuPanels();
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = false;
    playMenuMusic();
  }

  function openStatisticsMenu() {
    if (!assetsReady) return;
    stopQuickplayPreview();
    stopMedalsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.statisticsMenuPanel) dom.statisticsMenuPanel.hidden = false;
    dom.gameMenu.classList.add('statistics-open');
    updateStatisticsUi();
    setStatisticsSaveStatus('');
    if (dom.statisticsList) dom.statisticsList.scrollTop = 0;
    window.requestAnimationFrame(updateStatisticsScrollIndicators);
    startStatisticsPlayerPreview({ rerollChampion: true });
    playMenuMusic();
  }

  function closeStatisticsMenu() {
    stopStatisticsPreview();
    resetStatisticsChampionSelection();
    hidePrimaryMenuPanels();
    if (dom.mainMenuPanel) dom.mainMenuPanel.hidden = false;
    playMenuMusic();
  }

  function saveMobileUiSettings() {
    try { localStorage.setItem(MOBILE_UI_SETTINGS_KEY, JSON.stringify(mobileUiSettings)); } catch (_) {}
  }

  function loadMobileUiSettings() {
    try {
      const raw = localStorage.getItem(MOBILE_UI_SETTINGS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Number.isFinite(Number(saved?.controlsScale))) mobileUiSettings.controlsScale = clamp(Number(saved.controlsScale), 0.75, 1.25);
      if (Number.isFinite(Number(saved?.controlsOpacity))) mobileUiSettings.controlsOpacity = clamp(Number(saved.controlsOpacity), 0.35, 1);
      if (Number.isFinite(Number(saved?.hudScale))) mobileUiSettings.hudScale = clamp(Number(saved.hudScale), 0.85, 1.15);
      if (typeof saved?.vibration === 'boolean') mobileUiSettings.vibration = saved.vibration;
    } catch (_) {}
  }

  function applyMobileUiSettings() {
    const root = document.documentElement;
    root.style.setProperty('--mobile-controls-scale', String(mobileUiSettings.controlsScale));
    root.style.setProperty('--mobile-controls-opacity', String(mobileUiSettings.controlsOpacity));
    root.style.setProperty('--mobile-hud-scale', String(mobileUiSettings.hudScale));

    const sizePercent = Math.round(mobileUiSettings.controlsScale * 100);
    const opacityPercent = Math.round(mobileUiSettings.controlsOpacity * 100);
    const hudPercent = Math.round(mobileUiSettings.hudScale * 100);
    const vibrationText = mobileUiSettings.vibration ? 'ON' : 'OFF';

    [dom.mobileControlSizeInput, dom.pauseMobileControlSizeInput].filter(Boolean).forEach((input) => {
      input.value = String(sizePercent);
    });
    [dom.mobileControlSizeValue, dom.pauseMobileControlSizeValue].filter(Boolean).forEach((label) => {
      label.textContent = `${sizePercent}%`;
    });
    [dom.mobileControlOpacityInput, dom.pauseMobileControlOpacityInput].filter(Boolean).forEach((input) => {
      input.value = String(opacityPercent);
    });
    [dom.mobileControlOpacityValue, dom.pauseMobileControlOpacityValue].filter(Boolean).forEach((label) => {
      label.textContent = `${opacityPercent}%`;
    });
    [dom.mobileHudSizeInput, dom.pauseMobileHudSizeInput].filter(Boolean).forEach((input) => {
      input.value = String(hudPercent);
    });
    [dom.mobileHudSizeValue, dom.pauseMobileHudSizeValue].filter(Boolean).forEach((label) => {
      label.textContent = `${hudPercent}%`;
    });
    [dom.mobileVibrationInput, dom.pauseMobileVibrationInput].filter(Boolean).forEach((input) => {
      input.checked = mobileUiSettings.vibration;
    });
    [dom.mobileVibrationValue, dom.pauseMobileVibrationValue].filter(Boolean).forEach((label) => {
      label.textContent = vibrationText;
    });
  }

  function setupMobileOptionControls() {
    loadMobileUiSettings();
    applyMobileUiSettings();
    if (!mobileLike) return;

    const bindRangeGroup = (inputs, applyValue) => {
      inputs.filter(Boolean).forEach((input) => {
        input.addEventListener('input', () => {
          applyValue(Number(input.value));
          applyMobileUiSettings();
          saveMobileUiSettings();
        });
      });
    };

    bindRangeGroup([dom.mobileControlSizeInput, dom.pauseMobileControlSizeInput], (value) => {
      mobileUiSettings.controlsScale = clamp(value / 100, 0.75, 1.25);
    });
    bindRangeGroup([dom.mobileControlOpacityInput, dom.pauseMobileControlOpacityInput], (value) => {
      mobileUiSettings.controlsOpacity = clamp(value / 100, 0.35, 1);
    });
    bindRangeGroup([dom.mobileHudSizeInput, dom.pauseMobileHudSizeInput], (value) => {
      mobileUiSettings.hudScale = clamp(value / 100, 0.85, 1.15);
    });

    [dom.mobileVibrationInput, dom.pauseMobileVibrationInput].filter(Boolean).forEach((input) => {
      input.addEventListener('change', () => {
        mobileUiSettings.vibration = Boolean(input.checked);
        applyMobileUiSettings();
        saveMobileUiSettings();
      });
    });
  }

  function showMobileOptionsRoot() {
    if (!mobileLike) return;
    if (dom.optionsDesktopPanel) dom.optionsDesktopPanel.hidden = true;
    if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = false;
    if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = true;
    if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = true;
  }

  function showMobileOptionsGame() {
    if (!mobileLike) return;
    if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = true;
    if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = false;
    if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = true;
  }

  function showMobileOptionsSound() {
    if (!mobileLike) return;
    if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = true;
    if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = true;
    if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = false;
  }

  function openOptionsMenu() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.optionsMenuPanel) dom.optionsMenuPanel.hidden = false;
    if (mobileLike) {
      showMobileOptionsRoot();
    } else {
      if (dom.optionsDesktopPanel) dom.optionsDesktopPanel.hidden = false;
      if (dom.mobileOptionsRoot) dom.mobileOptionsRoot.hidden = true;
      if (dom.mobileOptionsGamePanel) dom.mobileOptionsGamePanel.hidden = true;
      if (dom.mobileOptionsSoundPanel) dom.mobileOptionsSoundPanel.hidden = true;
    }
    playMenuMusic();
  }

  function closeOptionsMenu() {
    if (dom.optionsMenuPanel) dom.optionsMenuPanel.hidden = true;
    if (mobileLike) showMobileOptionsRoot();
    showMainMenuPanel();
  }

  function openInformationMenu() {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    stopFighterSelectAudio();
    hidePrimaryMenuPanels();
    if (dom.informationMenuPanel) dom.informationMenuPanel.hidden = false;
    dom.gameMenu.classList.add('information-open');
    playMenuMusic();
  }

  function closeInformationMenu() {
    if (dom.informationMenuPanel) dom.informationMenuPanel.hidden = true;
    dom.gameMenu.classList.remove('information-open');
    showMainMenuPanel();
  }

  function showPauseMainPanel() {
    if (dom.pauseOptionsPanel) dom.pauseOptionsPanel.hidden = true;
    if (dom.pauseMenuConfirmPanel) dom.pauseMenuConfirmPanel.hidden = true;
    if (dom.pauseMainPanel) dom.pauseMainPanel.hidden = false;
  }

  function showPauseMobileOptionsRoot() {
    if (!mobileLike) return;
    if (dom.pauseDesktopOptionsPanel) dom.pauseDesktopOptionsPanel.hidden = true;
    if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = false;
    if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = true;
    if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = true;
  }

  function showPauseMobileGameOptions() {
    if (!mobileLike) return;
    if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = true;
    if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = false;
    if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = true;
  }

  function showPauseMobileSoundOptions() {
    if (!mobileLike) return;
    if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = true;
    if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = true;
    if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = false;
  }

  function showPauseOptionsPanel() {
    if (dom.pauseMainPanel) dom.pauseMainPanel.hidden = true;
    if (dom.pauseMenuConfirmPanel) dom.pauseMenuConfirmPanel.hidden = true;
    if (dom.pauseOptionsPanel) dom.pauseOptionsPanel.hidden = false;

    if (mobileLike) {
      showPauseMobileOptionsRoot();
    } else {
      if (dom.pauseDesktopOptionsPanel) dom.pauseDesktopOptionsPanel.hidden = false;
      if (dom.pauseMobileOptionsRoot) dom.pauseMobileOptionsRoot.hidden = true;
      if (dom.pauseMobileGamePanel) dom.pauseMobileGamePanel.hidden = true;
      if (dom.pauseMobileSoundPanel) dom.pauseMobileSoundPanel.hidden = true;
    }
  }

  function showPauseMenuConfirmation() {
    if (dom.pauseMainPanel) dom.pauseMainPanel.hidden = true;
    if (dom.pauseOptionsPanel) dom.pauseOptionsPanel.hidden = true;
    if (dom.pauseMenuConfirmPanel) dom.pauseMenuConfirmPanel.hidden = false;
  }

  function cancelPauseMenuConfirmation() {
    showPauseMainPanel();
  }

  function confirmPauseMenuReturn() {
    showGameMenu();
  }

  function hidePauseMenu() {
    stopSfx('pause');
    pausedPhase = null;
    dom.pauseMenu.classList.add('hidden');
    dom.pauseMenu.setAttribute('aria-hidden', 'true');
    showPauseMainPanel();
  }

  function pauseGame() {
    if (!['fighting', 'countdown', 'round-end', 'midround'].includes(state.phase)) return;
    pausedPhase = state.phase;
    state.phase = 'paused';
    keys.clear();
    pauseTheme();
    if (!tutorialIsActive?.()) playSfx('pause', 0.40, 'sfx');
    showPauseMainPanel();
    dom.pauseMenu.classList.remove('hidden');
    dom.pauseMenu.setAttribute('aria-hidden', 'false');
    setStatus('Juego en pausa.');
  }

  function resumeGame() {
    if (state.phase !== 'paused') return;
    stopSfx('pause');
    const nextPhase = pausedPhase || 'fighting';
    pausedPhase = null;
    state.phase = nextPhase;
    keys.clear();
    dom.pauseMenu.classList.add('hidden');
    dom.pauseMenu.setAttribute('aria-hidden', 'true');
    showPauseMainPanel();
    if (!tutorialIsActive?.()) resumeTheme();
    lastTime = performance.now();
    setStatus(nextPhase === 'fighting' ? `Round ${state.round}: pelea.` : 'Combate reanudado.');
  }

  function togglePause() {
    if (state.phase === 'paused') resumeGame();
    else pauseGame();
  }

  function showGameMenu() {
    if (tutorialState?.active) abortTutorialMode?.();
    progression?.flush?.();
    resetRunMode('quickplay');
    updatePlayModeLocks?.();
    stopTheme();
    stopTransientFightAudio();
    stopFighterSelectAudio();
    cancelIntroSequence();
    hidePauseMenu();
    keys.clear();
    state.phase = 'menu';
    state.result = null;
    hideOverlay();
    dom.startButton.hidden = true;
    dom.menuReturnButton.hidden = true;
    showMainMenuPanel();
    dom.gameMenu.classList.remove('hidden');
    dom.gameCard.classList.remove('is-playing');
    playMenuMusic();
    setStatus('Menu principal.');
  }

  function hideGameMenu() {
    stopMenuMusic();
    stopFighterSelectAudio();
    dom.gameMenu.classList.add('hidden');
    dom.gameCard.classList.add('is-playing');
  }

  function getPlayerCenterX() {
    return state.player.x + (gameConfig.playerCenterOffsetX ?? 59);
  }

  function getOpponentCenterX() {
    return state.opponent.x + (gameConfig.opponentCenterOffsetX ?? 62);
  }

  function horizontalDistance() {
    return Math.abs(getPlayerCenterX() - getOpponentCenterX());
  }

  function playerInPunchRange() {
    return horizontalDistance() <= gameConfig.playerPunchRange;
  }

  function opponentInAttackRange(reach = gameConfig.opponentAttackStartRange) {
    return horizontalDistance() <= reach;
  }

  function playerSideSwitchCooldownSeconds() {
    return Math.max(0, Number(gameConfig.playerSideSwitchCooldownSeconds ?? 0.20));
  }

  function playerBlockCooldownSeconds() {
    return Math.max(0, Number(gameConfig.playerBlockCooldownSeconds ?? 0.55));
  }

  function playerBlockMaxSeconds() {
    return Math.max(0.25, Number(gameConfig.playerBlockMaxSeconds ?? 1.5));
  }

  function playerSameAttackCooldownSeconds(type) {
    const source = gameConfig.playerSameAttackCooldownSeconds || {};
    return Math.max(0, Number(source[type] ?? (type === 'left' ? 0.35 : 0.45)));
  }

  function tryPlayerMoveInput(code) {
    const direction = code === 'KeyA' ? -1 : code === 'KeyD' ? 1 : 0;
    if (!direction) return false;
    if (tutorialIsActive?.() && !tutorialInputAllowed?.('move')) return false;

    const player = state.player;
    if (state.phase !== 'fighting' || player.hitTimer > 0 || player.blocking || keys.has('KeyS')) return false;
    const switchingSide = player.lastMoveInput !== 0 && direction !== player.lastMoveInput;
    if (switchingSide && player.sideSwitchCooldown > 0) return false;

    // Cuando el cambio de lado si esta permitido, la nueva direccion toma el
    // control inmediatamente aunque la tecla anterior siga fisicamente pulsada.
    keys.delete(direction < 0 ? 'KeyD' : 'KeyA');
    keys.add(code);

    if (player.lastMoveInput === 0 || switchingSide) {
      player.sideSwitchCooldown = playerSideSwitchCooldownSeconds();
    }
    player.lastMoveInput = direction;
    if (tutorialIsActive?.()) tutorialOnMove(direction < 0 ? 'left' : 'right');
    return true;
  }

  function tryPlayerBlockInput() {
    if (tutorialIsActive?.() && !tutorialInputAllowed?.('block')) return false;
    const player = state.player;
    if (state.phase !== 'fighting' || player.blockCooldown > 0 || player.hitTimer > 0 || player.action) return false;
    keys.delete('KeyA');
    keys.delete('KeyD');
    player.lastMoveX = 0;
    player.moveHoldTime = 0;
    player.lastMoveInput = 0;
    player.blockHoldTime = 0;
    keys.add('KeyS');
    return true;
  }

  function startPlayerBlockCooldown() {
    const player = state.player;
    player.blocking = false;
    player.blockCooldown = Math.max(player.blockCooldown, playerBlockCooldownSeconds());
    player.blockHoldTime = 0;
    // Exige una nueva pulsacion despues del cooldown; mantener S hundida no
    // encadena defensas automaticamente.
    keys.delete('KeyS');
  }

  function tryPlayerAttack(type) {
    if (state.phase !== 'fighting') return;
    if (tutorialIsActive?.() && !tutorialInputAllowed?.('attack')) return;
    const player = state.player;
    const cost = gameConfig.staminaCost[type];
    const typeCooldown = Number(player.attackCooldown?.[type] || 0);
    if (player.hitTimer > 0 || player.action || player.blocking || keys.has('KeyS') || player.stamina < cost || typeCooldown > 0) return;

    const isLeft = type === 'left';
    const duration = isLeft ? 0.25 : 0.36;
    player.action = {
      type,
      elapsed: 0,
      impactAt: isLeft ? 0.085 : 0.13,
      duration,
      impactDone: false,
      aiRead: false,
      // RANDOM: la pose se sortea una sola vez al iniciar el golpe y se
      // mantiene durante toda la accion. El siguiente golpe vuelve a sortear.
      spriteVariant: playerProtagonistRandomFrameIndex(isLeft ? 'attackLight' : 'attackHeavy')
    };
    // Es un cooldown por TIPO de golpe. J y K conservan temporizadores separados,
    // por lo que el sistema evita J-J o K-K demasiado seguidos sin convertirlo
    // en un cooldown global que castigue alternar ataques.
    player.attackCooldown[type] = duration + playerSameAttackCooldownSeconds(type);
    player.stamina = clamp(player.stamina - cost, 0, gameConfig.staminaMax);
    state.stats.punchesThrown++;
    if (tutorialIsActive?.()) tutorialOnPlayerAttack(type);
  }

  function resolvePlayerPunch(action) {
    action.impactDone = true;
    const baseDamage = action.type === 'left' ? gameConfig.playerDamage.left : gameConfig.playerDamage.right;

    if (!playerInPunchRange()) {
      playerComboBreak?.('miss');
      if (state.opponent.state === 'evade') state.stats.opponentDodges++;
      addFloater(state.opponent.state === 'evade' ? 'ESQUIVA' : 'FUERA', getPlayerCenterX(), state.player.y - 4, '#d8deea');
      triggerRefereeReaction('brows', 0.42);
      announceCombat('playerMiss');
      return;
    }

    const opponent = state.opponent;
    if (opponent.state === 'guard') {
      playerComboBreak?.('opponent-block');
      state.stats.blocked++;
      state.stats.opponentBlocks++;
      opponent.stateTimer = Math.max(opponent.stateTimer, 0.16);
      playRandomSfx(['block1', 'block2', 'block3'], 0.58, 'sfx');
      addFloater('BLOQUEO', getOpponentCenterX(), opponent.y + 12, '#f1c765');
      triggerRefereeReaction('alert', 0.46);
      announceCombat('opponentBlock');
      return;
    }

    const counter = opponent.state === 'telegraph';
    const counterMultiplier = counter ? gameConfig.playerDamage.counterMultiplier : 1;
    // Combo is registered only after range + guard checks. Therefore misses and
    // blocked punches never receive the bonus and instead break the chain.
    const comboState = playerComboRegisterHit?.(action.type) || { damageMultiplier: 1 };
    const damage = baseDamage
      * counterMultiplier
      * fighterDamageTakenMultiplier()
      * currentTowerPlayerDamageMultiplier()
      * Math.max(1, Number(comboState.damageMultiplier || 1));
    state.opponentHealth = clamp(state.opponentHealth - damage, tutorialIsLesson?.() ? 1 : 0, gameConfig.maxHealth);
    state.stats.playerDamage += damage;
    state.stats.punchesLanded++;

    if (counter) {
      state.stats.counters++;
      opponent.attack = null;
      addFloater(`CONTRA -${formatCombatValue(damage)}`, getOpponentCenterX(), opponent.y + 5, '#f6d166');
      triggerRefereeReaction('surpriseMax', 0.92);
      announceCombat('counter');
    } else {
      addFloater(`-${formatCombatValue(damage)}`, getOpponentCenterX(), opponent.y + 6, '#ffffff');
      triggerRefereeReaction(action.type === 'right' ? 'surprise' : 'brows', action.type === 'right' ? 0.68 : 0.42);
      announceCombat(action.type === 'left' ? 'playerJab' : 'playerHard');
    }

    const diff = difficulty();
    const hitDuration = counter ? 0.39 : 0.23;
    opponent.state = 'hit';
    opponent.stateTimer = hitDuration;
    opponent.hitDuration = hitDuration;
    opponent.comboQueue = [];
    opponent.counterAfterGuard = false;
    opponent.hitVariant = Math.floor(Math.random() * Math.max(1, activeOpponentSprites.hit?.length || 1));
    opponent.guardAfterHit = counter ? 0.12 : diff.postHitGuard;
    if (action.type === 'left') playRandomSfx(['jab1', 'jab2'], 0.68, 'sfx');
    else playSfx('hard', 0.68, 'sfx');
    screenShake = Math.max(screenShake, action.type === 'right' ? 4.2 : 2.8);
    opponentFlash = 0.08;

    if (!tutorialIsLesson?.() && state.opponentHealth <= 0) finishFight('ko_win');
  }

  function chooseOpponentAttack() {
    const r = Math.random();
    if (state.round === 1) {
      if (r < 0.55) return 'jab';
      if (r < 0.80) return Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
      return 'body';
    }
    if (state.round === 2) {
      if (r < 0.38) return 'jab';
      if (r < 0.78) return Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
      return 'body';
    }
    if (r < 0.28) return 'jab';
    if (r < 0.74) return Math.random() < 0.5 ? 'hookLeft' : 'hookRight';
    return 'body';
  }

  function attackDefinition(type) {
    const definitions = {
      jab: { telegraph: 0.62, damage: 4, reach: 70 },
      hookLeft: { telegraph: 0.76, damage: 5.5, reach: 66 },
      hookRight: { telegraph: 0.76, damage: 5.5, reach: 66 },
      body: { telegraph: 0.72, damage: 5, reach: 62 },
      // Hidden SUPER-PUNCH trait: deliberately readable but meaningfully stronger.
      super: { telegraph: 1.02, damage: 9.5, reach: 70 }
    };
    return definitions[type];
  }

  function beginOpponentAttack(forcedType = null, options = {}) {
    const opponent = state.opponent;
    if (!tutorialIsLesson?.() && (opponent.staminaResting || opponentNeedsStaminaBreak?.())) {
      beginOpponentStaminaBreak?.();
      return false;
    }
    const diff = difficulty();
    let type = forcedType || chooseOpponentAttack();
    let def = attackDefinition(type);
    if (!def) return false;

    // Si la IA eligió un golpe que no alcanza desde su distancia actual, intenta
    // otro golpe NORMAL que sí llegue. Esto evita que se quede siguiendo al jugador
    // sin atacar por haber estabilizado el footwork justo fuera del alcance elegido.
    if (!opponentInAttackRange(def.reach) && !forcedType) {
      const reachable = ['jab', 'hookLeft', 'hookRight', 'body']
        .map((candidate) => [candidate, attackDefinition(candidate)])
        .filter(([, candidateDef]) => candidateDef && opponentInAttackRange(candidateDef.reach));
      if (reachable.length) {
        const selected = reachable[Math.floor(Math.random() * reachable.length)];
        type = selected[0];
        def = selected[1];
      }
    }

    // Cada golpe respeta su propio alcance antes siquiera de iniciar la preparación.
    if (!opponentInAttackRange(def.reach)) return false;

    const noCharge = Boolean(options.noCharge);
    const telegraphMultiplier = Math.max(0.18, Number(options.telegraphMultiplier ?? 1));
    const telegraphDuration = noCharge ? 0 : def.telegraph * diff.telegraph * telegraphMultiplier;
    opponent.state = noCharge ? 'directWindup' : 'telegraph';
    opponent.stateTimer = noCharge
      ? clamp(0.105 / Math.max(0.55, diff.reaction), 0.055, 0.125)
      : telegraphDuration;
    spendOpponentActionStamina?.('attack');
    opponent.attack = {
      type,
      definition: def,
      telegraphDuration,
      skill: options.skill || null,
      direct: noCharge,
      // charge y attack son RANDOM_POOL. Cada variante se elige una sola
      // vez al iniciar este ataque y permanece fija durante su estado.
      chargeVariant: Math.floor(Math.random() * Math.max(1, activeOpponentSprites.charge?.length || 1)),
      spriteVariant: Math.floor(Math.random() * Math.max(1, activeOpponentSprites.attack?.length || 1))
    };

    // Los ataques directos omiten por completo la animacion/SFX de carga. El
    // sprite de ataque aparece brevemente antes del impacto para conservar una
    // ventana visual minima y evitar golpes literalmente invisibles.
    if (!noCharge) {
      playRandomSfx(['charge1', 'charge2', 'charge3'], type === 'super' ? 0.62 : (state.round === 3 ? 0.54 : 0.45), 'sfx');
      if (type === 'super') triggerRefereeReaction('alert', 0.70);
      announceCombat(type === 'body' ? 'opponentChargeBody' : 'opponentCharge');
    }
    return true;
  }

  function resolveOpponentAttack() {
    const opponent = state.opponent;
    const attack = opponent.attack;
    if (!attack) return;

    const def = attack.definition;
    // El impacto se evalúa contra la posición REAL de ambos peleadores en este instante.
    // Ya no existe un targetX "congelado" al comenzar la animación: si te separas, falla.
    let hit = opponentInAttackRange(def.reach);
    if (tutorialIsLesson?.()) hit = tutorialOverrideOpponentHit(hit);

    opponent.state = 'attack';
    opponent.stateTimer = 0.13 / difficulty().speed;

    if (hit) {
      const isBlocking = state.player.blocking && state.player.hitTimer <= 0;
      const poweredDamage = def.damage * difficulty().power;
      const damage = isBlocking
        ? Math.max(0.5, poweredDamage * gameConfig.playerBlockDamageMultiplier)
        : poweredDamage;
      state.playerHealth = clamp(state.playerHealth - damage, tutorialIsLesson?.() ? 1 : 0, gameConfig.maxHealth);
      state.stats.opponentDamage += damage;
      state.stats.opponentHits++;
      if (attack.skill === 'technician') state.stats.opponentCounters++;
      state.player.action = null;

      if (state.playerHealth < gameConfig.maxHealth * 0.5 && !state.halfHealthShoutPlayed) {
        triggerHalfHealthCrowdMoment();
      }

      if (isBlocking) {
        triggerRefereeReaction('alert', 0.52);
        state.stats.playerBlocks++;
        state.player.hitTimer = 0.10;
        state.player.hitKind = 'block';
        state.player.hitVariant = playerProtagonistRandomFrameIndex('blockHit');
        startPlayerBlockCooldown();
        playRandomSfx(['block1', 'block2', 'block3'], 0.62, 'sfx');
        addFloater(`BLOQUEO -${formatCombatValue(damage)}`, getPlayerCenterX(), state.player.y - 10, '#9df0bc');
        screenShake = Math.max(screenShake, 2.1);
        announceCombat('playerBlock');
      } else {
        playerComboBreak?.('player-hit');
        // Receiving a clean hit also drains stamina. Jabs remove 25% of the
        // maximum bar; hooks/body/super remove 50%. Blocked chip damage does
        // not drain stamina.
        const staminaLossRatio = attack.type === 'jab' ? 0.25 : 0.50;
        state.player.stamina = clamp(
          state.player.stamina - gameConfig.staminaMax * staminaLossRatio,
          0,
          gameConfig.staminaMax
        );
        triggerRefereeReaction(attack.type.startsWith('hook') ? 'surpriseMax' : 'serious', attack.type.startsWith('hook') ? 0.86 : 0.58);
        state.player.hitTimer = 0.29;
        state.player.hitKind = 'hit';
        state.player.hitVariant = playerProtagonistRandomFrameIndex('hit');
        if (attack.type === 'jab') playRandomSfx(['jab1', 'jab2'], 0.70, 'sfx');
        else playSfx('hard', 0.70, 'sfx');
        addFloater(`-${formatCombatValue(damage)}`, getPlayerCenterX(), state.player.y - 10, '#ffb5bf');
        screenShake = Math.max(screenShake, attack.type.startsWith('hook') ? 5.5 : 4.0);
        playerFlash = 0.12;
        announceCombat('opponentHit');
      }
      if (tutorialIsLesson?.()) tutorialOnOpponentAttackResolved(true, isBlocking);
      if (!tutorialIsLesson?.() && state.playerHealth <= 0) finishFight('ko_loss');
    } else {
      state.stats.dodges++;
      triggerRefereeReaction('happy', 0.58);
      playRandomSfx(['dodge1', 'dodge2'], 0.47, 'sfx');
      addFloater('ESQUIVA', getPlayerCenterX(), state.player.y - 12, '#96f0c0');
      announceCombat('dodge');
      if (tutorialIsLesson?.()) tutorialOnOpponentAttackResolved(false, false);
    }
  }

  function updatePlayer(dt) {
    const p = state.player;
    p.hitTimer = Math.max(0, p.hitTimer - dt);
    p.sideSwitchCooldown = Math.max(0, p.sideSwitchCooldown - dt);
    p.blockCooldown = Math.max(0, p.blockCooldown - dt);
    p.attackCooldown.left = Math.max(0, p.attackCooldown.left - dt);
    p.attackCooldown.right = Math.max(0, p.attackCooldown.right - dt);
    if (p.hitTimer <= 0) p.hitKind = null;

    const wantsBlock = state.phase === 'fighting' && keys.has('KeyS');
    const canBlock = wantsBlock && p.blockCooldown <= 0 && p.hitTimer <= 0 && !p.action;
    if (canBlock) {
      p.blockHoldTime += dt;
      if (p.blockHoldTime >= playerBlockMaxSeconds()) {
        // Hard cap: holding S forever no longer creates a permanent guard.
        startPlayerBlockCooldown();
      } else {
        p.blocking = true;
      }
    } else {
      p.blocking = false;
      if (!wantsBlock) p.blockHoldTime = 0;
    }

    if (p.stamina < gameConfig.staminaMax) {
      // Recarga continua: una barra completamente vacía tarda staminaRechargeSeconds
      // en volver de 0 a staminaMax. Un jab deja media barra y, por tanto,
      // recupera esa mitad de forma proporcional en la mitad de ese tiempo.
      const rechargePerSecond = gameConfig.staminaMax / gameConfig.staminaRechargeSeconds;
      p.stamina = clamp(p.stamina + rechargePerSecond * dt, 0, gameConfig.staminaMax);
    }

    if (p.action) {
      p.action.elapsed += dt;
      if (!p.action.impactDone && p.action.elapsed >= p.action.impactAt) {
        resolvePlayerPunch(p.action);
      }
      if (p.action.elapsed >= p.action.duration) p.action = null;
    }

    if (p.hitTimer > 0) return;

    const dx = p.blocking ? 0 : ((keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0));
    const movementPenalty = p.action ? 0.47 : 1;
    const xSpeed = gameConfig.playerHorizontalSpeed * movementPenalty;
    p.x = clamp(p.x + dx * xSpeed * dt, gameConfig.playerMoveMinX, gameConfig.playerMoveMaxX);

    // A/D muestran primero el dodge. Si la tecla permanece pulsada, tras un
    // breve intervalo visual el sprite cambia a walkL/walkR sin alterar la
    // velocidad ni la logica de movimiento existente.
    if (dx === 0) {
      p.lastMoveX = 0;
      p.moveHoldTime = 0;
    } else {
      if (p.lastMoveX !== dx) p.moveHoldTime = 0;
      p.lastMoveX = dx;
      p.moveHoldTime += dt;
    }
  }

  function updateOpponent(dt) {
    if (tutorialIsLesson?.()) {
      updateTutorialTrainer(dt);
      return;
    }
    const o = state.opponent;
    const diff = difficulty();
    const fighterStats = selectedOpponentProfile().stats || {};

    tickOpponentSkillTimers(dt);
    updateOpponentTactic(dt);
    maybeActivateQuickFeet();

    if (o.state === 'staminaRest') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        resetOpponentActionStamina?.();
        o.state = 'idle';
        o.cooldown = rand(0.28, 0.48);
      }
      return;
    }

    // Recovery can be visually interrupted by a player hit. If the logical
    // stamina-rest flag survives that hit, force the opponent back into the
    // recovery state before any movement, guard read or attack decision runs.
    if (o.staminaResting && o.state !== 'hit') {
      beginOpponentStaminaBreak?.();
      return;
    }

    // The rival can read some player attacks, but never every attack. The
    // chance is driven by reaction/defense plus the current points situation.
    if (maybeReactToPlayerAttack()) return;

    if (o.state === 'faker') {
      o.moveDirection = 0;
      o.fakerElapsed += dt;
      o.stateTimer = Math.max(0, o.fakerDuration - o.fakerElapsed);
      o.fakerPulseTimer -= dt;
      if (o.fakerPulseTimer <= 0) {
        const frames = (activeOpponentSprites?.charge || []).filter(Boolean);
        o.fakerPulseTimer = rand(0.08, 0.16);
        o.attack = {
          type: chooseOpponentAttack(),
          definition: null,
          skill: 'faker',
          chargeVariant: Math.floor(Math.random() * Math.max(1, frames.length)),
          spriteVariant: 0
        };
      }
      if (o.fakerElapsed >= o.fakerStrikeAt) {
        const type = chooseOpponentAttack();
        o.fakerStrikeAt = Number.POSITIVE_INFINITY;
        if (beginOpponentAttack(type, { skill: 'faker', telegraphMultiplier: rand(0.34, 0.52) })) return;
        o.state = 'idle';
        o.attack = null;
        o.cooldown = rand(0.28, 0.48);
        return;
      }
      if (o.fakerElapsed >= o.fakerDuration) {
        o.state = 'idle';
        o.attack = null;
        o.cooldown = rand(0.30, 0.55);
      }
      return;
    }

    if (o.state === 'directWindup') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) resolveOpponentAttack();
      return;
    }

    if (o.state === 'telegraph') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) resolveOpponentAttack();
      return;
    }

    if (o.state === 'attack') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        o.state = 'recover';
        o.stateTimer = 0.27 / (diff.speed * diff.reaction);
      }
      return;
    }

    if (o.state === 'recover') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        if (opponentNeedsStaminaBreak?.()) {
          beginOpponentStaminaBreak?.();
          return;
        }
        if (o.comboQueue?.length) {
          const next = o.comboQueue.shift();
          if (beginOpponentAttack(next, { skill: 'combo', telegraphMultiplier: 0.66 })) return;
          o.comboQueue = [];
        }
        o.state = 'idle';
        o.attack = null;
        const tacticScale = o.tactic === 'pressure' ? 0.78 : (o.tactic === 'protectLead' ? 1.22 : 1);
        o.cooldown = (Math.random() < diff.combo ? rand(0.16, 0.28) / diff.speed : rand(diff.attackMin, diff.attackMax)) * tacticScale;
      }
      return;
    }

    if (o.state === 'hit') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        if (o.guardAfterHit > 0) {
          beginOpponentGuard(o.guardAfterHit, false);
          o.guardAfterHit = 0;
        } else {
          o.state = 'idle';
          o.attack = null;
          o.cooldown = rand(diff.attackMin * 0.75, diff.attackMax * 0.9);
        }
      }
      return;
    }

    if (o.state === 'guard') {
      o.moveDirection = 0;
      o.stateTimer -= dt;
      if (o.stateTimer <= 0) {
        if (opponentNeedsStaminaBreak?.()) {
          beginOpponentStaminaBreak?.();
          return;
        }
        const counterNow = Boolean(o.counterAfterGuard);
        o.counterAfterGuard = false;
        o.state = 'idle';
        if (counterNow && opponentInAttackRange(72)) {
          if (beginOpponentAttack('jab', { skill: 'technician', telegraphMultiplier: 0.60 })) return;
        }
        o.cooldown = rand(diff.attackMin * 0.65, diff.attackMax * 0.85);
      }
      return;
    }

    if (o.state === 'evade') {
      const quickCfg = opponentSkillSettings('quick-feet');
      const burst = o.quickFeetTimer > 0 ? Math.max(1, Number(quickCfg.speedMultiplier ?? 1.5)) : 1;
      const evadeSpeed = diff.trackSpeed * 1.55 * burst;
      const previousX = o.x;
      o.x = clamp(o.x + o.evadeDirection * evadeSpeed * dt, gameConfig.opponentMoveMinX, gameConfig.opponentMoveMaxX);
      const moved = o.x - previousX;
      o.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);
      o.stateTimer -= dt;
      if (o.stateTimer <= 0 || Math.abs(moved) < 0.001) {
        o.state = 'idle';
        o.evadeDirection = 0;
        o.moveDirection = 0;
        o.cooldown = rand(0.28, 0.55);
      }
      return;
    }

    const lead = opponentScoreLead();
    const defense = Math.max(0.25, Number(fighterStats.defense || 1));
    const pressure = Math.max(0.25, Number(fighterStats.pressure || 1));
    const quickCfg = opponentSkillSettings('quick-feet');
    const quickMultiplier = o.quickFeetTimer > 0 ? Math.max(1, Number(quickCfg.speedMultiplier ?? 1.5)) : 1;

    // Point-aware footwork. When ahead, the AI tries to protect distance and
    // make the player chase. When behind, it deliberately closes the ring.
    const preferredDistance = o.tactic === 'protectLead'
      ? 64
      : (o.tactic === 'pressure' ? 46 : 58);
    const playerCenter = getPlayerCenterX();
    const opponentCenter = getOpponentCenterX();
    const side = opponentCenter >= playerCenter ? 1 : -1;
    let desiredCenter = playerCenter + side * preferredDistance;

    // A clear points lead increases the urge to disengage; being behind does
    // the opposite. This makes the AI care about the judges, not only damage.
    if (lead > 14) desiredCenter += side * 4;
    else if (lead < -14) desiredCenter -= side * 6;

    const centerOffset = Number(gameConfig.opponentCenterOffsetX ?? 62);
    const targetX = clamp(desiredCenter - centerOffset, gameConfig.opponentMoveMinX, gameConfig.opponentMoveMaxX);
    const movementBias = o.tactic === 'pressure' ? 1.15 : (o.tactic === 'protectLead' ? 1.08 : 1);
    const previousX = o.x;
    o.x = approach(o.x, targetX, diff.trackSpeed * movementBias * quickMultiplier * dt);
    const moved = o.x - previousX;
    o.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);

    // Defensive AI can proactively shell up while protecting a lead. The
    // Technician trait increases the frequency but remains cooldown-limited.
    if (o.tactic === 'protectLead' && opponentInAttackRange(105) && o.cooldown <= 0) {
      const baseGuard = clamp(0.12 + (defense - 1) * 0.16, 0.08, 0.28);
      if (Math.random() < baseGuard * dt * 3.2) {
        beginOpponentGuard(rand(0.30, 0.58), false);
        o.cooldown = rand(0.45, 0.75);
        return;
      }
    }

    const cooldownRate = o.tactic === 'pressure' ? 1.18 * pressure : (o.tactic === 'protectLead' ? 0.82 : 1);
    o.cooldown -= dt * cooldownRate;
    if (o.cooldown > 0 || !opponentInAttackRange(70)) return;
    if (opponentNeedsStaminaBreak?.()) {
      beginOpponentStaminaBreak?.();
      return;
    }

    // Base arsenal: every rival can occasionally punch without using the
    // charge animation. Reaction raises the chance slightly, while protecting
    // a lead lowers it so the AI does not become relentlessly aggressive.
    const directBase = Math.max(0, Number(gameConfig.opponentDirectAttackChance ?? 0.12));
    const directChance = clamp(
      directBase * Math.sqrt(Math.max(0.5, diff.reaction)) * (o.tactic === 'protectLead' ? 0.72 : 1),
      0.06,
      0.20
    );
    if (Math.random() < directChance) {
      if (beginOpponentAttack(null, { noCharge: true })) return;
    }

    // Hidden traits are attempted only at tactical decision points, so an
    // active trait changes a fight without becoming the rival's permanent mode.
    if (checkOpponentSkillTrigger('faker') && opponentInAttackRange(88)) {
      beginOpponentFaker();
      return;
    }

    const superCfg = opponentSkillSettings('super-punch');
    const maxSupers = Math.max(0, Math.floor(Number(superCfg.maxPerRound ?? 2)));
    if (o.superPunchesUsed < maxSupers && checkOpponentSkillTrigger('super-punch')) {
      if (beginOpponentAttack('super', { skill: 'super-punch' })) {
        o.superPunchesUsed += 1;
        return;
      }
    }

    if (checkOpponentSkillTrigger('combo')) {
      if (beginOpponentCombo()) return;
      o.comboQueue = [];
    }

    if (checkOpponentSkillTrigger('technician')) {
      const cfg = opponentSkillSettings('technician');
      beginOpponentGuard(rand(
        Math.max(0.30, Number(cfg.guardMin ?? 0.42)),
        Math.max(0.36, Number(cfg.guardMax ?? 0.78))
      ), true);
      return;
    }

    if (!beginOpponentAttack()) {
      o.cooldown = rand(0.18, 0.34);
    }
  }

  const REFEREE_AMBIENT_POSES = ['serious', 'brows', 'alert', 'blink'];

  function refereeImageForPose(pose) {
    const map = {
      serious: images.refereeSerious,
      brows: images.refereeBrows,
      alert: images.refereeAlert,
      blink: images.refereeBlink,
      crossarms: images.refereeCrossarms,
      happy: images.refereeHappy,
      happyMax: images.refereeHappyMax,
      surprise: images.refereeSurprise,
      surpriseMax: images.refereeSurpriseMax
    };
    return map[pose] || null;
  }

  function triggerRefereeReaction(pose, seconds = null) {
    const r = state.referee;
    if (!r || !pose) return;
    const fallback = Number(gameConfig.referee.reactionSeconds || 0.72);
    r.reaction = pose;
    r.reactionTimer = Math.max(0.18, Number(seconds == null ? fallback : seconds));
    r.moving = false;
  }

  function updateReferee(dt) {
    if (tutorialIsActive?.()) return;
    const r = state.referee;
    r.fightTimer = Math.max(0, r.fightTimer - dt);
    r.reactionTimer = Math.max(0, r.reactionTimer - dt);

    if (state.phase === 'countdown' || state.phase === 'round-end' || state.phase === 'midround') {
      r.moving = false;
      return;
    }


    if (state.phase !== 'fighting') return;

    if (r.fightTimer > 0) {
      r.moving = false;
      return;
    }

    if (r.reactionTimer > 0) {
      r.moving = false;
      return;
    }

    if (r.reaction) {
      r.reaction = null;
      r.ambientTimer = rand(
        Number(gameConfig.referee.ambientMinSeconds || 1.8),
        Number(gameConfig.referee.ambientMaxSeconds || 3.6)
      );
    }

    r.ambientTimer = Math.max(0, Number(r.ambientTimer || 0) - dt);
    if (r.ambientTimer <= 0) {
      const pose = REFEREE_AMBIENT_POSES[Math.floor(Math.random() * REFEREE_AMBIENT_POSES.length)];
      triggerRefereeReaction(pose, Number(gameConfig.referee.ambientPoseSeconds || 0.62));
      return;
    }

    // El referee patrulla siempre una franja inferior-derecha de la lona.
    // Las expresiones detienen brevemente la patrulla para que cada sprite sea legible.
    r.moving = true;
    r.x = approach(r.x, r.targetX, gameConfig.referee.speed * dt);
    r.groundY = approach(r.groundY, r.targetGroundY, gameConfig.referee.speed * 0.34 * dt);

    if (Math.abs(r.x - r.targetX) < 1.5 && Math.abs(r.groundY - r.targetGroundY) < 1) {
      const goLeft = r.targetX > (gameConfig.referee.xMin + gameConfig.referee.xMax) / 2;
      r.targetX = goLeft
        ? rand(gameConfig.referee.xMin, gameConfig.referee.xMin + 16)
        : rand(gameConfig.referee.xMax - 16, gameConfig.referee.xMax);
      r.targetGroundY = rand(gameConfig.referee.groundYMin, gameConfig.referee.groundYMax);
    }
  }

  function formatCombatValue(value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return '0';
    const rounded = Math.round((numeric + Number.EPSILON) * 100) / 100;
    return rounded.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  }

  function addFloater(text, x, y, color) {
    floaters.push({ text, x, y, color, life: 0.72, maxLife: 0.72 });
  }

  function updateFloaters(dt) {
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= dt;
      f.y -= 26 * dt;
      if (f.life <= 0) floaters.splice(i, 1);
    }
  }

  function updatePhase(dt) {
    if (state.phase === 'countdown') {
      state.phaseTime -= dt;
      const portion = gameConfig.countdownSeconds / 3;
      let title = '1';
      if (state.phaseTime > portion * 2) title = '3';
      else if (state.phaseTime > portion) title = '2';
      dom.overlayTitle.textContent = title;

      if (state.round > 1) {
        const transition = gameConfig.roundTransition || {};
        const targetX = Number(transition.centerX ?? gameConfig.opponentInitialX ?? 421);
        const remaining = Math.max(0.04, state.phaseTime);
        const distance = Math.abs(targetX - state.opponent.x);
        const minimumSpeed = Math.max(1, Number(transition.returnSpeed || 84));
        const speed = Math.max(minimumSpeed, distance / remaining);
        const previousX = state.opponent.x;
        state.opponent.x = approach(state.opponent.x, targetX, speed * dt);
        const moved = state.opponent.x - previousX;
        state.opponent.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);
      }

      if (state.phaseTime <= 0) beginRoundCombat();
      return;
    }

    if (state.phase === 'round-end') {
      const transition = gameConfig.roundTransition || {};
      const cornerX = Number(transition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
      const remaining = Math.max(0.04, state.phaseTime);
      const distance = Math.abs(state.opponent.x - cornerX);
      const minimumSpeed = Math.max(1, Number(transition.returnSpeed || 84));
      const speed = Math.max(minimumSpeed, distance / remaining);
      const previousX = state.opponent.x;
      state.opponent.x = approach(state.opponent.x, cornerX, speed * dt);
      const moved = state.opponent.x - previousX;
      state.opponent.moveDirection = Math.abs(moved) < 0.01 ? 0 : Math.sign(moved);
      state.phaseTime -= dt;
      if (state.phaseTime <= 0) beginMidround();
      return;
    }

    if (state.phase === 'midround') {
      state.phaseTime -= dt;
      state.opponent.moveDirection = 0;
      if (state.phaseTime <= 0) {
        // After five seconds resting in the corner, the regular 3-2-1 starts.
        // startRound() keeps the existing return walk toward center during it.
        startRound(state.round + 1);
      }
      return;
    }

    if (state.phase !== 'fighting') return;

    updatePlayerCombo?.(dt);

    if (tutorialIsLesson?.()) {
      updatePlayer(dt);
      if (state.phase !== 'fighting') return;
      updateOpponent(dt);
      return;
    }

    if (tutorialIsSparring?.()) {
      const activeFightMs = dt * 1000;
      state.fightActiveMs += activeFightMs;
      state.roundTime = Math.max(0, state.roundTime - dt);
      // La pelea de examen del tutorial no usa el aviso sonoro de los últimos 10 s.
      updatePlayer(dt);
      if (state.phase !== 'fighting') return;
      updateOpponent(dt);
      if (state.phase !== 'fighting') return;
      if (state.roundTime <= 0) endRound();
      return;
    }

    const activeFightMs = dt * 1000;
    state.fightActiveMs += activeFightMs;
    progression?.addFightTime?.(activeFightMs);
    state.roundTime = Math.max(0, state.roundTime - dt);
    if (!state.roundClapperPlayed && state.roundTime <= 11 && state.roundTime > 0) {
      state.roundClapperPlayed = true;
      playSfx('clapper', 1.0, 'sfx');
    }
    updatePlayer(dt);
    if (state.phase !== 'fighting') return;
    updateOpponent(dt);
    if (state.phase !== 'fighting') return;
    if (state.roundTime <= 0) endRound();
  }

  function update(dt) {
    if (state.phase === 'paused') {
      updateHud();
      syncMobileRuntimeUi();
      return;
    }

    animationClock += dt;
    crowdClock += dt;
    screenShake = Math.max(0, screenShake - 24 * dt);
    playerFlash = Math.max(0, playerFlash - dt);
    opponentFlash = Math.max(0, opponentFlash - dt);
    updateFloaters(dt);
    updatePhase(dt);
    updateReferee(dt);
    updateHud();
    syncMobileRuntimeUi();
  }

  function updateHud() {
    const playerPct = clamp(state.playerHealth / gameConfig.maxHealth * 100, 0, 100);
    const opponentPct = clamp(state.opponentHealth / gameConfig.maxHealth * 100, 0, 100);
    dom.playerHpBar.style.width = `${playerPct}%`;
    dom.opponentHpBar.style.width = `${opponentPct}%`;
    dom.playerHpText.textContent = Math.max(0, Math.ceil(state.playerHealth));
    dom.opponentHpText.textContent = Math.max(0, Math.ceil(state.opponentHealth));
    if (dom.playerNameText) dom.playerNameText.textContent = (currentPlayerName() || 'BOXEADOR').toUpperCase();
    dom.roundText.textContent = tutorialIsLesson?.() ? 'TUTORIAL' : `ROUND ${state.round} / ${gameConfig.rounds}`;
    dom.timerText.textContent = tutorialIsLesson?.() ? '--:--' : formatTime(state.roundTime);
    dom.playerHpBar.style.filter = playerPct <= 25 ? 'saturate(1.25) brightness(.85)' : '';
    dom.opponentHpBar.style.filter = opponentPct <= 25 ? 'saturate(1.25) brightness(.85)' : '';

    const canJab = state.player.stamina >= gameConfig.staminaCost.left && state.player.hitTimer <= 0 && !state.player.action && !state.player.blocking && state.player.attackCooldown.left <= 0;
    const canStrong = state.player.stamina >= gameConfig.staminaCost.right && state.player.hitTimer <= 0 && !state.player.action && !state.player.blocking && state.player.attackCooldown.right <= 0;
    const staminaPct = clamp(state.player.stamina / gameConfig.staminaMax * 100, 0, 100);
    const staminaEmpty = state.player.stamina < gameConfig.staminaCost.left;
    dom.staminaMeter.classList.toggle('ready', canJab);
    dom.staminaMeter.classList.toggle('partial', canJab && !canStrong);
    dom.staminaMeter.classList.toggle('cooling', staminaEmpty);
    dom.staminaMeter.classList.toggle('blocking', state.player.blocking);
    dom.staminaMeter.setAttribute('aria-label', state.player.blocking
      ? 'Cubriéndose'
      : canStrong ? 'Estamina completa: jab o golpe fuerte disponibles'
      : canJab ? 'Estamina suficiente para jab'
      : 'Estamina recuperándose');
    dom.staminaLabel.textContent = 'ESTAMINA';
    dom.staminaFill.style.width = `${staminaPct}%`;
  }

  function formatTime(seconds) {
    const whole = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function spriteSizeForHeight(img, targetHeight) {
    if (!img) return { width: 0, height: 0 };
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = targetHeight / naturalHeight;
    return {
      width: naturalWidth * scale,
      height: naturalHeight * scale
    };
  }

  function drawImageCover(img) {
    if (!img) return;
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = Math.max(W / naturalWidth, H / naturalHeight);
    const sourceWidth = W / scale;
    const sourceHeight = H / scale;
    const sourceX = (naturalWidth - sourceWidth) / 2;
    const sourceY = (naturalHeight - sourceHeight) / 2;
    ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, W, H);
  }

  function drawImageCoverShifted(img, offsetY = 0) {
    if (!img) return;
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = Math.max(W / naturalWidth, H / naturalHeight);
    const drawWidth = naturalWidth * scale;
    const drawHeight = naturalHeight * scale;
    const x = (W - drawWidth) / 2;
    const y = (H - drawHeight) / 2 + Number(offsetY || 0);
    ctx.drawImage(img, x, y, drawWidth, drawHeight);
  }

  function drawCrowdLayer(img) {
    if (!img) return;
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = Math.max(W / naturalWidth, H / naturalHeight);
    const drawWidth = naturalWidth * scale;
    const drawHeight = naturalHeight * scale;
    const x = (W - drawWidth) / 2;
    const bottomRatio = clamp(gameConfig.crowdBottomYRatio ?? 0.56, 0.35, 1);
    const bottomY = H * bottomRatio;
    const y = bottomY - drawHeight;

    // The audience deliberately ends a little below screen center. The ring layer
    // is then drawn above it, so the mat owns the lower half while the crowd sits
    // higher behind the ropes. This remains proportional at any 16:9 resolution.
    ctx.drawImage(img, x, y, drawWidth, drawHeight);
  }

  function currentCrowdImage() {
    const frames = [images.people1, images.people2, images.people3].filter(Boolean);
    if (!frames.length) return null;
    const frameSeconds = Math.max(0.08, gameConfig.crowdFrameSeconds || 0.34);
    const frame = Math.floor(crowdClock / frameSeconds) % frames.length;
    return frames[frame];
  }

  function drawShadow(x, y, width, alpha = 0.22) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#080a0e';
    ctx.beginPath();
    ctx.ellipse(x, y, width, width * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpritePreservingAspect(img, centerX, groundY, targetHeight, flash = 0) {
    if (!img) return null;
    const size = spriteSizeForHeight(img, targetHeight);
    const x = centerX - size.width / 2;
    const y = groundY - size.height;

    // Nunca forzamos simultaneamente ancho y alto de una caja arbitraria.
    // La imagen completa conserva su proporcion real; sprites de golpes mas anchos
    // pueden extenderse lateralmente sin quedar comprimidos.
    ctx.drawImage(img, x, y, size.width, size.height);
    if (flash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(flash * 5, 0, 0.5);
      ctx.drawImage(img, x, y, size.width, size.height);
      ctx.restore();
    }
    return { x, y, width: size.width, height: size.height };
  }

  function playerSequenceAnimationFrame(frames, elapsedSeconds, fps = 5) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    const elapsed = Math.max(0, Number(elapsedSeconds) || 0);
    const rate = Math.max(0.001, Number(fps) || 5);
    const index = Math.min(valid.length - 1, Math.floor(elapsed * rate));
    return valid[index];
  }

  function playerSequenceProgressFrame(frames, progress) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    const numeric = Math.max(0, Number(progress) || 0);
    if (numeric >= 1) return valid[valid.length - 1];
    const safe = clamp(numeric, 0, 0.999999);
    return valid[Math.min(valid.length - 1, Math.floor(safe * valid.length))];
  }

  function playerRandomAnimationFrame(frames, index = 0) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    const safeIndex = Math.abs(Math.floor(Number(index) || 0)) % valid.length;
    return valid[safeIndex];
  }

  function playerAnimationFrame(category, frames, { fps = 5, elapsed = 0, progress = null, randomIndex = 0 } = {}) {
    const mode = playerProtagonistAnimationMode(category);
    if (mode === 'loop') return pickAnimatedFrame(frames, fps);
    if (mode === 'random') return playerRandomAnimationFrame(frames, randomIndex);
    if (progress !== null) return playerSequenceProgressFrame(frames, progress);
    return playerSequenceAnimationFrame(frames, elapsed, fps);
  }

  let playerResultAnimationResult = null;
  let playerResultAnimationStartedAt = 0;

  function playerResultAnimationElapsed() {
    if (state.result !== playerResultAnimationResult) {
      playerResultAnimationResult = state.result;
      playerResultAnimationStartedAt = animationClock;
    }
    return Math.max(0, animationClock - playerResultAnimationStartedAt);
  }

  function currentPlayerImage() {
    const p = state.player;
    const sprites = activePlayerSprites || {};

    if (state.phase === 'finished' && state.result) {
      const elapsed = playerResultAnimationElapsed();
      if (state.result.winner === 'player' && sprites.victory?.length) {
        return playerAnimationFrame('victory', sprites.victory, { elapsed, fps: 4.5 });
      }
      if (state.result.winner === 'opponent' && sprites.lose?.length) {
        return playerAnimationFrame('lose', sprites.lose, { elapsed, fps: 3.5 });
      }
    } else {
      playerResultAnimationResult = null;
    }

    if (p.hitTimer > 0) {
      if (p.hitKind === 'block') {
        if (sprites.blockHit?.length) {
          return playerAnimationFrame('blockHit', sprites.blockHit, { randomIndex: p.hitVariant });
        }
        if (sprites.block?.length) {
          return playerAnimationFrame('block', sprites.block, { elapsed: p.blockHoldTime, fps: 5 });
        }
      }
      if (sprites.hit?.length) {
        return playerAnimationFrame('hit', sprites.hit, { randomIndex: p.hitVariant });
      }
    }

    if (p.blocking && sprites.block?.length) {
      return playerAnimationFrame('block', sprites.block, { elapsed: p.blockHoldTime, fps: 5 });
    }

    if (p.action?.type === 'left' && sprites.attackLight?.length) {
      return playerAnimationFrame('attackLight', sprites.attackLight, { randomIndex: p.action.spriteVariant });
    }

    if (p.action?.type === 'right' && sprites.attackHeavy?.length) {
      return playerAnimationFrame('attackHeavy', sprites.attackHeavy, { randomIndex: p.action.spriteVariant });
    }

    const dodgeToWalk = Math.max(0, Number(gameConfig.playerDodgeToWalkSeconds ?? 0.16));
    if (p.lastMoveX < -0.15) {
      if (p.moveHoldTime >= dodgeToWalk && sprites.moveLeft?.length) {
        return playerAnimationFrame('moveLeft', sprites.moveLeft, { fps: 7 });
      }
      if (sprites.dodgeLeft?.length) {
        return playerAnimationFrame('dodgeLeft', sprites.dodgeLeft, {
          progress: p.moveHoldTime / Math.max(0.001, dodgeToWalk)
        });
      }
    }
    if (p.lastMoveX > 0.15) {
      if (p.moveHoldTime >= dodgeToWalk && sprites.moveRight?.length) {
        return playerAnimationFrame('moveRight', sprites.moveRight, { fps: 7 });
      }
      if (sprites.dodgeRight?.length) {
        return playerAnimationFrame('dodgeRight', sprites.dodgeRight, {
          progress: p.moveHoldTime / Math.max(0.001, dodgeToWalk)
        });
      }
    }

    if (sprites.idle?.length) return playerAnimationFrame('idle', sprites.idle, { fps: 5 });

    // Defensive rollback only: normal startup requires a protagonist bundle.
    const legacyIdle = [images.playerIdle1, images.playerIdle2, images.playerIdle3, images.playerIdle4].filter(Boolean);
    return legacyIdle.length ? legacyIdle[Math.floor(animationClock * 5) % legacyIdle.length] : null;
  }

  function currentRefereeImage() {
    const r = state.referee;

    if (state.phase === 'countdown') {
      const portion = Math.max(0.01, gameConfig.countdownSeconds / 3);
      if (state.phaseTime > portion * 2) {
        return images.refereeThree || images.refereeStand || images.refereeWalk;
      }
      if (state.phaseTime > portion) {
        return images.refereeTwo || images.refereeStand || images.refereeWalk;
      }
      return images.refereeOne || images.refereeStand || images.refereeWalk;
    }

    if (state.phase === 'round-end' || state.phase === 'midround') {
      return images.refereeCrossarms || images.refereeSerious || images.refereeStand || images.refereeWalk;
    }

    if (r.fightTimer > 0) {
      return images.refereeFight || images.refereeAlert || images.refereeStand || images.refereeWalk;
    }

    if (r.reactionTimer > 0 && r.reaction) {
      return refereeImageForPose(r.reaction)
        || images.refereeSerious
        || images.refereeStand
        || images.refereeWalk;
    }


    return r.moving
      ? (images.refereeWalk || images.refereeSerious || images.refereeStand)
      : (images.refereeSerious || images.refereeStand || images.refereeWalk);
  }

  function pickAnimatedFrame(frames, fps = 4) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    return valid[Math.floor(animationClock * fps) % valid.length];
  }

  function currentOpponentImage() {
    const o = state.opponent;
    const sprites = activeOpponentSprites || {};

    if (tutorialIsSparring?.() && state.phase === 'finished' && state.result) {
      const resultFrame = currentTrainerSparResultImage?.();
      if (resultFrame) return resultFrame;
    }

    if (tutorialIsLesson?.() && o.state === 'idle') {
      return currentTrainerTutorialImage() || pickAnimatedFrame(sprites.idle, 4);
    }

    const transition = gameConfig.roundTransition || {};
    const cornerX = Number(transition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
    const settledAtCorner = Math.abs(o.x - cornerX) <= 1.25;
    if ((state.phase === 'midround' || (state.phase === 'round-end' && settledAtCorner)) && sprites.cornerSit?.length) {
      const frames = (sprites.cornerSit || []).filter(Boolean);
      if (frames.length) return frames[(o.cornerSitVariant || 0) % frames.length];
    }

    if (state.phase === 'finished' && state.result) {
      if (state.result.winner === 'player') {
        const loseFrames = (sprites.lose || []).filter(Boolean);
        if (loseFrames.length) return loseFrames[(o.loseVariant || 0) % loseFrames.length];
      } else {
        const victoryFrames = (sprites.victory || []).filter(Boolean);
        if (victoryFrames.length) return victoryFrames[(o.victoryVariant || 0) % victoryFrames.length];
      }
    }

    if (o.state === 'telegraph' || o.state === 'faker') {
      const frames = (sprites.charge || []).filter(Boolean);
      if (!frames.length) return pickAnimatedFrame(sprites.idle, 4);
      return frames[(o.attack?.chargeVariant || 0) % frames.length];
    }

    if (o.state === 'attack' || o.state === 'directWindup') {
      const frames = (sprites.attack || []).filter(Boolean);
      if (frames.length) return frames[(o.attack?.spriteVariant || 0) % frames.length];
    }

    if (o.state === 'guard') {
      const frames = (sprites.block || []).filter(Boolean);
      if (frames.length) return frames[(o.blockVariant || 0) % frames.length];
      return pickAnimatedFrame(sprites.idle, 4);
    }

    if (o.state === 'hit') {
      const frames = (sprites.hit || []).filter(Boolean);
      if (frames.length) return frames[(o.hitVariant || 0) % frames.length];
    }

    if (o.moveDirection < 0 && sprites.moveLeft?.length) return pickAnimatedFrame(sprites.moveLeft, 7);
    if (o.moveDirection > 0 && sprites.moveRight?.length) return pickAnimatedFrame(sprites.moveRight, 7);
    return pickAnimatedFrame(sprites.idle, 4);
  }

  function drawTelegraphCue() {
    if (!['telegraph', 'faker'].includes(state.opponent.state) || !state.opponent.attack) return;
    const o = state.opponent;
    const attack = o.attack;
    const pulse = 0.55 + Math.sin(animationClock * 22) * 0.25;
    ctx.save();
    ctx.globalAlpha = clamp(pulse, 0.22, 0.85);
    ctx.fillStyle = attack.type === 'body' ? '#ffc65c' : '#ff5b6e';
    ctx.font = '30px PressStart2P, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(o.state === 'faker' ? (Math.sin(animationClock * 35) > 0 ? '!' : '?') : '!', getOpponentCenterX(), o.y - 16);
    if (attack.type === 'hookLeft' || attack.type === 'hookRight') {
      ctx.font = '19px PressStart2P, monospace';
      ctx.fillText(attack.type === 'hookLeft' ? '←' : '→', getOpponentCenterX(), o.y + 18);
    }
    ctx.restore();
  }

  function drawFloaters() {
    ctx.save();
    ctx.font = '10px PressStart2P, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of floaters) {
      const remaining = clamp(f.life / f.maxLife, 0, 1);
      // Keep combat data fully opaque for most of its lifetime, then fade only
      // during the final 18%. Font size is intentionally unchanged.
      ctx.globalAlpha = remaining > 0.18 ? 1 : remaining / 0.18;
      ctx.fillStyle = '#05070a';
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  function render() {
    ctx.save();
    const shakeX = screenShake > 0 ? rand(-screenShake, screenShake) : 0;
    const shakeY = screenShake > 0 ? rand(-screenShake * 0.55, screenShake * 0.55) : 0;
    ctx.translate(shakeX, shakeY);

    ctx.fillStyle = '#05070b';
    ctx.fillRect(-8, -8, W + 16, H + 16);

    if (tutorialIsActive?.()) {
      if (tutorialGymBackground) {
        const lift = H * Number(tutorialConfig?.gymBackgroundYOffsetRatio ?? -0.08);
        drawImageCoverShifted(tutorialGymBackground, lift);
      } else {
        drawCrowdLayer(currentCrowdImage());
      }
      // Same staging rule as the normal arena: environment first, transparent ring on top.
      drawImageCover(tutorialGymRing || images.ring);
    } else {
      // v0.9 background order: animated crowd first, transparent ring layer second.
      // Crowd is vertically anchored higher so its lower edge sits just below mid-screen.
      drawCrowdLayer(currentCrowdImage());
      drawImageCover(images.ring);
    }

    // Shared mat shading keeps both the normal arena and the tutorial gym under
    // the same foreground treatment.
    const floorStart = Math.round(H * 0.53);
    const floor = ctx.createLinearGradient(0, floorStart, 0, H);
    floor.addColorStop(0, 'rgba(15,20,42,.01)');
    floor.addColorStop(1, 'rgba(12,8,32,.14)');
    ctx.fillStyle = floor;
    ctx.fillRect(0, floorStart, W, H - floorStart);

    const o = state.opponent;
    const p = state.player;
    const r = state.referee;
    const renderConfig = gameConfig.spriteRender || {};
    const playerHeight = renderConfig.playerHeight || 246;
    const opponentCellHeight = opponentRenderHeight();
    const refereeHeight = renderConfig.refereeHeight || 122;

    const playerGroundY = gameConfig.camera?.playerGroundY || (p.y + playerHeight);
    const opponentGroundY = gameConfig.camera?.opponentGroundY || (o.y + opponentCellHeight);
    const refereeGroundY = r.groundY;

    const refereeImg = tutorialIsActive?.() ? null : currentRefereeImage();
    if (refereeImg) {
      const refereeSize = spriteSizeForHeight(refereeImg, refereeHeight);
      const refereeCenterX = r.x + refereeSize.width / 2;
      drawShadow(refereeCenterX, refereeGroundY - 3, Math.max(20, refereeSize.width * 0.34), 0.14);
      drawSpritePreservingAspect(refereeImg, refereeCenterX, refereeGroundY, refereeHeight, 0);
    }

    const opponentImg = currentOpponentImage();
    // Los frames high-res estan recortados al contenido real. El manifest v2 guarda
    // que fraccion de la celda original ocupaba cada pose; usar esa fraccion evita
    // agrandar una pose arrodillada/sentada hasta la altura de un idle de pie.
    const opponentFrameHeight = spriteTargetHeightForCell(opponentImg, opponentCellHeight);
    const opponentSize = spriteSizeForHeight(opponentImg, opponentFrameHeight);
    drawShadow(getOpponentCenterX(), opponentGroundY - 8, Math.max(28, opponentSize.width * 0.34), 0.20);
    drawSpritePreservingAspect(opponentImg, getOpponentCenterX(), opponentGroundY, opponentFrameHeight, opponentFlash);
    drawTelegraphCue();

    const playerImg = currentPlayerImage();
    // Protagonist PNGs are tightly cropped. Their intrinsic pixel height carries
    // the relative pose scale: raised punches stay taller and crouched/knelt
    // poses stay shorter instead of being normalized back to full idle height.
    const playerFrameHeight = playerProtagonistFrameTargetHeight(playerImg, playerHeight);
    const playerSize = spriteSizeForHeight(playerImg, playerFrameHeight);
    drawShadow(getPlayerCenterX(), playerGroundY - 3, Math.max(31, playerSize.width * 0.42), 0.24);
    drawSpritePreservingAspect(playerImg, getPlayerCenterX(), playerGroundY, playerFrameHeight, playerFlash);

    drawFloaters();

    if (state.phase === 'fighting' && state.roundTime <= 10) {
      ctx.save();
      ctx.globalAlpha = 0.7 + Math.sin(animationClock * 8) * 0.18;
      ctx.font = '12px PressStart2P, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff4a3';
      ctx.fillText(`${Math.ceil(state.roundTime)}`, W / 2, 78);
      ctx.restore();
    }

    ctx.restore();
  }

  function loop(now) {
    // Schedule first so a single rendering/update exception can never permanently kill
    // the game clock (which previously could leave a replay stuck on the countdown).
    requestAnimationFrame(loop);
    try {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.04);
      update(dt);
      render();
    } catch (error) {
      console.error('[streamhub-boxing] Error recuperable en game loop:', error);
      lastTime = performance.now();
    }
  }
  function handleKeyDown(event) {
    if (startupFlowActive) return;
    const code = event.code;

    // Text-entry screens own their keyboard input. Do not interpret letters as
    // boxing/menu controls while the player is typing a name.
    const targetTag = String(event.target?.tagName || '').toUpperCase();
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

    const introHoldKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK'];

    // Desktop shortcut: Space skips sequence.mp4 immediately. This is explicitly
    // shown in the intro UI so it is never a hidden control.
    if (state.phase === 'intro' && introSkipResolve && code === 'Space') {
      event.preventDefault();
      if (!event.repeat) {
        resetIntroSkipUi();
        if (dom.introSkipButton) {
          dom.introSkipButton.classList.add('is-complete');
          dom.introSkipButton.style.setProperty('--skip-progress', '100%');
          const label = dom.introSkipButton.querySelector('.intro-skip-label');
          if (label) label.textContent = 'SALTANDO...';
        }
        const resolveSkip = introSkipResolve;
        introSkipResolve = null;
        if (resolveSkip) resolveSkip();
      }
      return;
    }

    // During sequence.mp4, holding any gameplay key for 3 seconds skips the intro.
    // Repeated keydown events never restart the timer.
    if (state.phase === 'intro' && introSkipResolve && introHoldKeys.includes(code)) {
      event.preventDefault();
      if (!event.repeat) beginIntroKeyboardSkipHold(code, event);
      return;
    }

    if (storyIsOpen()) {
      const storyHandled = ['KeyA', 'KeyD', 'KeyJ', 'KeyK', 'Enter', 'Space'].includes(code);
      if (storyHandled) event.preventDefault();
      if (code === 'KeyA') { moveStoryCursor(-1); return; }
      if (code === 'KeyD') { moveStoryCursor(1); return; }
      if (!event.repeat && (code === 'KeyJ' || code === 'KeyK' || code === 'Enter' || code === 'Space')) {
        handleStoryAction();
        return;
      }
    }

    if (quickplayIsOpen()) {
      const quickplayHandled = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Enter', 'Space'].includes(code);
      if (quickplayHandled) event.preventDefault();
      if (code === 'KeyW') { moveQuickplayCursor(0, -1); return; }
      if (code === 'KeyA') { moveQuickplayCursor(-1, 0); return; }
      if (code === 'KeyS') { moveQuickplayCursor(0, 1); return; }
      if (code === 'KeyD') { moveQuickplayCursor(1, 0); return; }
      if (!event.repeat && (code === 'KeyJ' || code === 'KeyK' || code === 'Enter' || code === 'Space')) {
        handleQuickplayAction();
        return;
      }
    }

    if (medalsIsOpen()) {
      const medalsHandled = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Enter', 'Space'].includes(code);
      if (medalsHandled) event.preventDefault();
      if (code === 'KeyW') { moveMedalsCursor(0, -1); return; }
      if (code === 'KeyA') { moveMedalsCursor(-1, 0); return; }
      if (code === 'KeyS') { moveMedalsCursor(0, 1); return; }
      if (code === 'KeyD') { moveMedalsCursor(1, 0); return; }
      if (!event.repeat && (code === 'KeyJ' || code === 'KeyK' || code === 'Enter' || code === 'Space')) {
        selectFocusedMedalsFighter();
        return;
      }
    }

    const handled = ['KeyA', 'KeyD', 'KeyS', 'KeyJ', 'KeyK', 'KeyP'].includes(code);
    if (handled) event.preventDefault();
    if (event.repeat) return;

    if (code === 'KeyP') {
      togglePause();
      return;
    }

    if (state.phase === 'paused') return;
    if (code === 'KeyA' || code === 'KeyD') {
      tryPlayerMoveInput(code);
      return;
    }
    if (code === 'KeyS') {
      tryPlayerBlockInput();
      return;
    }
    if (code === 'KeyJ') tryPlayerAttack('left');
    if (code === 'KeyK') tryPlayerAttack('right');
  }

  function handleKeyUp(event) {
    if (startupFlowActive) { keys.clear(); return; }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK'].includes(event.code)) {
      cancelIntroKeyboardSkipHold(event.code);
    }
    if (event.code === 'KeyS') {
      if (state.player.blocking) startPlayerBlockCooldown();
      else {
        keys.delete(event.code);
        state.player.blockHoldTime = 0;
      }
    } else {
      keys.delete(event.code);
    }
    if (!keys.has('KeyA') && !keys.has('KeyD')) {
      state.player.lastMoveX = 0;
      state.player.moveHoldTime = 0;
    }
  }

  function mobileLandscape() {
    const viewport = window.visualViewport;
    const width = Number(viewport?.width || window.innerWidth || 0);
    const height = Number(viewport?.height || window.innerHeight || 0);
    return width >= height;
  }

  function setMobileGateVisible(visible) {
    if (!dom.mobilePlayGate) return;
    dom.mobilePlayGate.hidden = !visible;
    dom.mobilePlayGate.setAttribute('aria-hidden', visible ? 'false' : 'true');
  }

  function syncMobileGate() {
    document.documentElement.classList.toggle('mobile-game', mobileLike);
    if (startupFlowActive || !mobileLike || !dom.mobilePlayGate) {
      setMobileGateVisible(false);
      return;
    }

    const landscape = mobileLandscape();
    dom.mobilePlayGate.classList.toggle('is-ready', landscape);

    if (!landscape) {
      if (dom.mobilePlayGateTitle) dom.mobilePlayGateTitle.textContent = 'GIRA TU TELÉFONO';
      if (dom.mobilePlayGateCopy) dom.mobilePlayGateCopy.textContent = 'VELADA SE JUEGA EN HORIZONTAL.';
      if (dom.mobileFullscreenButton) dom.mobileFullscreenButton.hidden = true;
      if (dom.mobileIgnoreButton) dom.mobileIgnoreButton.hidden = true;
      setMobileGateVisible(true);
      return;
    }

    if (!mobileSessionStarted) {
      if (dom.mobilePlayGateTitle) dom.mobilePlayGateTitle.textContent = 'VELADA MÓVIL';
      if (dom.mobilePlayGateCopy) dom.mobilePlayGateCopy.textContent = 'USA EL TELÉFONO EN HORIZONTAL. TOCA EL BOTÓN PARA OCUPAR TODA LA PANTALLA CUANDO EL NAVEGADOR LO PERMITA.';
      if (dom.mobileFullscreenButton) dom.mobileFullscreenButton.hidden = false;
      if (dom.mobileIgnoreButton) dom.mobileIgnoreButton.hidden = false;
      setMobileGateVisible(true);
      return;
    }

    if (dom.mobileFullscreenButton) dom.mobileFullscreenButton.hidden = true;
    if (dom.mobileIgnoreButton) dom.mobileIgnoreButton.hidden = true;
    setMobileGateVisible(false);
  }

  function ignoreMobileFullscreen() {
    if (!mobileLike || !mobileLandscape()) return;
    mobileSessionStarted = true;
    syncMobileGate();
    syncMobileRuntimeUi(true);
  }

  async function enterMobileGameMode() {
    if (!mobileLike) return;
    mobileSessionStarted = true;

    if (!standaloneMode && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      } catch (_) {
        try { await document.documentElement.requestFullscreen(); } catch (_) {}
      }
    }

    try {
      if (screen.orientation?.lock) await screen.orientation.lock('landscape');
    } catch (_) {
      // Orientation lock is best-effort. The portrait gate below remains the
      // authoritative lock when the platform does not expose this API.
    }

    syncMobileGate();
  }

  function mobileControlPhaseActive() {
    return mobileLike && mobileSessionStarted && ['countdown', 'fighting', 'round-end', 'midround', 'paused'].includes(state.phase);
  }

  function clearMobilePointers() {
    mobilePointerState.forEach((entry) => {
      try { handleKeyUp({ code: entry.code }); } catch (_) {}
      entry.button?.classList.remove('is-pressed');
    });
    mobilePointerState.clear();
  }

  function mobileKeyDown(code, target) {
    handleKeyDown({
      code,
      target,
      repeat: false,
      preventDefault() {}
    });
  }

  function bindMobileControlButton(button) {
    if (!button) return;
    const code = button.dataset.mobileCode;
    const mode = button.dataset.mobileMode || 'hold';
    if (!code) return;

    const releasePointer = (event) => {
      const entry = mobilePointerState.get(event.pointerId);
      if (!entry || entry.button !== button) return;
      mobilePointerState.delete(event.pointerId);
      button.classList.remove('is-pressed');
      if (mode === 'hold') handleKeyUp({ code });
      try { button.releasePointerCapture?.(event.pointerId); } catch (_) {}
    };

    button.addEventListener('pointerdown', (event) => {
      if (!mobileControlPhaseActive()) return;
      event.preventDefault();
      event.stopPropagation();
      if (mobilePointerState.has(event.pointerId)) return;
      try { button.setPointerCapture?.(event.pointerId); } catch (_) {}
      mobilePointerState.set(event.pointerId, { button, code, mode });
      button.classList.add('is-pressed');
      mobileKeyDown(code, button);
      if (mobileUiSettings.vibration && navigator.vibrate) {
        try { navigator.vibrate(8); } catch (_) {}
      }
      if (mode === 'tap') {
        window.setTimeout(() => button.classList.remove('is-pressed'), 90);
      }
    }, { passive: false });

    button.addEventListener('pointerup', releasePointer, { passive: false });
    button.addEventListener('pointercancel', releasePointer, { passive: false });
    button.addEventListener('lostpointercapture', releasePointer, { passive: false });
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  function setupMobileControls() {
    document.documentElement.classList.toggle('mobile-game', mobileLike);
    if (!mobileLike) {
      if (dom.mobileControls) dom.mobileControls.hidden = true;
      return;
    }

    document.querySelectorAll('[data-mobile-code]').forEach(bindMobileControlButton);
    if (dom.mobileFullscreenButton) {
      dom.mobileFullscreenButton.addEventListener('click', enterMobileGameMode);
    }
    if (dom.mobileIgnoreButton) {
      dom.mobileIgnoreButton.addEventListener('click', ignoreMobileFullscreen);
    }

    const refresh = () => {
      clearMobilePointers();
      syncMobileGate();
      syncMobileRuntimeUi(true);
    };
    window.addEventListener('resize', refresh, { passive: true });
    window.addEventListener('orientationchange', refresh, { passive: true });
    window.visualViewport?.addEventListener('resize', refresh, { passive: true });
    document.addEventListener('fullscreenchange', syncMobileGate);
    syncMobileGate();
  }

  async function requestGameWakeLock() {
    if (!mobileLike || !navigator.wakeLock?.request || wakeLockSentinel || wakeLockPending || document.visibilityState !== 'visible') return;
    wakeLockPending = true;
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener?.('release', () => { wakeLockSentinel = null; });
    } catch (_) {
      wakeLockSentinel = null;
    } finally {
      wakeLockPending = false;
    }
  }

  async function releaseGameWakeLock() {
    const sentinel = wakeLockSentinel;
    wakeLockSentinel = null;
    if (!sentinel) return;
    try { await sentinel.release(); } catch (_) {}
  }

  function syncMobileRuntimeUi(force = false) {
    if (!mobileLike || !dom.mobileControls) return;
    const key = `${state.phase}:${mobileSessionStarted}:${mobileLandscape()}`;
    if (!force && key === mobileRuntimePhase) return;
    mobileRuntimePhase = key;

    const active = mobileControlPhaseActive() && mobileLandscape();
    dom.mobileControls.hidden = !active;
    dom.mobileControls.setAttribute('aria-hidden', active ? 'false' : 'true');
    dom.mobileControls.classList.toggle('is-paused', state.phase === 'paused');

    if (!active) clearMobilePointers();
    if (active && state.phase !== 'paused') requestGameWakeLock();
    else releaseGameWakeLock();
  }

  // INICIO DE JUEGO, Inicio_fin_PunchHub_V2.docx, table 1.
  // Merged cells are common; left = male, right = female.
  // Preserve spelling, case, punctuation and whitespace while splitting long Word rows into
  // shorter cinematic frames. Concatenating frames with the same sourceRow reproduces the
  // source cell byte-for-byte. Stable IDs are intended for later video synchronization.
  const STARTUP_STORY_REVISION = 'opening-v1';
  const STARTUP_STORY_FRAMES = Object.freeze(([
  {
    "id": "opening.fate",
    "sourceRow": 1,
    "minMs": 3000,
    "text": "Has tenido un destino terrible, ¿no es cierto?"
  },
  {
    "id": "opening.unexpected-meeting",
    "sourceRow": 2,
    "minMs": 3000,
    "text": "No, no es necesario que me veas así...\n\nYo tampoco esperaba encontrarte aquí."
  },
  {
    "id": "opening.search",
    "sourceRow": 3,
    "minMs": 3000,
    "text": "Estaba buscando a alguien más, ¿sabes?\n\nAlguien a quien debía acompañar."
  },
  {
    "id": "opening.lost-trail",
    "sourceRow": 4,
    "minMs": 3000,
    "text": "Pero el camino era especialmente hermoso ese día.\n\nMe distraje un momento... apenas un momento.\n\n"
  },
  {
    "id": "opening.lost-trail-found",
    "sourceRow": 4,
    "minMs": 3000,
    "text": "Cuando volví a mirar, había perdido su rastro.\n\nY entonces te encontré a ti."
  },
  {
    "id": "opening.different-path",
    "sourceRow": 5,
    "minMs": 3000,
    "text": "Sucede más de lo que imaginas.\n\nA veces uno toma un camino pensando que sabe exactamente adónde lleva... y termina encontrando algo completamente distinto.\n\nAunque supongo que yo debería ser el último en sorprenderme por ese tipo de cosas. A fin de cuentas, todos sirven."
  },
  {
    "id": "opening.identity-pause",
    "sourceRow": 6,
    "minMs": 3000,
    "text": "...\n\n"
  },
  {
    "id": "opening.identity-question",
    "sourceRow": 6,
    "minMs": 3000,
    "text": "Pero mírame.\n\nHablando y hablando, y ni siquiera sé cómo llamarte.\n\n"
  },
  {
    "id": "opening.identity-ask",
    "sourceRow": 6,
    "minMs": 3000,
    "text": "¿Cuál es tu nombre?\n\n"
  },
  {
    "id": "opening.identity-name",
    "sourceRow": 6,
    "minMs": 3000,
    "requiresProfile": true,
    "text": "{Nombre}..."
  },
  {
    "id": "opening.name-memory",
    "sourceRow": 7,
    "minMs": 3000,
    "variants": {
      "male": "Qué curioso.\n\nEse nombre me trae el recuerdo de voces jóvenes perdiéndose entre los árboles.\n\n",
      "female": "Qué curioso.\n\nEse nombre me hace pensar en hojas cubiertas de líneas.\n\n"
    }
  },
  {
    "id": "opening.name-memory-details",
    "sourceRow": 7,
    "minMs": 3000,
    "variants": {
      "male": "Reuniones que parecían eternas.\nCaminos por recorrer.\n",
      "female": "Espacios vacíos que alguien mira durante horas hasta imaginar algo donde antes no había nada.\n\nLugares que todavía no existen.\n\n"
    }
  },
  {
    "id": "opening.name-memory-afterimage",
    "sourceRow": 7,
    "minMs": 3000,
    "variants": {
      "male": "Un último año que todavía parecía larguísimo.\n",
      "female": "Supongo que hay personas con cierta habilidad para mirar el mundo y pensar:\n\n“Esto podría ser distinto.”"
    }
  },
  {
    "id": "opening.time",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Dime, {Nombre}...\n\n¿Alguna vez has pensado en lo extraño que es el tiempo?\n\n"
  },
  {
    "id": "opening.time-abundance",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "La gente habla de él como si tuviera muchísimo.\n\n"
  },
  {
    "id": "opening.time-plans",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Mañana lo hago.\n\nEl próximo año voy.\n\nCuando termine esto comienzo aquello.\n\n"
  },
  {
    "id": "opening.time-someday",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Algún día.\n\nMe gusta especialmente esa última.\n\n"
  },
  {
    "id": "opening.time-someday-echo",
    "autoAdvanceMs": 3000,
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Algún día...\n\n"
  },
  {
    "id": "opening.time-precious",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Es una expresión preciosa.\n\nCabe una vida entera dentro de dos palabras.\n\n"
  },
  {
    "id": "opening.time-yet",
    "autoAdvanceMs": 3000,
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Y, sin embargo..."
  },
  {
    "id": "opening.destinations-pause",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "...\n\n"
  },
  {
    "id": "opening.destinations-observe",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "Perdona.\n\nA veces observo demasiado a las personas.\n\n"
  },
  {
    "id": "opening.destinations-crossings",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "Es inevitable cuando uno pasa tanto tiempo cruzándose con ellas.\n\nTodos tienen algún lugar al que quieren llegar.\n\n"
  },
  {
    "id": "opening.destinations-wants",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "Algo que quieren construir.\n\nAlguien a quien quieren volver a ver."
  },
  {
    "id": "opening.unfinished-paths",
    "sourceRow": 10,
    "minMs": 3000,
    "variants": {
      "male": "Es curioso.\n\nHay quienes consiguen atravesar fronteras y aun así dejan todo un mundo pendiente justo donde comenzaron.\n\n",
      "female": "Es curioso.\n\nTantas ciudades.\n\n"
    }
  },
  {
    "id": "opening.unfinished-paths-list",
    "sourceRow": 10,
    "minMs": 3000,
    "variants": {
      "male": "Personas.\n\nPromesas.\n\n",
      "female": "Tantos caminos.\n\nTantas cosas que ver por primera vez.\n\n"
    }
  },
  {
    "id": "opening.unfinished-paths-time",
    "sourceRow": 10,
    "minMs": 3000,
    "variants": {
      "male": "Otro camino.\n\nParecen cosas pequeñas cuando uno cree que habrá cientos más.",
      "female": "Aunque supongo que nunca tuviste demasiada prisa.\n\nCuando uno tiene una vida completa por delante, no existe razón para tenerla."
    }
  },
  {
    "id": "opening.last-time",
    "sourceRow": 11,
    "minMs": 3000,
    "text": "Ese es el problema del tiempo.\n\nNunca avisa cuándo algo será la última vez.\n\n"
  },
  {
    "id": "opening.last-time-examples",
    "sourceRow": 11,
    "minMs": 3000,
    "text": "La última conversación.\n\nLa última mañana.\n\nLa última vez que sales de casa pensando que regresarás unas horas después."
  },
  {
    "id": "opening.fragility",
    "sourceRow": 12,
    "minMs": 3000,
    "variants": {
      "male": "A veces basta con estar en el lugar equivocado.\n\nUna noche cualquiera.\n\n",
      "female": "Algunos días simplemente son extraños.\n\nUna rutina que, por casualidad, cambió.\n\n"
    }
  },
  {
    "id": "opening.fragility-reminder",
    "autoAdvanceMs": 3000,
    "sourceRow": 12,
    "minMs": 3000,
    "variants": {
      "male": "Un camino conocido.\n\ny recordamos lo efímeros que somos.",
      "female": "Y durante unos segundos...\n\nrecordamos lo pequeños que somos."
    }
  },
  {
    "id": "opening.possibility-pause",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "...\n\n"
  },
  {
    "id": "opening.possibility-apology",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "Otra vez estoy haciendo eso.\n\nPerdona.\n\n"
  },
  {
    "id": "opening.possibility-thought",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "A veces olvido quién soy y lo que digo.\n\nAunque...\n\nahora que lo pienso...\n\n"
  },
  {
    "id": "opening.possibility-offer",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "quizás encontrarte no haya sido una pérdida de tiempo.\n\nQuizás podamos hacer algo."
  },
  {
    "id": "opening.a-while",
    "sourceRow": 14,
    "minMs": 5000,
    "autoAdvanceMs": 5000,
    "text": "Nada demasiado importante, claro.\n\n"
  },
  {
    "id": "opening.a-while-only",
    "sourceRow": 14,
    "minMs": 5000,
    "autoAdvanceMs": 5000,
    "text": "quizás podamos cambiar las cosas durante un rato.\n\nSólo un rato."
  },
  {
    "id": "opening.dream",
    "sourceRow": 15,
    "minMs": 5000,
    "autoAdvanceMs": 5000,
    "text": "¿qué daño podría hacer un sueño?"
  }
]).map((frame) => {
    if (frame.variants) Object.freeze(frame.variants);
    return Object.freeze(frame);
  }));
  // Startup text/video sequence. It remains independent from the existing
  // pre-fight sequence.mp4 state machine.
  const STARTUP_MIN_FRAME_MS = 3000;
  const STARTUP_FADE_MS = 750;
  const startupStoryVideoConfig = startupConfig.storyVideo || {};
  let startupFlowActive = true;
  let startupFrameSerial = 0;
  let startupCurrentFrame = null;
  let startupStoryVideoReady = false;
  let startupStoryVideoBlobUrl = '';
  let startupStoryVideoGate = null;
  let startupStoryVideoPlayError = null;
  const startupStoryFrameSources = new Map();
  let startupStoryLoopAudio = null;
  let startupStoryLoopAudioBlobUrl = '';
  let startupStoryLoopFadeToken = 0;

  function startupStoryVideoEnabled() {
    return Boolean(
      startupStoryVideoConfig.enabled !== false &&
      (startupStoryVideoConfig.framePathTemplate || startupStoryVideoConfig.video || startupStoryVideoConfig.audioLoop) &&
      dom.startupStoryVideoLayer &&
      dom.startupStoryBackdropImage
    );
  }

  function startupStoryFramePath(index) {
    const rawTemplate = String(startupStoryVideoConfig.framePathTemplate || 'assets/intro/{index}.png');
    return rawTemplate.replace(/\{index\}|\{n\}/g, String(index));
  }

  function startupStoryFrameSource(index) {
    return startupStoryFrameSources.get(index) || startupStoryFramePath(index);
  }

  function startupStorySetBlack() {
    if (!dom.startupStoryVideoLayer) return;
    dom.startupStoryVideoLayer.hidden = false;
    dom.startupStoryVideoLayer.dataset.frameVisible = 'false';
    dom.startupStoryVideoLayer.removeAttribute('data-blink');
    if (dom.startupStoryBackdropImage) {
      dom.startupStoryBackdropImage.hidden = true;
      dom.startupStoryBackdropImage.style.setProperty('--startup-backdrop-blur', '0px');
      dom.startupStoryBackdropImage.style.setProperty('--startup-backdrop-scale', String(startupStoryVideoConfig.frameScale || 0.5));
    }
  }

  function startupStoryShowFrame(index, { blurPx = 0, scale = null } = {}) {
    if (!dom.startupStoryVideoLayer || !dom.startupStoryBackdropImage) return;
    dom.startupStoryVideoLayer.hidden = false;
    dom.startupStoryVideoLayer.dataset.frameVisible = 'true';
    dom.startupStoryBackdropImage.hidden = false;
    dom.startupStoryBackdropImage.src = startupStoryFrameSource(index);
    dom.startupStoryBackdropImage.style.opacity = String(startupStoryVideoConfig.frameOpacity ?? 0.25);
    dom.startupStoryBackdropImage.style.setProperty('--startup-backdrop-blur', `${Math.max(0, blurPx)}px`);
    dom.startupStoryBackdropImage.style.setProperty('--startup-backdrop-scale', String(scale ?? startupStoryVideoConfig.frameScale ?? 0.5));
  }

  async function startupStoryBlinkToFrame(index, { holdMs = 320, blurPx = 0, scale = null, blinkMs = 140 } = {}) {
    if (!dom.startupStoryVideoLayer || !dom.startupStoryBackdropImage) {
      startupStoryShowFrame(index, { blurPx, scale });
      await wait(holdMs);
      return;
    }
    dom.startupStoryVideoLayer.hidden = false;
    dom.startupStoryVideoLayer.dataset.blink = 'closed';
    await wait(blinkMs);
    startupStoryShowFrame(index, { blurPx, scale });
    dom.startupStoryVideoLayer.removeAttribute('data-blink');
    await wait(Math.max(50, Math.round(blinkMs * 1.1)));
    await wait(holdMs);
  }

  async function startupStoryShowFrameFor(index, { holdMs = 220, blurPx = 0, scale = null } = {}) {
    startupStoryShowFrame(index, { blurPx, scale });
    await wait(holdMs);
  }

  async function startupStoryShowBlackFor(holdMs = 180) {
    startupStorySetBlack();
    await wait(holdMs);
  }

  async function playStartupStoryBackdropSequence(steps = []) {
    for (const step of steps) {
      if (step.black) {
        await startupStoryShowBlackFor(step.holdMs ?? step.durationMs ?? 160);
      } else if (step.frame) {
        const options = {
          holdMs: step.holdMs ?? step.durationMs ?? 200,
          blurPx: step.blurPx ?? 0,
          scale: step.scale ?? null,
          blinkMs: step.blinkMs ?? 140
        };
        if (step.blink === false) await startupStoryShowFrameFor(step.frame, options);
        else await startupStoryBlinkToFrame(step.frame, options);
      }
    }
  }

  const STARTUP_STORY_BACKDROP_OPENING_SEQUENCE = Object.freeze([
    { frame: 1, durationMs: 760, blink: true, blinkMs: 140, blurPx: 7 },
    { black: true, durationMs: 180 },
    { frame: 2, durationMs: 720, blink: true, blinkMs: 140, blurPx: 7 },
    { black: true, durationMs: 180 },
    { frame: 3, durationMs: 680, blink: true, blinkMs: 140, blurPx: 6 },
    { black: true, durationMs: 180 },
    { frame: 4, durationMs: 640, blink: true, blinkMs: 140, blurPx: 5 },
    { black: true, durationMs: 180 },
    { frame: 5, durationMs: 600, blink: true, blinkMs: 140, blurPx: 4 },
    { black: true, durationMs: 180 },
    { frame: 6, durationMs: 560, blink: true, blinkMs: 140, blurPx: 4 },
    { black: true, durationMs: 300 }
  ]);

  const STARTUP_STORY_BACKDROP_BEFORE = Object.freeze({});

  // This sequence starts at the same instant as opening.a-while-only.
  // It is intentionally NOT awaited before the text: the animation runs behind
  // the existing 5-second text frame and finishes on black before opening.dream.
  const STARTUP_STORY_PRE_DREAM_SEQUENCE = Object.freeze([
    { frame: 12, durationMs: 320, blink: false },
    { frame: 13, durationMs: 285, blink: false },
    { frame: 14, durationMs: 250, blink: false },
    { frame: 15, durationMs: 215, blink: false },
    { frame: 16, durationMs: 180, blink: false },
    { frame: 17, durationMs: 145, blink: false },
    { frame: 18, durationMs: 115, blink: false },
    { frame: 19, durationMs: 90, blink: false },
    { black: true, durationMs: 120 }
  ]);

  const STARTUP_STORY_BACKDROP_AFTER = Object.freeze({
    'opening.search': Object.freeze([
      { frame: 7, durationMs: 420, blink: true, blinkMs: 140 },
      { black: true, durationMs: 180 },
      { frame: 8, durationMs: 500, blink: true, blinkMs: 140 },
      { black: true, durationMs: 180 },
      { frame: 7, durationMs: 420, blink: true, blinkMs: 140 },
      { black: true, durationMs: 280 }
    ]),
    'opening.lost-trail-found': Object.freeze([
      { frame: 7, durationMs: 420, blink: true, blinkMs: 140 },
      { black: true, durationMs: 180 },
      { frame: 10, durationMs: 520, blink: true, blinkMs: 140 },
      { black: true, durationMs: 180 },
      { frame: 7, durationMs: 420, blink: true, blinkMs: 140 },
      { black: true, durationMs: 280 }
    ]),
    'opening.time': Object.freeze([
      { frame: 7, durationMs: 440, blink: true, blinkMs: 140 },
      { black: true, durationMs: 190 },
      { frame: 11, durationMs: 560, blink: true, blinkMs: 140 },
      { black: true, durationMs: 300 }
    ])
  });

  async function startupStoryLoopFadeTo(targetVolume = 0.75, durationMs = 1200) {
    const audio = startupStoryLoopAudio;
    if (!audio) return;
    const token = ++startupStoryLoopFadeToken;
    const startVolume = Number(audio.volume || 0);
    const clampedTarget = Math.max(0, Math.min(1, targetVolume));
    if (durationMs <= 0) {
      audio.volume = clampedTarget;
      return;
    }
    const startTime = performance.now();
    await new Promise((resolve) => {
      const tick = (now) => {
        if (token !== startupStoryLoopFadeToken) return resolve();
        const progress = Math.max(0, Math.min(1, (now - startTime) / durationMs));
        audio.volume = startVolume + (clampedTarget - startVolume) * progress;
        if (progress >= 1) return resolve();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  async function startStartupStoryLoopAudio() {
    const path = startupStoryLoopAudioBlobUrl || startupStoryVideoConfig.audioLoop;
    if (!path) return false;
    if (!startupStoryLoopAudio) {
      startupStoryLoopAudio = new Audio(path);
      startupStoryLoopAudio.preload = 'auto';
      startupStoryLoopAudio.loop = true;
    } else if (startupStoryLoopAudio.src !== path) {
      startupStoryLoopAudio.src = path;
    }
    startupStoryLoopAudio.loop = true;
    startupStoryLoopAudio.volume = 0;
    try {
      await startupStoryLoopAudio.play();
      await startupStoryLoopFadeTo(Number(startupStoryVideoConfig.audioFadeTarget ?? 0.75), 1200);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function stopStartupStoryLoopAudio() {
    const audio = startupStoryLoopAudio;
    if (!audio) return;
    await startupStoryLoopFadeTo(0, 180);
    try { audio.pause(); } catch (_) {}
    try { audio.currentTime = 0; } catch (_) {}
  }

  async function fadeOutStartupStoryLoopBeforeDream(durationMs = 4200) {
    const audio = startupStoryLoopAudio;
    if (!audio) return false;
    await startupStoryLoopFadeTo(0, Math.max(0, Number(durationMs) || 0));
    try { audio.pause(); } catch (_) {}
    return true;
  }

  function startupStoryVideoCueSeconds(id) {
    const raw = startupStoryVideoConfig.pausePoints?.[id];
    if (Number.isFinite(raw)) return Math.max(0, Number(raw));
    if (typeof raw !== 'string' || !raw.trim()) return null;
    const numeric = Number(raw);
    if (Number.isFinite(numeric)) return Math.max(0, numeric);
    const parts = raw.trim().split(':').map(Number);
    if (parts.some((part) => !Number.isFinite(part)) || parts.length < 2 || parts.length > 3) return null;
    let seconds = 0;
    for (const part of parts) seconds = seconds * 60 + part;
    return Math.max(0, seconds);
  }

  function startupStoryVideoTolerance() {
    return Math.max(0.005, Number(startupStoryVideoConfig.cueToleranceSeconds) || 0.04);
  }

  function startupStoryVideoState() {
    return {
      enabled: startupStoryVideoEnabled(),
      ready: startupStoryVideoReady,
      currentSrc: dom.startupStoryBackdropImage?.src || null,
      cueId: startupStoryVideoGate?.id || null,
      targetSeconds: Number.isFinite(startupStoryVideoGate?.targetSeconds) ? startupStoryVideoGate.targetSeconds : null,
      cueReached: Boolean(startupStoryVideoGate?.reached),
      playError: startupStoryVideoPlayError ? String(startupStoryVideoPlayError?.message || startupStoryVideoPlayError) : null
    };
  }

  function publishStartupFrame(id, kind = 'text', extra = {}) {
    const minMs = Number.isFinite(extra.minMs) ? Math.max(0, extra.minMs) : STARTUP_MIN_FRAME_MS;
    startupCurrentFrame = {
      id, kind, serial: ++startupFrameSerial,
      revision: STARTUP_STORY_REVISION,
      minMs, elapsedMs: 0, ready: false,
      gender: progression?.getProfile?.().gender || null,
      ...extra,
      minMs
    };
    dom.startupOverlay.dataset.frameId = id;
    window.dispatchEvent(new CustomEvent('punchhub:startup-frame', {
      detail: { ...startupCurrentFrame }
    }));
  }

  // Read-only diagnostics. Stable IDs do not depend on branch or array index;
  // phase-2 video cues are configured against these IDs in asset-config.js.
  window.PUNCHHUB_STARTUP = Object.freeze({
    revision: STARTUP_STORY_REVISION,
    frames: STARTUP_STORY_FRAMES,
    getState: () => ({ active: startupFlowActive, frame: startupCurrentFrame ? { ...startupCurrentFrame } : null }),
    getVideoState: () => ({ ...startupStoryVideoState() })
  });

  function startupStageFor(kind) {
    if (kind === 'profile') return dom.startupNameStage;
    if (kind === 'fullscreen') return dom.startupFullscreenStage;
    if (kind === 'notice') return dom.startupNoticeStage;
    return dom.startupStoryStage;
  }

  function setStartupCueReady(cue, ready) {
    if (!cue) return;
    cue.hidden = !ready;
    cue.setAttribute('aria-hidden', String(!ready));
  }

  function prepareStartupFade(stage) {
    if (!stage) return;
    stage.classList.add('startup-fade-stage');
    stage.classList.remove('is-visible', 'is-fading-out');
  }

  function waitStartupFade(duration = STARTUP_FADE_MS) {
    const ms = Math.max(0, Number(duration) || 0);
    if (!ms) return Promise.resolve();
    return new Promise((resolve) => {
      const started = performance.now();
      const step = () => {
        if (performance.now() - started >= ms) resolve();
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function setStartupProfileControlsVisible(visible) {
    const controls = dom.startupProfileControls;
    if (!controls) return;
    controls.classList.toggle('is-visible', Boolean(visible));
    controls.setAttribute('aria-hidden', String(!visible));
    controls.inert = !visible;
    for (const input of [dom.startupNameInput, dom.startupGenderMale, dom.startupGenderFemale]) {
      if (input) input.disabled = !visible;
    }
    if (!visible && dom.startupNameConfirmButton) {
      dom.startupNameConfirmButton.disabled = true;
      dom.startupNameConfirmButton.setAttribute('aria-disabled', 'true');
    }
  }

  async function preloadStartupStoryVideo() {
    if (!startupStoryVideoEnabled()) {
      startupStoryVideoReady = false;
      return false;
    }
    const count = Math.max(1, Number(startupStoryVideoConfig.frameCount) || 19);
    const framePromises = [];
    for (let index = 1; index <= count; index += 1) {
      const path = startupStoryFramePath(index);
      registerStartupAsset(path);
      framePromises.push((async () => {
        try {
          if (window.fetch) {
            const response = await fetch(path, { cache: 'force-cache' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const blob = await response.blob();
            markStartupAssetLoaded(path, blob.size);
            startupStoryFrameSources.set(index, URL.createObjectURL(blob));
          } else {
            const img = new Image();
            img.decoding = 'async';
            await new Promise((resolve, reject) => {
              img.onload = () => resolve(true);
              img.onerror = reject;
              img.src = path;
            });
            markStartupAssetLoaded(path, 0);
          }
          return true;
        } catch (_) {
          return false;
        }
      })());
    }

    const audioPath = startupStoryVideoConfig.audioLoop;
    let audioReady = true;
    if (audioPath) {
      registerStartupAsset(audioPath);
      if (window.fetch) {
        try {
          const response = await fetch(audioPath, { cache: 'force-cache' });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const blob = await response.blob();
          markStartupAssetLoaded(audioPath, blob.size);
          startupStoryLoopAudioBlobUrl = URL.createObjectURL(blob);
        } catch (_) {
          audioReady = false;
        }
      } else {
        markStartupAssetLoaded(audioPath, 0);
      }
    }

    const results = await Promise.all(framePromises);
    startupStoryVideoReady = results.every(Boolean) && audioReady;
    startupStorySetBlack();
    return startupStoryVideoReady;
  }

  function resetStartupStoryVideoPlayback() {
    startupStoryVideoGate = null;
    startupStoryVideoPlayError = null;
    startupStorySetBlack();
    if (startupStoryLoopAudio) {
      try { startupStoryLoopAudio.pause(); } catch (_) {}
      try { startupStoryLoopAudio.currentTime = 0; } catch (_) {}
      startupStoryLoopAudio.volume = 0;
    }
  }

  function resumeStartupStoryVideo(gate = startupStoryVideoGate) {
    if (!gate?.required) return false;
    gate.reached = true;
    startupStoryVideoGate = gate;
    return true;
  }

  function pauseStartupStoryVideo() {
    startupStoryVideoGate = startupStoryVideoGate ? { ...startupStoryVideoGate, reached: true } : null;
    stopStartupStoryLoopAudio();
    startupStorySetBlack();
    return true;
  }

  function createStartupStoryVideoGate(id) {
    startupStoryVideoGate = { id, required: false, reached: true, targetSeconds: null };
    return startupStoryVideoGate;
  }

  function updateStartupStoryVideoGate(gate = startupStoryVideoGate) {
    if (!gate) return null;
    gate.reached = true;
    startupStoryVideoGate = gate;
    return gate;
  }

  function startupStoryVideoAllowsAutoFade() {
    return true;
  }

  function waitForStartupAdvance({ id, kind = 'text', sourceRow = null,
    form = false, button = null, cue = null, minMs = STARTUP_MIN_FRAME_MS,
    fade = true, autoAdvance = false, onMinimumReached = null, onReady = null, accept = () => true }) {
    if (!dom.startupOverlay || (form && !button)) {
      return Promise.reject(new Error(`Falta la interfaz para el cuadro ${id}.`));
    }

    const frameMinMs = Math.max(0, Number(minMs) || 0);
    const stage = startupStageFor(kind);
    let videoGate;
    try {
      videoGate = createStartupStoryVideoGate(id, kind);
    } catch (error) {
      return Promise.reject(error);
    }
    publishStartupFrame(id, kind, {
      sourceRow,
      minMs: frameMinMs,
      autoAdvance: Boolean(autoAdvance),
      videoRequired: Boolean(videoGate?.required),
      videoTargetSeconds: videoGate?.targetSeconds ?? null,
      videoReady: !videoGate?.required || Boolean(videoGate.reached)
    });
    const frame = startupCurrentFrame;
    if (button) {
      button.disabled = true;
      button.setAttribute('aria-disabled', 'true');
    }
    setStartupCueReady(cue, false);
    if (fade) prepareStartupFade(stage);

    return new Promise((resolve, reject) => {
      let done = false;
      let raf = 0;
      let accumulated = 0;
      let autoActive = Boolean(autoAdvance);
      let minimumNotified = false;
      let readyNotified = false;
      const autoFadeStartMs = Math.max(0, frameMinMs - (fade ? Math.min(STARTUP_FADE_MS, frameMinMs) : 0));
      let anchor = null;
      const pointers = new Map();
      const heldKeys = new Set();
      const overlay = dom.startupOverlay;
      const elapsed = () => accumulated + (anchor === null ? 0 : Math.max(0, performance.now() - anchor));
      const visible = () => document.visibilityState !== 'hidden';
      const eligible = (event) => {
        if (done || autoActive || !visible() || anchor === null || !frame.ready) return false;
        // A delayed event must not turn an earlier press into a valid one.
        const threshold = anchor + Math.max(0, frameMinMs - accumulated);
        return !Number.isFinite(event?.timeStamp) || event.timeStamp >= threshold;
      };
      const refresh = () => {
        if (done) return;
        if (visible() && anchor === null) {
          anchor = performance.now();
          if (fade) stage?.classList.add('is-visible');
          resumeStartupStoryVideo(videoGate);
        }
        if (videoGate?.required) updateStartupStoryVideoGate(videoGate);
        frame.elapsedMs = Math.min(frameMinMs, elapsed());
        frame.textMinimumReached = frame.elapsedMs >= frameMinMs;
        frame.videoReady = !videoGate?.required || Boolean(videoGate.reached);
        frame.videoCurrentTime = videoGate?.required ? Number(dom.startupStoryVideo?.currentTime || 0) : null;
        frame.ready = visible() && frame.textMinimumReached && frame.videoReady;
        if (frame.textMinimumReached && !minimumNotified) {
          minimumNotified = true;
          try { onMinimumReached?.(); } catch (error) { done = true; cleanupInput(); reject(error); return; }
        }
        if (button) {
          button.disabled = !frame.ready;
          button.setAttribute('aria-disabled', String(!frame.ready));
        }
        if (frame.ready && !readyNotified) {
          readyNotified = true;
          try { onReady?.(); } catch (error) { done = true; cleanupInput(); reject(error); return; }
        }
        if (autoActive) {
          setStartupCueReady(cue, false);
          if (fade && stage && visible() && elapsed() >= autoFadeStartMs && startupStoryVideoAllowsAutoFade(videoGate)) {
            stage.classList.add('is-fading-out');
            stage.classList.remove('is-visible');
          }
          if (frame.ready) {
            advance(true);
            return;
          }
        } else {
          setStartupCueReady(cue, frame.ready);
        }
        raf = requestAnimationFrame(refresh);
      };
      const onVisibility = () => {
        if (anchor !== null) accumulated += Math.max(0, performance.now() - anchor);
        anchor = null;
        pointers.clear();
        if (!visible()) pauseStartupStoryVideo();
        else resumeStartupStoryVideo(videoGate);
        if (!visible() && autoActive && fade && stage) {
          stage.classList.remove('is-fading-out');
          stage.classList.add('is-visible');
        }
      };
      const cleanupInput = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKeyDown, true);
        window.removeEventListener('keyup', onKeyUp, true);
        overlay.removeEventListener('pointerdown', onPointerDown, true);
        overlay.removeEventListener('pointercancel', onPointerCancel, true);
        overlay.removeEventListener('click', onClick, true);
        document.removeEventListener('visibilitychange', onVisibility);
        if (form) dom.startupProfileForm.removeEventListener('submit', onSubmit);
        pointers.clear();
        heldKeys.clear();
      };
      const advance = (automatic = false) => {
        if (done) return;
        try {
          // Validation/storage errors leave the same frame awaiting a NEW input.
          if (accept() === false) {
            if (automatic) {
              autoActive = false;
              frame.autoAdvance = false;
              if (fade && stage) {
                stage.classList.remove('is-fading-out');
                stage.classList.add('is-visible');
              }
              setStartupCueReady(cue, frame.ready);
            }
            return;
          }
          done = true;
          frame.ready = false;
          setStartupCueReady(cue, false);
          cleanupInput();
          keys.clear();
          if (fade && stage && !automatic) {
            stage.classList.add('is-fading-out');
            stage.classList.remove('is-visible');
            waitStartupFade().then(resolve, reject);
          } else {
            resolve();
          }
        } catch (error) {
          done = true;
          cleanupInput();
          reject(error);
        }
      };
      const onKeyDown = (event) => {
        if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
        const key = event.code || event.key;
        const activation = form
          ? (event.key === 'Enter' || (event.code === 'Space' && event.target === button))
          : (event.key === 'Enter' || event.code === 'Space' || event.key?.length === 1);
        if (!activation) return; // Tab, arrows/scroll and browser F11 retain their native action.
        event.preventDefault();
        event.stopImmediatePropagation();
        resumeStartupStoryVideo(videoGate); // also recovers an autoplay-blocked video.
        const fresh = !event.repeat && !heldKeys.has(key);
        heldKeys.add(key);
        if (fresh && eligible(event)) {
          ensureAudioReady().catch(() => {});
          advance();
        }
      };
      const onKeyUp = (event) => { heldKeys.delete(event.code || event.key); };
      const onPointerDown = (event) => {
        if (event.button !== 0 || event.isPrimary === false) return;
        resumeStartupStoryVideo(videoGate); // user activation for browsers that block autoplay.
        pointers.set(event.pointerId, {
          eligible: eligible(event), x: event.clientX, y: event.clientY,
          target: event.target
        });
      };
      const onPointerCancel = (event) => { pointers.delete(event.pointerId); };
      const onClick = (event) => {
        const target = event.target;
        if (form && target !== button && !button.contains(target)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        resumeStartupStoryVideo(videoGate);
        const down = pointers.get(event.pointerId) || (pointers.size === 1 ? pointers.values().next().value : null);
        pointers.clear();
        // detail=0 is keyboard/assistive activation; keydown has already had its
        // native click prevented. Mouse/touch must start AFTER the gate opens.
        const fresh = event.detail === 0 || (down?.eligible &&
          Math.hypot(event.clientX - down.x, event.clientY - down.y) < 12);
        if (fresh && event.detail <= 1 && eligible(event)) {
          ensureAudioReady().catch(() => {});
          advance();
        }
      };
      const onSubmit = (event) => { event.preventDefault(); };
      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('keyup', onKeyUp, true);
      overlay.addEventListener('pointerdown', onPointerDown, true);
      overlay.addEventListener('pointercancel', onPointerCancel, true);
      overlay.addEventListener('click', onClick, true);
      document.addEventListener('visibilitychange', onVisibility);
      if (form) dom.startupProfileForm.addEventListener('submit', onSubmit);
      // Timing starts with the first rendered fade-in frame. The 0.75 s fade is
      // therefore part of the minimum instead of being added before it.
      raf = requestAnimationFrame(refresh);
    });
  }

  async function showStartupFullscreenNotice() {
    const showIOSAdvice = shouldShowIOSAudioNotice();
    dom.startupIOSAudioStage.hidden = !showIOSAdvice;
    dom.startupFullscreenImage.hidden = mobileLike;
    await waitForStartupAdvance({
      id: 'notice.fullscreen', kind: 'fullscreen', cue: dom.startupFullscreenHint,
      accept: () => {
        if (showIOSAdvice) markIOSAudioNoticeSeen();
        if (mobileLike) mobileSessionStarted = true;
        return true;
      }
    });
  }

  async function waitForStartupProfile(frame = STARTUP_STORY_FRAMES.find((item) => item.id === 'opening.identity-ask')) {
    if (progression?.hasProfile?.()) return;
    if (!progression?.createProfile) throw new Error('Falta el guardado de perfiles.');
    if (!frame) throw new Error('Falta el cuadro opening.identity-ask.');
    setStartupStage('name');
    dom.startupProfileForm.reset();
    dom.startupNameInput.classList.remove('invalid');
    dom.startupNameInput.removeAttribute('aria-invalid');
    dom.startupProfileError.textContent = '';
    setStartupProfileControlsVisible(false);
    await waitForStartupAdvance({
      id: frame.id, kind: 'profile', sourceRow: frame.sourceRow, form: true,
      button: dom.startupNameConfirmButton, minMs: frame.minMs,
      onMinimumReached: () => {
        // Revealing the form is not an advance: it happens after the requested
        // three visible seconds even if the phase-2 video cue is still pending.
        setStartupProfileControlsVisible(true);
        requestAnimationFrame(() => dom.startupNameInput.focus({ preventScroll: true }));
      },
      accept: () => {
        const name = sanitizePlayerNameInput(dom.startupNameInput.value).trim();
        const gender = dom.startupGenderMale.checked ? 'male' : dom.startupGenderFemale.checked ? 'female' : null;
        dom.startupNameInput.value = name;
        if (!name) {
          dom.startupNameInput.classList.add('invalid');
          dom.startupNameInput.setAttribute('aria-invalid', 'true');
          dom.startupProfileError.textContent = 'Escribe tu nombre.';
          dom.startupNameInput.focus();
          return false;
        }
        dom.startupNameInput.removeAttribute('aria-invalid');
        if (!gender) {
          dom.startupProfileError.textContent = 'Elige un personaje.';
          dom.startupGenderMale.focus();
          return false;
        }
        if (!progression.createProfile({ name, gender })) {
          dom.startupProfileError.textContent = 'No se pudo guardar tu identidad. Permite el almacenamiento de este sitio y vuelve a confirmar.';
          return false;
        }
        dom.startupProfileError.textContent = '';
        return true;
      }
    });
  }

  function startupAutoAdvanceMs(frame, text) {
    const explicit = Number(frame?.autoAdvanceMs);
    if (Number.isFinite(explicit) && explicit > 0) return explicit;
    const normalized = String(text || '').trim();
    return normalized === '...' || normalized === '…' ? STARTUP_MIN_FRAME_MS : 0;
  }

  function shouldSkipStartupStory() {
    return Boolean(progression?.getPlayerName?.());
  }

  async function runStartupStory() {
    resetStartupStoryVideoPlayback();
    await startStartupStoryLoopAudio();
    await playStartupStoryBackdropSequence(STARTUP_STORY_BACKDROP_OPENING_SEQUENCE);

    let preDreamVisualTask = null;
    let preDreamAudioTask = null;

    for (const frame of STARTUP_STORY_FRAMES) {
      const beforeSequence = STARTUP_STORY_BACKDROP_BEFORE[frame.id];
      if (beforeSequence) await playStartupStoryBackdropSequence(beforeSequence);

      // The question itself is the profile frame: it remains alone for three
      // seconds, then the reserved controls become visible without reflow.
      if (frame.id === 'opening.identity-ask' && !progression?.hasProfile?.()) {
        await waitForStartupProfile(frame);
        continue;
      }
      if (frame.requiresProfile && !progression?.hasProfile?.()) await waitForStartupProfile();

      const profile = progression.getProfile();
      const text = frame.variants ? frame.variants[profile.gender] : frame.text;
      if (typeof text !== 'string') throw new Error(`No hay variante para ${frame.id}.`);

      setStartupStage('story');
      dom.startupStoryText.textContent = text.replace(/\{Nombre\}/g, () => profile.name);
      dom.startupStoryScroll.scrollTop = 0;
      dom.startupStoryError.textContent = '';

      // At "quizás podamos cambiar las cosas durante un rato / Sólo un rato",
      // 12->19 starts immediately behind the text. Neither task delays the text.
      // The loop music reaches silence before opening.dream begins.
      if (frame.id === 'opening.a-while-only') {
        startupStorySetBlack();
        preDreamVisualTask = playStartupStoryBackdropSequence(STARTUP_STORY_PRE_DREAM_SEQUENCE)
          .catch((error) => console.warn('[startup-frames] Transición 12→19 incompleta.', error));
        preDreamAudioTask = fadeOutStartupStoryLoopBeforeDream(4200)
          .catch((error) => console.warn('[startup-audio] Fade-out previo al sueño incompleto.', error));
      }

      // Defensive clamp: the transition never carries a visible image into the
      // final sentence even if the browser delayed one of its timers.
      if (frame.id === 'opening.dream') {
        startupStorySetBlack();
        if (startupStoryLoopAudio) {
          startupStoryLoopFadeToken += 1;
          startupStoryLoopAudio.volume = 0;
          try { startupStoryLoopAudio.pause(); } catch (_) {}
        }
      }

      const autoAdvanceMs = startupAutoAdvanceMs(frame, text);
      await waitForStartupAdvance({
        id: frame.id, sourceRow: frame.sourceRow, minMs: autoAdvanceMs || frame.minMs,
        autoAdvance: autoAdvanceMs > 0, cue: autoAdvanceMs > 0 ? null : dom.startupStoryHint,
        accept: () => {
          if (frame === STARTUP_STORY_FRAMES[STARTUP_STORY_FRAMES.length - 1] &&
              !progression.markIntroCompleted(STARTUP_STORY_REVISION)) {
            dom.startupStoryError.textContent = 'No se pudo guardar el progreso de la introducción. Permite el almacenamiento y vuelve a continuar.';
            return false;
          }
          return true;
        }
      });

      const afterSequence = STARTUP_STORY_BACKDROP_AFTER[frame.id];
      if (afterSequence) await playStartupStoryBackdropSequence(afterSequence);
    }

    // Final sentence has already completed its full 5 seconds. From here the
    // screen stays completely black and silent for two seconds before PRESENTA.
    startupStorySetBlack();
    if (startupStoryLoopAudio) {
      startupStoryLoopFadeToken += 1;
      startupStoryLoopAudio.volume = 0;
      try { startupStoryLoopAudio.pause(); } catch (_) {}
    }
    await wait(2000);

    // These normally finished inside opening.a-while-only. They are deliberately
    // not awaited in the narrative path so they never extend a text frame.
    void preDreamVisualTask;
    void preDreamAudioTask;
  }

  function finishStartupFlow() {
    startupFlowActive = false;
    pauseStartupStoryVideo();
    publishStartupFrame('menu.home', 'menu', { minMs: 0, ready: true });
    const shell = document.querySelector('.shell');
    if (shell) { shell.inert = false; shell.removeAttribute('aria-hidden'); }
    keys.clear();
    clearMobilePointers();
    syncMobileGate();
    syncMobileRuntimeUi(true);
    dom.menuPlayButton?.focus({ preventScroll: true });
  }
  function setupVolumeControls() {
    const sliders = [...document.querySelectorAll('.volume-control')];
    const firstByChannel = new Map();
    sliders.forEach((slider) => {
      const channel = slider.dataset.volumeChannel;
      if (channel && !firstByChannel.has(channel)) firstByChannel.set(channel, slider);
    });
    firstByChannel.forEach((slider, channel) => {
      volumeLevels[channel] = clamp(Number(slider.value) / 100, 0, 1);
    });

    const applyChannel = (channel) => {
      applyChannelVolume(channel);
    };

    sliders.forEach((slider) => {
      slider.addEventListener('input', () => {
        const channel = slider.dataset.volumeChannel;
        volumeLevels[channel] = clamp(Number(slider.value) / 100, 0, 1);
        sliders.forEach((other) => {
          if (other !== slider && other.dataset.volumeChannel === channel) other.value = slider.value;
        });
        applyChannel(channel);
      });
    });
  }

  function updateStartupLoading(progress) {
    const safe = clamp(Number(progress || 0), 0, 100);
    const rounded = safe >= 100 ? 100 : Math.min(99, Math.floor(safe));
    if (dom.startupLoadingLabel) dom.startupLoadingLabel.textContent = 'CARGANDO ASSETS';
    if (dom.startupProgressBar) dom.startupProgressBar.style.width = `${rounded}%`;
    if (dom.startupProgressText) dom.startupProgressText.textContent = `${rounded}%`;
    updateStartupSizeText();
  }

  async function preloadAudioAsset(path) {
    if (!path || !window.fetch) return;
    registerStartupAsset(path);
    if (decodedAudioBuffers.has(path) || audioDecodeFallbackPaths.has(path)) return;
    if (audioPreloadPromises.has(path)) return audioPreloadPromises.get(path);

    const task = (async () => {
      const response = await fetch(path, { cache: 'force-cache' });
      if (!response.ok) throw new Error(`No se pudo cargar ${path} (HTTP ${response.status}).`);
      const bytes = await response.arrayBuffer();
      markStartupAssetLoaded(path, bytes.byteLength);
      const ctx = ensureAudioEngine();
      if (!ctx) {
        audioDecodeFallbackPaths.add(path);
        return;
      }
      try {
        const buffer = await ctx.decodeAudioData(bytes.slice(0));
        decodedAudioBuffers.set(path, buffer);
      } catch (error) {
        // Keep the file usable through a MediaElementSource fallback if the
        // browser can play a codec that decodeAudioData does not expose.
        audioDecodeFallbackPaths.add(path);
        console.warn(`[audio] decodeAudioData no pudo decodificar ${path}; se usará fallback.`, error);
      }
    })();

    audioPreloadPromises.set(path, task);
    try {
      await task;
    } finally {
      audioPreloadPromises.delete(path);
    }
  }

  async function preloadFontAsset() {
    if (!document.fonts?.load) return;
    const loadedFaces = await document.fonts.load("12px 'PressStart2P'");
    if (!loadedFaces.length) throw new Error('No se pudo cargar la fuente PressStart2P.');
  }

  async function preloadAllGameAssets() {
    resetStartupByteProgress();
    FIGHTER_ORDER.forEach((id) => registerStartupAsset(FIGHTERS[id]?.manifest));
    const playerProfiles = playerProtagonistsForStartup();
    playerProfiles.forEach((profile) => registerStartupAsset(profile.manifest));
    updateStartupLoading(0);

    const manifestMap = new Map();
    const playerManifestMap = new Map();
    const manifestTaskCount = Math.max(1, FIGHTER_ORDER.length + playerProfiles.length);
    let manifestsDone = 0;
    await Promise.all([
      ...FIGHTER_ORDER.map(async (id) => {
        const fighter = FIGHTERS[id];
        const manifest = await fetchFighterManifest(fighter);
        manifestMap.set(id, manifest);
        manifestsDone += 1;
        updateStartupLoading((manifestsDone / manifestTaskCount) * 10);
      }),
      ...playerProfiles.map(async (profile) => {
        const manifest = await fetchPlayerProtagonistManifest(profile);
        playerManifestMap.set(profile.id, manifest);
        manifestsDone += 1;
        updateStartupLoading((manifestsDone / manifestTaskCount) * 10);
      })
    ]);

    const mobileControlImages = mobileLike ? [
      ['mobileArrows', 'assets/sprites/buttons/arrows.png'],
      ['mobileBlock', 'assets/sprites/buttons/block.png'],
      ['mobileStart', 'assets/sprites/buttons/start.png'],
      ['mobileButtonB', 'assets/sprites/buttons/b.png'],
      ['mobileButtonA', 'assets/sprites/buttons/a.png']
    ] : [];

    const staticImageEntries = [
      ['menuBackground', CONFIG.images.menu],
      ...(dom.menuLogo instanceof HTMLImageElement && CONFIG.images.logo
        ? [['menuLogo', CONFIG.images.logo]]
        : []),
      ['infoLogo', CONFIG.images.infoLogo],
      ['startupLogo', startupConfig.logo],
      ...(!mobileLike && startupConfig.fullscreenNoticeImage
        ? [['fullscreenNoticeImage', startupConfig.fullscreenNoticeImage]]
        : []),
      ...(isIOSDevice() && startupConfig.iosAudioNoticeImage
        ? [['iosAudioNoticeImage', startupConfig.iosAudioNoticeImage]]
        : []),
      ['quickplayTileLogo', quickplayConfig.tileLogo],
      ...mobileControlImages,
      ...collectImageEntries().filter(([name]) => !String(name).startsWith('player')),
      ...collectOptionalImageEntries()
    ].filter(([, path]) => Boolean(path));

    // Portrait UI assets are optional at runtime so the game can still boot while
    // a fighter portrait pack is being produced. When present, all four are
    // preloaded and used by Quickplay, HUD, Medallas and Fightercard.
    const portraitImageEntries = FIGHTER_ORDER.flatMap((id) => {
      const fighter = FIGHTERS[id];
      const portraits = fighter.portraits || {};
      return [
        [portraitImageKey(fighter, 'selectLarge'), portraits.selectLarge],
        [portraitImageKey(fighter, 'hudSmall'), portraits.hudSmall],
        [portraitImageKey(fighter, 'badgeWin'), portraits.badgeWin],
        [portraitImageKey(fighter, 'badgeLose'), portraits.badgeLose]
      ];
    }).filter(([, path]) => Boolean(path));

    const fighterSpriteCount = FIGHTER_ORDER.reduce((total, id) => {
      const source = manifestMap.get(id)?.sprites || {};
      const categories = [
        'idle', 'block', 'moveLeft', 'moveRight', 'charge',
        'attack', 'hit', 'lose', 'victory', 'cornerSit'
      ];
      return total + categories.reduce((subtotal, category) => {
        return subtotal + (Array.isArray(source[category]) ? source[category].length : 0);
      }, 0);
    }, 0);

    const fighterSpritePaths = FIGHTER_ORDER.flatMap((id) => {
      const fighter = FIGHTERS[id];
      const source = manifestMap.get(id)?.sprites || {};
      return ['idle','block','moveLeft','moveRight','charge','attack','hit','lose','victory','cornerSit']
        .flatMap((category) => Array.isArray(source[category]) ? source[category] : [])
        .map((path) => resolveManifestAssetPath(fighter.manifest, path))
        .filter(Boolean);
    });

    const playerAssetPaths = playerProfiles.flatMap((profile) =>
      playerProtagonistAssetPaths(profile, playerManifestMap.get(profile.id))
    );

    const audioEntries = Object.entries(CONFIG.audio || {}).filter(([, path]) => Boolean(path));
    const selectAudioEntries = FIGHTER_ORDER
      .map((id) => [id, FIGHTERS[id]?.selectAudio])
      .filter(([, path]) => Boolean(path));
    const optionalAudio = new Set(Array.isArray(CONFIG.optionalAudio) ? CONFIG.optionalAudio : []);
    const hasFontTask = Boolean(document.fonts?.load);
    const hasVideoTask = Boolean(introConfig.video);
    const hasStartupStoryVideoTask = !shouldSkipStartupStory() && startupStoryVideoEnabled();

    [
      ...staticImageEntries.map(([, path]) => path),
      ...portraitImageEntries.map(([, path]) => path),
      ...fighterSpritePaths,
      ...playerAssetPaths,
      ...audioEntries.map(([, path]) => path),
      ...selectAudioEntries.map(([, path]) => path),
      ...(hasVideoTask ? [introConfig.video] : []),
      ...(hasStartupStoryVideoTask ? [startupStoryVideoConfig.video || startupStoryVideoConfig.audioLoop || 'startup-story-assets'] : []),
      ...(hasFontTask ? ['font:PressStart2P'] : [])
    ].filter(Boolean).forEach((path) => registerStartupAsset(path));
    const totalTasks = Math.max(
      1,
      staticImageEntries.length +
      portraitImageEntries.length +
      fighterSpriteCount +
      playerAssetPaths.length +
      audioEntries.length +
      selectAudioEntries.length +
      (hasFontTask ? 1 : 0) +
      (hasVideoTask ? 1 : 0) +
      (hasStartupStoryVideoTask ? 1 : 0)
    );

    let completedTasks = 0;
    const bump = (path = null, bytes = null) => {
      if (path) markStartupAssetLoaded(path, bytes);
      completedTasks += 1;
      updateStartupLoading(10 + (completedTasks / totalTasks) * 90);
    };

    const staticImagesPromise = Promise.all(staticImageEntries.map(async ([name, path]) => {
      const image = await loadImage(path);
      images[name] = image;
      bump(path);
    }));

    const portraitImagesPromise = Promise.all(portraitImageEntries.map(async ([name, path]) => {
      try {
        const image = await loadImage(path);
        images[name] = image;
      } catch (error) {
        console.warn(`[portraits] Asset opcional no disponible: ${path}`);
      }
      bump(path);
    }));

    const fightersPromise = Promise.all(FIGHTER_ORDER.map(async (id) => {
      const fighter = FIGHTERS[id];
      await loadFighterAssets(fighter, manifestMap.get(id), (path) => bump(path));
    }));

    const playerProtagonistsPromise = Promise.all(playerProfiles.map(async (profile) => {
      await loadPlayerProtagonistAssets(profile, playerManifestMap.get(profile.id), (path) => bump(path));
    }));

    const audioPromise = Promise.all(audioEntries.map(async ([name, path]) => {
      try {
        await preloadAudioAsset(path);
      } catch (error) {
        if (!optionalAudio.has(name)) throw error;
        console.warn(`[audio] Asset opcional no disponible: ${path}`);
      }
      bump(path);
    }));

    const selectAudioPromise = Promise.all(selectAudioEntries.map(async ([id, path]) => {
      try {
        await preloadAudioAsset(path);
      } catch (error) {
        // Fighter selection voices are intentionally optional.
        console.warn(`[quickplay] Audio de seleccion opcional no disponible para ${id}: ${path}`);
      }
      bump(path);
    }));

    const fontPromise = hasFontTask
      ? preloadFontAsset().then(() => bump('font:PressStart2P'))
      : Promise.resolve();

    const videoPromise = hasVideoTask
      ? preloadIntroVideo().then((ready) => {
          if (!ready) console.warn(`[intro] No se pudo precargar ${introConfig.video}; se usara la transicion sin video.`);
          bump(introConfig.video);
        })
      : Promise.resolve();

    const startupStoryVideoPromise = hasStartupStoryVideoTask
      ? preloadStartupStoryVideo().then((ready) => {
          if (!ready) throw new Error('No se pudieron precargar los assets ambientales de la intro.');
          bump(startupStoryVideoConfig.video || startupStoryVideoConfig.audioLoop || 'startup-story-assets');
        })
      : Promise.resolve();

    await Promise.all([
      staticImagesPromise,
      portraitImagesPromise,
      fightersPromise,
      playerProtagonistsPromise,
      audioPromise,
      selectAudioPromise,
      fontPromise,
      videoPromise,
      startupStoryVideoPromise
    ]);

    const savedProtagonistId = progression?.getProfile?.().protagonistId;
    if (savedProtagonistId) await activatePlayerProtagonist(savedProtagonistId);

    updateStartupLoading(100);
    startupByteProgress.active = false;
  }

  function setStartupStage(stage) {
    if (!dom.startupOverlay) return;
    dom.startupOverlay.classList.remove('hidden', 'is-leaving');
    dom.startupOverlay.dataset.stage = stage;
    dom.startupOverlay.focus({ preventScroll: true });

    const stages = [
      ['loading', dom.startupLoadingStage, 'block'],
      ['notice', dom.startupNoticeStage, 'block'],
      ['name', dom.startupNameStage, 'grid'],
      ['fullscreen', dom.startupFullscreenStage, 'grid'],
      ['story', dom.startupStoryStage, 'grid'],
      ['present', dom.startupPresentStage, 'grid']
    ];

    stages.forEach(([name, element, display]) => {
      if (!element) return;
      const visible = name === stage;
      element.hidden = !visible;
      element.style.display = visible ? display : 'none';
    });

    const showStoryVideo = (stage === 'story' || stage === 'name') && startupStoryVideoEnabled();
    if (dom.startupStoryVideoLayer) {
      dom.startupStoryVideoLayer.hidden = !showStoryVideo;
      dom.startupStoryVideoLayer.setAttribute('aria-hidden', String(!showStoryVideo));
    }
    if (!showStoryVideo && stage !== 'story' && stage !== 'name') pauseStartupStoryVideo();
  }

  function showStartupError(error) {
    if (!dom.startupOverlay) return;
    setStartupStage('loading');
    if (dom.startupLoadingLabel) dom.startupLoadingLabel.textContent = 'ERROR AL CARGAR ASSETS';
    if (dom.startupProgressText) dom.startupProgressText.textContent = 'REVISA LA CONSOLA';
    console.error(error);
  }

  async function showStartupPresentationWithFade() {
    const stage = dom.startupPresentStage;
    const durationMs = Math.max(0, Number(startupConfig.presentationFadeSeconds ?? 6) * 1000);

    if (stage) {
      stage.style.setProperty('--startup-present-fade-duration', `${durationMs}ms`);
      stage.classList.add('startup-present-fade');
      stage.classList.remove('is-present-visible');
    }

    // Prepare opacity 0 while the stage is still hidden so there is no one-frame flash.
    setStartupStage('present');
    publishStartupFrame('presentation', 'present');

    const sound = audio?.menuMusic || null;
    const targetRelative = clamp(Number(CONFIG.audioMix?.menuBaseGain ?? 0.55), 0, 1);
    if (sound && !muted && state.phase === 'menu' && !dom.gameMenu?.classList.contains('hidden')) {
      try {
        sound.loop = true;
        sound.pause();
        sound.currentTime = 0;
        applyManagedAudioVolume(sound, 'music', 0);
        const promise = sound.play();
        if (promise?.catch) promise.catch(() => {});
      } catch (_) {}
    }

    if (!durationMs) {
      stage?.classList.add('is-present-visible');
      if (sound && !muted) applyManagedAudioVolume(sound, 'music', targetRelative);
      return;
    }

    await new Promise((resolve) => {
      let startedAt = null;

      // Two animation frames guarantee the browser commits opacity:0 before
      // the 6-second transition begins.
      requestAnimationFrame(() => {
        requestAnimationFrame((now) => {
          startedAt = now;
          stage?.classList.add('is-present-visible');

          const tick = (time) => {
            const progress = clamp((time - startedAt) / durationMs, 0, 1);
            if (sound && !muted) applyManagedAudioVolume(sound, 'music', targetRelative * progress);
            if (progress >= 1) {
              if (sound && !muted) applyManagedAudioVolume(sound, 'music', targetRelative);
              resolve();
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      });
    });

    // Return the stage to its normal steady state without changing its visual result.
    if (stage) {
      stage.classList.remove('startup-present-fade', 'is-present-visible');
      stage.style.removeProperty('--startup-present-fade-duration');
    }
  }

  async function runStartupSequence() {
    if (!dom.startupOverlay) throw new Error('Falta el overlay de inicio.');

    setStartupStage('notice');
    await waitForStartupAdvance({
      id: 'notice.ai', kind: 'notice', cue: dom.startupNoticeHint, minMs: 0
    });

    setStartupStage('fullscreen');
    await showStartupFullscreenNotice();
    if (!shouldSkipStartupStory()) await runStartupStory();

    // The first run creates the profile during the story, after preload. Both
    // protagonists were cached in that case, so activation is immediate here.
    await activatePlayerProtagonist();

    await showStartupPresentationWithFade();

    dom.startupOverlay.classList.add('is-leaving');
    await wait(260);
    dom.startupOverlay.classList.add('hidden');
    dom.startupOverlay.classList.remove('is-leaving');
    finishStartupFlow();
  }
  async function init() {
    if (dom.menuPlayButton) {
      dom.menuPlayButton.disabled = true;
      dom.menuPlayButton.textContent = 'JUGAR';
    }
    if (dom.quickplayStartButton) dom.quickplayStartButton.disabled = true;
    dom.startButton.disabled = true;
    configureAudioSession();
    installAudioUnlockHandlers();
    setupVolumeControls();
    setupMobileOptionControls();
    setupMobileControls();
    syncSelectedOpponentUi();

    if (mobileLike && dom.introSkipButton) {
      const label = dom.introSkipButton.querySelector('.intro-skip-label');
      if (label) label.textContent = 'MANTÉN PARA SALTAR';
    }

    if (CONFIG.images.menu) {
      dom.gameMenu.style.backgroundImage = `url("${CONFIG.images.menu}")`;
    }
    // The home logo is now a layered HTML composition. Keep support for the
    // previous single-image markup without assigning .src to the new DIV.
    if (CONFIG.images.logo && dom.menuLogo instanceof HTMLImageElement) {
      dom.menuLogo.src = CONFIG.images.logo;
    }
    if (CONFIG.images.infoLogo && dom.infoLogo) {
      dom.infoLogo.src = CONFIG.images.infoLogo;
    }
    if (dom.startupPresentLogo) {
      dom.startupPresentLogo.src = startupConfig.logo || CONFIG.images.infoLogo || '';
    }
    if (dom.startupIOSAudioImage && startupConfig.iosAudioNoticeImage) {
      dom.startupIOSAudioImage.src = startupConfig.iosAudioNoticeImage;
    }
    if (dom.startupFullscreenImage && startupConfig.fullscreenNoticeImage) {
      dom.startupFullscreenImage.src = startupConfig.fullscreenNoticeImage;
    }
    if (dom.historyMosaic || dom.quickplayMosaic || dom.medalsMosaic || dom.statisticsMosaic || dom.nameEditMosaic || dom.deleteSaveMosaic) {
      const tileLogo = quickplayConfig.tileLogo || CONFIG.images.infoLogo || '';
      if (tileLogo && dom.historyMosaic) dom.historyMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.quickplayMosaic) dom.quickplayMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.medalsMosaic) dom.medalsMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.statisticsMosaic) dom.statisticsMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.nameEditMosaic) dom.nameEditMosaic.style.backgroundImage = `url("${tileLogo}")`;
      if (tileLogo && dom.deleteSaveMosaic) dom.deleteSaveMosaic.style.backgroundImage = `url("${tileLogo}")`;
    }
    if (dom.historyMenuPanel && quickplayConfig.backgroundColor) {
      dom.historyMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.quickplayMenuPanel && quickplayConfig.backgroundColor) {
      dom.quickplayMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.medalsMenuPanel && quickplayConfig.backgroundColor) {
      dom.medalsMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.statisticsMenuPanel && quickplayConfig.backgroundColor) {
      dom.statisticsMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }
    if (dom.nameEditMenuPanel && quickplayConfig.backgroundColor) {
      dom.nameEditMenuPanel.style.backgroundColor = quickplayConfig.backgroundColor;
    }

    showGameMenu();

    try {
      await preloadAllGameAssets();

      {
        createAudio();
        await activateFighter(fighterProfile());

        assetsReady = true;
        buildStoryRoute?.();
        buildQuickplayGrid();
        buildMedalsGrid();
        updateMedalsCollectionText();
        updateStatisticsUi();
        updatePlayModeLocks();
        refreshQuickplayGridSelection();
        if (dom.menuPlayButton) dom.menuPlayButton.disabled = false;
        if (dom.quickplayStartButton) dom.quickplayStartButton.disabled = false;
        dom.startButton.disabled = false;
        dom.startButton.textContent = 'REPETIR COMBATE';
        setStatus('Assets listos. Esperando combate.');
      }
      await runStartupSequence();
      playMenuMusic();
    } catch (error) {
      assetsReady = false;
      if (dom.menuPlayButton) dom.menuPlayButton.disabled = true;
      if (dom.quickplayStartButton) dom.quickplayStartButton.disabled = true;
      setStatus('No se pudieron cargar los assets.');
      showStartupError(error);
    }

    updateHud();
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  if (dom.menuPlayButton) dom.menuPlayButton.addEventListener('click', openPlayModeMenu);
  if (dom.menuTutorialButton) dom.menuTutorialButton.addEventListener('click', startTutorialMode);
  if (dom.tutorialNextButton) dom.tutorialNextButton.addEventListener('click', tutorialAdvanceConversation);
  if (dom.tutorialPracticeAgainButton) dom.tutorialPracticeAgainButton.addEventListener('click', restartTutorialPractice);
  if (dom.tutorialFightButton) dom.tutorialFightButton.addEventListener('click', startTutorialSparFight);
  if (dom.menuHistoryButton) dom.menuHistoryButton.addEventListener('click', openStoryMenu);
  if (dom.menuQuickplayButton) dom.menuQuickplayButton.addEventListener('click', openQuickplayMenu);
  if (dom.menuIbaiChallengeButton) dom.menuIbaiChallengeButton.addEventListener('click', startIbaiChallenge);
  if (dom.menuTowerButton) dom.menuTowerButton.addEventListener('click', startTowerMode);
  if (dom.playModeBackButton) dom.playModeBackButton.addEventListener('click', showMainMenuPanel);
  if (dom.historyBackButton) dom.historyBackButton.addEventListener('click', closeStoryMenu);
  if (dom.historyStartButton) dom.historyStartButton.addEventListener('click', handleStoryAction);
  if (dom.quickplayBackButton) dom.quickplayBackButton.addEventListener('click', closeQuickplayMenu);
  if (dom.quickplayStartButton) dom.quickplayStartButton.addEventListener('click', handleQuickplayAction);
  if (dom.quickplayPreview) {
    dom.quickplayPreview.addEventListener('click', selectQuickplayVisibleFighter);
  }
  if (dom.menuMedalsButton) dom.menuMedalsButton.addEventListener('click', openMedalsMenu);
  if (dom.medalsBackButton) dom.medalsBackButton.addEventListener('click', closeMedalsMenu);
  // Fightercard export remains implemented but is intentionally not exposed in this draft.
  if (dom.menuStatisticsButton) dom.menuStatisticsButton.addEventListener('click', openStatisticsMenu);
  if (dom.statisticsBackButton) dom.statisticsBackButton.addEventListener('click', closeStatisticsMenu);
  if (dom.statisticsList) dom.statisticsList.addEventListener('scroll', updateStatisticsScrollIndicators, { passive: true });
  window.addEventListener('resize', () => { if (statisticsIsOpen()) window.requestAnimationFrame(updateStatisticsScrollIndicators); }, { passive: true });
  if (dom.statisticsEditNameButton) dom.statisticsEditNameButton.addEventListener('click', openStatisticsNameEditor);
  if (dom.statisticsNameConfirmButton) dom.statisticsNameConfirmButton.addEventListener('click', confirmStatisticsPlayerName);
  if (dom.fighterCardButton) dom.fighterCardButton.addEventListener('click', downloadTrainerCard);
  if (dom.exportSaveButton) dom.exportSaveButton.addEventListener('click', exportProgressSave);
  if (dom.importSaveButton && dom.importSaveInput) {
    dom.importSaveButton.addEventListener('click', () => dom.importSaveInput.click());
    dom.importSaveInput.addEventListener('change', () => importProgressSaveFromFile(dom.importSaveInput.files?.[0] || null));
  }
  if (dom.deleteSaveButton) dom.deleteSaveButton.addEventListener('click', deleteProgressSave);
  if (dom.deleteSaveConfirmButton) dom.deleteSaveConfirmButton.addEventListener('click', confirmDeleteProgressSave);
  if (dom.deleteSaveCancelButton) dom.deleteSaveCancelButton.addEventListener('click', cancelDeleteProgressSave);
  if (dom.menuOptionsButton) dom.menuOptionsButton.addEventListener('click', openOptionsMenu);
  if (dom.menuOptionsBackButton) dom.menuOptionsBackButton.addEventListener('click', closeOptionsMenu);
  if (dom.mobileOptionsBackButton) dom.mobileOptionsBackButton.addEventListener('click', closeOptionsMenu);
  if (dom.mobileOptionsGameButton) dom.mobileOptionsGameButton.addEventListener('click', showMobileOptionsGame);
  if (dom.mobileOptionsSoundButton) dom.mobileOptionsSoundButton.addEventListener('click', showMobileOptionsSound);
  if (dom.mobileGameBackButton) dom.mobileGameBackButton.addEventListener('click', showMobileOptionsRoot);
  if (dom.mobileSoundBackButton) dom.mobileSoundBackButton.addEventListener('click', showMobileOptionsRoot);
  if (dom.menuInfoButton) dom.menuInfoButton.addEventListener('click', openInformationMenu);
  if (dom.infoBackButton) dom.infoBackButton.addEventListener('click', closeInformationMenu);
  if (dom.infoCreditsButton) dom.infoCreditsButton.addEventListener('click', () => launchCreditsSequence('information'));
  if (dom.creditsCloseButton) dom.creditsCloseButton.addEventListener('click', closeCreditsSequence);
  dom.pauseResumeButton.addEventListener('click', resumeGame);
  dom.pauseOptionsButton.addEventListener('click', showPauseOptionsPanel);
  dom.pauseMenuButton.addEventListener('click', showPauseMenuConfirmation);
  dom.pauseOptionsBackButton.addEventListener('click', showPauseMainPanel);
  if (dom.pauseMobileGameButton) dom.pauseMobileGameButton.addEventListener('click', showPauseMobileGameOptions);
  if (dom.pauseMobileSoundButton) dom.pauseMobileSoundButton.addEventListener('click', showPauseMobileSoundOptions);
  if (dom.pauseMobileOptionsBackButton) dom.pauseMobileOptionsBackButton.addEventListener('click', showPauseMainPanel);
  if (dom.pauseMobileGameBackButton) dom.pauseMobileGameBackButton.addEventListener('click', showPauseMobileOptionsRoot);
  if (dom.pauseMobileSoundBackButton) dom.pauseMobileSoundBackButton.addEventListener('click', showPauseMobileOptionsRoot);
  if (dom.pauseMenuConfirmButton) dom.pauseMenuConfirmButton.addEventListener('click', confirmPauseMenuReturn);
  if (dom.pauseMenuCancelButton) dom.pauseMenuCancelButton.addEventListener('click', cancelPauseMenuConfirmation);
  if (dom.introSkipButton) {
    dom.introSkipButton.addEventListener('pointerdown', beginIntroSkipHold);
    dom.introSkipButton.addEventListener('pointerup', () => cancelIntroSkipHold('pointer'));
    dom.introSkipButton.addEventListener('pointercancel', () => cancelIntroSkipHold('pointer'));
    dom.introSkipButton.addEventListener('pointerleave', () => cancelIntroSkipHold('pointer'));
    dom.introSkipButton.addEventListener('contextmenu', (event) => event.preventDefault());
    dom.introSkipButton.addEventListener('click', (event) => event.preventDefault());
  }
  [dom.startupNameInput, dom.statisticsNameInput].filter(Boolean).forEach((input) => {
    input.addEventListener('input', () => {
      const safe = sanitizePlayerNameInput(input.value);
      if (input.value !== safe) input.value = safe;
      input.classList.remove('invalid');
    });
  });
  if (dom.statisticsNameInput) {
    dom.statisticsNameInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        confirmStatisticsPlayerName();
      }
    });
  }

  window.addEventListener('punchhub:progress-changed', () => {
    updateStatisticsUi();
    updatePlayModeLocks();
    refreshMedalsGridSelection();
    refreshQuickplayGridSelection();
    updateQuickplayActionButton();
    if (storyIsOpen?.()) {
      refreshStoryRouteSelection?.();
      updateStorySummary?.();
    }
    updateMedalsCollectionText();
    if (medalsIsOpen()) startMedalsPreview(medalsSelectedIndex);
  });

  document.addEventListener('click', (event) => {
    const button = event.target?.closest?.('button');
    if (!button || button.disabled) return;
    if (button.closest('.game-menu') || button.closest('.pause-menu')) playMenuClickSound();
  });

  dom.startButton.addEventListener('click', advanceModeAfterResult);
  dom.menuReturnButton.addEventListener('click', showGameMenu);
  document.addEventListener('dragstart', (event) => {
    if (event.target instanceof HTMLImageElement || event.target === canvas) event.preventDefault();
  });
  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', () => { keys.clear(); clearMobilePointers(); });
  window.addEventListener('beforeunload', () => {
    stopQuickplayPreview();
    stopMedalsPreview();
    stopStatisticsPreview();
    progression?.flush?.();
    stopFighterSelectAudio();
    if (introVideoBlobUrl) URL.revokeObjectURL(introVideoBlobUrl);
    if (startupStoryVideoBlobUrl) URL.revokeObjectURL(startupStoryVideoBlobUrl);
  });
  document.addEventListener('visibilitychange', () => {
    keys.clear();
    clearMobilePointers();
    lastTime = performance.now();
    if (document.visibilityState === 'visible') syncMobileRuntimeUi(true);
    else releaseGameWakeLock();
  });

  init();
})();
