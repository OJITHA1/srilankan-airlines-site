/* Procedural, to-scale Airbus models for SriLankan's fleet: A330-300, A320neo, A321neo.
   Units: metres. Nose at x = 0, tail toward +x. +z = left side (A seats), -z = right side (K / F seats). */
import * as THREE from '../vendor/three/three.module.js';

/* ---------------- Fleet data (SriLankan Airlines configurations) ---------------- */
const rowsX = (first, last, x0, pitch, gaps = {}) => { const o = {}; let x = x0; for (let r = first; r <= last; r++) { o[r] = x; x += pitch + (gaps[r] || 0); } return o; };

export const FLEET = {
  'A330-300': {
    name: 'Airbus A330-300', code: 'A330-343', engine: 'Rolls-Royce Trent 772B', seats: '28 Business · 269 Economy',
    L: 63.7, R: 2.82, noseLen: 8.2, tailStart: 52.4, floorY: -0.92, cabin: [5.6, 54.6],
    wing: { y: -1.62, dihedral: 5.5, sections: [[24.4, 2.6, 10.8, 0.15], [28.9, 10.0, 6.4, 0.115], [40.9, 29.4, 2.25, 0.095]],
      winglet: [[40.9, 29.4, 0.95, 2.1], [42.4, 29.85, 3.7, 0.95]] },
    engine: { z: 9.45, x: 24.3, y: -2.95, len: 5.7, r: 1.48, rIn: 1.26, rExit: 0.95, cone: 1.4 },
    htp: { x: 56.2, y: 0.45, z0: 0.6, z1: 9.7, c0: 5.8, c1: 1.95, sweep: 34 },
    vtp: { x: 52.3, y: 2.25, h: 9.1, c0: 9.2, c1: 3.4, sweep: 41 },
    doors: [5.9, 18.7, 35.9, 53.7], wFrom: 6.6, wTo: 53.3,
    layout() {
      const S = [];
      const bx = rowsX(1, 7, 8.2, 1.42);
      const BZ = { A: 1.86, D: 0.46, G: -0.46, K: -1.86 }, BY = { A: 0.5, D: -0.5, G: 0.5, K: -0.5 };
      for (let r = 1; r <= 7; r++) for (const L of 'ADGK') S.push({ row: r, L, cls: 'Business', x: bx[r], z: BZ[L], yaw: BY[L], window: 'AK'.includes(L), aisle: true });
      const EZ = { A: 2.14, C: 1.68, D: 0.69, E: 0.23, F: -0.23, G: -0.69, H: -1.68, K: -2.14 };
      const ex = { ...rowsX(20, 37, 19.95, 0.81), ...rowsX(50, 67, 38.25, 0.81) };
      const letters = r => ({ 36: 'ACDEFG', 37: 'ACDEFG', 61: 'ACDFGHK', 62: 'ACDFGHK', 63: 'ACDFGHK', 64: 'ACDFGHK', 65: 'ACDFGHK', 66: 'DFG', 67: 'DFG' }[r] || 'ACDEFGHK');
      for (const r of Object.keys(ex).map(Number)) for (const L of letters(r))
        S.push({ row: r, L, cls: 'Economy', x: ex[r], z: EZ[L], yaw: 0, window: 'AK'.includes(L), aisle: 'CDGH'.includes(L), legroom: r === 20 || r === 50, bassinet: (r === 20 || r === 50) && 'DEFG'.includes(L) });
      return S;
    },
    blocks: [[6.9, 1.4, 'full'], [17.6, 1.2, 'center'], [18.0, 1.4, 'sides'], [35.6, 2.2, 'sides'], [35.6, 1.4, 'center'], [53.6, 1.6, 'full']],
    divider: 17.0
  },
  'A320neo': {
    name: 'Airbus A320neo', code: 'A320-271N', engine: 'Next-generation turbofan (neo)', seats: '12 Business · 138 Economy',
    L: 37.57, R: 1.98, noseLen: 5.6, tailStart: 28.8, floorY: -0.62, cabin: [3.6, 28.6],
    wing: { y: -1.12, dihedral: 5.1, sections: [[13.0, 1.9, 6.4, 0.15], [15.15, 6.2, 3.95, 0.12], [20.6, 16.9, 1.55, 0.105]],
      sharklet: [[20.6, 16.9, 0.2, 1.45], [21.3, 17.45, 1.0, 1.05], [21.9, 17.6, 2.45, 0.55]] },
    engine: { z: 5.75, x: 11.6, y: -2.3, len: 4.4, r: 1.22, rIn: 1.08, rExit: 0.78, cone: 1.1 },
    htp: { x: 32.1, y: 0.35, z0: 0.4, z1: 6.2, c0: 3.7, c1: 1.3, sweep: 32 },
    vtp: { x: 29.4, y: 1.55, h: 5.9, c0: 5.7, c1: 1.95, sweep: 40 },
    doors: [3.1, 27.4], exits: [13.55, 14.25], wFrom: 3.8, wTo: 27.0,
    layout() { return narrowLayout(rowsX(6, 28, 7.6, 0.76, { 11: 0.25 }), r => 'ABCDEF', [6, 12], [13, 21]); },
    blocks: [[4.0, 1.0, 'full'], [25.9, 1.4, 'full']], divider: 6.9
  },
  'A321neo': {
    name: 'Airbus A321neo', code: 'A321-271N', engine: 'Next-generation turbofan (neo)', seats: '12 Business · 176 Economy',
    L: 44.51, R: 1.98, noseLen: 5.6, tailStart: 35.4, floorY: -0.62, cabin: [3.6, 35.2],
    wing: { y: -1.12, dihedral: 5.1, sections: [[17.2, 1.9, 6.4, 0.15], [19.35, 6.2, 3.95, 0.12], [24.8, 16.9, 1.55, 0.105]],
      sharklet: [[24.8, 16.9, 0.2, 1.45], [25.5, 17.45, 1.0, 1.05], [26.1, 17.6, 2.45, 0.55]] },
    engine: { z: 5.75, x: 15.8, y: -2.3, len: 4.4, r: 1.22, rIn: 1.08, rExit: 0.78, cone: 1.1 },
    htp: { x: 38.9, y: 0.35, z0: 0.4, z1: 6.2, c0: 3.7, c1: 1.3, sweep: 32 },
    vtp: { x: 36.2, y: 1.55, h: 5.9, c0: 5.7, c1: 1.95, sweep: 40 },
    doors: [3.1, 11.5, 21.0, 33.9], wFrom: 3.8, wTo: 33.4,
    layout() { return narrowLayout(rowsX(6, 35, 7.6, 0.77, { 10: 1.15, 21: 1.15 }), r => (r >= 34 ? 'ABEF' : 'ABCDEF'), [6, 11, 22], [17, 23]); },
    blocks: [[4.0, 1.0, 'full'], [32.6, 1.6, 'full']], divider: 6.9
  }
};
function narrowLayout(ex, letters, legRows, wingRows) {
  const S = [], BZ = { A: 1.24, C: 0.5, D: -0.5, F: -1.24 };
  [4.45, 5.42, 6.39].forEach((x, i) => { for (const L of 'ACDF') S.push({ row: i + 1, L, cls: 'Business', x, z: BZ[L], yaw: 0, window: 'AF'.includes(L), aisle: 'CD'.includes(L) }); });
  const EZ = { A: 1.42, B: 0.95, C: 0.48, D: -0.48, E: -0.95, F: -1.42 };
  for (const r of Object.keys(ex).map(Number)) for (const L of letters(r))
    S.push({ row: r, L, cls: 'Economy', x: ex[r], z: EZ[L], yaw: 0, window: 'AF'.includes(L), aisle: 'CD'.includes(L), legroom: legRows.includes(r), bassinet: r === legRows[0] && 'BCDE'.includes(L) });
  return S;
}
export function aircraftFor(code) { // pick by route: long-haul → A330-300, medium → A321neo, short → A320neo
  const long = ['LHR', 'FRA', 'CDG', 'MEL', 'SYD', 'NRT', 'PEK', 'PVG', 'SIN', 'KUL', 'BKK', 'HKG', 'CGK', 'DXB', 'DOH', 'RUH', 'DMM', 'KWI', 'AUH', 'MCT'];
  const med = ['DEL', 'BOM', 'DAC', 'KTM', 'BLR'];
  return long.includes(code) ? 'A330-300' : med.includes(code) ? 'A321neo' : 'A320neo';
}

/* ---------------- Fuselage profile ---------------- */
function profile(cfg, x) {
  const { L, R, noseLen, tailStart } = cfg;
  if (x <= noseLen) { const t = x / noseLen; const r = R * Math.pow(Math.max(0, 1 - Math.pow(1 - t, 1.9)), 0.56); return { r: Math.max(r, 0.002), y: -0.3 * R * Math.pow(1 - t, 1.7) }; }
  if (x >= tailStart) { const t = (x - tailStart) / (L - tailStart); const r = R * (1 - 0.86 * Math.pow(t, 1.45)); return { r, y: (R - r) * 0.93 }; }
  return { r: R, y: 0 };
}
/* custom lathe: u = around (phi), v = x / L. phi: 0 → +z (left), π/2 → bottom, π → -z (right), 3π/2 → top */
function hull(cfg, x0, x1, nx, phi0, phi1, nphi, inset = 0) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (x1 - x0) * i / nx, p = profile(cfg, x), r = Math.max(0.001, p.r - inset);
    for (let j = 0; j <= nphi; j++) {
      const phi = phi0 + (phi1 - phi0) * j / nphi;
      pos.push(x, p.y - r * Math.sin(phi), r * Math.cos(phi));
      uv.push((phi + Math.PI / 2) / (Math.PI * 2), x / cfg.L);
    }
  }
  const w = nphi + 1;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nphi; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ---------------- Lofted lifting surfaces (NACA-style airfoils) ---------------- */
function airfoil(n = 22) { // returns [t, yUpper/yLower] loop, TE→LE→TE
  const pts = [], f = t => 5 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1036 * t ** 4);
  for (let i = n; i >= 0; i--) { const t = (1 - Math.cos(Math.PI * i / n)) / 2; pts.push([t, f(t) + 0.02 * Math.sin(Math.PI * t)]); }
  for (let i = 1; i < n; i++) { const t = (1 - Math.cos(Math.PI * i / n)) / 2; pts.push([t, -f(t) * 0.85 + 0.02 * Math.sin(Math.PI * t)]); }
  return pts;
}
const AF = airfoil();
/* sections: [{le: Vector3, chord, th}], thickness axis 'y' (wings) or 'z' (fins) */
function loft(sections, thickAxis = 'y', mirrorZ = false) {
  const pos = [], uv = [], idx = [], m = AF.length;
  sections.forEach((s, si) => {
    for (let k = 0; k < m; k++) {
      const [t, yy] = AF[k], x = s.le.x + t * s.chord, d = yy * s.th * s.chord;
      const p = thickAxis === 'y' ? [x, s.le.y + d, s.le.z] : [x, s.le.y, s.le.z + d];
      if (mirrorZ) p[2] = -p[2];
      pos.push(...p); uv.push(t, si / (sections.length - 1));
    }
  });
  for (let si = 0; si < sections.length - 1; si++) for (let k = 0; k < m; k++) {
    const a = si * m + k, b = si * m + (k + 1) % m, c = a + m, d = b + m;
    mirrorZ ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d);
  }
  // tip cap
  const base = (sections.length - 1) * m, cIdx = pos.length / 3, s = sections.at(-1);
  pos.push(s.le.x + s.chord * 0.45, s.le.y, mirrorZ ? -s.le.z : s.le.z); uv.push(0.5, 1);
  for (let k = 0; k < m; k++) mirrorZ ? idx.push(cIdx, base + (k + 1) % m, base + k) : idx.push(cIdx, base + k, base + (k + 1) % m);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ---------------- Textures ---------------- */
function tex(w, h, draw, srgb = true, flip = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = flip; return t; }
function liveryTexture(cfg) {
  const W = 1024, H = 4096, L = cfg.L, R = cfg.R;
  const u = phi => (phi + Math.PI / 2) / (Math.PI * 2) * W, v = x => x / L * H;
  return tex(W, H, (c) => {
    c.fillStyle = '#f7f9fc'; c.fillRect(0, 0, W, H);
    // subtle panel lines
    c.strokeStyle = 'rgba(120,135,155,.10)'; c.lineWidth = 2; for (let x = 0; x < L; x += 1.6) { c.beginPath(); c.moveTo(0, v(x)); c.lineTo(W, v(x)); c.stroke(); }
    // lower fuselage: light grey belly
    c.fillStyle = '#e3e8ee'; c.fillRect(u(Math.PI / 2 - 0.95), 0, u(Math.PI / 2 + 0.95) - u(Math.PI / 2 - 0.95), H);
    // cheatlines (both sides): sky blue + navy
    for (const [ph, col, wd] of [[0.62, '#3fa3ea', 10], [0.72, '#0b2f6e', 14], [Math.PI - 0.62, '#3fa3ea', 10], [Math.PI - 0.72, '#0b2f6e', 14]]) {
      c.fillStyle = col; c.fillRect(u(ph) - wd / 2, v(cfg.noseLen * 0.55), wd, v(L * 0.86) - v(cfg.noseLen * 0.55)); }
    // windows
    const wy = 0.3 * R / 2.82, aL = -Math.asin(wy / R), aR = Math.PI + Math.asin(wy / R);
    const ww = 0.33 / (2 * Math.PI * R) * W, wh = 0.23 / L * H;
    c.fillStyle = '#16233d';
    for (let x = cfg.wFrom; x <= cfg.wTo; x += 0.533) { if (cfg.doors.some(d => Math.abs(x - d) < 0.75)) continue;
      for (const a of [aL, aR]) { c.beginPath(); c.roundRect(u(a) - ww / 2, v(x) - wh / 2, ww, wh, Math.min(ww, wh) * 0.45); c.fill(); } }
    // doors
    c.strokeStyle = '#9eacbd'; c.lineWidth = 3;
    const dw = 1.07 / L * H, dh = 1.95 / (2 * Math.PI * R) * W;
    for (const d of cfg.doors) for (const a of [aL, aR]) { c.beginPath(); c.roundRect(u(a) - dh * 0.42, v(d) - dw / 2, dh, dw, 10); c.stroke(); }
    for (const d of (cfg.exits || [])) for (const a of [aL, aR]) { c.beginPath(); c.roundRect(u(a) - dh * 0.25, v(d) - dw * 0.3, dh * 0.6, dw * 0.6, 8); c.stroke(); }
    // cockpit windows (top-forward)
    c.fillStyle = '#0d1a30';
    const cx = cfg.noseLen * 0.72;
    const U2 = a => u(a < -Math.PI / 2 ? a + 2 * Math.PI : a);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a0 = -Math.PI / 2 + s * (0.06 + i * 0.32), a1 = a0 + s * 0.27, x0 = cx + i * 0.12;
      c.beginPath(); c.moveTo(U2(a0), v(x0)); c.lineTo(U2(a1), v(x0 + 0.1)); c.lineTo(U2(a1), v(x0 + 0.62 - i * 0.08)); c.lineTo(U2(a0), v(x0 + 0.6 - i * 0.06)); c.closePath(); c.fill(); }
    // wordmark (airline name, plain type — swap for official artwork when supplied)
    const fs = Math.round(0.95 / L * H);
    c.font = `italic 600 ${fs}px Fraunces, Georgia, serif`; c.fillStyle = '#0b2f6e'; c.textBaseline = 'middle';
    const tx = cfg.L * 0.17, ang = 0.32;
    c.save(); c.setTransform(0, 1, 1, 0, u(-ang), v(tx)); c.fillText('SriLankan', 0, 0); c.restore();
    c.save(); const wlen = c.measureText('SriLankan').width; c.setTransform(0, -1, -1, 0, u(Math.PI + ang), v(tx) + wlen); c.fillText('SriLankan', 0, 0); c.restore();
  }, true, false);
}
function windowGlowTexture(cfg) {
  const W = 1024, H = 4096, L = cfg.L, R = cfg.R;
  const u = phi => (phi + Math.PI / 2) / (Math.PI * 2) * W, v = x => x / L * H;
  return tex(W, H, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const wy = 0.3 * R / 2.82, aL = -Math.asin(wy / R), aR = Math.PI + Math.asin(wy / R), ww = 0.3 / (2 * Math.PI * R) * W, wh = 0.2 / L * H;
    c.fillStyle = '#ffd7a0';
    for (let x = cfg.wFrom; x <= cfg.wTo; x += 0.533) { if (cfg.doors.some(d => Math.abs(x - d) < 0.75)) continue; for (const a of [aL, aR]) { c.beginPath(); c.roundRect(u(a) - ww / 2, v(x) - wh / 2, ww, wh, Math.min(ww, wh) * 0.45); c.fill(); } }
    c.fillStyle = '#9fc6ff'; const cx = cfg.noseLen * 0.72; c.fillRect(u(-Math.PI / 2 + 0.06) - 2, v(cx), 4, 4);
  }, true, false);
}
function finTexture() {
  return tex(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, h, w, 0); g.addColorStop(0, '#061a42'); g.addColorStop(0.55, '#0f4fa8'); g.addColorStop(1, '#3fa3ea'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // original emblem placeholder: sun + wave
    c.fillStyle = '#e8a23a'; c.beginPath(); c.arc(w * 0.62, h * 0.38, 70, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.32, h * 0.6); c.quadraticCurveTo(w * 0.6, h * 0.46, w * 0.92, h * 0.56); c.stroke();
    c.lineWidth = 10; c.globalAlpha = .6; c.beginPath(); c.moveTo(w * 0.38, h * 0.7); c.quadraticCurveTo(w * 0.62, h * 0.6, w * 0.9, h * 0.66); c.stroke();
  });
}

/* ---------------- Build ---------------- */
/* opts.cutaway: remove the cabin roof; returns { group, cfg, parts } */
export function buildAircraft(type = 'A330-300', opts = {}) {
  const cfg = FLEET[type]; const G = new THREE.Group(); G.name = type;
  const parts = { shell: [], interior: [], roof: [], exteriorOnly: [], blink: [] };
  const paint = new THREE.MeshPhysicalMaterial({ map: liveryTexture(cfg), emissiveMap: windowGlowTexture(cfg), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.3, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.18, side: THREE.DoubleSide });
  const wingMat = new THREE.MeshPhysicalMaterial({ color: 0xb9c3ce, roughness: 0.34, metalness: 0.45, clearcoat: 0.3, side: THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ color: 0xaab4c0, roughness: 0.22, metalness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x141b27, roughness: 0.5, metalness: 0.6 });
  const navy = new THREE.MeshPhysicalMaterial({ color: 0x0b2f6e, roughness: 0.3, clearcoat: 0.6 });
  const whitePaint = new THREE.MeshPhysicalMaterial({ color: 0xf5f7fa, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 });

  // fuselage
  const NPH = 96;
  if (opts.cutaway) {
    const cut = 1.12, [c0, c1] = cfg.cabin;
    const nose = new THREE.Mesh(hull(cfg, 0, c0, 60, -Math.PI / 2, 1.5 * Math.PI, NPH), paint);
    const cab = new THREE.Mesh(hull(cfg, c0, c1, 120, -Math.PI / 2 + cut, 1.5 * Math.PI - cut, NPH), paint);
    const tail = new THREE.Mesh(hull(cfg, c1, cfg.L, 50, -Math.PI / 2, 1.5 * Math.PI, NPH), paint);
    const lining = new THREE.Mesh(hull(cfg, c0, c1, 60, -Math.PI / 2 + cut, 1.5 * Math.PI - cut, NPH, 0.07),
      new THREE.MeshStandardMaterial({ color: 0xeef1f5, roughness: 0.85, side: THREE.DoubleSide }));
    const roof = new THREE.Mesh(hull(cfg, c0, c1, 60, -Math.PI / 2 - cut, -Math.PI / 2 + cut, 24, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xf3f5f8, roughness: 0.8, side: THREE.DoubleSide }));
    roof.visible = false; parts.roof.push(roof);
    G.add(nose, cab, tail, lining, roof); parts.shell.push(cab, lining); parts.cut = cut;
    // cut-edge trim
    const rim = new THREE.MeshStandardMaterial({ color: 0x3fa3ea, emissive: 0x3fa3ea, emissiveIntensity: 0.35, roughness: 0.4 });
    for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(c1 - c0, 0.05, 0.12), rim); b.position.set((c0 + c1) / 2, cfg.R * Math.sin(cut) * 1.0 - 0.0, s * cfg.R * Math.cos(cut)); b.position.y = cfg.R * Math.cos(Math.PI / 2 - cut + 0) ; b.position.y = Math.sin(cut) * cfg.R; b.position.y = cfg.R * Math.sin(Math.PI/2 - cut) * 0 + cfg.R * Math.cos(cut); b.position.z = s * cfg.R * Math.sin(cut); b.userData.rim = true; G.add(b); parts.shell.push(b); }
    // floor
    const fw = 2 * Math.sqrt(cfg.R ** 2 - cfg.floorY ** 2) - 0.06;
    const carpet = tex(512, 512, (c, w, h) => { c.fillStyle = '#21386a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(143,208,247,.16)'; c.lineWidth = 2;
      for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { c.beginPath(); c.arc(x + 32, y + 32, 13, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y + 32); c.lineTo(x + 18, y + 32); c.stroke(); } });
    carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping; carpet.repeat.set((c1 - c0) / 2, fw / 2);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(c1 - c0, 0.08, fw), new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 }));
    floor.position.set((c0 + c1) / 2, cfg.floorY - 0.04, 0); G.add(floor); parts.interior.push(floor);
    // bulkheads
    const bhM = new THREE.MeshStandardMaterial({ color: 0xdfe5ec, roughness: 0.7, side: THREE.DoubleSide });
    for (const x of [c0, c1]) { const p = profile(cfg, x); const bh = new THREE.Mesh(new THREE.CircleGeometry(p.r - 0.04, 64), bhM); bh.rotation.y = Math.PI / 2; bh.position.set(x + (x === c0 ? 0.02 : -0.02), p.y, 0); G.add(bh); parts.interior.push(bh); }
    // inner window panes (lit sky)
    const paneTex = tex(128, 192, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f7fd6'); g.addColorStop(.55, '#a9d8fb'); g.addColorStop(.62, '#eef7ff'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 50); c.fill();
      c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(Math.random() * w, h * 0.62 + Math.random() * h * 0.3, 18 + Math.random() * 26, 6 + Math.random() * 8, 0, 0, 7); c.fill(); } c.restore();
      c.strokeStyle = 'rgba(60,75,100,.35)'; c.lineWidth = 6; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 50); c.stroke(); });
    const xs = []; for (let x = cfg.wFrom; x <= cfg.wTo; x += 0.533) if (!cfg.doors.some(d => Math.abs(x - d) < 0.75) && x > c0 && x < c1) xs.push(x);
    const wy = 0.3 * cfg.R / 2.82, wr = Math.sqrt(cfg.R ** 2 - wy ** 2) - 0.1;
    const panes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.25, 0.36), new THREE.MeshBasicMaterial({ map: paneTex, transparent: true }), xs.length * 2);
    const d = new THREE.Object3D(); let k = 0;
    for (const x of xs) for (const s of [1, -1]) { d.position.set(x, wy, s * wr); d.rotation.set(0, s > 0 ? Math.PI : 0, 0); d.updateMatrix(); panes.setMatrixAt(k++, d.matrix); }
    G.add(panes); parts.shell.push(panes); parts.windowXs = xs; parts.windowY = wy;
    // galleys / lavatories / class divider
    const galM = new THREE.MeshPhysicalMaterial({ color: 0xe6ebf1, roughness: 0.45, clearcoat: 0.3 });
    const hgt = Math.min(1.95, cfg.R * 2 - 0.6 - (cfg.R - 1.98) * 0);
    for (const [x, len, kind] of cfg.blocks) {
      const add = (z, w) => { const b = new THREE.Mesh(new THREE.BoxGeometry(len, hgt, w), galM); b.position.set(x, cfg.floorY + hgt / 2, z); G.add(b); parts.interior.push(b); };
      const side = cfg.R > 2.5 ? 1.75 : 1.2, sw = cfg.R > 2.5 ? 1.5 : 1.1;
      if (kind === 'full' || kind === 'sides') { add(side, sw); add(-side, sw); }
      if (kind === 'full' || kind === 'center') add(0, cfg.R > 2.5 ? 1.2 : 0.01);
    }
    const cur = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.75, fw * 0.92), new THREE.MeshStandardMaterial({ color: 0x1659b8, transparent: true, opacity: 0.45 }));
    cur.position.set(cfg.divider, cfg.floorY + 0.9, 0); G.add(cur); parts.interior.push(cur);
    // overhead bins (roof mode only)
    const binM = new THREE.MeshPhysicalMaterial({ color: 0xf7f9fc, roughness: 0.4, clearcoat: 0.4 });
    const binZ = cfg.R > 2.5 ? [1.92, -1.92, 0.6, -0.6] : [1.3, -1.3];
    for (const z of binZ) { const b = new THREE.Mesh(new THREE.BoxGeometry(c1 - c0 - 2, 0.42, 0.7), binM); b.position.set((c0 + c1) / 2, cfg.R * 0.52, z); b.visible = false; G.add(b); parts.roof.push(b); }
  } else {
    G.add(new THREE.Mesh(hull(cfg, 0, cfg.L, 220, -Math.PI / 2, 1.5 * Math.PI, NPH), paint));
  }

  // wings, winglets/sharklets
  const W = cfg.wing, dih = Math.tan(W.dihedral * Math.PI / 180);
  for (const s of [1, -1]) {
    const secs = W.sections.map(([x, z, ch, th]) => ({ le: new THREE.Vector3(x, W.y + (z - W.sections[0][1]) * dih, z), chord: ch, th }));
    const wing = new THREE.Mesh(loft(secs, 'y', s < 0), wingMat); G.add(wing);
    const tipY = W.y + (W.sections.at(-1)[1] - W.sections[0][1]) * dih;
    const wl = W.winglet || W.sharklet;
    const wsecs = wl.map(([x, z, y, ch]) => ({ le: new THREE.Vector3(x, tipY + y - wl[0][2], z), chord: ch, th: 0.09 }));
    const tipG = loftVertical(wsecs, s < 0); const tip = new THREE.Mesh(tipG, whitePaint); G.add(tip);
    // tip livery accent
    const acc = new THREE.Mesh(loftVertical(wsecs.slice(-2).map((q, i) => ({ ...q, le: q.le.clone().add(new THREE.Vector3(0.02, i ? 0 : 0.0, 0)) })), s < 0), navy); acc.scale.set(1, 1, 1.004); G.add(acc);
    // nav light + strobe
    const last = W.sections.at(-1); const nl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshBasicMaterial({ color: s > 0 ? 0xff2a3a : 0x22ff66 }));
    nl.position.set(last[0] + 0.25, tipY + 0.05, s * (last[1] + 0.08)); nl.userData.blink = 'nav'; G.add(nl); parts.blink.push(nl);
    const sb = new THREE.PointLight(0xffffff, 0, 30); sb.position.copy(nl.position); sb.userData.blink = 'strobe'; G.add(sb); parts.blink.push(sb);
    // flap-track fairings
    const ff = new THREE.SphereGeometry(1, 16, 10);
    const fz = cfg.R > 2.5 ? [6.2, 12.5, 17.5, 22.5] : [4.0, 8.0, 11.5];
    for (const z of fz) { const zz = Math.min(z, last[1] - 1); const t = (zz - W.sections[0][1]) / (last[1] - W.sections[0][1]);
      const teX = lerpTE(W.sections, zz); const f = new THREE.Mesh(ff, whitePaint); f.scale.set(cfg.R > 2.5 ? 1.7 : 1.1, cfg.R > 2.5 ? 0.32 : 0.22, cfg.R > 2.5 ? 0.28 : 0.2);
      f.position.set(teX - 0.4, W.y + (zz - W.sections[0][1]) * dih - 0.28, s * zz); G.add(f); }
    // engine + pylon
    G.add(buildEngine(cfg, s, whitePaint, metal, dark, navy));
  }
  // belly fairing
  const bf = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), whitePaint);
  const ws = W.sections[0]; bf.scale.set(ws[2] * 0.95, cfg.R * 0.32, cfg.R * 0.82); bf.position.set(ws[0] + ws[2] * 0.48, -cfg.R * 0.78, 0); G.add(bf);
  // horizontal stabiliser
  const H = cfg.htp, ht = Math.tan(H.sweep * Math.PI / 180);
  for (const s of [1, -1]) {
    const hs = [{ le: new THREE.Vector3(H.x, H.y, H.z0), chord: H.c0, th: 0.11 }, { le: new THREE.Vector3(H.x + ht * (H.z1 - H.z0), H.y + (H.z1 - H.z0) * 0.1, H.z1), chord: H.c1, th: 0.1 }];
    G.add(new THREE.Mesh(loft(hs, 'y', s < 0), wingMat));
  }
  // vertical fin with livery texture
  const V = cfg.vtp, vt = Math.tan(V.sweep * Math.PI / 180);
  const vs = [{ le: new THREE.Vector3(V.x, V.y, 0), chord: V.c0, th: 0.12 }, { le: new THREE.Vector3(V.x + vt * V.h, V.y + V.h, 0), chord: V.c1, th: 0.1 }];
  const vg = loftVertical(vs, false); planarUV(vg, 'xy');
  const fin = new THREE.Mesh(vg, new THREE.MeshPhysicalMaterial({ map: finTexture(), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 })); G.add(fin);
  // dorsal fillet
  const df = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), whitePaint); df.scale.set(V.c0 * 0.55, 0.45, 0.3); df.position.set(V.x - 0.6, V.y + 0.05, 0); G.add(df);
  // APU exhaust
  const apu = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 20), dark); apu.rotation.z = Math.PI / 2; const pe = profile(cfg, cfg.L - 0.1); apu.position.set(cfg.L + 0.1, pe.y, 0); G.add(apu);
  // anti-collision beacons
  for (const y of [cfg.R + 0.05, -cfg.R - 0.05]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff2020 })); b.position.set(cfg.L * 0.45, y, 0); b.userData.blink = 'beacon'; G.add(b); parts.blink.push(b); }

  G.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  parts.paint = paint;
  return { group: G, cfg, parts, profile: x => profile(cfg, x), setGlow(v) { paint.emissiveIntensity = v; } };
}
function lerpTE(secs, z) { for (let i = 0; i < secs.length - 1; i++) { const [x0, z0, c0] = secs[i], [x1, z1, c1] = secs[i + 1]; if (z <= z1) { const t = (z - z0) / (z1 - z0); return x0 + c0 + t * ((x1 + c1) - (x0 + c0)); } } const s = secs.at(-1); return s[0] + s[2]; }
function loftVertical(sections, mirrorZ) { // thickness along z, span along y
  const g = loft(sections, 'z', false); if (mirrorZ) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); g.index.array.reverse(); g.computeVertexNormals(); } return g;
}
function planarUV(g, axes) { g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y)); uv.needsUpdate = true; }

function buildEngine(cfg, s, paint, metal, dark, navy) {
  const E = cfg.engine, g = new THREE.Group();
  // nacelle profile (lathe around x)
  const n = [], L = E.len;
  const prof = t => { // t 0 (intake) → 1 (fan exit)
    if (t < 0.12) return E.rIn + (E.r - E.rIn) * Math.sin(t / 0.12 * Math.PI / 2);
    if (t < 0.5) return E.r;
    return E.r - (E.r - E.rExit) * Math.pow((t - 0.5) / 0.5, 1.6);
  };
  for (let i = 0; i <= 40; i++) { const t = i / 40; n.push(new THREE.Vector2(prof(t), t * L)); }
  const outer = new THREE.LatheGeometry(n, 64); outer.rotateZ(-Math.PI / 2);
  const nac = new THREE.Mesh(outer, paint); g.add(nac);
  // intake lip (polished)
  const lip = new THREE.Mesh(new THREE.TorusGeometry(E.rIn * 0.98, 0.1 * E.r, 16, 64), metal); lip.rotation.y = Math.PI / 2; lip.position.x = 0.02; g.add(lip);
  // inner duct + fan
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(E.rIn * 0.96, E.rIn * 0.96, L * 0.35, 48, 1, true), dark); duct.rotation.z = Math.PI / 2; duct.position.x = L * 0.17; g.add(duct);
  const fan = new THREE.Mesh(new THREE.CircleGeometry(E.rIn * 0.95, 48), new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: 0.85, roughness: 0.35 }));
  fan.rotation.y = -Math.PI / 2; fan.position.x = L * 0.28; g.add(fan);
  const bladeM = new THREE.MeshStandardMaterial({ color: 0x5d6777, metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide });
  const blades = new THREE.Group(); blades.position.x = L * 0.27;
  for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.12, E.rIn * 0.85), bladeM); b.position.y = E.rIn * 0.5; b.rotation.y = 0.6; const p = new THREE.Group(); p.rotation.x = i / 22 * Math.PI * 2; p.add(b); blades.add(p); }
  blades.userData.spin = true; g.add(blades);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(E.rIn * 0.28, E.rIn * 0.7, 32), metal); spinner.rotation.z = Math.PI / 2; spinner.position.x = L * 0.27 - E.rIn * 0.3; g.add(spinner);
  // navy accent band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(E.r * 1.004, E.r * 1.004, L * 0.07, 64, 1, true), navy); band.rotation.z = Math.PI / 2; band.position.x = L * 0.42; g.add(band);
  // core + exhaust cone
  const core = new THREE.Mesh(new THREE.CylinderGeometry(E.rExit * 0.78, E.rExit * 0.92, E.cone, 40, 1, true), metal); core.rotation.z = -Math.PI / 2; core.position.x = L + E.cone / 2 - 0.1; g.add(core);
  const plug = new THREE.Mesh(new THREE.ConeGeometry(E.rExit * 0.5, E.cone * 0.9, 32), dark); plug.rotation.z = -Math.PI / 2; plug.position.x = L + E.cone + 0.25; g.add(plug);
  g.position.set(E.x, E.y, s * E.z);
  // pylon
  const W = cfg.wing, dih = Math.tan(W.dihedral * Math.PI / 180), wy = W.y + (E.z - W.sections[0][1]) * dih;
  const py = loftVertical([{ le: new THREE.Vector3(E.x + L * 0.3, E.y + E.r * 0.7, s * E.z), chord: L * 0.85, th: 0.14 }, { le: new THREE.Vector3(E.x + L * 0.55, wy - 0.05, s * E.z), chord: L * 0.95, th: 0.12 }], false);
  const pyl = new THREE.Mesh(py, paint);
  const wrap = new THREE.Group(); wrap.add(g, pyl); return wrap;
}

/* Seat world position helper */
export function seatEye(cfg, s) { return new THREE.Vector3(s.x + (s.cls === 'Business' && cfg.R > 2.5 ? 0.1 : 0.12), cfg.floorY + (s.cls === 'Business' && cfg.R > 2.5 ? 1.18 : 1.14), s.z); }
