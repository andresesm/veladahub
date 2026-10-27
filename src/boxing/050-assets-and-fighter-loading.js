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

