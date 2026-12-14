/* Art-directed gradient sky with sun/moon, procedural cloud sea, stars, sun light + sky-driven reflections */
import * as THREE from '../vendor/three/three.module.js';

export const TIMES = {
  sunrise: { elev: 6, az: 100, zen: 0x24397a, mid: 0x8a7cb8, hor: 0xffc49a, sunDisc: 0xfff0d0, glow: 0xffb27a, exp: 0.62, sunCol: 0xffc39a, sunI: 2.0, hemi: 0.6, cloud: [1.0, 0.84, 0.74], shade: [0.5, 0.46, 0.6], fog: 0xf0bfa2, glowWin: 0.35, sz: 0.9997 },
  day: { elev: 40, az: 140, zen: 0x175bb8, mid: 0x4f9ce6, hor: 0xd3ebfb, sunDisc: 0xffffff, glow: 0xfff6dc, exp: 0.68, sunCol: 0xffffff, sunI: 2.8, hemi: 0.95, cloud: [1.0, 1.0, 1.0], shade: [0.66, 0.74, 0.86], fog: 0xcfe7fa, glowWin: 0, sz: 0.9997 },
  sunset: { elev: 4, az: 250, zen: 0x141d55, mid: 0x8e4a86, hor: 0xffa565, sunDisc: 0xffe2b0, glow: 0xc8683a, exp: 0.6, sunCol: 0xff9a5a, sunI: 2.0, hemi: 0.55, cloud: [1.0, 0.74, 0.58], shade: [0.46, 0.38, 0.55], fog: 0xe9a07e, glowWin: 0.5, sz: 0.9997 },
  night: { elev: 28, az: 210, zen: 0x02071a, mid: 0x0a1b44, hor: 0x1d3a6e, sunDisc: 0xeef2ff, glow: 0x7f95d8, exp: 0.85, sunCol: 0x9fb2ea, sunI: 0.7, hemi: 0.28, cloud: [0.36, 0.43, 0.62], shade: [0.09, 0.12, 0.22], fog: 0x14284f, glowWin: 1.6, sz: 0.99993 }
};
const skyVert = `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix*vec4(position,1.)).xyz - cameraPosition); vec4 p = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); gl_Position = p.xyww; }`;
const skyFrag = `uniform vec3 zen, mid, hor, sunDir, sunDisc, glow; uniform float sz; varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = d.y;
  vec3 c = mix(hor, mid, smoothstep(-0.02, 0.28, h)); c = mix(c, zen, smoothstep(0.25, 0.95, h));
  c = mix(c, hor*0.85, smoothstep(0.0, -0.25, h));
  float s = max(dot(d, normalize(sunDir)), 0.0);
  c += glow * (pow(s, 6.0)*0.25 + pow(s, 48.0)*0.45);
  c = mix(c, sunDisc, smoothstep(sz, sz + 0.00015, s));
  gl_FragColor = vec4(c, 1.0); }`;
function makeSky(r) { const m = new THREE.ShaderMaterial({ uniforms: { zen: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunDisc: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sz: { value: 0.9997 } },
  vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), m); mesh.frustumCulled = false; mesh.renderOrder = -1; return mesh; }

const cloudVert = `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const cloudFrag = `
uniform float uTime; uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uFog; uniform vec2 uSun; uniform float uCover; uniform vec3 uCam;
varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0., a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<6;i++){ v+=a*n(p); p=m*p; a*=.5; } return v; }
void main(){
  vec2 p = vW.xz*0.0045 - vec2(uTime*0.012, 0.0);
  float d = fbm(p);
  float c = smoothstep(1.0-uCover, 1.0-uCover+0.28, d);
  float d2 = fbm(p + uSun*0.06);
  float lit = clamp(0.55 + (d - d2)*5.0, 0.0, 1.0);
  vec3 col = mix(uShade, uLit, lit);
  col = mix(col*0.92, col, smoothstep(0.4,0.9,d));
  float dist = length(vW.xz - uCam.xz);
  float fog = 1.0 - exp(-dist*0.00042);
  vec3 sea = mix(vec3(0.08,0.24,0.40), uFog, 0.35) * (uShade.b*1.3);
  vec3 base = mix(sea, col, c);
  gl_FragColor = vec4(mix(base, uFog, clamp(fog,0.,1.)), 1.0);
}`;

export function createWorld(renderer, scene, opts = {}) {
  const sky = makeSky(15000); scene.add(sky);
  const U = sky.material.uniforms;
  const sunDir = new THREE.Vector3();
  const sun = new THREE.DirectionalLight(0xffffff, 2.5); scene.add(sun); scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0xdcefff, 0x6a7a90, 0.9); scene.add(hemi);
  if (opts.shadows) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = -45; c.right = 45; c.top = 45; c.bottom = -45; c.near = 1; c.far = 300; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; }

  // cloud sea
  const cu = { uTime: { value: 0 }, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uSun: { value: new THREE.Vector2() }, uCover: { value: opts.cover ?? 0.62 }, uCam: { value: new THREE.Vector3() } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000, 1, 1), new THREE.ShaderMaterial({ uniforms: cu, vertexShader: cloudVert, fragmentShader: cloudFrag, depthWrite: true }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = opts.cloudY ?? -140; scene.add(sea);

  // near cloud puffs (lit sprites) for depth
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 14; i++) { const x = 50 + Math.random() * 156, y = 110 + Math.random() * 60, r = 40 + Math.random() * 60; const gr = g.createRadialGradient(x, y - r * .25, r * .1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.5, 'rgba(250,252,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const puffs = [];
  const nP = opts.puffs ?? 0, area = opts.puffArea ?? 900;
  for (let i = 0; i < nP; i++) {
    const m = new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0.85, fog: false });
    const sp = new THREE.Sprite(m); const s = 40 + Math.random() * 90; sp.scale.set(s * 1.8, s, 1);
    sp.position.set((Math.random() - 0.5) * area * 2, (opts.cloudY ?? -140) + 10 + Math.random() * 60 + (opts.puffLift ?? 0), (Math.random() - 0.5) * area * 2);
    sp.userData.v = 0.6 + Math.random() * 0.8; scene.add(sp); puffs.push(sp);
  }

  // stars
  const sg = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 2500; i++) { const v = new THREE.Vector3().randomDirection(); if (v.y < 0.02) v.y = Math.abs(v.y) + 0.02; v.multiplyScalar(9000); sp.push(v.x, v.y, v.z); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);

  // environment (reflections) from the sky
  const pmrem = new THREE.PMREMGenerator(renderer); const envScene = new THREE.Scene(); const envSky = makeSky(100); envScene.add(envSky);
  const envSea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0xffffff })); envSea.rotation.x = -Math.PI / 2; envSea.position.y = -20; envScene.add(envSea);
  let envRT = null, current = 'day'; const listeners = [];
  function setTime(name) {
    const T = TIMES[name] || TIMES.day; current = name;
    const phi = THREE.MathUtils.degToRad(90 - T.elev), th = THREE.MathUtils.degToRad(T.az);
    sunDir.setFromSphericalCoords(1, phi, th);
    for (const u of [U, envSky.material.uniforms]) { u.zen.value.set(T.zen); u.mid.value.set(T.mid); u.hor.value.set(T.hor); u.sunDisc.value.set(T.sunDisc); u.glow.value.set(T.glow); u.sunDir.value.copy(sunDir); u.sz.value = T.sz; }
    envSea.material.color.setRGB(...T.cloud).multiplyScalar(0.8);
    sun.position.copy(sunDir).multiplyScalar(150); sun.color.set(T.sunCol); sun.intensity = T.sunI; hemi.intensity = T.hemi;
    hemi.color.set(T.mid).lerp(new THREE.Color(0xffffff), 0.5); hemi.groundColor.setRGB(...T.shade);
    renderer.toneMappingExposure = T.exp * (opts.exposure ?? 1);
    cu.uLit.value.setRGB(...T.cloud); cu.uShade.value.setRGB(...T.shade); cu.uFog.value.set(T.fog); cu.uSun.value.set(sunDir.x, sunDir.z).normalize();
    const pc = new THREE.Color().setRGB(...T.cloud).lerp(new THREE.Color().setRGB(...T.shade), 0.25);
    puffs.forEach(p => p.material.color.copy(pc));
    stars.material.opacity = name === 'night' ? 0.9 : 0; listeners.forEach(f => f(T, name));
    if (envRT) envRT.dispose(); envRT = pmrem.fromScene(envScene, 0.02); scene.environment = envRT.texture;
    scene.environmentIntensity = name === 'night' ? 0.35 : 0.9;
  }
  setTime(opts.time || 'day');
  let wind = opts.wind ?? 1;
  return {
    sky, sun, sunDir, sea, puffs, stars, setTime, onTime(f) { listeners.push(f); f(TIMES[current], current); }, get time() { return current; },
    setWind(v) { wind = v; },
    follow(target) { sun.target.position.copy(target); sun.position.copy(target).addScaledVector(sunDir, 150); },
    update(dt, cam) {
      cu.uTime.value += dt * wind; if (cam) cu.uCam.value.copy(cam.position);
      for (const p of puffs) { p.position.x += p.userData.v * dt * 18 * wind; if (p.position.x > area) p.position.x -= area * 2; }
    },
    dispose() { pmrem.dispose(); envRT && envRT.dispose(); }
  };
}
