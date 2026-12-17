// The navigator page's live view (same viewer as the swordsman's page): the sprite sheet (pictures rendered in Blender) beside the game model (the file made for Roblox),
// both driven by one clock so they can be compared pose for pose. The game model is drawn with NO light: only its baked texture.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const LOOP = 3.2, FRAMES = 32;      // seconds, poses
const $ = (id) => document.getElementById(id);
const state = { on: !matchMedia('(prefers-reduced-motion: reduce)').matches, t0: performance.now(), held: 0, mode: 'blend', size: 'hero', light: 'cabin', wire: false };
const now = () => state.on ? ((performance.now() - state.t0) / 1000) % LOOP : state.held;

// ---- the sprite ----
const sc = $('sprite'), sx = sc.getContext('2d'), sheet = new Image(); let sheetOk = false;
sheet.onload = () => { sheetOk = true; }; sheet.src = 'idle_cabin.png';
function cell(f, a) { sx.globalAlpha = a; sx.drawImage(sheet, (f % 8) * 256, (f >> 3) * 384, 256, 384, 0, 0, sc.width, sc.height); }
function drawSprite(t) {
  if (!sheetOk) return; sx.clearRect(0, 0, sc.width, sc.height); const ft = t / LOOP * FRAMES;
  if (state.mode === 'old') cell((Math.floor(ft / 2) * 2) % FRAMES, 1);            // 16 poses, held: how it played yesterday
  else if (state.mode === 'step') cell(Math.floor(ft) % FRAMES, 1);                  // 32 poses, held
  else { const f = Math.floor(ft) % FRAMES; cell(f, 1); cell((f + 1) % FRAMES, ft - Math.floor(ft)); }      // 32 poses, each fading into the next
  sx.globalAlpha = 1;
}

// ---- the game model ----
const gc = $('model'); let renderer = null, scene, camera, controls, mixer = null, current = null; const cache = {}, texs = {};
const HOME = (() => { const y = -14 * Math.PI / 180, e = 6 * Math.PI / 180, tgt = new THREE.Vector3(0.04, 0.93, 0); return { tgt, pos: tgt.clone().add(new THREE.Vector3(Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e)).multiplyScalar(8)) }; })();
function home() { camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); camera.zoom = 1; camera.updateProjectionMatrix(); controls.update(); }
function texture(name) {
  if (!texs[name]) { const t = new THREE.TextureLoader().load('model/' + name + '.png'); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texs[name] = t; }
  return texs[name];
}
function skin() {      // which baked picture is on him right now (a blink is a second picture, shown for two poses)
  if (!current) return; const f = Math.floor(now() / LOOP * FRAMES) % FRAMES, blink = state.light === 'cabin' && (f === 22 || f === 23);
  const t = texture(state.size + '_' + state.light + (blink ? '_blink' : '')); if (current.mat.map !== t) { current.mat.map = t; current.mat.needsUpdate = true; }
}
function show(size) {
  state.size = size;
  const use = (m) => { if (current) scene.remove(current.root); current = m; scene.add(m.root); mixer = m.mixer; m.wire.visible = state.wire; $('facts').textContent = m.tris.toLocaleString('en') + ' triangles, ' + m.bones + ' bones, one ' + (size === 'hero' ? '1024' : '512') + ' px texture'; };
  if (cache[size]) return use(cache[size]);
  // the model travels as base64 inside a .json file (the host does not serve .glb); decode it and hand the bytes to the loader
  fetch('model/navigator_' + size + '.json').then((r) => r.json()).then((j) => { const bin = atob(j.glb), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); new GLTFLoader().parse(buf.buffer, '', (g) => {
    let mesh = null; g.scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
    const mat = new THREE.MeshBasicMaterial({ map: texture(size + '_' + state.light), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); mesh.material = mat; mesh.frustumCulled = false;      // both sides drawn, as Roblox does with DoubleSided on: the cloth has no inner layer
    const wire = new THREE.SkinnedMesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.55 })); wire.bind(mesh.skeleton, mesh.bindMatrix); wire.frustumCulled = false; mesh.parent.add(wire);
    const mx = new THREE.AnimationMixer(g.scene); if (g.animations[0]) mx.clipAction(g.animations[0]).play();
    cache[size] = { root: g.scene, mat, wire, mixer: mx, tris: mesh.geometry.index.count / 3, bones: mesh.skeleton.bones.length }; if (state.size === size) use(cache[size]);
  }, () => fail()); }).catch(() => fail());
}
function fail() { $('model').hidden = true; $('nogl').hidden = false; }
try {
  renderer = new THREE.WebGLRenderer({ canvas: gc, antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(384, 576, false);
  scene = new THREE.Scene(); camera = new THREE.OrthographicCamera(-0.66, 0.66, 0.99, -0.99, 0.1, 50);
  controls = new OrbitControls(camera, gc); controls.enablePan = false; controls.minZoom = 0.8; controls.maxZoom = 4; home(); show('hero');
} catch (e) { fail(); }

function frame() {
  const t = now(); drawSprite(t);
  if (renderer && current) { if (mixer) mixer.setTime(t); skin(); controls.update(); renderer.render(scene, camera); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- controls ----
function group(name, key, after) {
  document.querySelectorAll('[data-' + name + ']').forEach((b) => b.addEventListener('click', () => {
    state[key] = b.dataset[name]; document.querySelectorAll('[data-' + name + ']').forEach((o) => o.setAttribute('aria-pressed', o === b ? 'true' : 'false')); if (after) after(state[key]);
  }));
}
group('mode', 'mode'); group('light', 'light'); group('size', 'size', show);
$('wire').addEventListener('click', () => { state.wire = !state.wire; $('wire').setAttribute('aria-pressed', state.wire ? 'true' : 'false'); if (current) current.wire.visible = state.wire; });
$('front').addEventListener('click', () => { if (renderer) home(); });
const pp = $('pp'); pp.textContent = state.on ? 'Pause' : 'Play';
pp.addEventListener('click', () => { if (state.on) { state.held = now(); state.on = false; } else { state.t0 = performance.now() - state.held * 1000; state.on = true; } pp.textContent = state.on ? 'Pause' : 'Play'; });
