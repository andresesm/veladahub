import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const fail = (message) => {
  console.error(`FAIL  ${message}`);
  process.exitCode = 1;
};
const pass = (message) => console.log(`OK    ${message}`);
const uniq = (values) => [...new Set(values)];

const required = [
  'index.html',
  'asset-config.js',
  'progression.js',
  'boxing.js',
  'styles.css',
  'manifest.webmanifest',
  'src/boxing',
  'src/styles'
];
for (const entry of required) {
  if (!fs.existsSync(path.join(root, entry))) fail(`Falta ${entry}`);
}
if (process.exitCode) process.exit(process.exitCode);

const boxingDir = path.join(root, 'src', 'boxing');
const boxingModules = fs.readdirSync(boxingDir)
  .filter((name) => name.endsWith('.js'))
  .sort();

if (!boxingModules.length) {
  fail('No existen modulos runtime en src/boxing');
  process.exit(process.exitCode);
}

const moduleRelativePaths = boxingModules.map((name) => `src/boxing/${name}`);
const moduleSources = boxingModules.map((name) => fs.readFileSync(path.join(boxingDir, name), 'utf8'));
const boxingSource = moduleSources.join('\n');
const index = read('index.html');
const progression = read('progression.js');
const assetConfig = read('asset-config.js');
const boxingBundle = read('boxing.js');

for (const [name, source] of [
  ['asset-config.js', assetConfig],
  ['progression.js', progression],
  ['boxing.js (bundle de compatibilidad)', boxingBundle],
  ...boxingModules.map((name, index) => [`src/boxing/${name}`, moduleSources[index]])
]) {
  try {
    new Function(source);
    pass(`${name}: sintaxis JavaScript valida`);
  }
  catch (error) {
    fail(`${name}: error de sintaxis: ${error.message}`);
  }
}

const htmlIds = [...index.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]);
const duplicateIds = uniq(htmlIds.filter((id, i) => htmlIds.indexOf(id) !== i));
if (duplicateIds.length) fail(`IDs HTML duplicados: ${duplicateIds.join(', ')}`);
else pass(`index.html: ${htmlIds.length} IDs sin duplicados`);

const htmlIdSet = new Set(htmlIds);
const getByIdRefs = [...boxingSource.matchAll(/document\.getElementById\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
const missingIds = uniq(getByIdRefs.filter((id) => !htmlIdSet.has(id)));
if (missingIds.length) fail(`src/boxing referencia IDs inexistentes: ${missingIds.join(', ')}`);
else pass(`src/boxing: ${uniq(getByIdRefs).length} referencias getElementById resueltas`);

const domBlock = boxingSource.match(/const dom\s*=\s*\{([\s\S]*?)\n\s*\};/);
if (!domBlock) {
  fail('No se pudo localizar el registro const dom');
}
else {
  const declaredDomKeys = new Set([...domBlock[1].matchAll(/^\s*([A-Za-z_$][\w$]*)\s*:/gm)].map((m) => m[1]));
  const usedDomKeys = uniq([...boxingSource.matchAll(/\bdom\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
  const undeclared = usedDomKeys.filter((key) => !declaredDomKeys.has(key));
  if (undeclared.length) fail(`dom.* usados pero no declarados: ${undeclared.join(', ')}`);
  else pass(`Contrato DOM interno: ${usedDomKeys.length} claves dom.* declaradas`);
}

const scriptSrcs = [...index.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/g)].map((m) => m[1].split('?')[0]);
const expectedOrder = ['asset-config.js', 'progression.js', ...moduleRelativePaths];
const actualRelevant = scriptSrcs.filter((src) => expectedOrder.includes(src) || src === 'boxing.js');
if (actualRelevant.includes('boxing.js')) {
  fail('index.html no debe cargar boxing.js junto con los modulos runtime');
}
else if (actualRelevant.length !== expectedOrder.length || actualRelevant.some((src, i) => src !== expectedOrder[i])) {
  fail(`Orden runtime incorrecto. Esperado: ${expectedOrder.join(' -> ')}`);
}
else {
  pass(`Orden runtime: asset-config -> progression -> ${boxingModules.length} modulos de boxing`);
}

const scriptDuplicates = uniq(scriptSrcs.filter((src, i) => scriptSrcs.indexOf(src) !== i));
if (scriptDuplicates.length) fail(`Scripts duplicados en index.html: ${scriptDuplicates.join(', ')}`);
else pass('index.html: sin scripts duplicados');

if (!assetConfig.includes('window.STREAMHUB_BOXING_CONFIG')) fail('asset-config.js no expone STREAMHUB_BOXING_CONFIG');
else pass('Contrato global STREAMHUB_BOXING_CONFIG presente');
if (!progression.includes('window.PUNCHHUB_PROGRESS')) fail('progression.js no expone PUNCHHUB_PROGRESS');
else pass('Contrato global PUNCHHUB_PROGRESS presente');

const generatedBundle = Buffer.concat([
  Buffer.from('(() => {\n', 'utf8'),
  ...boxingModules.flatMap((name) => {
    const bytes = fs.readFileSync(path.join(boxingDir, name));
    return bytes.length && bytes[bytes.length - 1] === 10 ? [bytes] : [bytes, Buffer.from('\n')];
  }),
  Buffer.from('})();\n', 'utf8')
]);
const boxingBytes = fs.readFileSync(path.join(root, 'boxing.js'));
const sha = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
if (sha(generatedBundle) !== sha(boxingBytes)) fail('boxing.js no coincide con el bundle generado desde src/boxing');
else pass(`boxing.js: bundle de compatibilidad sincronizado (${sha(boxingBytes).slice(0, 12)}...)`);

const styleFiles = fs.readdirSync(path.join(root, 'src', 'styles')).filter((name) => name.endsWith('.part.css')).sort();
const generatedStyles = Buffer.concat(styleFiles.map((name) => fs.readFileSync(path.join(root, 'src', 'styles', name))));
const stylesBytes = fs.readFileSync(path.join(root, 'styles.css'));
if (sha(generatedStyles) !== sha(stylesBytes)) fail('styles.css no coincide con src/styles');
else pass(`styles.css == src/styles (${sha(stylesBytes).slice(0, 12)}...)`);

const fighterKeys = [...boxingSource.matchAll(/^\s{2}([a-zA-Z0-9_-]+): Object\.freeze\(\{/gm)].map((m) => m[1]);
const fighterIds = [...boxingSource.matchAll(/^\s{4}id:\s*['"]([^'"]+)['"],/gm)].map((m) => m[1]);
if (fighterKeys.length && fighterKeys.length === fighterIds.length) {
  const mismatches = fighterKeys.filter((key, index) => key !== fighterIds[index]);
  if (mismatches.length) fail(`Roster: clave/id no coinciden para ${mismatches.join(', ')}`);
  else pass(`Roster: ${fighterKeys.length} fighters con clave/id coherentes`);
}
else {
  fail('No se pudo validar coherencia clave/id del roster');
}

// Classic scripts share one global lexical environment. Duplicate top-level names would
// therefore be a hard runtime error. Keep this lightweight check dependency-free.
const declarations = new Map();
for (let i = 0; i < boxingModules.length; i += 1) {
  const name = boxingModules[i];
  const source = moduleSources[i];
  for (const match of source.matchAll(/^( {0,2})(?:const|let|class|function)\s+([A-Za-z_$][\w$]*)/gm)) {
    const identifier = match[2];
    if (declarations.has(identifier)) {
      fail(`Declaracion runtime duplicada: ${identifier} en ${declarations.get(identifier)} y ${name}`);
    }
    else declarations.set(identifier, name);
  }
}
if (!process.exitCode) pass(`Namespace runtime: ${declarations.size} declaraciones top-level sin duplicados`);

const freshStatsIndex = boxingModules.indexOf('035-combat-stats.js');
const stateIndex = boxingModules.indexOf('040-commentary-and-game-state.js');
if (freshStatsIndex < 0 || stateIndex < 0 || freshStatsIndex >= stateIndex) {
  fail('freshStats debe cargarse antes de inicializar state');
}
else pass('Dependencia de arranque freshStats -> state respetada');

if (!process.exitCode) console.log('\nTodas las verificaciones estructurales pasaron.');
