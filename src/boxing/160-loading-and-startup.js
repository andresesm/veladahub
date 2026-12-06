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
