/* Home page: real-time 3D intro fly-by + 3D hero (A330-300 cruising above the clouds) */
import * as THREE from '../vendor/three/three.module.js';
import { buildAircraft } from './aircraft.js';
import { createWorld } from './skyworld.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
export const hasWebGL = webgl();

function makeRenderer(canvas, maxDpr = 1.75) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
function fit(r, cam, canvas, shift = 0) {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  r.setSize(w, h, false); cam.aspect = w / h;
  if (shift) cam.setViewOffset(w, h, -w * shift, 0, w, h); else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}
function blink(parts, t) {
  for (const o of parts.blink) {
    if (o.userData.blink === 'nav') o.visible = true;
    if (o.userData.blink === 'beacon') o.visible = (t % 1.2) < 0.12;
    if (o.userData.blink === 'strobe') o.intensity = (t % 1.5) < 0.06 ? 60 : 0;
  }
}
function spinFans(g, dt) { g.traverse(o => { if (o.userData.spin) o.rotation.x += dt * 9; }); }

/* ---------- Intro: plane flies right → left past the camera ---------- */
export function startIntro(canvas, { onTitle, onDone, duration = 4.2 } = {}) {
  const r = makeRenderer(canvas, 1.5), scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.5, 40000);
  const world = createWorld(r, scene, { time: 'day', shadows: false, exposure: 1.05, cloudY: -120 });
  const { group, cfg, parts } = buildAircraft('A330-300');
  const plane = new THREE.Group(); group.position.x = -cfg.L / 2; plane.add(group); scene.add(plane);
  cam.position.set(0, 4, 95); cam.lookAt(0, 0, 0);
  const onR = () => fit(r, cam, canvas); onR(); addEventListener('resize', onR);
  let t0 = null, raf, titled = false, ended = false;
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  plane.position.set(260, -6, 0); r.render(scene, cam);
  function frame(now) {
    if (t0 === null) t0 = now; const t = (now - t0) / 1000, k = Math.min(1, t / duration), e = ease(k);
    plane.position.set(260 - 560 * e, -6 + 14 * e, -10 + 20 * Math.sin(e * Math.PI) * 0.4);
    plane.rotation.set(-0.08 + 0.12 * e, 0.12 - 0.22 * e, 0);
    cam.lookAt(plane.position.x * 0.32, plane.position.y * 0.5, 0);
    world.update(1 / 60, cam); spinFans(plane, 1 / 60); blink(parts, t);
    r.render(scene, cam);
    if (!titled && k > 0.62) { titled = true; onTitle && onTitle(); }
    if (k >= 1 && !ended) { ended = true; setTimeout(() => { stop(); onDone && onDone(); }, 600); return; }
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); removeEventListener('resize', onR); world.dispose(); r.dispose(); r.forceContextLoss(); }
  return { play() { raf = requestAnimationFrame(frame); }, stop, still() { r.render(scene, cam); } };
}

/* ---------- Hero: cruising A330 with live sky ---------- */
export function startHero(canvas, opts = {}) {
  const r = makeRenderer(canvas), scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 40000);
  const world = createWorld(r, scene, { time: opts.time || 'day', shadows: true, exposure: 1.0, cloudY: -110 });
  const ac = buildAircraft('A330-300'), { group, cfg, parts } = ac;
  const plane = new THREE.Group(); group.position.x = -cfg.L / 2; plane.add(group); scene.add(plane);
  world.onTime(T => ac.setGlow(T.glowWin));
  plane.rotation.y = -0.5; plane.position.set(0, 0, 0);
  const base = new THREE.Vector3(-58, -10, 92); cam.position.copy(base); cam.lookAt(0, 2, 0);
  const shift = () => innerWidth > 900 ? 0.2 : 0;
  const onR = () => fit(r, cam, canvas, shift()); onR(); addEventListener('resize', onR);
  const mouse = { x: 0, y: 0 }; addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  let visible = true, raf, last = performance.now(), t = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { last = performance.now(); loop(last); } }).observe(canvas);
  world.follow(new THREE.Vector3());
  function loop(now) {
    cancelAnimationFrame(raf); if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    plane.position.y = Math.sin(t * 0.6) * 0.8; plane.rotation.z = Math.sin(t * 0.35) * 0.04; plane.rotation.x = Math.sin(t * 0.45) * 0.015;
    cam.position.set(base.x + mouse.x * 10, base.y - mouse.y * 5, base.z); cam.lookAt(0, 2, 0);
    world.update(dt, cam); spinFans(plane, dt); blink(parts, t);
    r.render(scene, cam);
    if (!reduce) raf = requestAnimationFrame(loop);
  }
  loop(performance.now());
  return { setTime(n) { world.setTime(n); r.render(scene, cam); }, get time() { return world.time; } };
}

/* ---------- Fleet viewer: orbitable model of each aircraft type ---------- */
export async function startFleet(canvas) {
  const { OrbitControls } = await import('../vendor/three/addons/OrbitControls.js');
  const r = makeRenderer(canvas, 1.5), scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 40000);
  const world = createWorld(r, scene, { time: 'day', shadows: true, exposure: 1.0, cloudY: -90 });
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.enablePan = false; ctl.autoRotate = !reduce; ctl.autoRotateSpeed = 0.6;
  ctl.minDistance = 30; ctl.maxDistance = 160; ctl.enableZoom = false;
  let cur = null, parts = null;
  function show(type) {
    if (cur) { scene.remove(cur); cur.traverse(o => { o.geometry && o.geometry.dispose(); }); }
    const a = buildAircraft(type); a.group.position.x = -a.cfg.L / 2; cur = new THREE.Group(); cur.add(a.group); scene.add(cur); parts = a.parts; a.setGlow(0);
    const d = a.cfg.L * 1.55; cam.position.set(-d * 0.7, d * 0.22, d * 0.75); ctl.target.set(0, 0, 0); ctl.update();
  }
  const onR = () => fit(r, cam, canvas); addEventListener('resize', onR);
  let visible = false, raf, last = performance.now(), t = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { onR(); last = performance.now(); loop(last); } }).observe(canvas);
  function loop(now) { cancelAnimationFrame(raf); if (!visible) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    ctl.update(); world.update(dt, cam); spinFans(cur, dt); blink(parts, t); r.render(scene, cam); raf = requestAnimationFrame(loop); }
  show('A330-300'); onR();
  return { show };
}
