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
