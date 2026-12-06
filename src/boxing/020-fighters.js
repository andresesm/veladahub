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

