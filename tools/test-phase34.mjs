import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

const context = { window: {} };
vm.createContext(context);
vm.runInContext(read('asset-config.js'), context);
const config = context.window.STREAMHUB_BOXING_CONFIG;

const results = [];
async function test(name, fn) {
  try { await fn(); results.push([true, name]); console.log(`PASS  ${name}`); }
  catch (error) { results.push([false, name]); console.error(`FAIL  ${name}\n${error.stack || error}`); }
}

function listFilesRecursive(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFilesRecursive(full) : [full];
  });
}

const playerPngFiles = listFilesRecursive(path.join(ROOT, 'assets', 'sprites', 'player'))
  .filter((file) => file.toLowerCase().endsWith('.png'));
const PLAYER_ASSETS_PRESENT = playerPngFiles.length > 0;
if (!PLAYER_ASSETS_PRESENT) {
  console.log('INFO  Player PNG assets are intentionally stripped from this source ZIP; physical PNG/dimension checks are skipped.');
}

function pngSize(rel) {
  const b = fs.readFileSync(path.join(ROOT, rel));
  assert.equal(b.toString('ascii', 1, 4), 'PNG');
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

function staticManifestPaths(profile, manifest) {
  const base = path.posix.dirname(profile.manifest);
  const sprites = Object.values(manifest.sprites || {}).flatMap((v) => Array.isArray(v) ? v : []);
  return sprites.map((rel) => path.posix.join(base, typeof rel === 'string' ? rel : (rel.src || rel.path || '')));
}

function assertSafeRelativePath(rel, label) {
  assert.equal(typeof rel, 'string', label);
  assert.ok(rel.length > 0, label);
  assert.ok(!rel.startsWith('/'), `${label}: must stay relative`);
  assert.ok(!rel.includes('..'), `${label}: no parent traversal`);
}

await test('male/female protagonist IDs point to definitive player routes', () => {
  const p = config.playerProtagonists;
  assert.equal(p['main-male'].manifest, 'assets/sprites/player/main-male/manifest.json');
  assert.equal(p['main-female'].manifest, 'assets/sprites/player/main-female/manifest.json');
  for (const id of ['main-male', 'main-female']) {
    assert.ok(exists(p[id].manifest), p[id].manifest);
    for (const portrait of Object.values(p[id].portraits)) {
      assertSafeRelativePath(portrait, `${id}:portrait`);
      if (PLAYER_ASSETS_PRESENT) assert.ok(exists(portrait), portrait);
    }
  }
});

await test('both manifests expose every gameplay state plus front-idle', () => {
  const requiredArrays = ['idle','attackLight','attackHeavy','block','blockHit','dodgeLeft','dodgeRight','hit','moveLeft','moveRight','lose','victory'];
  for (const id of ['main-male','main-female']) {
    const profile = config.playerProtagonists[id];
    const manifest = JSON.parse(read(profile.manifest));
    assert.equal(manifest.id, id);
    for (const key of requiredArrays) assert.ok(Array.isArray(manifest.sprites[key]) && manifest.sprites[key].length, `${id}:${key}`);
    const front = manifest.sprites.frontIdle;
    assert.equal(front?.directory, id === 'main-male' ? '../../main-male/front-idle' : '../../main-female/front-idle', `${id}:frontIdle directory`);
    assert.equal(front?.discoverFrames, true, `${id}:frontIdle discovery`);
    assert.equal(front?.start, 1, `${id}:frontIdle start`);
    assert.equal(front?.pad, 2, `${id}:frontIdle pad`);
    assert.equal(front?.extension, '.png', `${id}:frontIdle extension`);
    assert.ok(Number(front?.maxFrames) >= 1, `${id}:frontIdle maxFrames`);
    for (const file of staticManifestPaths(profile, manifest)) {
      assertSafeRelativePath(file, `${id}:sprite`);
      if (PLAYER_ASSETS_PRESENT) assert.ok(exists(file), file);
    }
  }
});

await test('male belt shoulder 01 and 02 are independent sequences', () => {
  const male = JSON.parse(read(config.playerProtagonists['main-male'].manifest));
  assert.equal(male.sprites.beltShoulder, undefined);
  assert.deepEqual(male.statisticsChampionAnimations, ['beltVictoryRaise','beltShoulder01','beltShoulder02']);
  assert.equal(male.sprites.beltShoulder01.length, 4);
  assert.equal(male.sprites.beltShoulder02.length, 4);
  for (const rel of male.sprites.beltShoulder01) assert.ok(rel.startsWith('belt-shoulder/01/'), rel);
  for (const rel of male.sprites.beltShoulder02) assert.ok(rel.startsWith('belt-shoulder/02/'), rel);
  assert.equal(new Set([...male.sprites.beltShoulder01, ...male.sprites.beltShoulder02]).size, 8);
});

await test('female champion celebrations remain four independent sequences', () => {
  const female = JSON.parse(read(config.playerProtagonists['main-female'].manifest));
  assert.deepEqual(female.statisticsChampionAnimations, ['beltVictoryRaise','beltIdle','beltShoulderIdle','beltShoulderRise']);
  for (const key of female.statisticsChampionAnimations) assert.ok(Array.isArray(female.sprites[key]) && female.sprites[key].length, key);
});

await test('protagonist manifests declare the definitive LOOP/RANDOM/SEQUENCE modes', () => {
  const common = {
    idle:'loop', frontIdle:'loop', moveLeft:'loop', moveRight:'loop',
    attackLight:'random', attackHeavy:'random', block:'sequence', blockHit:'random',
    dodgeLeft:'sequence', dodgeRight:'sequence', hit:'random', lose:'sequence', victory:'sequence',
    beltVictoryRaise:'sequence'
  };
  for (const id of ['main-male','main-female']) {
    const manifest = JSON.parse(read(config.playerProtagonists[id].manifest));
    for (const [key, mode] of Object.entries(common)) assert.equal(manifest.animationModes?.[key], mode, `${id}:${key}`);
    for (const beltKey of manifest.statisticsChampionAnimations) assert.equal(manifest.animationModes?.[beltKey], 'sequence', `${id}:${beltKey}`);
  }
});

await test('random player animations choose once and keep the selected frame', () => {
  const combat = read('src/boxing/120-player-and-opponent-combat.js');
  const render = read('src/boxing/140-render-and-loop.js');
  assert.ok(combat.includes("playerProtagonistRandomFrameIndex(isLeft ? 'attackLight' : 'attackHeavy')"));
  assert.ok(combat.includes("playerProtagonistRandomFrameIndex('blockHit')"));
  assert.ok(combat.includes("playerProtagonistRandomFrameIndex('hit')"));
  assert.ok(render.includes("playerAnimationFrame('attackLight', sprites.attackLight, { randomIndex: p.action.spriteVariant })"));
  assert.ok(render.includes("playerAnimationFrame('attackHeavy', sprites.attackHeavy, { randomIndex: p.action.spriteVariant })"));
  assert.ok(render.includes("playerAnimationFrame('blockHit', sprites.blockHit, { randomIndex: p.hitVariant })"));
  assert.ok(render.includes("playerAnimationFrame('hit', sprites.hit, { randomIndex: p.hitVariant })"));
  assert.ok(!render.includes('playerActionAnimationFrame'));
});

await test('sequence player animations clamp to final frame instead of looping', () => {
  const render = read('src/boxing/140-render-and-loop.js');
  const stats = read('src/boxing/080-medals-stats-and-trainer-card.js');
  assert.ok(render.includes('Math.min(valid.length - 1, Math.floor(elapsed * rate))'));
  assert.ok(render.includes("playerAnimationFrame('block', sprites.block"));
  assert.ok(render.includes("playerAnimationFrame('dodgeLeft', sprites.dodgeLeft"));
  assert.ok(render.includes("playerAnimationFrame('dodgeRight', sprites.dodgeRight"));
  assert.ok(render.includes("playerAnimationFrame('victory', sprites.victory"));
  assert.ok(render.includes("playerAnimationFrame('lose', sprites.lose"));
  assert.ok(stats.includes('if (index < frames.length - 1)'));
  assert.ok(stats.includes('statisticsPreviewTimer = 0'));
});

await test('pose normalization preserves natural frame-height differences', () => {
  const source = read('src/boxing/055-player-protagonist-assets.js');
  assert.ok(source.includes('(naturalHeight / referenceHeight) * sourceScale'));
  assert.ok(source.includes('heightRatio'));
  if (!PLAYER_ASSETS_PRESENT) return;
  for (const id of ['main-male','main-female']) {
    const profile = config.playerProtagonists[id];
    const manifest = JSON.parse(read(profile.manifest));
    const base = path.posix.dirname(profile.manifest);
    const idleHeights = manifest.sprites.idle.map((rel) => pngSize(path.posix.join(base, rel)).height).sort((a,b)=>a-b);
    const ref = idleHeights[Math.floor(idleHeights.length / 2)];
    const ratios = [];
    for (const [key, entries] of Object.entries(manifest.sprites)) {
      if (!Array.isArray(entries) || !entries.length) continue;
      const scale = Number(profile.renderScaleByCategory?.[key] ?? 1);
      for (const rel of entries) ratios.push({ key, ratio: pngSize(path.posix.join(base, rel)).height / ref * scale });
    }
    const idle = ratios.filter((x)=>x.key==='idle').map((x)=>x.ratio);
    const movement = ratios.filter((x)=>x.key==='moveLeft' || x.key==='moveRight').map((x)=>x.ratio);
    const lose = ratios.filter((x)=>x.key==='lose').map((x)=>x.ratio);
    assert.ok(Math.max(...idle) < 1.04 && Math.min(...idle) > 0.94, `${id}: idle normalization`);
    assert.ok(Math.max(...movement) < 1.08 && Math.min(...movement) > 0.92, `${id}: movement normalization`);
    assert.ok(Math.min(...lose) < 0.70, `${id}: kneeling/defeat frame remains shorter`);
  }
});

await test('combat renderer selects protagonist sprites for every required player state', () => {
  const source = read('src/boxing/140-render-and-loop.js');
  for (const key of ['sprites.idle','sprites.moveLeft','sprites.moveRight','sprites.dodgeLeft','sprites.dodgeRight','sprites.block','sprites.blockHit','sprites.hit','sprites.attackLight','sprites.attackHeavy','sprites.lose','sprites.victory']) {
    assert.ok(source.includes(key), key);
  }
  assert.ok(source.includes('playerProtagonistFrameTargetHeight(playerImg, playerHeight)'));
});

await test('front-idle and every belt family are preloaded through protagonist loader', () => {
  const protagonist = read('src/boxing/055-player-protagonist-assets.js');
  const startup = read('src/boxing/160-loading-and-startup.js');
  assert.ok(protagonist.includes("'idle', 'frontIdle', 'attackLight'"));
  assert.ok(protagonist.includes("'beltShoulder01', 'beltShoulder02'"));
  assert.ok(protagonist.includes('loadDiscoveredPlayerProtagonistFrames'));
  assert.ok(protagonist.includes('registerStartupAsset(path)'));
  assert.ok(protagonist.includes('markStartupAssetLoaded(path)'));
  assert.ok(startup.includes('playerProtagonistsForStartup()'));
  assert.ok(startup.includes('playerProtagonistAssetPaths'));
  assert.ok(startup.includes('loadPlayerProtagonistAssets'));
  assert.ok(startup.includes('await activatePlayerProtagonist'));
});

await test('Statistics uses front-idle before completion and one champion animation after completion', () => {
  const stats = read('src/boxing/080-medals-stats-and-trainer-card.js');
  assert.ok(!stats.includes('FIGHTERS.faceless'));
  assert.ok(stats.includes('playerProtagonistIsChampion()'));
  assert.ok(stats.includes('bundle?.sprites?.frontIdle'));
  assert.ok(stats.includes('statisticsChampionAnimationOptions'));
  assert.ok(stats.includes('bundle.manifest.statisticsChampionAnimations'));
  assert.ok(stats.includes('Math.floor(Math.random() * options.length)'));
  assert.ok(stats.includes('statisticsChampionSelection'));
  assert.ok(stats.includes('if (reroll || !selected)'));
  assert.ok(!stats.includes('...(sprites.beltShoulderRise || [])'));
  assert.ok(!stats.includes('...(sprites.beltVictoryRaise || [])'));
});

await test('Statistics rerolls only when entering/re-entering, not on in-screen refresh', () => {
  const stats = read('src/boxing/080-medals-stats-and-trainer-card.js');
  const menus = read('src/boxing/110-fight-lifecycle-and-menus.js');
  const bindings = read('src/boxing/170-init-and-bindings.js');
  assert.ok(menus.includes('startStatisticsPlayerPreview({ rerollChampion: true })'));
  assert.ok(menus.includes('resetStatisticsChampionSelection();'));
  assert.ok(stats.includes('startStatisticsPlayerPreview({ rerollChampion: true })'));
  assert.ok(!bindings.includes('if (statisticsIsOpen()) startStatisticsPlayerPreview'));
});

await test('profile persistence binds gender to protagonist and story completion to champion state', () => {
  const makeRuntime = (stored = new Map()) => {
    const listeners = new Map();
    const window = {
      addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(fn); },
      dispatchEvent() { return true; }
    };
    const localStorage = {
      getItem(key) { return stored.has(key) ? stored.get(key) : null; },
      setItem(key, value) { stored.set(key, String(value)); },
      removeItem(key) { stored.delete(key); }
    };
    const runtime = {
      window, localStorage,
      performance: { now: () => 0 },
      document: { visibilityState: 'visible', addEventListener() {} },
      CustomEvent: class CustomEvent { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } },
      console
    };
    window.window = window;
    vm.createContext(runtime);
    vm.runInContext(read('progression.js'), runtime);
    return { api: runtime.window.PUNCHHUB_PROGRESS, stored };
  };

  for (const [gender, protagonistId] of [['male','main-male'],['female','main-female']]) {
    const stored = new Map();
    const first = makeRuntime(stored);
    assert.equal(first.api.createProfile({ name: 'Alex', gender }), true);
    assert.equal(first.api.getProfile().protagonistId, protagonistId);
    assert.equal(first.api.isStoryEndingSeen(), false);
    first.api.markStoryEndingSeen();
    const second = makeRuntime(stored);
    assert.equal(second.api.getProfile().protagonistId, protagonistId);
    assert.equal(second.api.isStoryEndingSeen(), true);

    const exported = second.api.exportSaveText();
    const imported = makeRuntime(new Map());
    imported.api.importSave(exported);
    assert.equal(imported.api.getProfile().protagonistId, protagonistId);
    assert.equal(imported.api.getProfile().gender, gender);
    assert.equal(imported.api.isStoryEndingSeen(), true);
  }
});

await test('modular load order and cache key remain valid', () => {
  const html = read('index.html');
  const p050 = html.indexOf('050-assets-and-fighter-loading.js');
  const p055 = html.indexOf('055-player-protagonist-assets.js');
  const p060 = html.indexOf('060-audio-system.js');
  const p080 = html.indexOf('080-medals-stats-and-trainer-card.js');
  assert.ok(p050 >= 0 && p050 < p055 && p055 < p060 && p060 < p080);
  assert.ok(html.includes('phase34-stats-dynamic-champion-v4'));
});

await test('Statistics layout still reserves the established protagonist preview stage', () => {
  const css = read('styles.css');
  assert.ok(css.includes('.statistics-player-sprite.is-main-protagonist'));
  assert.ok(css.includes('height:min(88%,310px)'));
  if (!PLAYER_ASSETS_PRESENT) return;
  for (const id of ['main-male','main-female']) {
    const profile = config.playerProtagonists[id];
    const manifest = JSON.parse(read(profile.manifest));
    const base = path.posix.dirname(profile.manifest);
    const idleHeights = manifest.sprites.idle.map((rel)=>pngSize(path.posix.join(base,rel)).height).sort((a,b)=>a-b);
    const ref=idleHeights[Math.floor(idleHeights.length/2)];
    const beltKeys=manifest.statisticsChampionAnimations;
    const beltRatios=beltKeys.flatMap((key)=>(manifest.sprites[key]||[]).map((rel)=>pngSize(path.posix.join(base,rel)).height/ref*Number(profile.renderScaleByCategory?.[key]??1)));
    assert.ok(beltRatios.length);
    assert.ok(Math.max(...beltRatios) * 0.88 < 0.96, `${id}: champion preview remains within stage`);
  }
});

await test('compatibility bundle contains the same phase 3-4 hooks', () => {
  const bundle = read('boxing.js');
  for (const token of ['PLAYER_PROTAGONISTS','activatePlayerProtagonist','statisticsChampionFrames','statisticsChampionAnimationOptions','frontIdle','playerProtagonistFrameTargetHeight','phase 3-4']) {
    assert.ok(bundle.toLowerCase().includes(token.toLowerCase()), token);
  }
});

const passed = results.filter(([ok])=>ok).length;
console.log(`\n${passed}/${results.length} phase-3/4 tests passed.`);
if (passed !== results.length) process.exitCode = 1;
