window.STREAMHUB_BOXING_CONFIG = {
  meta: {
    version: '0.9',
    site: 'velada.streamhub.com.es'
  },

  game: {
    roundSeconds: 30,
    rounds: 3,
    breakSeconds: 5,
    roundEndSeconds: 3,
    countdownSeconds: 2.4,
    maxHealth: 100,
    staminaMax: 2,
    staminaRechargeSeconds: 2,
    staminaCost: { left: 1, right: 2 },

    // v0.9: logical game canvas is true 16:9.
    canvasWidth: 960,
    canvasHeight: 540,

    // Any 16:9 background image can be swapped in at any natural resolution.
    crowdFrameSeconds: 0.34,

    // User-tuned crowd position retained as the current base.
    crowdBottomYRatio: 0.66,

    playerPunchRange: 122,
    opponentAttackStartRange: 101,
    opponentHorizontalSpeedMultiplier: 1.05,
    opponentTrackSpeed: 122,
    // Arsenal base de la IA: ataques directos sin animacion de carga y
    // bloqueos perfectos raros. No dependen de traits ocultos.
    opponentDirectAttackChance: 0.12,
    opponentPerfectBlockChance: 0.055,
    playerHorizontalSpeed: 279,
    // Tiempo durante el cual A/D muestran dodge-left/dodge-right antes de
    // pasar a walkL/walkR si la tecla sigue pulsada.
    playerDodgeToWalkSeconds: 0.16,

    // Anti-spam del jugador. Todos son segundos y se pueden ajustar sin
    // tocar la logica del combate.
    playerSideSwitchCooldownSeconds: 0.20,
    playerBlockCooldownSeconds: 0.55,
    // La guardia del jugador no puede mantenerse indefinidamente.
    playerBlockMaxSeconds: 1.5,
    // Cooldown EXTRA despues de terminar la animacion del mismo golpe.
    // J = left, K = right. Alternar J/K no comparte este cooldown.
    playerSameAttackCooldownSeconds: { left: 0.35, right: 0.45 },

    playerInitialX: 427,
    opponentInitialX: 421,
    playerCenterOffsetX: 59,
    opponentCenterOffsetX: 62,

    playerMoveMinX: 234,
    playerMoveMaxX: 619,
    opponentMoveMinX: 228,
    opponentMoveMaxX: 625,
    playerBlockDamageMultiplier: 0.25,

    spriteRender: {
      playerHeight: 240,
      opponentHeight: 255,
      refereeHeight: 130
    },

    camera: {
      playerGroundY: 545,
      opponentGroundY: 455
    },

    referee: {
      speed: 42,
      xMin: 770,
      xMax: 874,
      groundYMin: 381,
      groundYMax: 406,
      ambientMinSeconds: 1.8,
      ambientMaxSeconds: 3.6,
      ambientPoseSeconds: 0.62,
      reactionSeconds: 0.72
    },

    // Entre rounds el rival descansa siempre en el extremo izquierdo de su
    // rango de combate y vuelve caminando al centro antes del siguiente conteo.
    roundTransition: {
      cornerX: 228,
      centerX: 421,
      // La vuelta al centro ocurre dentro del 3-2-1. Este valor queda como
      // velocidad minima de seguridad si el conteo se modifica en el futuro.
      returnSpeed: 84
    },

    // Traits ocultos del rival. Cada trait declarado por un personaje se tira
    // de forma independiente al comenzar una pelea. Que exista en el roster no
    // garantiza que aparezca en esa partida.
    opponentSkills: {
      activationChance: 0.33,
      combo: { triggerChance: 0.30, cooldownMin: 7.5, cooldownMax: 11.5 },
      superPunch: { triggerChance: 0.24, maxPerRound: 2, cooldownMin: 7.0, cooldownMax: 11.0 },
      quickFeet: { triggerChance: 0.34, speedMultiplier: 1.50, durationMin: 1.2, durationMax: 2.4, cooldownMin: 6.0, cooldownMax: 10.0 },
      faker: { triggerChance: 0.24, durationMin: 0.80, durationMax: 1.55, cooldownMin: 8.0, cooldownMax: 13.0 },
      technician: { triggerChance: 0.30, guardMin: 0.42, guardMax: 0.78, cooldownMin: 4.5, cooldownMax: 8.0 }
    },

    opponentStamina: {
      // Hidden cadence system: 1.0 is normal. Higher fighter stamina allows more
      // attacks/blocks before a fixed recovery pause. It does not change speed.
      baseActionBudget: 4,
      attackCost: 1,
      guardCost: 0.75,
      restMinSeconds: 1.15,
      restMaxSeconds: 1.65
    },

    playerDamage: {
      left: 1,
      right: 2,
      counterMultiplier: 2
    },

    // Combo del jugador. Dos patrones validos: cadena de J (J-J-J...) o
    // alternancia J/K. La cadena no tiene limite de contador, pero el bonus de
    // dano sigue siendo conservador: +1% por escalon y techo de +10%.
    // Tutorial queda excluido por codigo para no alterar sus lecciones.
    playerCombo: {
      // Ventana = recarga completa de stamina (2.0 s) + 0.5 s de margen.
      windowSeconds: 2.5,
      minimumVisibleCombo: 2,
      damageBonusPerStep: 0.01,
      maxDamageBonus: 0.10
    },

    opponentSpeed: {
      1: { start: 1.00, end: 1.25 },
      2: { start: 1.25, end: 1.50 },
      3: { start: 1.50, end: 0.75, frenzyEnd: 2.00 }
    },
    round3FrenzyChance: 0.12
  },

  // Cinematic intro. sequence.mp4 is 1920x1080. Every fight launched from
  // the home menu plays the full cinematic. Only REPEAT FIGHT from the final
  // result screen bypasses it. The video ends on white and the game performs
  // the inverse white -> fight reveal.
  intro: {
    enabled: true,
    // Available fighter IDs in this package: ibai1, ibai2, ibai3, ibai4, ibai5, ibai6.
    opponentId: 'ibai1',
    video: 'assets/audio/sequence.mp4',
    preloadFully: true,
    blackoutSeconds: 0.85,
    fallbackBlackHoldSeconds: 0.30,
    whiteRevealSeconds: 0.52,
    skipHoldSeconds: 3,

    // Subtitle timeline for sequence.mp4. Timecodes use HH:MM:SS:FF at 30 fps.
    // streamerName intentionally defaults to (inaudible) in this standalone build;
    // the future StreamHUB port can inject window.STREAMHUB_STREAMER_NAME at runtime.
    subtitles: {
      enabled: true,
      fps: 30,
      streamerName: '(inaudible)',
      cues: [
        { start: '00:00:00:15', end: '00:00:01:13', text: 'Ibai: Vamos, amigos' },
        { start: '00:00:01:13', end: '00:00:05:21', text: 'Ibai: Ya están preparando el escenario para vivir el 7.º combate de la velada del año.' },
        { start: '00:00:05:23', end: '00:00:07:16', text: 'Ibai: Está siendo una noche larga, aquí en Sevilla.' },
        { start: '00:00:07:16', end: '00:00:10:02', text: 'Ibai: En España ya es de madrugada.\nIbai: {streamerName} contra {opponent}' },
        { start: '00:00:10:02', end: '00:00:13:16', text: 'Ibai: (inaudible)\nLuzu: (inaudible)' },
        { start: '00:00:14:15', end: '00:00:15:22', text: 'Ibai: (inaudible)' },
        { start: '00:00:15:22', end: '00:00:16:17', text: 'Reven: (inaudible)' },
        { start: '00:00:16:17', end: '00:00:19:03', text: 'Ibai: (inaudible)' },
        { start: '00:00:19:03', end: '00:00:22:06', text: 'Ibai: (inaudible)' },
        { start: '00:00:23:05', end: '00:00:24:20', text: 'Ibai: (inaudible)' }
      ]
    }
  },

  startup: {
    presentationSeconds: 2.6,
    presentationFadeSeconds: 6,
    logo: 'assets/sprites/logoc.png',
    // Desktop image for the fullscreen notice, after IA and before the opening texts.
    fullscreenNoticeImage: 'assets/Keyboard-fullscreen.png',
    // One-time iOS advice embedded in the fullscreen notice; audio routing is unchanged.
    iosAudioNoticeImage: 'assets/Iphone-Selector-w.webp',

    // Phase 2: the opening video runs behind the text and pauses on the cue
    // associated with each stable story ID. Times are seconds from intro.mp4.
    // Adjust a single value here to retime that text without touching the flow.
    storyVideo: {
      enabled: true,
      // Phase 2 correction: use ambient PNG frames instead of intro.mp4.
      // `video` is kept only as a stable preload key for the startup loader.
      video: 'assets/intro/1.png',
      preloadFully: true,
      framePathTemplate: 'assets/intro/{index}.png',
      frameCount: 19,
      audioLoop: 'assets/intro/loop.mp3',
      audioFadeTarget: 0.75,
      frameOpacity: 0.25,
      frameScale: 1,
      cueToleranceSeconds: 0.04,
      pausePoints: {}
    }
  },

  credits: {
    // Optional. If creditos.mp4 does not exist or cannot play, the roll starts immediately.
    video: 'assets/audio/creditos.mp4',
    scrollPixelsPerSecond: 25,
    endHoldSeconds: 1.4
  },

  // Audio is mixed through Web Audio. On platforms that expose the Audio
  // Session API (notably Safari/iOS), ambient lets the game coexist with
  // audio from other apps instead of claiming exclusive playback.
  audioRuntime: {
    sessionType: 'ambient'
  },

  modes: {
    tutorial: {
      // Optional cinematic played before entering the gym. Missing files are skipped.
      video: 'assets/audio/tutorial.mp4',
      gymBackground: 'assets/sprites/gymbg.png',
      gymRing: 'assets/sprites/gymring.png',
      // The gym background is deliberately lifted, matching the staged depth used by the normal arena.
      gymBackgroundYOffsetRatio: -0.08,
      sparRoundSeconds: 30
    },
    tower: {
      // Future Historia milestone required to unlock Torre. Keep null until the story path exists.
      unlockStoryMilestone: null,
      // Each completed floor adds one stack. Both bonuses stop growing at 7 stacks.
      playerDamageStep: 0.03,
      opponentDifficultyStep: 0.015,
      maxStacks: 7
    },
    ibaiChallenge: {
      video: 'assets/audio/ibaichallenge.mp4',
      // Gigante Noble = normal; el sexto rival alcanza +25% acumulado.
      difficultyStep: 0.05,
      order: ['ibai1', 'ibai2', 'ibai3', 'ibai4', 'ibai5', 'ibai6']
    }
  },

  quickplay: {
    gridColumns: 4,
    gridRows: 4,
    backgroundColor: '#41205f',
    tileLogo: 'assets/sprites/logos.png',
    idleFrameMs: 250,
    victoryFrameMs: 220,
    victoryHoldMs: 360,
    selectionAudioVolume: 0.60
  },

  // Phase 3-4 protagonists. These are player-only assets and never enter the
  // opponent roster. The profile stores one of these stable IDs permanently.
  playerProtagonists: {
    'main-male': {
      manifest: 'assets/sprites/player/main-male/manifest.json',
      portraits: {
        selectLarge: 'assets/sprites/main-male/portraits/select-large/01.png',
        hudSmall: 'assets/sprites/main-male/portraits/hud-small/01.png',
        badgeWin: 'assets/sprites/main-male/portraits/badge-win/01.png',
        badgeLose: 'assets/sprites/main-male/portraits/badge-lose/01.png'
      },
      // Source PNGs were produced at different pixel scales. These factors first
      // normalize character scale, then natural frame height preserves the real pose.
      renderScaleByCategory: {
        idle: 1.00, frontIdle: 1.00, attackLight: 0.75, attackHeavy: 0.77,
        block: 0.74, blockHit: 0.82, dodgeLeft: 0.75, dodgeRight: 0.75,
        hit: 0.78, moveLeft: 0.72, moveRight: 0.72,
        lose: 0.72, victory: 0.72,
        beltShoulder01: 0.78, beltShoulder02: 0.78, beltVictoryRaise: 0.88
      }
    },
    'main-female': {
      manifest: 'assets/sprites/player/main-female/manifest.json',
      portraits: {
        selectLarge: 'assets/sprites/main-female/portraits/select-large/01.png',
        hudSmall: 'assets/sprites/main-female/portraits/hud-small/01.png',
        badgeWin: 'assets/sprites/main-female/portraits/badge-win/01.png',
        badgeLose: 'assets/sprites/main-female/portraits/badge-lose/01.png'
      },
      renderScaleByCategory: {
        idle: 1.00, frontIdle: 1.00, attackLight: 0.70, attackHeavy: 0.70,
        block: 0.72, blockHit: 0.80, dodgeLeft: 0.70, dodgeRight: 0.70,
        hit: 0.76, moveLeft: 0.68, moveRight: 0.68,
        lose: 0.75, victory: 0.72,
        beltIdle: 0.72, beltShoulderIdle: 0.73,
        beltShoulderRise: 0.78, beltVictoryRaise: 0.84
      }
    }
  },

  images: {
    menu: 'assets/sprites/menu.png',
    logo: 'assets/sprites/logoc.png',
    infoLogo: 'assets/sprites/logos.png',
    ring: 'assets/sprites/ring.png',
    people: [
      'assets/sprites/people1.jpg',
      'assets/sprites/people2.jpg',
      'assets/sprites/people3.jpg'
    ],
    player: {
      idle: [
        'assets/sprites/player/idle-1.png',
        'assets/sprites/player/idle-2.png',
        'assets/sprites/player/idle-3.png',
        'assets/sprites/player/idle-4.png'
      ],
      dodgeLeft: 'assets/sprites/player/dodge-left.png',
      dodgeRight: 'assets/sprites/player/dodge-right.png',
      walkLeft: 'assets/sprites/player/walkL.png',
      walkRight: 'assets/sprites/player/walkR.png',
      block: 'assets/sprites/player/block.png',
      blockHit: 'assets/sprites/player/block-hit.png',
      hit: [
        'assets/sprites/player/hit-1.png',
        'assets/sprites/player/hit-2.png'
      ],
      jab: [
        'assets/sprites/player/jab-1.png',
        'assets/sprites/player/jab-2.png'
      ],
      hard: [
        'assets/sprites/player/hard-1.png',
        'assets/sprites/player/hard-2.png'
      ]
    },
    referee: {
      walk: 'assets/sprites/referee/walk.png',
      stand: 'assets/sprites/referee/stand.png',
      three: 'assets/sprites/referee/three.png',
      two: 'assets/sprites/referee/two.png',
      one: 'assets/sprites/referee/one.png',
      fight: 'assets/sprites/referee/fight.png',
      serious: 'assets/sprites/referee/serious.png',
      brows: 'assets/sprites/referee/brows.png',
      alert: 'assets/sprites/referee/alert.png',
      blink: 'assets/sprites/referee/blink.png',
      crossarms: 'assets/sprites/referee/crossarms.png',
      happy: 'assets/sprites/referee/happy.png',
      happyMax: 'assets/sprites/referee/happymax.png',
      surprise: 'assets/sprites/referee/suprise.png',
      surpriseMax: 'assets/sprites/referee/suprisemax.png'
    }
  },

  // Internal mix is multiplied by the player's channel sliders.
  // Crowd is intentionally 25% quieter than the value selected by the player.
  audioMix: {
    crowdBaseGain: 0.75,
    menuBaseGain: 0.55,
    menuClickGain: 0.65
  },

  // Every runtime audio key belongs to exactly one of the three option sliders.
  // sequence.mp4 is handled separately by the runtime and belongs to MUSIC.
  // Fighter selection clips live under each fighter as selectAudio and belong to SFX.
  audioChannels: {
    music: ['menuMusic', 'win', 'lose'],
    crowd: ['crowd', 'shout'],
    sfx: [
      'bell', 'bellEnd', 'countGo', 'pause', 'clapper', 'click',
      'charge1', 'charge2', 'charge3',
      'block1', 'block2', 'block3',
      'jab1', 'jab2', 'hard',
      'dodge1', 'dodge2'
    ]
  },

  // menu.aac is optional at boot so code-only packages can still start. The runtime supports it
  // and does not abort startup if it is not present yet.
  optionalAudio: ['menuMusic'],

  // Audio filenames are case-sensitive on most production hosts.
  // Relative sound levels are multiplied by the player's channel sliders.
  audio: {
    menuMusic: 'assets/audio/menu.aac',
    click: 'assets/audio/click.mp3',
    bell: 'assets/audio/bell.mp3',
    bellEnd: 'assets/audio/Bellend.mp3',
    countGo: 'assets/audio/countgo.mp3',
    crowd: 'assets/audio/Crowd.aac',
    shout: 'assets/audio/shout.mp3',
    pause: 'assets/audio/pause.mp3',
    clapper: 'assets/audio/clapper.mp3',

    charge1: 'assets/audio/Charge1.mp3',
    charge2: 'assets/audio/Charge2.mp3',
    charge3: 'assets/audio/Charge3.mp3',

    block1: 'assets/audio/block1.mp3',
    block2: 'assets/audio/block2.mp3',
    block3: 'assets/audio/block3.mp3',

    jab1: 'assets/audio/jab1.mp3',
    jab2: 'assets/audio/jab2.mp3',
    hard: 'assets/audio/hard.mp3',

    dodge1: 'assets/audio/dodge1.mp3',
    dodge2: 'assets/audio/dodge2.mp3',

    win: 'assets/audio/win.mp3',
    lose: 'assets/audio/lose.mp3'
  }
};
