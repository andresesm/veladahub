  const STORY_ROUTE_IDS = Object.freeze(['westcol', 'viruzz', 'jagger', 'ishowspeed', 'misho']);
  let storyRouteBuilt = false;
  let storyCursorIndex = 0;

  function storyIsOpen() {
    return Boolean(dom.historyMenuPanel && !dom.historyMenuPanel.hidden && state.phase === 'menu');
  }

  function storyFighterAt(index) {
    const i = Number(index);
    if (!Number.isFinite(i) || i < 0 || i >= STORY_ROUTE_IDS.length) return null;
    return FIGHTERS[STORY_ROUTE_IDS[i]] || null;
  }

  function storyConsecutiveDefeatedCount() {
    let count = 0;
    while (count < STORY_ROUTE_IDS.length && progression?.hasStoryDefeated?.(STORY_ROUTE_IDS[count])) count += 1;
    return count;
  }

  function storyHighestAvailableIndex() {
    if (!STORY_ROUTE_IDS.length) return -1;
    return clamp(storyConsecutiveDefeatedCount(), 0, STORY_ROUTE_IDS.length - 1);
  }

  function storyNodeUnlocked(index) {
    return index >= 0 && index <= storyHighestAvailableIndex();
  }

  function storyNodeCleared(index) {
    const fighter = storyFighterAt(index);
    return Boolean(fighter && progression?.hasStoryDefeated?.(fighter.id));
  }

  function storyCurrentFrontierIndex() {
    if (!STORY_ROUTE_IDS.length) return 0;
    return clamp(storyConsecutiveDefeatedCount(), 0, STORY_ROUTE_IDS.length - 1);
  }

  function normalizeStoryCursor() {
    if (!STORY_ROUTE_IDS.length) {
      storyCursorIndex = 0;
      return 0;
    }
    storyCursorIndex = clamp(storyCursorIndex, 0, STORY_ROUTE_IDS.length - 1);
    if (!storyNodeUnlocked(storyCursorIndex)) storyCursorIndex = storyHighestAvailableIndex();
    return storyCursorIndex;
  }

  function buildStoryRoute() {
    if (!dom.historyRoute || storyRouteBuilt) return;
    dom.historyRoute.innerHTML = '';
    STORY_ROUTE_IDS.forEach((id, index) => {
      const fighter = FIGHTERS[id];
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'history-node';
      node.dataset.storyIndex = String(index);
      node.innerHTML = [
        '<span class="history-node-dot" aria-hidden="true"></span>',
        `<span class="history-node-name">${fighter?.name || 'Rival'}</span>`
      ].join('');
      node.addEventListener('mouseenter', () => { if (storyNodeUnlocked(index)) previewStoryStage(index); });
      node.addEventListener('focus', () => { if (storyNodeUnlocked(index)) previewStoryStage(index); });
      node.addEventListener('click', () => {
        if (!storyNodeUnlocked(index)) return;
        previewStoryStage(index, true);
      });
      dom.historyRoute.appendChild(node);

      if (index < STORY_ROUTE_IDS.length - 1) {
        const connector = document.createElement('div');
        connector.className = 'history-route-connector';
        connector.dataset.connectorAfter = String(index);
        connector.setAttribute('aria-hidden', 'true');
        dom.historyRoute.appendChild(connector);
      }
    });
    storyRouteBuilt = true;
  }

  function refreshStoryRouteSelection() {
    if (!dom.historyRoute) return;
    const frontier = storyCurrentFrontierIndex();
    [...dom.historyRoute.querySelectorAll('.history-node[data-story-index]')].forEach((node) => {
      const index = Number(node.dataset.storyIndex);
      const fighter = storyFighterAt(index);
      const unlocked = storyNodeUnlocked(index);
      const cleared = storyNodeCleared(index);
      const selected = index === storyCursorIndex;
      const isFrontier = index === frontier;
      node.disabled = !unlocked;
      node.classList.toggle('is-unlocked', unlocked);
      node.classList.toggle('is-cleared', cleared);
      node.classList.toggle('is-frontier', unlocked && !cleared && isFrontier);
      node.classList.toggle('is-locked', !unlocked);
      node.classList.toggle('is-selected', selected);
      node.setAttribute('aria-current', selected ? 'true' : 'false');
      node.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
      node.tabIndex = selected && unlocked ? 0 : -1;
      const nodeName = node.querySelector('.history-node-name');
      if (nodeName) nodeName.textContent = unlocked ? String(fighter?.name || 'Rival').toUpperCase() : '?';
      node.setAttribute('aria-label', `${index + 1}. ${fighter?.name || 'Rival'}${cleared ? ', superado' : unlocked ? ', disponible' : ', bloqueado'}`);
    });
    [...dom.historyRoute.querySelectorAll('.history-route-connector[data-connector-after]')].forEach((connector) => {
      const index = Number(connector.dataset.connectorAfter);
      const nextUnlocked = storyNodeUnlocked(index + 1);
      connector.classList.toggle('is-active', nextUnlocked);
    });
  }

  function syncHistoryPortrait(img, imageOrPath, alt, fallbackLabel) {
    if (!img) return;
    const src = typeof imageOrPath === 'string' ? imageOrPath : String(imageOrPath?.src || '');
    if (src) {
      img.src = src;
      img.alt = alt || '';
      img.classList.remove('portrait-missing');
    } else {
      img.removeAttribute('src');
      img.alt = alt || fallbackLabel || '';
      img.classList.add('portrait-missing');
    }
  }

  function storyBestKoText(ms) {
    if (!Number.isFinite(Number(ms)) || Number(ms) <= 0) return '--:--';
    return typeof formatFightTime === 'function' ? formatFightTime(ms) : `${Math.max(0, Math.round(Number(ms) / 1000))}S`;
  }

  function updateStorySummary() {
    const index = normalizeStoryCursor();
    const fighter = storyFighterAt(index);
    if (!fighter) return;
    const unlocked = storyNodeUnlocked(index);
    const cleared = storyNodeCleared(index);
    const progress = progression?.fighterProgress?.(fighter.id) || { wins: 0, losses: 0, fights: 0, bestKoMs: null, koWins: 0 };
    const protagonist = selectedPlayerProtagonist?.() || activePlayerProtagonist || null;
    const playerImage = playerProtagonistPortraitImage?.('selectLarge') || protagonist?.portraits?.selectLarge || null;
    const opponentImage = fighterPortraitImage(fighter, 'selectLarge') || fighter?.portraits?.selectLarge || null;
    const playerProfile = progression?.getProfile?.() || progression?.snapshot?.().profile || null;
    const playerName = progression?.getPlayerName?.() || playerProfile?.name || 'TÚ';

    if (dom.historyStageText) dom.historyStageText.textContent = `STAGE ${index + 1}`;
    if (dom.historyFighterName) dom.historyFighterName.textContent = fighter.name.toUpperCase();
    renderDifficultyStars(dom.historyDifficulty, fighter.stars);
    if (dom.historyRecord) dom.historyRecord.textContent = `${progress.wins || 0}W - ${progress.losses || 0}L`;
    if (dom.historyBestKo) dom.historyBestKo.textContent = storyBestKoText(progress.bestKoMs);
    if (dom.historyKoCount) dom.historyKoCount.textContent = String(progress.koWins || 0);
    syncHistoryPortrait(dom.historyPlayerPortrait, playerImage, playerName, 'Tú');
    syncHistoryPortrait(dom.historyOpponentPortrait, opponentImage, fighter.name, fighter.name);
    if (dom.historyPlayerLabel) dom.historyPlayerLabel.textContent = String(playerName || 'TÚ').toUpperCase();
    if (dom.historyOpponentLabel) dom.historyOpponentLabel.textContent = String(fighter.name || 'RIVAL').toUpperCase();

    if (dom.historyStatus) {
      dom.historyStatus.hidden = false;
      if (cleared) {
        dom.historyStatus.textContent = '';
        dom.historyStatus.hidden = true;
      } else if (unlocked) dom.historyStatus.textContent = 'Listo para combatir.';
      else dom.historyStatus.textContent = 'Debes derrotar al rival anterior para avanzar.';
    }

    if (dom.historyStartButton) {
      dom.historyStartButton.disabled = !assetsReady || !unlocked;
      dom.historyStartButton.textContent = unlocked ? 'JUGAR' : 'BLOQUEADO';
      dom.historyStartButton.classList.toggle('is-locked', !unlocked);
      dom.historyStartButton.setAttribute('aria-label', unlocked ? `Jugar Stage ${index + 1} contra ${fighter.name}` : 'Combate bloqueado');
    }
  }

  function previewStoryStage(index, focusNode = false) {
    if (!storyNodeUnlocked(index)) return;
    storyCursorIndex = clamp(index, 0, STORY_ROUTE_IDS.length - 1);
    refreshStoryRouteSelection();
    updateStorySummary();
    if (focusNode && dom.historyRoute) {
      const node = dom.historyRoute.querySelector(`.history-node[data-story-index="${storyCursorIndex}"]`);
      if (node && document.activeElement !== node) node.focus({ preventScroll: true });
    }
  }

  function moveStoryCursor(direction) {
    if (!storyIsOpen()) return;
    const target = clamp(storyCursorIndex + Number(direction || 0), 0, storyHighestAvailableIndex());
    if (target === storyCursorIndex) return;
    previewStoryStage(target, true);
  }

  async function startStoryFight() {
    if (!assetsReady) return;
    const fighter = storyFighterAt(storyCursorIndex);
    if (!fighter || !storyNodeUnlocked(storyCursorIndex)) return;
    stopFighterSelectAudio?.();
    resetRunMode('story');
    runMode.storyIndex = storyCursorIndex;
    runMode.finished = false;
    await activateFighterById(fighter.id);
    startFight();
  }

  function handleStoryAction() {
    if (!storyIsOpen() || !assetsReady) return;
    startStoryFight();
  }

  function openStoryMenu() {
    if (!assetsReady || !tutorialCompleted()) return;
    stopQuickplayPreview?.();
    stopMedalsPreview?.();
    stopStatisticsPreview?.();
    stopFighterSelectAudio?.();
    hidePrimaryMenuPanels?.();
    if (dom.historyMenuPanel) dom.historyMenuPanel.hidden = false;
    dom.gameMenu.classList.add('history-open');
    buildStoryRoute();
    storyCursorIndex = storyCurrentFrontierIndex();
    refreshStoryRouteSelection();
    updateStorySummary();
    playMenuMusic?.();
  }

  function closeStoryMenu() {
    hidePrimaryMenuPanels?.();
    if (dom.playModeMenuPanel) dom.playModeMenuPanel.hidden = false;
    playMenuMusic?.();
  }
