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

