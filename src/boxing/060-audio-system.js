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

