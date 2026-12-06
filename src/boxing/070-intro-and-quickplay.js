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

