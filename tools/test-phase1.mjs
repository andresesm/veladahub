// Dependency-free regression tests. Run: node tools/test-phase1.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const plain = x => JSON.parse(JSON.stringify(x));
const settle = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

class Target {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(fn);
  }
  removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn); }
  dispatchEvent(event) {
    for (const fn of [...(this.listeners.get(event.type) || [])]) {
      fn(event);
      if (event.stopped) break;
    }
    return !event.defaultPrevented;
  }
}
class Element extends Target {
  constructor() {
    super();
    this.textContent = ''; this.value = ''; this.checked = false; this.disabled = false;
    this.hidden = false; this.dataset = {}; this.style = {}; this.attributes = new Map();
    const classes = new Set();
    this.classList = {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      toggle: (name, force) => {
        if (force === true) { classes.add(name); return true; }
        if (force === false) { classes.delete(name); return false; }
        if (classes.has(name)) { classes.delete(name); return false; }
        classes.add(name); return true;
      },
      contains: name => classes.has(name)
    };
  }
  setAttribute(k, v) { this.attributes.set(k, v); }
  removeAttribute(k) { this.attributes.delete(k); }
  contains(other) { return this === other; }
  closest() { return null; }
  focus() {}
}
class VideoElement extends Element {
  constructor() {
    super();
    this.currentTime = 0;
    this.duration = 120;
    this.readyState = 4;
    this.paused = true;
    this.ended = false;
    this.src = '';
    this.preload = 'auto';
    this.playsInline = true;
    this.controls = false;
    this.loop = false;
  }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  load() {}
}
function harness(stored = new Map(), options = {}) {
  let now = 0, nextRaf = 0, blocked = false;
  const rafs = new Map();
  const window = new Target();
  const document = new Target();
  document.visibilityState = 'visible';
  document.querySelector = () => new Element();
  const dom = Object.fromEntries([
    'startupOverlay', 'startupLoadingStage', 'startupNoticeHint', 'startupNoticeStage',
    'startupFullscreenStage', 'startupFullscreenHint', 'startupFullscreenImage', 'startupIOSAudioStage',
    'startupStoryStage', 'startupStoryText', 'startupStoryScroll', 'startupStoryHint', 'startupStoryError',
    'startupProfileForm', 'startupProfileControls', 'startupNameStage', 'startupNameInput', 'startupNameConfirmButton', 'startupGenderMale',
    'startupGenderFemale', 'startupProfileError', 'startupPresentStage', 'menuPlayButton', 'startupStoryVideoLayer'
  ].map(k => [k, new Element()]));
  dom.startupStoryVideo = new VideoElement();
  dom.startupProfileForm.reset = () => {
    dom.startupNameInput.value = ''; dom.startupGenderMale.checked = dom.startupGenderFemale.checked = false;
  };
  const runtime = Object.assign(window, {
    window, document, dom, console: { warn() {}, error() {}, log() {} },
    performance: { now: () => now },
    CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options?.detail; } },
    localStorage: {
      getItem: key => stored.get(key) ?? null,
      setItem: (key, value) => { if (blocked) throw new Error('Storage denied'); stored.set(key, value); },
      removeItem: key => { if (blocked) throw new Error('Storage denied'); stored.delete(key); }
    },
    requestAnimationFrame: fn => { rafs.set(++nextRaf, fn); return nextRaf; },
    cancelAnimationFrame: id => rafs.delete(id),
    ensureAudioReady: () => Promise.resolve(),
    shouldShowIOSAudioNotice: () => false, markIOSAudioNoticeSeen() {},
    mobileLike: false, mobileSessionStarted: false, startupConfig: options.video ? {
      presentationSeconds: 0,
      storyVideo: {
        enabled: true, video: 'assets/audio/intro.mp4', cueToleranceSeconds: 0.04,
        pausePoints: options.pausePoints || { 'test.frame': 3 }
      }
    } : { presentationSeconds: 0 },
    playMenuMusic() {}, wait: () => Promise.resolve(),
    keys: new Set(), clearMobilePointers() {}, syncMobileGate() {}, syncMobileRuntimeUi() {},
    setStartupStage: stage => { dom.startupOverlay.dataset.stage = stage; }
  });
  const ctx = vm.createContext(runtime);
  vm.runInContext(read('progression.js'), ctx);
  runtime.progression = runtime.PUNCHHUB_PROGRESS;
  runtime.sanitizePlayerNameInput = runtime.progression.sanitizePlayerName;
  vm.runInContext(read('src/boxing/155-startup-story-data.js'), ctx);
  vm.runInContext(read('src/boxing/157-startup-story-flow.js'), ctx);
  vm.runInContext(read('src/boxing/160-loading-and-startup.js'), ctx);
  const tick = (ms = 0) => {
    if (!dom.startupStoryVideo.paused && ms > 0) {
      dom.startupStoryVideo.currentTime = Math.min(
        dom.startupStoryVideo.duration,
        dom.startupStoryVideo.currentTime + ms / 1000
      );
      dom.startupStoryVideo.ended = dom.startupStoryVideo.currentTime >= dom.startupStoryVideo.duration;
    }
    now += ms;
    const pending = [...rafs]; rafs.clear();
    for (const [, fn] of pending) fn(now);
  };
  const fire = (target, type, fields = {}) => {
    const event = {
      type, timeStamp: now, key: 'Enter', code: 'Enter', repeat: false, isComposing: false,
      target: dom.startupOverlay, button: 0, isPrimary: true, pointerId: 1,
      clientX: 20, clientY: 20, detail: 1,
      preventDefault() { this.defaultPrevented = true; },
      stopImmediatePropagation() { this.stopped = true; }, ...fields
    };
    target.dispatchEvent(event);
    return event;
  };
  const key = (repeat = false, fields = {}) => fire(window, 'keydown', { repeat, ...fields });
  const release = () => fire(window, 'keyup');
  const press = () => { key(); release(); };
  const click = () => {
    fire(dom.startupOverlay, 'pointerdown');
    fire(dom.startupOverlay, 'click');
  };
  const gate = (minMs = 3000, autoAdvance = false) => {
    const promise = vm.runInContext(`waitForStartupAdvance({id:'test.frame',cue:dom.startupStoryHint,minMs:${minMs},autoAdvance:${autoAdvance}})`, ctx);
    tick(); return promise;
  };
  return { runtime, ctx, dom, stored, tick, fire, key, release, press, click, gate,
    get now() { return now; }, blockStorage: value => { blocked = value; },
    state: () => plain(runtime.PUNCHHUB_STARTUP.getState()) };
}

test('v1 legacy storage is ignored; only complete new identities can be created', () => {
  const legacy = JSON.stringify({ version: 5, profile: { name: 'Old' }, record: { wins: 99 } });
  const h = harness(new Map([['streamhub:punchhub:progress:v1', legacy]]));
  const p = h.runtime.progression;
  assert.equal(p.getPlayerName(), ''); assert.equal(p.snapshot().record.wins, 0);
  assert.equal(p.createProfile({ name: ' ', gender: 'male' }), false);
  assert.equal(p.createProfile({ name: 'Ana', gender: 'other' }), false);
  assert.equal(p.createProfile({ name: '  Ana  2 ', gender: 'female' }), true);
  assert.deepEqual(plain(p.getProfile()), { name: 'Ana 2', gender: 'female', protagonistId: 'main-female' });
  assert.equal(p.setPlayerName('Different'), false);
  assert.equal(p.createProfile({ name: 'Other', gender: 'male' }), false);
  assert.equal(h.stored.get('streamhub:punchhub:progress:v1'), legacy);
});

test('profile + intro + actual fight counters survive serialization and reload', () => {
  const h = harness(); const p = h.runtime.progression;
  p.createProfile({ name: 'Mateo', gender: 'male' });
  assert.equal(p.snapshot().intro.completed, false);
  assert.equal(p.markIntroCompleted('opening-v1'), true);
  p.recordFightStart('faceless'); p.addFightTime(2700);
  p.recordFight({ fighterId: 'faceless', outcome: 'ko_win', koMs: 2700, perfectWin: true });
  const again = harness(h.stored).runtime.progression.snapshot();
  assert.equal(again.profile.protagonistId, 'main-male');
  assert.deepEqual(plain(again.intro), { revision: 'opening-v1', completed: true });
  assert.equal(again.record.wins, 1); assert.equal(again.totalFightMs, 2700); assert.equal(again.fighters.faceless.fights, 1);
});

test('old, future, partial and inconsistent imported saves are rejected atomically', () => {
  const p = harness().runtime.progression;
  p.createProfile({ name: 'Current', gender: 'male' });
  const old = p.exportSaveText();
  for (const bad of [ {}, { version: 5 }, { ...JSON.parse(old), version: 7 },
    { ...JSON.parse(old), profile: { name: 'No gender' } },
    { ...JSON.parse(old), profile: { name: 'X', gender: 'female', protagonistId: 'main-male' } },
    { ...JSON.parse(old), intro: { completed: true, revision: null } } ]) {
    assert.throws(() => p.importSave(bad));
    assert.equal(p.exportSaveText(), old);
  }
  const fresh = harness().runtime.progression;
  fresh.createProfile({ name: 'Imported', gender: 'female' });
  p.importSave(fresh.exportSaveText());
  assert.equal(p.getProfile().gender, 'female'); assert.equal(p.getPlayerName(), 'Imported');
});

test('storage failures cannot claim a saved identity or overwrite imported progress', () => {
  const h = harness(), p = h.runtime.progression;
  h.blockStorage(true);
  assert.equal(p.createProfile({ name: 'Retry', gender: 'female' }), false);
  assert.equal(p.hasProfile(), false); assert.ok(p.getStorageError());
  h.blockStorage(false); assert.equal(p.createProfile({ name: 'Retry', gender: 'female' }), true);
  const previous = p.exportSaveText(); h.blockStorage(true);
  const incoming = JSON.parse(previous); incoming.profile.name = 'Other';
  assert.throws(() => p.importSave(incoming));
  assert.equal(p.exportSaveText(), previous);
  assert.equal(p.markIntroCompleted('opening-v1'), false);
  assert.equal(p.snapshot().intro.completed, false);
});

test('reset clears the new identity/intro/stats without touching a legacy namespace', () => {
  const h = harness(new Map([['streamhub:punchhub:progress:v1', 'legacy']]));
  const p = h.runtime.progression;
  p.createProfile({ name: 'A', gender: 'male' }); p.markIntroCompleted('opening-v1');
  p.resetSave(); assert.equal(p.hasProfile(), false); assert.equal(p.snapshot().intro.completed, false);
  assert.equal(h.stored.has(p.storageKey), false);
  assert.equal(h.stored.get('streamhub:punchhub:progress:v1'), 'legacy');
});

test('story keeps the Word source except the requested post-name ellipsis removal', () => {
  const frames = harness().runtime.PUNCHHUB_STARTUP.frames;
  const expected = JSON.parse(read('tools/phase1-text-source.json'));
  assert.equal(frames.length, 38);
  assert.equal(new Set(frames.map(f => f.id)).size, frames.length);
  assert.equal(frames.some(f => f.id === 'opening.identity-wait'), false);
  for (const row of expected.rows) {
    for (const gender of ['male', 'female']) {
      let text = frames.filter(f => f.sourceRow === row.row).map(f => f.variants ? f.variants[gender] : f.text).join('');
      if (row.row === 6) {
        text = text.replace('¿Cuál es tu nombre?\n\n{Nombre}...', '¿Cuál es tu nombre?\n\n...\n\n{Nombre}...');
      }
      assert.equal(crypto.createHash('sha256').update(text).digest('hex'), row[gender], `Word row ${row.row}, ${gender}`);
    }
  }
  assert.deepEqual(plain(frames.filter(f => f.minMs === 5000).map(f => f.id)), [
    'opening.a-while', 'opening.a-while-only', 'opening.dream'
  ]);
  assert.ok(frames.filter(f => f.minMs !== 5000).every(f => f.minMs === 3000));
  assert.ok(frames.every(f => {
    const values = f.variants ? Object.values(f.variants) : [f.text];
    return values.every(text => text.split('\n\n').filter(Boolean).length <= 3);
  }));
  assert.deepEqual(plain(frames.filter(f => f.requiresProfile).map(f => f.id)), ['opening.identity-name']);
  assert.deepEqual(plain(frames.filter(f => f.text?.trim() === '...').map(f => f.id)), [
    'opening.identity-pause', 'opening.destinations-pause', 'opening.possibility-pause'
  ]);
});

test('ellipsis-only frames plus the requested explicit screens auto-advance; other inline ellipses remain manual', () => {
  const h = harness();
  const frames = h.runtime.PUNCHHUB_STARTUP.frames;
  const byId = id => frames.find(frame => frame.id === id);
  const autoMs = frame => {
    const text = frame.variants ? frame.variants.male : frame.text;
    return vm.runInContext(`startupAutoAdvanceMs(PUNCHHUB_STARTUP.frames.find(f => f.id === ${JSON.stringify(frame.id)}), ${JSON.stringify(text)})`, h.ctx);
  };
  assert.deepEqual(plain(frames.filter(f => (f.text || '').trim() === '...').map(f => f.id)), [
    'opening.identity-pause', 'opening.destinations-pause', 'opening.possibility-pause'
  ]);
  for (const id of [
    'opening.identity-pause', 'opening.destinations-pause', 'opening.possibility-pause',
    'opening.time-someday-echo', 'opening.time-yet', 'opening.fragility-reminder'
  ]) assert.equal(autoMs(byId(id)), 3000, id);
  for (const id of [
    'opening.lost-trail', 'opening.different-path', 'opening.identity-name', 'opening.time',
    'opening.possibility-thought'
  ]) assert.equal(autoMs(byId(id)), 0, id);
  for (const id of ['opening.a-while', 'opening.a-while-only', 'opening.dream']) {
    assert.equal(autoMs(byId(id)), 5000, id);
  }
});

test('startup markup removes countdown/copy/continue controls and keeps only the animated cues', () => {
  const html = read('index.html');
  for (const removed of [
    'LEE EL TEXTO', 'ENTER, ESPACIO O CLIC PARA CONTINUAR',
    'Puedes usar F11 o el botón de pantalla completa. No es obligatorio para continuar.',
    'id="startupFullscreenRequestButton"', 'id="startupFullscreenOkButton"',
    'id="startupStoryContinueButton"', 'id="startupOkButton"',
    'TU IDENTIDAD', 'LETRAS, NÚMEROS Y ESPACIOS · MÁX. 25', 'Elige tu personaje',
    'Esta identidad quedará guardada. Para cambiarla, elimina la partida desde Estadísticas.',
    'CONFIRMA PARA CONTINUAR', '> Hombre<', '> Mujer<'
  ]) assert.equal(html.includes(removed), false, removed);
  assert.equal((html.match(/startup-advance-cue/g) || []).length, 3);
  assert.match(html, /aria-label="Hombre"/);
  assert.match(html, /aria-label="Mujer"/);
});

test('AI notice has no minimum wait but still requires a fresh input', async () => {
  const h = harness(); let done = false; h.gate(0).then(() => { done = true; });
  assert.equal(done, false);
  h.press(); await settle(); assert.equal(done, false); // no first render yet
  h.tick(); h.press(); await settle(); assert.equal(done, false); // fading out
  h.tick(750); await settle(); assert.equal(done, true);
});

test('2999 ms is blocked; 3000 ms opens the gate but never advances automatically', async () => {
  const h = harness(); let done = false; h.gate().then(() => { done = true; });
  h.tick(2999); h.press(); await settle(); assert.equal(done, false);
  h.tick(1); await settle(); assert.equal(h.state().frame.ready, true); assert.equal(done, false);
  h.tick(600000); await settle(); assert.equal(done, false);
  h.press(); await settle(); assert.equal(done, false);
  h.tick(750); await settle(); assert.equal(done, true);
});

test('automatic frames never show the arrow, ignore input and finish at their deadline', async () => {
  const h = harness(); let done = false; h.gate(3000, true).then(() => { done = true; });
  assert.equal(h.dom.startupStoryHint.hidden, true);
  h.tick(2249); h.press(); await settle(); assert.equal(done, false);
  assert.equal(h.dom.startupStoryStage.classList.contains('is-fading-out'), false);
  h.tick(1); await settle();
  assert.equal(h.dom.startupStoryStage.classList.contains('is-fading-out'), true);
  assert.equal(h.dom.startupStoryHint.hidden, true);
  h.tick(749); await settle(); assert.equal(done, false);
  h.tick(1); await settle(); assert.equal(done, true);
  assert.equal(h.dom.startupStoryHint.hidden, true);
});

test('early held keys and repeat keydown events never become a queued advance', async () => {
  const h = harness(); let done = false; h.gate().then(() => { done = true; });
  h.tick(1000); h.key(); h.tick(2500); h.key(true); h.key(false);
  await settle(); assert.equal(done, false);
  h.release(); h.press(); h.tick(750); await settle(); assert.equal(done, true);
});

test('a pointer held before the limit is rejected on release; a fresh click works', async () => {
  const h = harness(); let done = false; h.gate().then(() => { done = true; });
  h.tick(1000); h.fire(h.dom.startupOverlay, 'pointerdown'); h.tick(2500);
  h.fire(h.dom.startupOverlay, 'click'); await settle(); assert.equal(done, false);
  h.click(); h.tick(750); await settle(); assert.equal(done, true);
});

test('cancelled pointers, dragging, double-clicks, stale events and IME do not skip', async () => {
  const h = harness(); let done = false; h.gate().then(() => { done = true; }); h.tick(3500);
  h.fire(h.dom.startupOverlay, 'pointerdown'); h.fire(h.dom.startupOverlay, 'pointercancel'); h.fire(h.dom.startupOverlay, 'click');
  h.fire(h.dom.startupOverlay, 'pointerdown'); h.fire(h.dom.startupOverlay, 'click', { clientX: 100 });
  h.fire(h.dom.startupOverlay, 'pointerdown'); h.fire(h.dom.startupOverlay, 'click', { detail: 2 });
  h.key(false, { timeStamp: 1000 }); h.release(); h.key(false, { isComposing: true });
  await settle(); assert.equal(done, false);
  h.press(); h.tick(750); await settle(); assert.equal(done, true);
});

test('time hidden in another tab does not count toward the three visible seconds', async () => {
  const h = harness(); let done = false; h.gate().then(() => { done = true; }); h.tick(1000);
  h.runtime.document.visibilityState = 'hidden'; h.fire(h.runtime.document, 'visibilitychange');
  h.tick(60000); h.press(); await settle(); assert.equal(done, false);
  h.runtime.document.visibilityState = 'visible'; h.fire(h.runtime.document, 'visibilitychange'); h.tick();
  h.tick(1999); h.press(); await settle(); assert.equal(done, false);
  h.tick(1); h.press(); h.tick(750); await settle(); assert.equal(done, true);
});

for (const gender of ['male', 'female']) {
  test(`full ${gender} opening: delayed profile controls, exact branch, fades and last-frame persistence`, async () => {
    const h = harness(); let done = false;
    const seen = [];
    h.runtime.addEventListener('punchhub:startup-frame', event => seen.push(event.detail.id));
    const promise = vm.runInContext('runStartupStory()', h.ctx).then(() => { done = true; });
    h.tick();
    const frames = [...h.runtime.PUNCHHUB_STARTUP.frames];
    for (const frame of frames) {
      if (frame.id === 'opening.identity-ask') {
        assert.equal(h.state().frame.id, 'opening.identity-ask');
        assert.equal(h.state().frame.kind, 'profile');
        assert.equal(h.dom.startupProfileControls.classList.contains('is-visible'), false);
        h.tick(2999);
        assert.equal(h.dom.startupProfileControls.classList.contains('is-visible'), false);
        h.tick(1); await settle();
        assert.equal(h.state().frame.ready, true);
        assert.equal(h.dom.startupProfileControls.classList.contains('is-visible'), true);
        assert.equal(h.dom.startupNameInput.disabled, false);
        h.press(); await settle();
        assert.equal(h.state().frame.id, 'opening.identity-ask');
        assert.equal(h.dom.startupProfileError.textContent, 'Escribe tu nombre.');
        h.dom.startupNameInput.value = 'Alex'; h.press(); await settle();
        assert.equal(h.dom.startupProfileError.textContent, 'Elige un personaje.');
        h.dom[gender === 'male' ? 'startupGenderMale' : 'startupGenderFemale'].checked = true;
        h.press(); h.tick(750); await settle(); h.tick();
        continue;
      }
      assert.equal(h.state().frame.id, frame.id);
      const text = (frame.variants ? frame.variants[gender] : frame.text).replaceAll('{Nombre}', 'Alex');
      assert.equal(h.dom.startupStoryText.textContent, text);
      assert.equal(h.runtime.progression.snapshot().intro.completed, false);
      const normalized = text.trim();
      const autoMs = Number(frame.autoAdvanceMs) || (normalized === '...' || normalized === '…' ? 3000 : 0);
      if (autoMs) {
        assert.equal(h.dom.startupStoryHint.hidden, true);
        h.tick(autoMs - 1); h.press(); await settle();
        assert.equal(h.state().frame.id, frame.id);
        h.tick(1); await settle(); h.tick();
      } else {
        h.tick(frame.minMs); h.press(); h.tick(750); await settle(); h.tick();
      }
    }
    await promise; assert.equal(done, true);
    assert.equal(h.runtime.progression.snapshot().intro.completed, true);
    assert.equal(h.runtime.progression.getProfile().gender, gender);
    assert.equal(seen.length, frames.length);
    assert.equal(vm.runInContext('shouldSkipStartupStory()', h.ctx), true);
  });
}

test('phase-2 config maps every stable story ID to an increasing intro.mp4 pause point', () => {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(read('asset-config.js'), ctx);
  const cfg = ctx.window.STREAMHUB_BOXING_CONFIG.startup.storyVideo;
  const frames = harness().runtime.PUNCHHUB_STARTUP.frames;
  assert.equal(cfg.video, 'assets/audio/intro.mp4');
  assert.equal(cfg.enabled, true);
  const points = frames.map(frame => cfg.pausePoints[frame.id]);
  assert.ok(points.every(Number.isFinite));
  assert.equal(points.length, frames.length);
  for (let i = 1; i < points.length; i++) assert.ok(points[i] > points[i - 1], frames[i].id);
  assert.equal(points.at(-1), 120);
});

test('profile controls reveal after three visible seconds even while its video cue is still pending', async () => {
  const h = harness(new Map(), { video: true, pausePoints: { 'opening.identity-ask': 5 } });
  let done = false;
  vm.runInContext('waitForStartupProfile()', h.ctx).then(() => { done = true; });
  h.tick();
  assert.equal(h.dom.startupProfileControls.classList.contains('is-visible'), false);
  h.tick(2999); await settle();
  assert.equal(h.dom.startupProfileControls.classList.contains('is-visible'), false);
  h.tick(1); await settle();
  assert.equal(h.dom.startupProfileControls.classList.contains('is-visible'), true);
  assert.equal(h.state().frame.textMinimumReached, true);
  assert.equal(h.state().frame.videoReady, false);
  assert.equal(h.state().frame.ready, false);
  assert.equal(h.dom.startupNameConfirmButton.disabled, true);
  h.tick(2000); await settle();
  assert.equal(h.state().frame.videoReady, true);
  assert.equal(h.state().frame.ready, true);
  h.dom.startupNameInput.value = 'Alex';
  h.dom.startupGenderMale.checked = true;
  h.press(); h.tick(750); await settle();
  assert.equal(done, true);
});

test('phase-2 manual advance waits for both the text minimum and the video cue', async () => {
  const h = harness(new Map(), { video: true, pausePoints: { 'test.frame': 4 } });
  let done = false; h.gate(3000, false).then(() => { done = true; });
  h.tick(3000); await settle();
  assert.equal(h.state().frame.ready, false);
  assert.equal(h.runtime.PUNCHHUB_STARTUP.getVideoState().cueReached, false);
  assert.equal(h.dom.startupStoryHint.hidden, true);
  h.press(); await settle(); assert.equal(done, false);
  h.tick(1000); await settle();
  assert.equal(h.state().frame.ready, true);
  assert.equal(h.runtime.PUNCHHUB_STARTUP.getVideoState().cueReached, true);
  assert.equal(h.dom.startupStoryHint.hidden, false);
  h.press(); h.tick(750); await settle(); assert.equal(done, true);
});

test('phase-2 video may reach its cue early but cannot shorten the three-second text minimum', async () => {
  const h = harness(new Map(), { video: true, pausePoints: { 'test.frame': 2 } });
  let done = false; h.gate(3000, false).then(() => { done = true; });
  h.tick(2000); await settle();
  assert.equal(h.runtime.PUNCHHUB_STARTUP.getVideoState().cueReached, true);
  assert.equal(h.state().frame.ready, false);
  h.press(); await settle(); assert.equal(done, false);
  h.tick(1000); await settle();
  assert.equal(h.state().frame.ready, true);
  h.press(); h.tick(750); await settle(); assert.equal(done, true);
});

test('phase-2 automatic frame remains arrowless and extends only when its configured video cue is later', async () => {
  const h = harness(new Map(), { video: true, pausePoints: { 'test.frame': 4 } });
  let done = false; h.gate(3000, true).then(() => { done = true; });
  h.tick(3000); await settle();
  assert.equal(done, false);
  assert.equal(h.dom.startupStoryHint.hidden, true);
  h.tick(950); await settle(); assert.equal(done, false);
  h.tick(10); await settle(); assert.equal(done, true);
  assert.equal(h.dom.startupStoryHint.hidden, true);
});

test('F11 and navigation keys are not mistaken for an advance key', async () => {
  const h = harness(); let done = false; h.gate().then(() => { done = true; }); h.tick(3000);
  h.key(false, { key: 'F11', code: 'F11' }); h.release();
  h.key(false, { key: 'ArrowDown', code: 'ArrowDown' }); h.release();
  await settle(); assert.equal(done, false);
  h.press(); h.tick(750); await settle(); assert.equal(done, true);
});

test('new frames have a new timer and dispose the previous input listeners', async () => {
  const h = harness(); h.gate(); h.tick(3000); h.press(); h.tick(750); await settle();
  assert.equal(h.runtime.listeners.get('keydown').size, 0);
  let done = false; h.gate().then(() => { done = true; });
  h.key(true); h.tick(3000); h.key(true); await settle(); assert.equal(done, false);
  h.release(); h.press(); h.tick(750); await settle(); assert.equal(done, true);
  assert.equal(h.dom.startupOverlay.listeners.get('click').size, 0);
});

test('a denied delete keeps both the active and persisted profile intact', () => {
  const h = harness(), p = h.runtime.progression;
  p.createProfile({ name: 'Keep', gender: 'male' }); const before = p.exportSaveText();
  h.blockStorage(true); assert.equal(p.resetSave(), false);
  assert.equal(p.exportSaveText(), before); assert.equal(p.getPlayerName(), 'Keep');
  h.blockStorage(false); p.resetSave(); assert.equal(p.hasProfile(), false);
});

test('any saved name makes the real startup sequence go fullscreen -> PRESENTA without story', async () => {
  const first = harness();
  assert.equal(vm.runInContext('shouldSkipStartupStory()', first.ctx), false);
  assert.equal(first.runtime.progression.createProfile({ name: 'Resume', gender: 'female' }), true);
  assert.equal(first.runtime.progression.snapshot().intro.completed, false);

  const h = harness(first.stored);
  const seen = [];
  h.runtime.addEventListener('punchhub:startup-frame', event => seen.push(event.detail.id));
  let done = false;
  vm.runInContext('runStartupSequence()', h.ctx).then(() => { done = true; });
  h.tick();
  assert.equal(h.state().frame.id, 'notice.ai');
  h.press(); h.tick(750); await settle(); h.tick();
  assert.equal(h.state().frame.id, 'notice.fullscreen');
  h.tick(3000); h.press(); h.tick(750); await settle(); h.tick(); await settle();
  assert.equal(done, true);
  assert.deepEqual(seen, ['notice.ai', 'notice.fullscreen', 'presentation', 'menu.home']);
  assert.equal(seen.some(id => id.startsWith('opening.')), false);
  assert.equal(h.runtime.progression.snapshot().intro.completed, false);
});

let failures = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log(`PASS  ${name}`); }
  catch (error) { failures++; console.error(`FAIL  ${name}\n${error.stack}`); }
}
console.log(`\n${tests.length - failures}/${tests.length} startup/phase-2 tests passed.`);
if (failures) process.exitCode = 1;
