import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const failures = [];
const ok = (cond, msg) => {
  if (cond) console.log(`OK    ${msg}`);
  else { console.error(`FAIL  ${msg}`); failures.push(msg); }
};

const badge = {
  hidden: true,
  textContent: '',
  offsetWidth: 100,
  classList: { add() {}, remove() {}, toggle() {} }
};
const runtime = {
  console,
  Math, Number, String, Boolean, Object,
  gameConfig: {
    playerCombo: {
      windowSeconds: 2.5,
      minimumVisibleCombo: 2,
      damageBonusPerStep: 0.01,
      maxDamageBonus: 0.10
    }
  },
  clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
  runMode: { type: 'quickplay' },
  tutorialIsActive: () => false,
  state: { phase: 'fighting', stats: { maxCombo: 0 } },
  dom: { comboBadge: badge }
};
vm.createContext(runtime);
vm.runInContext(read('src/boxing/045-player-combo-system.js'), runtime, { filename: '045-player-combo-system.js' });
const exec = (source) => vm.runInContext(source, runtime);

ok(exec('playerComboRegisterHit("left").count') === 1, 'primer J inicia x1');
ok(exec('playerComboRegisterHit("left").count') === 2, 'J-J activa cadena de J en x2');
ok(exec('playerComboSnapshot().pattern') === 'jab-chain', 'J-J fija patron jab-chain');
for (let i = 0; i < 30; i += 1) exec('playerComboRegisterHit("left")');
ok(exec('playerComboSnapshot().count') === 32, 'cadena J-J-J no tiene limite x12');
ok(Math.abs(exec('playerComboSnapshot().damageMultiplier') - 1.10) < 1e-9, 'bonus de dano sigue limitado a +10%');
const bestBeforeBreak = exec('playerComboSnapshot().maxCombo');
ok(exec('playerComboRegisterHit("right").count') === 0, 'K rompe por completo la cadena de J');
ok(exec('playerComboSnapshot().pattern') === null, 'tras romper cadena no queda patron activo');
ok(exec('playerComboSnapshot().maxCombo') === bestBeforeBreak, 'romper patron conserva max combo de la pelea');

exec('playerComboResetFight()');
ok(exec('playerComboRegisterHit("left").count') === 1, 'alternado: J inicia x1');
ok(exec('playerComboRegisterHit("right").count') === 2, 'alternado: J-K sube x2');
ok(exec('playerComboSnapshot().pattern') === 'alternating', 'J-K fija patron alternating');
ok(exec('playerComboRegisterHit("left").count') === 3, 'alternado: J-K-J sube x3');
ok(exec('playerComboRegisterHit("right").count') === 4, 'alternado: J-K-J-K sube x4');
ok(exec('playerComboRegisterHit("left").count') === 5, 'alternado: siguiente J sube x5');
ok(exec('playerComboRegisterHit("left").count') === 0, 'alternado: J-J rompe por completo el combo');
ok(exec('playerComboRegisterHit("left").count') === 1, 'tras ruptura, el siguiente J inicia una nueva cadena');
ok(exec('playerComboRegisterHit("left").count') === 2, 'un segundo J activa la nueva cadena J-J');
ok(exec('playerComboSnapshot().pattern') === 'jab-chain', 'nueva cadena adopta patron jab-chain');

exec('playerComboResetFight(); playerComboRegisterHit("left"); updatePlayerCombo(2.49)');
ok(exec('playerComboSnapshot().count') === 1, 'la cadena sigue viva antes de 2.5 s');
exec('updatePlayerCombo(0.02)');
ok(exec('playerComboSnapshot().count') === 0, 'la ventana de 2.5 s expira correctamente');

exec('playerComboResetFight(); runMode.type = "tutorial"; playerComboRegisterHit("left")');
ok(exec('playerComboSnapshot().count') === 0, 'tutorial no registra combos');
ok(exec('playerComboSnapshot().damageMultiplier') === 1, 'tutorial nunca recibe bonus de dano');
exec('runMode.type = "quickplay"');

const combat = read('src/boxing/120-player-and-opponent-combat.js');
const lifecycle = read('src/boxing/110-fight-lifecycle-and-menus.js');
const phase = read('src/boxing/130-referee-phase-and-hud.js');
ok(combat.includes("playerComboBreak?.('miss')"), 'fallar un golpe corta combo');
ok(combat.includes("playerComboBreak?.('opponent-block')"), 'bloqueo del rival corta combo');
ok(combat.includes("playerComboBreak?.('player-hit')"), 'recibir golpe limpio corta combo');
ok(combat.includes('playerComboRegisterHit?.(action.type)'), 'solo el impacto limpio registra combo');
ok(lifecycle.includes("playerComboBreak?.('round-end')"), 'fin de round corta combo');
ok(lifecycle.includes('playerComboResetFight?.()'), 'pelea nueva reinicia combo completo');
ok(phase.includes('updatePlayerCombo?.(dt)'), 'timer de combo se actualiza con dt del combate');

if (failures.length) {
  console.error(`\nCombo tests: ${failures.length} FAIL`);
  process.exit(1);
}
console.log('\nCombo tests PASS');
