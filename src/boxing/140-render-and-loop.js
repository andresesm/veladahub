  function spriteSizeForHeight(img, targetHeight) {
    if (!img) return { width: 0, height: 0 };
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = targetHeight / naturalHeight;
    return {
      width: naturalWidth * scale,
      height: naturalHeight * scale
    };
  }

  function drawImageCover(img) {
    if (!img) return;
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = Math.max(W / naturalWidth, H / naturalHeight);
    const sourceWidth = W / scale;
    const sourceHeight = H / scale;
    const sourceX = (naturalWidth - sourceWidth) / 2;
    const sourceY = (naturalHeight - sourceHeight) / 2;
    ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, W, H);
  }

  function drawImageCoverShifted(img, offsetY = 0) {
    if (!img) return;
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = Math.max(W / naturalWidth, H / naturalHeight);
    const drawWidth = naturalWidth * scale;
    const drawHeight = naturalHeight * scale;
    const x = (W - drawWidth) / 2;
    const y = (H - drawHeight) / 2 + Number(offsetY || 0);
    ctx.drawImage(img, x, y, drawWidth, drawHeight);
  }

  function drawCrowdLayer(img) {
    if (!img) return;
    const naturalWidth = img.naturalWidth || img.width || 1;
    const naturalHeight = img.naturalHeight || img.height || 1;
    const scale = Math.max(W / naturalWidth, H / naturalHeight);
    const drawWidth = naturalWidth * scale;
    const drawHeight = naturalHeight * scale;
    const x = (W - drawWidth) / 2;
    const bottomRatio = clamp(gameConfig.crowdBottomYRatio ?? 0.56, 0.35, 1);
    const bottomY = H * bottomRatio;
    const y = bottomY - drawHeight;

    // The audience deliberately ends a little below screen center. The ring layer
    // is then drawn above it, so the mat owns the lower half while the crowd sits
    // higher behind the ropes. This remains proportional at any 16:9 resolution.
    ctx.drawImage(img, x, y, drawWidth, drawHeight);
  }

  function currentCrowdImage() {
    const frames = [images.people1, images.people2, images.people3].filter(Boolean);
    if (!frames.length) return null;
    const frameSeconds = Math.max(0.08, gameConfig.crowdFrameSeconds || 0.34);
    const frame = Math.floor(crowdClock / frameSeconds) % frames.length;
    return frames[frame];
  }

  function drawShadow(x, y, width, alpha = 0.22) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#080a0e';
    ctx.beginPath();
    ctx.ellipse(x, y, width, width * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpritePreservingAspect(img, centerX, groundY, targetHeight, flash = 0) {
    if (!img) return null;
    const size = spriteSizeForHeight(img, targetHeight);
    const x = centerX - size.width / 2;
    const y = groundY - size.height;

    // Nunca forzamos simultaneamente ancho y alto de una caja arbitraria.
    // La imagen completa conserva su proporcion real; sprites de golpes mas anchos
    // pueden extenderse lateralmente sin quedar comprimidos.
    ctx.drawImage(img, x, y, size.width, size.height);
    if (flash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(flash * 5, 0, 0.5);
      ctx.drawImage(img, x, y, size.width, size.height);
      ctx.restore();
    }
    return { x, y, width: size.width, height: size.height };
  }

  function playerSequenceAnimationFrame(frames, elapsedSeconds, fps = 5) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    const elapsed = Math.max(0, Number(elapsedSeconds) || 0);
    const rate = Math.max(0.001, Number(fps) || 5);
    const index = Math.min(valid.length - 1, Math.floor(elapsed * rate));
    return valid[index];
  }

  function playerSequenceProgressFrame(frames, progress) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    const numeric = Math.max(0, Number(progress) || 0);
    if (numeric >= 1) return valid[valid.length - 1];
    const safe = clamp(numeric, 0, 0.999999);
    return valid[Math.min(valid.length - 1, Math.floor(safe * valid.length))];
  }

  function playerRandomAnimationFrame(frames, index = 0) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    const safeIndex = Math.abs(Math.floor(Number(index) || 0)) % valid.length;
    return valid[safeIndex];
  }

  function playerAnimationFrame(category, frames, { fps = 5, elapsed = 0, progress = null, randomIndex = 0 } = {}) {
    const mode = playerProtagonistAnimationMode(category);
    if (mode === 'loop') return pickAnimatedFrame(frames, fps);
    if (mode === 'random') return playerRandomAnimationFrame(frames, randomIndex);
    if (progress !== null) return playerSequenceProgressFrame(frames, progress);
    return playerSequenceAnimationFrame(frames, elapsed, fps);
  }

  let playerResultAnimationResult = null;
  let playerResultAnimationStartedAt = 0;

  function playerResultAnimationElapsed() {
    if (state.result !== playerResultAnimationResult) {
      playerResultAnimationResult = state.result;
      playerResultAnimationStartedAt = animationClock;
    }
    return Math.max(0, animationClock - playerResultAnimationStartedAt);
  }

  function currentPlayerImage() {
    const p = state.player;
    const sprites = activePlayerSprites || {};

    if (state.phase === 'finished' && state.result) {
      const elapsed = playerResultAnimationElapsed();
      if (state.result.winner === 'player' && sprites.victory?.length) {
        return playerAnimationFrame('victory', sprites.victory, { elapsed, fps: 4.5 });
      }
      if (state.result.winner === 'opponent' && sprites.lose?.length) {
        return playerAnimationFrame('lose', sprites.lose, { elapsed, fps: 3.5 });
      }
    } else {
      playerResultAnimationResult = null;
    }

    if (p.hitTimer > 0) {
      if (p.hitKind === 'block') {
        if (sprites.blockHit?.length) {
          return playerAnimationFrame('blockHit', sprites.blockHit, { randomIndex: p.hitVariant });
        }
        if (sprites.block?.length) {
          return playerAnimationFrame('block', sprites.block, { elapsed: p.blockHoldTime, fps: 5 });
        }
      }
      if (sprites.hit?.length) {
        return playerAnimationFrame('hit', sprites.hit, { randomIndex: p.hitVariant });
      }
    }

    if (p.blocking && sprites.block?.length) {
      return playerAnimationFrame('block', sprites.block, { elapsed: p.blockHoldTime, fps: 5 });
    }

    if (p.action?.type === 'left' && sprites.attackLight?.length) {
      return playerAnimationFrame('attackLight', sprites.attackLight, { randomIndex: p.action.spriteVariant });
    }

    if (p.action?.type === 'right' && sprites.attackHeavy?.length) {
      return playerAnimationFrame('attackHeavy', sprites.attackHeavy, { randomIndex: p.action.spriteVariant });
    }

    const dodgeToWalk = Math.max(0, Number(gameConfig.playerDodgeToWalkSeconds ?? 0.16));
    if (p.lastMoveX < -0.15) {
      if (p.moveHoldTime >= dodgeToWalk && sprites.moveLeft?.length) {
        return playerAnimationFrame('moveLeft', sprites.moveLeft, { fps: 7 });
      }
      if (sprites.dodgeLeft?.length) {
        return playerAnimationFrame('dodgeLeft', sprites.dodgeLeft, {
          progress: p.moveHoldTime / Math.max(0.001, dodgeToWalk)
        });
      }
    }
    if (p.lastMoveX > 0.15) {
      if (p.moveHoldTime >= dodgeToWalk && sprites.moveRight?.length) {
        return playerAnimationFrame('moveRight', sprites.moveRight, { fps: 7 });
      }
      if (sprites.dodgeRight?.length) {
        return playerAnimationFrame('dodgeRight', sprites.dodgeRight, {
          progress: p.moveHoldTime / Math.max(0.001, dodgeToWalk)
        });
      }
    }

    if (sprites.idle?.length) return playerAnimationFrame('idle', sprites.idle, { fps: 5 });

    // Defensive rollback only: normal startup requires a protagonist bundle.
    const legacyIdle = [images.playerIdle1, images.playerIdle2, images.playerIdle3, images.playerIdle4].filter(Boolean);
    return legacyIdle.length ? legacyIdle[Math.floor(animationClock * 5) % legacyIdle.length] : null;
  }

  function currentRefereeImage() {
    const r = state.referee;

    if (state.phase === 'countdown') {
      const portion = Math.max(0.01, gameConfig.countdownSeconds / 3);
      if (state.phaseTime > portion * 2) {
        return images.refereeThree || images.refereeStand || images.refereeWalk;
      }
      if (state.phaseTime > portion) {
        return images.refereeTwo || images.refereeStand || images.refereeWalk;
      }
      return images.refereeOne || images.refereeStand || images.refereeWalk;
    }

    if (state.phase === 'round-end' || state.phase === 'midround') {
      return images.refereeCrossarms || images.refereeSerious || images.refereeStand || images.refereeWalk;
    }

    if (r.fightTimer > 0) {
      return images.refereeFight || images.refereeAlert || images.refereeStand || images.refereeWalk;
    }

    if (r.reactionTimer > 0 && r.reaction) {
      return refereeImageForPose(r.reaction)
        || images.refereeSerious
        || images.refereeStand
        || images.refereeWalk;
    }


    return r.moving
      ? (images.refereeWalk || images.refereeSerious || images.refereeStand)
      : (images.refereeSerious || images.refereeStand || images.refereeWalk);
  }

  function pickAnimatedFrame(frames, fps = 4) {
    const valid = (frames || []).filter(Boolean);
    if (!valid.length) return null;
    return valid[Math.floor(animationClock * fps) % valid.length];
  }

  function currentOpponentImage() {
    const o = state.opponent;
    const sprites = activeOpponentSprites || {};

    if (tutorialIsSparring?.() && state.phase === 'finished' && state.result) {
      const resultFrame = currentTrainerSparResultImage?.();
      if (resultFrame) return resultFrame;
    }

    if (tutorialIsLesson?.() && o.state === 'idle') {
      return currentTrainerTutorialImage() || pickAnimatedFrame(sprites.idle, 4);
    }

    const transition = gameConfig.roundTransition || {};
    const cornerX = Number(transition.cornerX ?? gameConfig.opponentMoveMinX ?? 228);
    const settledAtCorner = Math.abs(o.x - cornerX) <= 1.25;
    if ((state.phase === 'midround' || (state.phase === 'round-end' && settledAtCorner)) && sprites.cornerSit?.length) {
      const frames = (sprites.cornerSit || []).filter(Boolean);
      if (frames.length) return frames[(o.cornerSitVariant || 0) % frames.length];
    }

    if (state.phase === 'finished' && state.result) {
      if (state.result.winner === 'player') {
        const loseFrames = (sprites.lose || []).filter(Boolean);
        if (loseFrames.length) return loseFrames[(o.loseVariant || 0) % loseFrames.length];
      } else {
        const victoryFrames = (sprites.victory || []).filter(Boolean);
        if (victoryFrames.length) return victoryFrames[(o.victoryVariant || 0) % victoryFrames.length];
      }
    }

    if (o.state === 'telegraph' || o.state === 'faker') {
      const frames = (sprites.charge || []).filter(Boolean);
      if (!frames.length) return pickAnimatedFrame(sprites.idle, 4);
      return frames[(o.attack?.chargeVariant || 0) % frames.length];
    }

    if (o.state === 'attack' || o.state === 'directWindup') {
      const frames = (sprites.attack || []).filter(Boolean);
      if (frames.length) return frames[(o.attack?.spriteVariant || 0) % frames.length];
    }

    if (o.state === 'guard') {
      const frames = (sprites.block || []).filter(Boolean);
      if (frames.length) return frames[(o.blockVariant || 0) % frames.length];
      return pickAnimatedFrame(sprites.idle, 4);
    }

    if (o.state === 'hit') {
      const frames = (sprites.hit || []).filter(Boolean);
      if (frames.length) return frames[(o.hitVariant || 0) % frames.length];
    }

    if (o.moveDirection < 0 && sprites.moveLeft?.length) return pickAnimatedFrame(sprites.moveLeft, 7);
    if (o.moveDirection > 0 && sprites.moveRight?.length) return pickAnimatedFrame(sprites.moveRight, 7);
    return pickAnimatedFrame(sprites.idle, 4);
  }

  function drawTelegraphCue() {
    if (!['telegraph', 'faker'].includes(state.opponent.state) || !state.opponent.attack) return;
    const o = state.opponent;
    const attack = o.attack;
    const pulse = 0.55 + Math.sin(animationClock * 22) * 0.25;
    ctx.save();
    ctx.globalAlpha = clamp(pulse, 0.22, 0.85);
    ctx.fillStyle = attack.type === 'body' ? '#ffc65c' : '#ff5b6e';
    ctx.font = '30px PressStart2P, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(o.state === 'faker' ? (Math.sin(animationClock * 35) > 0 ? '!' : '?') : '!', getOpponentCenterX(), o.y - 16);
    if (attack.type === 'hookLeft' || attack.type === 'hookRight') {
      ctx.font = '19px PressStart2P, monospace';
      ctx.fillText(attack.type === 'hookLeft' ? '←' : '→', getOpponentCenterX(), o.y + 18);
    }
    ctx.restore();
  }

  function drawFloaters() {
    ctx.save();
    ctx.font = '10px PressStart2P, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of floaters) {
      const remaining = clamp(f.life / f.maxLife, 0, 1);
      // Keep combat data fully opaque for most of its lifetime, then fade only
      // during the final 18%. Font size is intentionally unchanged.
      ctx.globalAlpha = remaining > 0.18 ? 1 : remaining / 0.18;
      ctx.fillStyle = '#05070a';
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  function render() {
    ctx.save();
    const shakeX = screenShake > 0 ? rand(-screenShake, screenShake) : 0;
    const shakeY = screenShake > 0 ? rand(-screenShake * 0.55, screenShake * 0.55) : 0;
    ctx.translate(shakeX, shakeY);

    ctx.fillStyle = '#05070b';
    ctx.fillRect(-8, -8, W + 16, H + 16);

    if (tutorialIsActive?.()) {
      if (tutorialGymBackground) {
        const lift = H * Number(tutorialConfig?.gymBackgroundYOffsetRatio ?? -0.08);
        drawImageCoverShifted(tutorialGymBackground, lift);
      } else {
        drawCrowdLayer(currentCrowdImage());
      }
      // Same staging rule as the normal arena: environment first, transparent ring on top.
      drawImageCover(tutorialGymRing || images.ring);
    } else {
      // v0.9 background order: animated crowd first, transparent ring layer second.
      // Crowd is vertically anchored higher so its lower edge sits just below mid-screen.
      drawCrowdLayer(currentCrowdImage());
      drawImageCover(images.ring);
    }

    // Shared mat shading keeps both the normal arena and the tutorial gym under
    // the same foreground treatment.
    const floorStart = Math.round(H * 0.53);
    const floor = ctx.createLinearGradient(0, floorStart, 0, H);
    floor.addColorStop(0, 'rgba(15,20,42,.01)');
    floor.addColorStop(1, 'rgba(12,8,32,.14)');
    ctx.fillStyle = floor;
    ctx.fillRect(0, floorStart, W, H - floorStart);

    const o = state.opponent;
    const p = state.player;
    const r = state.referee;
    const renderConfig = gameConfig.spriteRender || {};
    const playerHeight = renderConfig.playerHeight || 246;
    const opponentCellHeight = opponentRenderHeight();
    const refereeHeight = renderConfig.refereeHeight || 122;

    const playerGroundY = gameConfig.camera?.playerGroundY || (p.y + playerHeight);
    const opponentGroundY = gameConfig.camera?.opponentGroundY || (o.y + opponentCellHeight);
    const refereeGroundY = r.groundY;

    const refereeImg = tutorialIsActive?.() ? null : currentRefereeImage();
    if (refereeImg) {
      const refereeSize = spriteSizeForHeight(refereeImg, refereeHeight);
      const refereeCenterX = r.x + refereeSize.width / 2;
      drawShadow(refereeCenterX, refereeGroundY - 3, Math.max(20, refereeSize.width * 0.34), 0.14);
      drawSpritePreservingAspect(refereeImg, refereeCenterX, refereeGroundY, refereeHeight, 0);
    }

    const opponentImg = currentOpponentImage();
    // Los frames high-res estan recortados al contenido real. El manifest v2 guarda
    // que fraccion de la celda original ocupaba cada pose; usar esa fraccion evita
    // agrandar una pose arrodillada/sentada hasta la altura de un idle de pie.
    const opponentFrameHeight = spriteTargetHeightForCell(opponentImg, opponentCellHeight);
    const opponentSize = spriteSizeForHeight(opponentImg, opponentFrameHeight);
    drawShadow(getOpponentCenterX(), opponentGroundY - 8, Math.max(28, opponentSize.width * 0.34), 0.20);
    drawSpritePreservingAspect(opponentImg, getOpponentCenterX(), opponentGroundY, opponentFrameHeight, opponentFlash);
    drawTelegraphCue();

    const playerImg = currentPlayerImage();
    // Protagonist PNGs are tightly cropped. Their intrinsic pixel height carries
    // the relative pose scale: raised punches stay taller and crouched/knelt
    // poses stay shorter instead of being normalized back to full idle height.
    const playerFrameHeight = playerProtagonistFrameTargetHeight(playerImg, playerHeight);
    const playerSize = spriteSizeForHeight(playerImg, playerFrameHeight);
    drawShadow(getPlayerCenterX(), playerGroundY - 3, Math.max(31, playerSize.width * 0.42), 0.24);
    drawSpritePreservingAspect(playerImg, getPlayerCenterX(), playerGroundY, playerFrameHeight, playerFlash);

    drawFloaters();

    if (state.phase === 'fighting' && state.roundTime <= 10) {
      ctx.save();
      ctx.globalAlpha = 0.7 + Math.sin(animationClock * 8) * 0.18;
      ctx.font = '12px PressStart2P, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff4a3';
      ctx.fillText(`${Math.ceil(state.roundTime)}`, W / 2, 78);
      ctx.restore();
    }

    ctx.restore();
  }

  function loop(now) {
    // Schedule first so a single rendering/update exception can never permanently kill
    // the game clock (which previously could leave a replay stuck on the countdown).
    requestAnimationFrame(loop);
    try {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.04);
      update(dt);
      render();
    } catch (error) {
      console.error('[streamhub-boxing] Error recuperable en game loop:', error);
      lastTime = performance.now();
    }
  }
