  function completedFightCount() {
    if (progression?.completedFights) return progression.completedFights();
    const snapshot = progression?.snapshot?.();
    return Math.max(0, Number(snapshot?.record?.wins || 0)) + Math.max(0, Number(snapshot?.record?.losses || 0));
  }

  function tutorialCompleted() {
    return progression?.isTutorialCompleted?.() ?? true;
  }

  function canonFighterIds() {
    return FIGHTER_ORDER.filter((id) => Boolean(FIGHTERS[id]?.canon));
  }

  function fighterUnlockRule(fighter) {
    // IBAI fighters are a special category outside CANON/NOCANON and always obey
    // the Ibai Challenge rule. For the rest, canon:true means Historia; canon:false
    // is available from the beginning unless another explicit unlock rule exists.
    if (fighter?.unlock?.type === 'ibai-challenge') return fighter.unlock;
    if (fighter?.canon) return { type: 'story', requirement: 'defeat' };
    if (fighter?.unlock) return fighter.unlock;
    return { type: 'always' };
  }

  function fighterUnlockedForQuickplay(fighter) {
    if (!fighter) return false;
    const rule = fighterUnlockRule(fighter);
    if (rule.type === 'always') return true;
    if (rule.type === 'story') return Boolean(progression?.hasStoryDefeated?.(fighter.id));
    if (rule.type === 'ibai-challenge') return Boolean(progression?.hasIbaiChallengeDefeated?.(fighter.id));
    return Boolean(progression?.isFighterUnlocked?.(fighter.id));
  }

  function fighterUnlockDescription(fighter) {
    const rule = fighterUnlockRule(fighter);
    if (rule.type === 'story') return 'Bloqueado: Juega el modo historia';
    if (rule.type === 'ibai-challenge') return 'Bloqueado: Juega el Ibai challenge';
    return 'BLOQUEADO';
  }

  function setModeButtonState(button, bubble, unlocked, unlockedText, lockedText) {
    if (!button) return;
    button.disabled = !unlocked;
    button.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    button.classList.toggle('is-locked', !unlocked);
    if (bubble) bubble.textContent = unlocked ? unlockedText : lockedText;
  }

  function updatePlayModeLocks() {
    const tutorialDone = tutorialCompleted();
    const completed = completedFightCount();

    if (dom.menuTutorialRow) dom.menuTutorialRow.hidden = tutorialDone;

    setModeButtonState(
      dom.menuHistoryButton,
      null,
      tutorialDone,
      'Ruta fija de 5 combates.',
      'Completa el tutorial'
    );

    setModeButtonState(
      dom.menuQuickplayButton,
      null,
      tutorialDone,
      'Elige tu oponente.',
      'Completa el tutorial'
    );

    setModeButtonState(
      dom.menuIbaiChallengeButton,
      dom.menuIbaiChallengeHelpBubble,
      tutorialDone && completed >= 5,
      '¿Puedes derrotar todas las fases?',
      'Completa 5 combates'
    );

    // Torre ya no depende de una cantidad de combates. El punto exacto de Historia
    // se definirá más adelante; mientras no exista un milestone configurado, permanece bloqueada.
    const towerMilestone = modeConfig.tower?.unlockStoryMilestone;
    const towerUnlocked = tutorialDone
      && Boolean(towerMilestone)
      && Boolean(progression?.hasStoryMilestone?.(towerMilestone));
    setModeButtonState(
      dom.menuTowerButton,
      dom.menuTowerHelpBubble,
      towerUnlocked,
      'El último desafío, la torre infinita... ¿Hasta qué piso puedes llegar?',
      'Avanza en la historia'
    );
  }

  function registerStoryVictory(fighterId) {
    const fighter = FIGHTERS[String(fighterId || '')];
    if (!fighter?.canon) return false;
    progression?.recordStoryDefeat?.(fighter.id);
    refreshQuickplayGridSelection?.();

    const completed = progression?.allStoryFightersDefeated?.(canonFighterIds());
    if (completed && !progression?.isStoryEndingSeen?.()) {
      progression?.markStoryEndingSeen?.();
      if (typeof launchCompletionCredits === 'function') launchCompletionCredits();
    }
    return true;
  }
