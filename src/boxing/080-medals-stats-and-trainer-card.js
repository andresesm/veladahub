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

