/* SriLankan Airlines — 3D seat selection on the actual aircraft type, with a true 3D window view */
import * as THREE from '../vendor/three/three.module.js';
import { OrbitControls } from '../vendor/three/addons/OrbitControls.js';
import { RoundedBoxGeometry } from '../vendor/three/addons/RoundedBoxGeometry.js';
import { FLEET, aircraftFor, buildAircraft, seatEye } from './aircraft.js';
import { createWorld } from './skyworld.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = UL.esc;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600); }
UL.mountBrand($('#hdrBrand'), false);
$$('[data-sound-icon]').forEach(el => el.innerHTML = UL.soundIcon());
$('#soundBtn2').addEventListener('click', () => UL.setMuted(!UL.muted));

/* ---------------- Validated query → trip ---------------- */
const Q = new URLSearchParams(location.search);
const validAp = v => UL.isCode(v) && !!UL.ap(v);
let from = validAp(Q.get('from')) ? Q.get('from') : 'CMB', to = validAp(Q.get('to')) ? Q.get('to') : 'LHR';
if (from === to) to = from === 'CMB' ? 'LHR' : 'CMB';
if (from !== 'CMB' && to !== 'CMB') from = 'CMB';
const today = new Date(); const defDep = new Date(today); defDep.setDate(defDep.getDate() + 14);
const trip = {
  from, to,
  dep: UL.isISODate(Q.get('dep')) ? Q.get('dep') : defDep.toISOString().slice(0, 10),
  pax: Math.max(1, Math.min(6, parseInt(Q.get('pax'), 10) || 2)),
  cabin: Q.get('cabin') === 'Business' ? 'Business' : 'Economy', flight: null
};
const away = trip.from === 'CMB' ? trip.to : trip.from;
const AC = FLEET[Q.get('ac')] ? Q.get('ac') : aircraftFor(away);
const cfg = FLEET[AC];
const apF = UL.ap(trip.from), apT = UL.ap(trip.to);
$('#rFrom').textContent = trip.from; $('#rFromN').textContent = apF[1]; $('#rTo').textContent = trip.to; $('#rToN').textContent = apT[1];
$('#mAc').textContent = cfg.name;
const fmtDate = d => new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
function refreshMeta() { $('#mDep').textContent = fmtDate(trip.dep); $('#mPax').textContent = trip.pax + (trip.pax > 1 ? ' Adults' : ' Adult'); $('#mCab').textContent = trip.cabin; }
refreshMeta();
function rng(seed) { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

/* ---------------- Steps ---------------- */
function go(n) {
  $$('.step').forEach(s => s.classList.toggle('active', +s.dataset.step === n));
  $$('#stepper div').forEach(d => { const s = +d.dataset.s; d.classList.toggle('on', s === n); d.classList.toggle('done', s < n); });
  scrollTo({ top: 0, behavior: 'smooth' });
  if (n === 2) initThree(); if (n === 3) buildPaxForm();
}

/* ---------------- Step 1: flights ---------------- */
const DUR = { LHR: 680, MLE: 85, SIN: 225, DXB: 280, MEL: 605, SYD: 630, BKK: 200, NRT: 530, MAA: 80, DOH: 270, KUL: 210, DEL: 210, BOM: 150, BLR: 95, DAC: 180, KTM: 200, RUH: 330, DMM: 300, KWI: 320, AUH: 270, MCT: 240, FRA: 640, CDG: 660, PEK: 500, PVG: 460, HKG: 330, CGK: 240, TRZ: 70, COK: 65, TRV: 60, HRI: 50 };
const dur = DUR[away] || 240;
$('#s1sub').textContent = `Fares per adult, including taxes. Aircraft: ${cfg.name} (${cfg.seats}).`;
function renderDays() {
  const base = new Date(trip.dep + 'T00:00'); let h = '';
  for (let i = -3; i <= 3; i++) { const d = new Date(base); d.setDate(d.getDate() + i); const iso = d.toISOString().slice(0, 10);
    const p = Math.round((120 + dur * 0.55) * (0.85 + rng(iso + away)() * 0.4));
    h += `<button type="button" data-d="${esc(iso)}" class="${i === 0 ? 'on' : ''}">${esc(d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))}<b>USD ${p}</b></button>`; }
  $('#days').innerHTML = h;
  $$('#days button').forEach(b => b.addEventListener('click', () => { trip.dep = b.dataset.d; refreshMeta(); renderDays(); renderFlights(); UL.click(); }));
}
function renderFlights() {
  const r = rng(trip.dep + trip.from + trip.to);
  const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  $('#flights').innerHTML = [[8, 40], [13, 20], [21, 5]].map(([h, m], i) => {
    const dm = h * 60 + m, am = dm + dur, no = 'UL ' + (500 + Math.floor(r() * 80) * 2 + i);
    const eco = Math.round((120 + dur * 0.55) * (0.85 + r() * 0.4)), biz = Math.round(eco * 3.1), nd = am >= 1440 ? ' <sup class="nd">+1</sup>' : '';
    return `<div class="flight">
      <div><div class="ftimes"><div><b>${hm(dm)}</b><small>${esc(trip.from)} · ${esc(apF[1])}</small></div><div class="fdur">${Math.floor(dur / 60)}h ${dur % 60}m<hr>Non-stop</div><div><b>${hm(am)}${nd}</b><small>${esc(trip.to)} · ${esc(apT[1])}</small></div></div>
        <div class="fno">${esc(no)} · ${esc(cfg.name)} · Operated by SriLankan Airlines</div></div>
      <button type="button" class="fare" data-no="${esc(no)}" data-c="Economy" data-p="${eco}" data-t="${hm(dm)}"><small>Economy</small><b>USD ${eco}</b><span class="muted">Seat select from USD 10</span></button>
      <button type="button" class="fare biz" data-no="${esc(no)}" data-c="Business" data-p="${biz}" data-t="${hm(dm)}"><small>Business</small><b>USD ${biz}</b><span>${cfg.R > 2.5 ? 'Flat bed · lounge · free seat' : 'Recliner · lounge · free seat'}</span></button></div>`; }).join('');
  $$('.fare').forEach(b => b.addEventListener('click', () => { trip.flight = { no: b.dataset.no, time: b.dataset.t, fare: +b.dataset.p }; trip.cabin = b.dataset.c === 'Business' ? 'Business' : 'Economy'; refreshMeta(); UL.click(true); go(2); }));
}
renderDays(); renderFlights();
$('#backFlights').addEventListener('click', () => go(1));

/* ---------------- Seats data ---------------- */
const seats = [], seatById = {};
const wing0 = cfg.wing.sections[0];
function buildSeatData() {
  seats.length = 0; const r = rng((trip.flight?.no || 'UL503') + trip.dep + AC);
  for (const s of cfg.layout()) {
    s.id = s.row + s.L; s.side = s.z > 0 ? 'L' : 'R'; s.middle = !s.window && !s.aisle;
    s.overWing = s.x > wing0[0] - 0.5 && s.x < wing0[0] + wing0[2] + 0.5;
    s.price = s.cls === 'Business' ? 0 : s.legroom ? 45 : s.middle ? 10 : 15;
    s.occ = r() < (s.cls === 'Business' ? 0.4 : s.legroom ? 0.35 : 0.5);
    s.i = seats.length; seats.push(s); seatById[s.id] = s;
  }
}
const PCOL = ['#e8a23a', '#e5537a', '#11a38f', '#7a5ce0', '#2f86d6', '#d9682b'];
let pax = [], active = 0;
function initPax() { pax = Array.from({ length: trip.pax }, (_, i) => ({ n: i + 1, seat: null, nf: false, nfSeat: null, first: '', last: '', title: 'Mr' })); active = 0; }

/* ---------------- Three.js ---------------- */
let renderer, scene, camera, controls, world, ac, G, inited = false, mode = 'orbit', focusSeat = null, hoverSeat = null, cabinLight;
const inst = {}; const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const OFF = -cfg.L / 2; const W = (x, y = 0, z = 0) => new THREE.Vector3(x + OFF, y, z);
const COL = { avail: new THREE.Color('#2f74c8'), leg: new THREE.Color('#0fa596'), biz: new THREE.Color('#33456e'), occ: new THREE.Color('#aab4c2'),
  hover: new THREE.Color('#ffd27a'), focus: new THREE.Color('#ffc15a'), nf: new THREE.Color('#8fd0f7') };

function initThree() {
  if (inited) { resize(); return; } inited = true;
  buildSeatData(); initPax(); renderPax(); updateSummary();
  const cv = $('#three');
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, 0.5, 30000);
  world = createWorld(renderer, scene, { time: 'day', cloudY: -70, cover: 0.6 });
  ac = buildAircraft(AC, { cutaway: true }); G = ac.group; G.position.x = OFF; scene.add(G);
  cabinLight = new THREE.AmbientLight(0xfff3e2, 0); scene.add(cabinLight);
  world.onTime((T, name) => { ac.setGlow(mode === 'orbit' ? T.glowWin * 0.6 : 0); const pane = ac.parts.shell.find(o => o.isInstancedMesh); if (pane) pane.material.color.set(name === 'night' ? 0x34466e : name === 'day' ? 0xffffff : 0xffd2b0); });
  controls = new OrbitControls(camera, cv); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 3; controls.maxDistance = cfg.L * 2; controls.maxPolarAngle = Math.PI * 0.49;
  const v = views().overview; camera.position.copy(v.p); controls.target.copy(v.t);
  buildSeats(); buildLabels();
  new ResizeObserver(resize).observe($('#stage')); resize();
  $('#loading').remove();
  cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointerleave', () => setHover(null));
  $('#wvUI').addEventListener('pointermove', e => { const r = $('#stage').getBoundingClientRect(); look.ox = ((e.clientX - r.left) / r.width - 0.5) * -0.5; look.oy = ((e.clientY - r.top) / r.height - 0.5) * -0.35; });
  requestAnimationFrame(animate);
}
function resize() { if (!renderer) return; const st = $('#stage'); renderer.setSize(st.clientWidth, st.clientHeight, false); camera.aspect = st.clientWidth / st.clientHeight; camera.updateProjectionMatrix(); if (mode === 'window') drawFrame(); }

/* ---------- Seats (instanced, rounded) ---------- */
function I(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); m.count = n; G.add(m); return m; }
const dummy = new THREE.Object3D(), tmpM = new THREE.Matrix4(), baseM = new THREE.Matrix4();
function place(m, idx, s, lx, ly, lz, tilt = 0, sc = null) {
  baseM.makeRotationY(s.yaw || 0); baseM.setPosition(s.x, cfg.floorY, s.z);
  dummy.position.set(lx, ly, lz); dummy.rotation.set(0, 0, tilt); dummy.scale.set(1, 1, 1); if (sc) dummy.scale.set(...sc); dummy.updateMatrix();
  tmpM.multiplyMatrices(baseM, dummy.matrix); m.setMatrixAt(idx, tmpM);
}
function buildSeats() {
  const eco = seats.filter(s => s.cls === 'Economy'), biz = seats.filter(s => s.cls === 'Business'), wide = cfg.R > 2.5;
  const fabric = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
  const RB = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  inst.eC = I(RB(0.5, 0.14, 0.45, 0.05), fabric, eco.length);
  inst.eB = I(RB(0.12, 0.78, 0.45, 0.05), fabric.clone(), eco.length);
  inst.eH = I(RB(0.125, 0.18, 0.36, 0.04), new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.9 }), eco.length);
  inst.eS = I(new THREE.BoxGeometry(0.02, 0.17, 0.27), new THREE.MeshStandardMaterial({ color: 0x0b1424, roughness: 0.25, metalness: 0.4, emissive: 0x1c58b5, emissiveIntensity: 0.35 }), eco.length);
  inst.eF = I(new THREE.BoxGeometry(0.4, 0.36, 0.05), new THREE.MeshStandardMaterial({ color: 0x5a6576, metalness: 0.6, roughness: 0.35 }), eco.length * 2);
  inst.eA = I(RB(0.42, 0.06, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: 0x7d8899, metalness: 0.3, roughness: 0.5 }), eco.length);
  inst.eMap = eco.map(s => s.i);
  eco.forEach((s, i) => {
    place(inst.eC, i, s, 0, 0.47, 0); place(inst.eB, i, s, 0.25, 0.87, 0, -0.13); place(inst.eH, i, s, 0.28, 1.17, 0, -0.13); place(inst.eS, i, s, 0.32, 0.98, 0, -0.13);
    place(inst.eF, i * 2, s, 0, 0.18, 0.18); place(inst.eF, i * 2 + 1, s, 0, 0.18, -0.18); place(inst.eA, i, s, 0.02, 0.64, 0.23);
  });
  const n = biz.length;
  if (wide) { // reverse-herringbone pods (A330-300)
    inst.bC = I(RB(0.72, 0.16, 0.6, 0.06), fabric.clone(), n); inst.bB = I(RB(0.14, 0.95, 0.6, 0.06), fabric.clone(), n);
    inst.bShell = I(RB(1.55, 1.2, 0.08, 0.03), new THREE.MeshPhysicalMaterial({ color: 0xf1ece4, roughness: 0.45, clearcoat: 0.4 }), n);
    inst.bCons = I(RB(0.95, 0.66, 0.24, 0.04), new THREE.MeshPhysicalMaterial({ color: 0x6f5034, roughness: 0.35, clearcoat: 0.5 }), n);
    inst.bOtto = I(RB(0.46, 0.44, 0.54, 0.05), new THREE.MeshStandardMaterial({ color: 0x22355e, roughness: 0.8 }), n);
    inst.bScr = I(new THREE.BoxGeometry(0.04, 0.38, 0.6), new THREE.MeshStandardMaterial({ color: 0x0a0f1a, roughness: 0.2, metalness: 0.4, emissive: 0x2a6fd0, emissiveIntensity: 0.4 }), n);
    biz.forEach((s, i) => { const w = { A: -1, D: 1, G: -1, K: 1 }[s.L];
      place(inst.bC, i, s, 0, 0.53, 0); place(inst.bB, i, s, 0.39, 1.0, 0, -0.22); place(inst.bOtto, i, s, -0.74, 0.22, 0); place(inst.bScr, i, s, -1.02, 1.02, 0);
      place(inst.bShell, i, s, -0.15, 0.6, w * 0.43); place(inst.bCons, i, s, -0.05, 0.33, -w * 0.42); });
  } else { // narrowbody business recliners
    inst.bC = I(RB(0.58, 0.16, 0.58, 0.06), fabric.clone(), n); inst.bB = I(RB(0.14, 0.88, 0.58, 0.06), fabric.clone(), n);
    inst.bShell = I(RB(0.5, 0.12, 0.1, 0.03), new THREE.MeshStandardMaterial({ color: 0x6f5034, roughness: 0.4 }), n * 2);
    inst.bCons = I(RB(0.52, 0.5, 0.5, 0.05), new THREE.MeshStandardMaterial({ color: 0x2b3448, roughness: 0.6 }), n);
    biz.forEach((s, i) => { place(inst.bC, i, s, 0, 0.5, 0); place(inst.bB, i, s, 0.3, 0.92, 0, -0.16); place(inst.bCons, i, s, 0, 0.22, 0);
      place(inst.bShell, i * 2, s, 0.02, 0.66, 0.32); place(inst.bShell, i * 2 + 1, s, 0.02, 0.66, -0.32); });
  }
  inst.bMap = biz.map(s => s.i);
  // passengers already seated (occupied seats)
  const occ = seats.filter(s => s.occ);
  const skin = [0x8d5a3b, 0xc68b62, 0x6b4128, 0xe0b08a, 0xa36d47], cloth = [0x3d4a63, 0x7a3b3b, 0x2f5d4f, 0x5b5f6b, 0x6a4c7a, 0x2c3e66, 0x8a6a3a];
  inst.pT = I(new THREE.CapsuleGeometry(0.17, 0.36, 4, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), occ.length);
  inst.pH = I(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), occ.length);
  const r = rng('pax' + AC);
  occ.forEach((s, i) => { const bz = s.cls === 'Business' && wide; place(inst.pT, i, s, bz ? 0.12 : 0.1, bz ? 0.95 : 0.88, 0, -0.18, [1, 1, 0.9]); place(inst.pH, i, s, bz ? 0.2 : 0.18, bz ? 1.42 : 1.36, 0);
    inst.pT.setColorAt(i, new THREE.Color(cloth[Math.floor(r() * cloth.length)])); inst.pH.setColorAt(i, new THREE.Color(skin[Math.floor(r() * skin.length)])); });
  Object.values(inst).forEach(m => { if (m && m.isInstancedMesh) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); } });
  seats.forEach(paintSeat);
}
function seatColor(s) {
  const p = pax.find(p => p.seat === s.id); if (p) return new THREE.Color(PCOL[p.n - 1]);
  if (s.nfBlocked) return COL.nf; if (s.occ) return COL.occ; if (hoverSeat === s) return COL.hover; if (focusSeat === s) return COL.focus;
  return s.cls === 'Business' ? COL.biz : s.legroom ? COL.leg : COL.avail;
}
function paintSeat(s) { const biz = s.cls === 'Business'; const map = biz ? inst.bMap : inst.eMap, c = biz ? inst.bC : inst.eC, b = biz ? inst.bB : inst.eB;
  const idx = map.indexOf(s.i), col = seatColor(s); c.setColorAt(idx, col); b.setColorAt(idx, col); c.instanceColor.needsUpdate = true; b.instanceColor.needsUpdate = true; }

/* ---------- Labels ---------- */
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function label(txt, x, y, z, sc = 1, bg = 'rgba(7,31,77,.88)') {
  const t = canvasTex(320, 96, (c, w, h) => { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 8, w - 8, h - 16, 40); c.fill(); c.fillStyle = '#fff'; c.font = '800 42px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); sp.position.set(x, y, z); sp.scale.set(2.0 * sc, 0.6 * sc, 1); G.add(sp); sp.userData.label = true; return sp;
}
function buildLabels() {
  const bx = seats.filter(s => s.cls === 'Business').map(s => s.x), ex = seats.filter(s => s.cls === 'Economy').map(s => s.x);
  label('BUSINESS', (Math.min(...bx) + Math.max(...bx)) / 2, cfg.R + 0.4, 0, 1.6); label('ECONOMY', (Math.min(...ex) + Math.max(...ex)) / 2, cfg.R + 0.4, 0, 1.6, 'rgba(22,89,184,.92)');
  const aisleZ = cfg.R > 2.5 ? 1.185 : 0;
  const rows = [...new Set(seats.map(s => s.row))];
  for (const r of rows) { const s = seats.find(q => q.row === r);
    const t = canvasTex(64, 64, c => { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fill(); c.fillStyle = '#071f4d'; c.font = '800 28px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r, 32, 34); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); sp.position.set(s.x, cfg.floorY + 0.12, aisleZ); sp.scale.set(0.3, 0.3, 1); G.add(sp); sp.userData.label = true; }
  for (const d of cfg.doors) if (d > cfg.cabin[0] && d < cfg.cabin[1]) label('EXIT', d, cfg.R * 0.45, 0, 0.5, 'rgba(26,163,107,.95)');
}

/* ---------- Interaction ---------- */
let downPos = null;
function pick(e) {
  const r = e.target.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const h = ray.intersectObjects([inst.eC, inst.eB, inst.bC, inst.bB], false)[0]; if (!h) return null;
  const biz = h.object === inst.bC || h.object === inst.bB; return seats[(biz ? inst.bMap : inst.eMap)[h.instanceId]];
}
const kind = s => s.window ? 'Window' : s.aisle ? 'Aisle' : 'Middle';
function setHover(s) {
  if (hoverSeat === s) return; const prev = hoverSeat; hoverSeat = s; if (prev) paintSeat(prev); if (s) paintSeat(s); $('#three').classList.toggle('pointer', !!s);
  const tip = $('#tip'); if (!s) { tip.style.opacity = 0; return; }
  tip.innerHTML = `<b>${esc(s.id)}</b> · ${kind(s)}<br><span class="muted">${esc(s.cls)}${s.legroom ? ' · Extra legroom' : ''}${s.overWing ? ' · Over wing' : ''}</span><br>${s.occ ? '<span class="t-occ">Occupied</span>' : `<span class="t-ok">${s.cls === 'Business' ? 'Included' : 'USD ' + s.price}</span>`}`;
  tip.style.opacity = 1;
}
function onMove(e) { if (mode === 'sit') { lookDrag(e); return; } if (mode !== 'orbit') return; const s = pick(e); setHover(s);
  if (s) { const r = $('#stage').getBoundingClientRect(), t = $('#tip'); t.style.left = Math.min(e.clientX - r.left + 16, r.width - 190) + 'px'; t.style.top = (e.clientY - r.top + 16) + 'px'; } }
function onDown(e) { downPos = [e.clientX, e.clientY]; if (mode === 'sit') { look.drag = [e.clientX, e.clientY]; e.target.setPointerCapture(e.pointerId); } }
function onUp(e) { if (mode === 'sit') { look.drag = null; return; } if (!downPos || mode !== 'orbit') return; const moved = Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]); downPos = null; if (moved > 5) return; const s = pick(e); if (s) selectSeat(s, true); }

function selectSeat(s, assign) {
  const prev = focusSeat; focusSeat = s; if (prev) paintSeat(prev); paintSeat(s); showSeatCard(s); UL.click(true);
  if (assign && !s.occ) assignSeat(s); else if (s.occ) toast(`${s.id} is taken — you can still look out of its window`);
}
function assignSeat(s) {
  if (s.occ || s.nfBlocked) return toast(`${s.id} is not available`);
  if (s.cls !== trip.cabin) return toast(s.cls === 'Business' ? 'Business seats need a Business fare — or bid for an upgrade' : 'Your Business fare includes a Business seat — pick one up front');
  const owner = pax.find(p => p.seat === s.id); if (owner) { active = owner.n - 1; renderPax(); return; }
  const p = pax[active], old = p.seat && seatById[p.seat]; p.seat = s.id;
  if (old) { clearNF(p); paintSeat(old); } if (p.nf) applyNF(p);
  paintSeat(s); toast(`Seat ${s.id} assigned to Passenger ${p.n}`);
  const next = pax.findIndex(q => !q.seat); if (next >= 0) active = next;
  renderPax(); updateSummary(); syncNF();
}
const BLOCKS = cfg.R > 2.5 ? [['A', 'C'], ['D', 'E', 'F', 'G'], ['H', 'K']] : [['A', 'B', 'C'], ['D', 'E', 'F']];
function neighbour(s) { if (s.cls !== 'Economy') return null; const b = BLOCKS.find(b => b.includes(s.L)); if (!b) return null; const i = b.indexOf(s.L);
  return [b[i + 1], b[i - 1]].filter(Boolean).map(L => seatById[s.row + L]).filter(n => n && !n.occ && !pax.some(p => p.seat === n.id) && !n.nfBlocked)[0] || null; }
function applyNF(p) { const n = neighbour(seatById[p.seat]); if (n) { n.nfBlocked = p.n; p.nfSeat = n.id; paintSeat(n); } else { p.nf = false; toast('No free neighbouring seat in this block'); } }
function clearNF(p) { if (p.nfSeat) { const n = seatById[p.nfSeat]; n.nfBlocked = 0; paintSeat(n); p.nfSeat = null; } }
function syncNF() { $('#nfChk').checked = !!pax[active]?.nf; }
$('#nfChk').addEventListener('change', e => { const p = pax.find(p => p.seat === focusSeat?.id) || pax[active];
  if (!p.seat) { e.target.checked = false; return toast('Assign a seat first'); }
  if (seatById[p.seat].cls === 'Business') { e.target.checked = false; return toast('Business seats already have extra space'); }
  p.nf = e.target.checked; if (p.nf) applyNF(p); else clearNF(p); e.target.checked = p.nf; renderPax(); updateSummary(); });

function showSeatCard(s) {
  $('#seatCard').classList.add('on'); $('#scNo').textContent = s.id;
  const tags = [kind(s), s.cls]; if (s.legroom) tags.push('Extra legroom'); if (s.overWing) tags.push('Over wing'); if (s.bassinet) tags.push('Bassinet');
  $('#scTags').innerHTML = tags.map((t, i) => `<span class="${i > 1 ? 'g' : ''}">${esc(t)}</span>`).join('');
  $('#scZone').textContent = `${s.side === 'L' ? 'Left' : 'Right'} side · Row ${s.row}` + (s.occ ? ' · Occupied' : '');
  const wide = cfg.R > 2.5, B = s.cls === 'Business';
  const pitch = B ? (wide ? '79" flat bed' : '38" recliner') : s.legroom ? '36"+ pitch' : (wide ? '31–32" pitch' : '30–31" pitch');
  $('#scFeat').innerHTML = `<div><b>${esc(pitch)}</b>Legroom</div><div><b>${B ? (wide ? '180°' : '7"') : '5"'}</b>Recline</div><div><b>${B && wide ? 'Direct' : 'Shared'}</b>Aisle access</div><div><b>${B ? 'Included' : 'USD ' + s.price}</b>Seat price</div>`;
  $('#assignBtn').disabled = s.occ;
  const own = pax.find(p => p.seat === s.id); $('#assignBtn').textContent = own ? `Assigned to Passenger ${own.n}` : `Assign to Passenger ${active + 1}`;
  $('#viewBtn').textContent = s.window ? '👁 Look out of the window' : '👁 View from the nearest window';
}
$('#assignBtn').addEventListener('click', () => focusSeat && assignSeat(focusSeat));
$('#viewBtn').addEventListener('click', () => focusSeat && openWindow(focusSeat));
$('#sitBtn').addEventListener('click', () => focusSeat && sitDown(focusSeat));
function renderPax() {
  $('#paxList').innerHTML = pax.map((p, i) => `<div class="pax ${i === active ? 'on' : ''}" data-i="${i}" role="button" tabindex="0"><span class="nm"><span class="av" style="background:${PCOL[i]}">P${p.n}</span>Passenger ${p.n}${p.nf ? ' <small class="nf-tag">+NF</small>' : ''}</span><span class="st">${esc(p.seat || '—')}</span></div>`).join('');
  $$('#paxList .pax').forEach(el => el.addEventListener('click', () => { active = +el.dataset.i; renderPax(); syncNF(); const s = pax[active].seat && seatById[pax[active].seat]; if (s) { selectSeat(s, false); flyToSeat(s); } }));
  if (focusSeat) showSeatCard(focusSeat);
}
const fee = p => !p.seat ? 0 : seatById[p.seat].price + (p.nf ? 60 : 0);
function updateSummary() {
  $('#sumRows').innerHTML = pax.map(p => `<div class="sum-row"><span>Passenger ${p.n} · ${esc(p.seat || 'no seat')}${p.nf ? ' + neighbour free' : ''}</span><b>${p.seat ? (fee(p) ? 'USD ' + fee(p) : 'Included') : '—'}</b></div>`).join('');
  $('#sumTotal').textContent = 'USD ' + pax.reduce((a, p) => a + fee(p), 0);
}
$('#toPax').addEventListener('click', () => { const miss = pax.filter(p => !p.seat); if (miss.length) return toast(`Please choose a seat for Passenger ${miss[0].n}`); go(3); });
$('#findForm').addEventListener('submit', e => { e.preventDefault(); const id = $('#findInp').value.toUpperCase().replace(/[^0-9A-Z]/g, ''); const s = seatById[id]; if (!s) return toast('Seat not found on this aircraft'); if (mode !== 'orbit') backToOrbit(); selectSeat(s, false); flyToSeat(s); });

/* ---------- Camera views ---------- */
function views() {
  const bx = seats.filter(s => s.cls === 'Business').map(s => s.x), ex = seats.filter(s => s.cls === 'Economy').map(s => s.x), L = cfg.L, R = cfg.R;
  const bm = (Math.min(...bx) + Math.max(...bx)) / 2, em = (Math.min(...ex) + Math.max(...ex)) / 2;
  return { overview: { p: W(L * 0.1, L * 0.62, L * 0.82), t: W(L * 0.47, -2, 0) }, business: { p: W(bm - R * 4.2, R * 3.4, R * 3.9), t: W(bm + 1, cfg.floorY, 0) },
    economy: { p: W(em - L * 0.18, R * 4.5, R * 5.5), t: W(em, cfg.floorY, 0) }, top: { p: W(L * 0.5, L * 1.05, 0.01), t: W(L * 0.5, 0, 0) } };
}
let camTween = null;
function tweenCam(p, t, dur = 1100, extra = {}) { camTween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: p.clone(), t1: t.clone(), s: performance.now(), d: dur, ...extra }; }
$$('#views [data-v]').forEach(b => b.addEventListener('click', () => { if (mode !== 'orbit') backToOrbit(); $$('#views [data-v]').forEach(x => x.classList.remove('on')); b.classList.add('on'); const v = views()[b.dataset.v]; tweenCam(v.p, v.t); UL.click(); }));
$('#roofBtn').addEventListener('click', e => { const on = !ac.parts.roof[0].visible; ac.parts.roof.forEach(o => o.visible = on); G.traverse(o => { if (o.userData.rim) o.visible = !on; }); e.currentTarget.textContent = on ? 'Hide roof' : 'Show roof'; e.currentTarget.classList.toggle('on', on); });
function flyToSeat(s) { if (mode !== 'orbit') return; tweenCam(W(s.x - 4.5, 5, s.z + (s.z >= 0 ? 5 : -5)), W(s.x, cfg.floorY + 0.5, s.z)); }
$$('#skyChips [data-t]').forEach(b => b.addEventListener('click', () => setTod(b.dataset.t)));
function setTod(t) { world.setTime(t); $$('[data-t],[data-tod]').forEach(x => x.classList.toggle('on', (x.dataset.t || x.dataset.tod) === t)); UL.click(); if (mode !== 'orbit') cabinLight.intensity = t === 'night' ? 1.0 : 1.3; if (mode === 'window') drawFrame(); }

/* ---------- Sit (first-person 360°) ---------- */
const look = { yaw: 0, pitch: 0, drag: null, ox: 0, oy: 0, mx: 0, my: 0 }; let saved = null;
function saveOrbit() { if (mode === 'orbit') saved = { p: camera.position.clone(), t: controls.target.clone(), fov: camera.fov }; }
function setInterior(on) { ac.parts.roof.forEach(o => o.visible = on || $('#roofBtn').classList.contains('on')); G.traverse(o => { if (o.userData.rim) o.visible = !on; if (o.userData.label) o.visible = !on; }); cabinLight.intensity = on ? (world.time === 'night' ? 1.0 : 1.3) : 0; ac.setGlow(0); }
function sitDown(s) {
  saveOrbit(); closeWindowUI(); mode = 'sit'; controls.enabled = false; setHover(null); setInterior(true); ac.parts.shell.forEach(o => o.visible = true);
  camera.near = 0.03; camera.updateProjectionMatrix();
  const eye = seatEye(cfg, s); eye.x += OFF + 0.06; eye.y += 0.05;
  look.yaw = Math.PI / 2 + (s.yaw || 0) + (s.window ? (s.side === 'L' ? 0.62 : -0.62) : 0); look.pitch = -0.06;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(look.pitch, look.yaw, 0, 'YXZ'));
  tweenCam(eye, eye.clone().add(new THREE.Vector3(0, 0, -1).applyQuaternion(q)), 1300, { fov: 72, sit: true });
  $('#sitUI').classList.add('on'); ['#hint', '#views', '#legend', '#skyChips'].forEach(k => $(k).classList.add('hidden'));
  $('#sitCap').textContent = `Seated in ${s.id} · ${kind(s)} · drag to look around`; $('#sitWin').textContent = s.window ? 'Look out of the window' : 'View from the nearest window';
  UL.cabinHum(true);
}
function backToOrbit() {
  closeWindowUI(); if (mode === 'orbit') return; mode = 'orbit'; setInterior(false); ac.parts.shell.forEach(o => o.visible = true);
  ac.setGlow(world.time === 'night' ? 0.96 : 0);
  camera.near = 0.5; camera.updateProjectionMatrix();
  if (saved) { camera.fov = saved.fov; camera.updateProjectionMatrix(); camera.position.copy(saved.p); controls.target.copy(saved.t); }
  controls.enabled = true; $('#sitUI').classList.remove('on'); ['#hint', '#views', '#legend', '#skyChips'].forEach(k => $(k).classList.remove('hidden')); UL.cabinHum(false);
}
function lookDrag(e) { if (!look.drag) return; const dx = e.clientX - look.drag[0], dy = e.clientY - look.drag[1]; look.drag = [e.clientX, e.clientY]; look.yaw += dx * 0.005; look.pitch = Math.max(-1.2, Math.min(1.1, look.pitch + dy * 0.004)); }
$('#standBtn').addEventListener('click', backToOrbit); $('#sitWin').addEventListener('click', () => focusSeat && openWindow(focusSeat));
addEventListener('keydown', e => { if (e.key === 'Escape' && mode !== 'orbit') { if (mode === 'window' && wv.from === 'sit') sitDown(wv.seat); else backToOrbit(); } });

/* ---------- Window view (true 3D, from the actual window) ---------- */
const wv = { seat: null, shade: 0, from: 'orbit', base: { yaw: 0, pitch: 0 } };
function openWindow(s) {
  saveOrbit(); wv.from = mode === 'sit' ? 'sit' : 'orbit'; wv.seat = s; mode = 'window'; controls.enabled = false; setHover(null);
  setInterior(true); ac.parts.shell.forEach(o => o.visible = false); ac.parts.roof.forEach(o => o.visible = false);
  const xs = ac.parts.windowXs; const wx = xs.reduce((a, b) => Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a, xs[0]);
  const side = s.z > 0 ? 1 : -1, r = ac.profile(wx).r; const eye = new THREE.Vector3(wx + OFF, ac.parts.windowY, side * (r - 0.12));
  const wingMid = wing0[0] + wing0[2] * 0.5, toward = wx < wingMid ? 1 : -1;  // turn toward the wing
  const d = 0.24 * toward; wv.base.yaw = side > 0 ? Math.PI + d : -d; wv.base.pitch = -0.17;
  camera.near = 0.03; camera.fov = 62; camera.updateProjectionMatrix(); camera.position.copy(eye); camTween = null; look.ox = look.oy = 0;
  $('#wvTitle').textContent = `View from ${s.id}`;
  $('#wvSub').textContent = `${s.side === 'L' ? 'Left side' : 'Right side'} · ${s.window ? 'window seat' : kind(s).toLowerCase() + ' seat — nearest window'}${s.overWing ? ' · over the wing' : ''} · ${cfg.name}`;
  $('#wvSelect').classList.toggle('hidden', s.occ || pax.some(p => p.seat === s.id));
  $('#sitUI').classList.remove('on'); ['#hint', '#views', '#legend', '#skyChips'].forEach(k => $(k).classList.add('hidden'));
  $('#wvUI').classList.add('on'); drawFrame(); UL.cabinHum(true); UL.click(true);
}
function closeWindowUI() { $('#wvUI').classList.remove('on'); if (mode === 'window') ac.parts.shell.forEach(o => o.visible = true); }
$('#wvClose').addEventListener('click', () => { if (wv.from === 'sit') sitDown(wv.seat); else backToOrbit(); });
$('#wvSelect').addEventListener('click', () => { const s = wv.seat; backToOrbit(); selectSeat(s, true); });
$$('.wv-bar [data-tod]').forEach(b => b.addEventListener('click', () => setTod(b.dataset.tod)));
$('#shadeBtn').addEventListener('click', e => { const target = wv.shade > 0.5 ? 0 : 0.78, s0 = wv.shade, st = performance.now();
  const an = n => { const k = Math.min(1, (n - st) / 600); wv.shade = s0 + (target - s0) * (1 - Math.pow(1 - k, 3)); drawFrame(); if (k < 1) requestAnimationFrame(an); }; requestAnimationFrame(an);
  e.currentTarget.textContent = target ? 'Raise shade' : 'Lower shade'; UL.click(); });
$('#arBtn').addEventListener('click', async () => {
  try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { if (await DeviceOrientationEvent.requestPermission() !== 'granted') throw 0; } } catch { return toast('Motion access was not granted'); }
  let got = false; addEventListener('deviceorientation', e => { if (e.gamma == null) return; got = true; look.mx = Math.max(-1, Math.min(1, e.gamma / 35)) * -0.45; look.my = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 35)) * -0.3; });
  setTimeout(() => toast(got ? 'Motion look on — tilt your phone' : 'No motion sensor — move your mouse to look around'), 800); $('#arBtn').classList.add('on');
});
function drawFrame() {
  const cv = $('#wvFrame'), st = $('#stage'), dpr = Math.min(devicePixelRatio, 2), Wd = st.clientWidth, H = st.clientHeight; cv.width = Wd * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = Wd / 2, cy = H / 2 - 8, ww = Math.min(Wd * 0.42, H * 0.6), wh = Math.min(ww * 1.42, H * 0.84);
  const night = world.time === 'night', L = night ? 0.5 : 1;
  const win = new Path2D(); win.ellipse(cx, cy, ww / 2, wh / 2, 0, 0, Math.PI * 2);
  const wall = new Path2D(); wall.rect(0, 0, Wd, H); wall.addPath(win);
  const g = c.createLinearGradient(0, 0, Wd, H); g.addColorStop(0, `rgb(${238 * L | 0},${241 * L | 0},${246 * L | 0})`); g.addColorStop(1, `rgb(${200 * L | 0},${208 * L | 0},${220 * L | 0})`);
  c.fillStyle = g; c.fill(wall, 'evenodd');
  c.strokeStyle = 'rgba(120,135,155,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - ww * 1.1, 0); c.lineTo(cx - ww * 1.1, H); c.moveTo(cx + ww * 1.1, 0); c.lineTo(cx + ww * 1.1, H); c.stroke();
  for (let i = 0; i < 6; i++) { c.strokeStyle = `rgba(${150 - i * 14},${160 - i * 14},${176 - i * 14},${0.5 - i * 0.06})`; c.lineWidth = 22 - i * 3; c.beginPath(); c.ellipse(cx, cy, ww / 2 + 14 - i * 2.5, wh / 2 + 14 - i * 2.5, 0, 0, 7); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(cx, cy, ww / 2 + 26, wh / 2 + 26, 0, 0, 7); c.stroke();
  c.save(); c.clip(win);
  if (wv.shade > 0.01) { const sh = wh * wv.shade, sg = c.createLinearGradient(0, cy - wh / 2, 0, cy - wh / 2 + sh); sg.addColorStop(0, '#eef2f6'); sg.addColorStop(1, '#d3dbe5'); c.fillStyle = sg; c.fillRect(cx - ww / 2, cy - wh / 2, ww, sh); c.fillStyle = '#b6c2cf'; c.fillRect(cx - ww * 0.18, cy - wh / 2 + sh - 12, ww * 0.36, 8); }
  const rg = c.createLinearGradient(cx - ww / 2, cy - wh / 2, cx + ww / 2, cy + wh / 2); rg.addColorStop(0, 'rgba(255,255,255,.16)'); rg.addColorStop(0.35, 'rgba(255,255,255,0)'); rg.addColorStop(0.62, 'rgba(255,255,255,.05)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = rg; c.fillRect(0, 0, Wd, H); c.restore();
  c.fillStyle = 'rgba(40,50,70,.5)'; c.beginPath(); c.arc(cx, cy + wh * 0.36, 2.5, 0, 7); c.fill();
}

/* ---------- Loop ---------- */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate); const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  if (camTween) { const k = Math.min(1, (performance.now() - camTween.s) / camTween.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(camTween.p0, camTween.p1, e);
    if (camTween.fov) { const f0 = saved?.fov || 40; camera.fov = f0 + (camTween.fov - f0) * e; camera.updateProjectionMatrix(); }
    if (camTween.sit) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(look.pitch, look.yaw, 0, 'YXZ')); const la = new THREE.Vector3(0, 0, -1).applyQuaternion(q).add(camTween.p1); camera.lookAt(new THREE.Vector3().lerpVectors(camTween.t0, la, e)); }
    else controls.target.lerpVectors(camTween.t0, camTween.t1, e);
    if (k >= 1) camTween = null; }
  if (mode === 'sit' && !camTween) { camera.rotation.order = 'YXZ'; camera.rotation.set(look.pitch + look.my, look.yaw + look.mx, 0); }
  else if (mode === 'window') { camera.rotation.order = 'YXZ'; camera.rotation.set(wv.base.pitch + look.oy + look.my, wv.base.yaw + look.ox + look.mx, 0); }
  else if (mode === 'orbit') controls.update();
  world.update(dt, camera);
  for (const o of ac.parts.blink) { if (o.userData.blink === 'beacon') o.visible = (t % 1.2) < 0.12; if (o.userData.blink === 'strobe') o.intensity = (t % 1.5) < 0.06 ? 60 : 0; }
  G.traverse(o => { if (o.userData.spin) o.rotation.x += dt * 9; });
  renderer.render(scene, camera);
}

/* ---------------- Step 3: passengers ---------------- */
function buildPaxForm() {
  $('#paxForm').innerHTML = pax.map(p => `<div class="pcard"><h4><span class="av-dot" style="background:${PCOL[p.n - 1]}">P${p.n}</span>Passenger ${p.n} · Seat ${esc(p.seat)}</h4>
    <div class="form-grid">
      <div class="field"><label>Title</label><select name="title${p.n}"><option>Mr</option><option>Mrs</option><option>Ms</option><option>Dr</option><option>Rev</option></select></div>
      <div class="field"><label>First name</label><input name="first${p.n}" required maxlength="40" pattern="[A-Za-z' \\-]+" autocomplete="given-name" value="${esc(p.first)}"></div>
      <div class="field"><label>Last name</label><input name="last${p.n}" required maxlength="40" pattern="[A-Za-z' \\-]+" autocomplete="family-name" value="${esc(p.last)}"></div>
      <div class="field"><label>FlySmiLes no. (optional)</label><input name="ff${p.n}" inputmode="numeric" maxlength="12" pattern="[0-9]{6,12}"></div>
    </div></div>`).join('') + `<div class="pcard"><h4>Contact details</h4><div class="form-grid"><div class="field"><label>Email</label><input type="email" name="email" required maxlength="120" autocomplete="email"></div><div class="field"><label>Mobile</label><input name="mobile" type="tel" required maxlength="20" pattern="\\+?[0-9 ]{7,20}" placeholder="+94 7X XXX XXXX" autocomplete="tel"></div></div></div>
    <div class="row-btns"><button type="button" class="btn btn-ghost" id="bkSeats">← Back to seats</button><button class="btn btn-primary">Review booking →</button></div>`;
  $('#bkSeats').addEventListener('click', () => go(2));
  $('#paxForm').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target);
    pax.forEach(p => { const t = f.get('title' + p.n); p.title = ['Mr', 'Mrs', 'Ms', 'Dr', 'Rev'].includes(t) ? t : 'Mr'; p.first = String(f.get('first' + p.n)).trim().slice(0, 40); p.last = String(f.get('last' + p.n)).trim().slice(0, 40); });
    trip.email = String(f.get('email')).slice(0, 120); buildConfirm(); go(4); };
}
/* ---------------- Step 4: confirm ---------------- */
function buildConfirm() {
  const fare = trip.flight?.fare || 0, seatsTotal = pax.reduce((a, p) => a + fee(p), 0), total = fare * pax.length + seatsTotal;
  $('#confirmOut').innerHTML = `
   <div class="bp"><div class="l"><small class="ls3">SRILANKAN AIRLINES · ${esc(trip.flight?.no || 'UL 503')}</small>
     <div class="bp-route"><div><b>${esc(trip.from)}</b><br><small>${esc(apF[1])}</small></div><span>✈</span><div><b>${esc(trip.to)}</b><br><small>${esc(apT[1])}</small></div></div>
     <div class="bp-meta"><span>DATE<b>${esc(fmtDate(trip.dep))}</b></span><span>DEPARTS<b>${esc(trip.flight?.time || '08:40')}</b></span><span>CABIN<b>${esc(trip.cabin)}</b></span><span>AIRCRAFT<b>${esc(cfg.name.replace('Airbus ', ''))}</b></span></div>
     <div class="bp-pax">${pax.map(p => `<div><span>${esc(p.title)} ${esc(p.first)} ${esc(p.last)}</span><b>${esc(p.seat)}${p.nf ? ' + ' + esc(p.nfSeat) + ' (NF)' : ''}</b></div>`).join('')}</div></div>
    <div class="r"><h4>Price summary</h4>
     <div class="sum-row"><span>Fare × ${pax.length}</span><b>USD ${fare * pax.length}</b></div>
     <div class="sum-row"><span>Seat selection</span><b>USD ${seatsTotal}</b></div>
     <div class="sum-row sum-total"><span>Total</span><b>USD ${total}</b></div>
     <div class="notice">Payment is completed on the bank's secure payment page (IPG). This site never stores or handles card details.</div>
     <button type="button" class="btn btn-primary wide" id="payBtn">Confirm booking (demo)</button>
     <button type="button" class="btn btn-ghost wide" id="editBtn">← Edit</button></div></div>
   <div id="doneOut"></div>`;
  $('#editBtn').addEventListener('click', () => go(3));
  $('#payBtn').addEventListener('click', () => {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', rnd = crypto.getRandomValues(new Uint32Array(6)), pnr = Array.from(rnd, x => A[x % 32]).join('');
    UL.playChime();
    $('#doneOut').innerHTML = `<div class="pcard pnr-done"><div class="k">BOOKING CONFIRMED (DEMO)</div><div class="pnr">${esc(pnr)}</div><p class="muted">Your booking reference. A confirmation will be sent to ${esc(trip.email || 'your email')}.<br>Online check-in opens 48 hours before departure.</p><a class="btn btn-gold mt24" href="index.html">Back to home</a></div>`;
    $('#payBtn').disabled = true; $('#doneOut').scrollIntoView({ behavior: 'smooth' }); });
}

/* ---------------- Start ---------------- */
if (Q.get('manage')) { trip.flight = { no: 'UL 503', time: '08:40', fare: 0 }; go(2); } else go(1);
if (location.protocol === 'file:' || Q.get('debug') === '1') window.__UL = { get camera() { return camera; }, get mode() { return mode; }, seats, go, select: id => selectSeat(seatById[id], false), sit: id => sitDown(seatById[id]), view: id => openWindow(seatById[id]), tod: setTod, AC };
