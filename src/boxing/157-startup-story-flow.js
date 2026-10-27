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
