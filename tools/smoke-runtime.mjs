import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const boxingDir = path.join(root, 'src', 'boxing');
const noop = () => {};

let dummyElement;
const context2d = new Proxy({
  imageSmoothingEnabled: false,
  canvas: { width: 960, height: 540 },
  measureText: () => ({ width: 10 })
}, {
  get(target, property) {
    if (property in target) return target[property];
    return noop;
  },
  set(target, property, value) {
    target[property] = value;
    return true;
  }
});

function createDummyElement() {
  const target = {
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    style: {},
    dataset: {},
    hidden: false,
    disabled: false,
    textContent: '',
    value: '50',
    checked: false,
    addEventListener: noop,
    removeEventListener: noop,
    setAttribute: noop,
    removeAttribute: noop,
    appendChild: noop,
    click: noop,
    focus: noop,
    blur: noop,
    getContext: () => context2d,
    querySelector: () => dummyElement,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 })
  };

  return new Proxy(target, {
    get(object, property) {
      if (property in object) return object[property];
      if (property === 'length') return 0;
      return undefined;
    },
    set(object, property, value) {
      object[property] = value;
      return true;
    }
  });
}

dummyElement = createDummyElement();

const document = {
  getElementById: () => dummyElement,
  querySelectorAll: () => [],
  querySelector: () => dummyElement,
  createElement: () => createDummyElement(),
  addEventListener: noop,
  removeEventListener: noop,
  visibilityState: 'visible',
  documentElement: { requestFullscreen: noop },
  fullscreenElement: null
};

const runtime = {
  console,
  document,
  navigator: { userAgent: '', platform: '', maxTouchPoints: 0 },
  performance: { now: () => 0 },
  setTimeout: () => 1,
  clearTimeout: noop,
  setInterval: () => 1,
  clearInterval: noop,
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: noop,
  Image: function Image() { return createDummyElement(); },
  Audio: function Audio() { return createDummyElement(); },
  HTMLImageElement: function HTMLImageElement() {},
  URL: { createObjectURL: () => '', revokeObjectURL: noop },
  Blob: function Blob() {},
  TextEncoder,
  Map,
  Set,
  WeakMap,
  WeakSet,
  Object,
  Array,
  Math,
  Number,
  String,
  Boolean,
  Promise,
  JSON,
  Date,
  RegExp,
  Error,
  Intl,
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  fetch: async () => ({
    ok: false,
    status: 404,
    text: async () => '',
    json: async () => ({}),
    blob: async () => ({})
  })
};

runtime.window = runtime;
runtime.self = runtime;
runtime.globalThis = runtime;
runtime.window.addEventListener = noop;
runtime.window.removeEventListener = noop;
runtime.window.matchMedia = () => ({ matches: false, addEventListener: noop, removeEventListener: noop });
runtime.window.PUNCHHUB_PROGRESS = null;

vm.createContext(runtime);
vm.runInContext(fs.readFileSync(path.join(root, 'asset-config.js'), 'utf8'), runtime, { filename: 'asset-config.js' });

const files = fs.readdirSync(boxingDir).filter((name) => name.endsWith('.js')).sort();
for (const file of files) {
  let source = fs.readFileSync(path.join(boxingDir, file), 'utf8');
  if (file === '170-init-and-bindings.js') {
    // The smoke test verifies declarations, load order and listener binding. Full init
    // requires the real assets package and remains part of the browser playthrough test.
    source = source.replace(/\n\s*init\(\);\s*$/, '\n');
  }
  vm.runInContext(source, runtime, { filename: file });
  console.log(`OK    ${file}`);
}

console.log('\nSequential classic-script smoke test PASS');
