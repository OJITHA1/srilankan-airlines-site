/* SriLankan Airlines — 3D seat selection (Airbus A330-300, roofless cutaway) + window-view preview */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const toast = m => { const t=$('#toast'); t.textContent=m; t.style.transform='translate(-50%,0)'; clearTimeout(t._t); t._t=setTimeout(()=>t.style.transform='translate(-50%,120px)',2600); };
$('#hdrBrand').innerHTML = UL.brand(false);
$$('[data-sound-icon]').forEach(el=>el.innerHTML=UL.soundIcon());
$('#soundBtn2').onclick = () => UL.setMuted(!UL.muted);

/* ---------------- Query + trip ---------------- */
const Q = new URLSearchParams(location.search);
const today = new Date(); const defDep = new Date(today); defDep.setDate(defDep.getDate()+14);
const trip = {
  from: Q.get('from') || 'CMB', to: Q.get('to') || 'LHR',
  dep: Q.get('dep') || defDep.toISOString().slice(0,10),
  pax: Math.max(1, Math.min(6, +(Q.get('pax') || 2))),
  cabin: Q.get('cabin') || 'Economy', flight: null
};
if (trip.from === trip.to) trip.to = trip.from === 'CMB' ? 'LHR' : 'CMB';
const apF = UL.ap(trip.from) || ['CMB','Colombo'], apT = UL.ap(trip.to) || [trip.to, trip.to];
$('#rFrom').textContent = trip.from; $('#rFromN').textContent = apF[1];
$('#rTo').textContent = trip.to; $('#rToN').textContent = apT[1];
const fmtDate = d => new Date(d+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
function refreshMeta(){ $('#mDep').textContent = fmtDate(trip.dep); $('#mPax').textContent = trip.pax + (trip.pax>1?' Adults':' Adult'); $('#mCab').textContent = trip.cabin; }
refreshMeta();

/* deterministic random */
function rng(seedStr){ let h=1779033703^seedStr.length; for(let i=0;i<seedStr.length;i++){h=Math.imul(h^seedStr.charCodeAt(i),3432918353);h=h<<13|h>>>19;}
  return ()=>{ h=Math.imul(h^h>>>16,2246822507); h=Math.imul(h^h>>>13,3266489909); h^=h>>>16; return (h>>>0)/4294967296; }; }

/* ---------------- Steps ---------------- */
let step = 1;
function go(n){
  step = n; $$('.step').forEach(s=>s.classList.toggle('active', +s.dataset.step===n));
  $$('#stepper div').forEach(d=>{ const s=+d.dataset.s; d.classList.toggle('on',s===n); d.classList.toggle('done',s<n); });
  scrollTo({top:0,behavior:'smooth'});
  if (n===2) initThree();
  if (n===3) buildPaxForm();
}

/* ---------------- Step 1: flights ---------------- */
const DUR = {LHR:680,MLE:85,SIN:225,DXB:280,MEL:605,SYD:630,BKK:200,NRT:530,MAA:80,DOH:270,KUL:210,DEL:210,BOM:150,BLR:95,DAC:180,KTM:200,RUH:330,DMM:300,KWI:320,AUH:270,MCT:240,FRA:640,CDG:660,PEK:500,PVG:460,HKG:330,CGK:240,TRZ:70,COK:65,TRV:60,HRI:50};
const dur = DUR[trip.to==='CMB'?trip.from:trip.to] || 240;
function renderDays(){
  const base = new Date(trip.dep+'T00:00'); let h='';
  for(let i=-3;i<=3;i++){ const d=new Date(base); d.setDate(d.getDate()+i); const iso=d.toISOString().slice(0,10);
    const r=rng(iso+trip.to)(); const p=Math.round((120+dur*0.55)*(0.85+r*0.4));
    h+=`<button data-d="${iso}" class="${i===0?'on':''}">${d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}<b>USD ${p}</b></button>`; }
  $('#days').innerHTML=h;
  $$('#days button').forEach(b=>b.onclick=()=>{ trip.dep=b.dataset.d; refreshMeta(); renderDays(); renderFlights(); UL.click(); });
}
function renderFlights(){
  const r = rng(trip.dep+trip.from+trip.to);
  const deps = [[8,40],[13,20],[21,5]];
  const hm = m => `${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
  $('#flights').innerHTML = deps.map(([h,m],i)=>{
    const dm=h*60+m, am=dm+dur+(trip.to==='CMB'?0:0), no='UL '+(500+Math.floor(r()*80)*2+i);
    const eco=Math.round((120+dur*0.55)*(0.85+r()*0.4)), biz=Math.round(eco*3.1);
    const nd = am>=1440 ? ' <sup style="color:var(--gold)">+1</sup>' : '';
    return `<div class="flight">
      <div><div class="ftimes"><div><b>${hm(dm)}</b><small>${trip.from} · ${apF[1]}</small></div>
        <div class="fdur">${Math.floor(dur/60)}h ${dur%60}m<hr>Non-stop</div>
        <div><b>${hm(am)}${nd}</b><small>${trip.to} · ${apT[1]}</small></div></div>
        <div class="fno">${no} · Airbus A330-300 · Operated by SriLankan Airlines</div></div>
      <button class="fare" data-no="${no}" data-c="Economy" data-p="${eco}" data-t="${hm(dm)}"><small>Economy</small><b>USD ${eco}</b><span class="muted" style="font-size:12px">30 kg · seat select from USD 10</span></button>
      <button class="fare biz" data-no="${no}" data-c="Business" data-p="${biz}" data-t="${hm(dm)}"><small>Business</small><b>USD ${biz}</b><span style="font-size:12px;opacity:.8">Flat bed · lounge · free seat</span></button>
    </div>`; }).join('');
  $$('.fare').forEach(b=>b.onclick=()=>{ trip.flight={no:b.dataset.no,time:b.dataset.t,fare:+b.dataset.p}; trip.cabin=b.dataset.c; refreshMeta(); UL.click(true); go(2); });
}
renderDays(); renderFlights();
$('#backFlights').onclick = () => go(1);

/* ---------------- Seat model ---------------- */
const FLOOR = -0.9, R = 2.8;
const BIZ = { rows:[1,2,3,4,5,6,7], letters:['A','E','F','K'], z:{A:1.95,E:0.45,F:-0.45,K:-1.95}, pitch:1.4, x0:-22.4 };
const ECO_L = ['A','C','D','E','F','G','H','K'];
const ECO_Z = {A:2.13,C:1.67,D:0.69,E:0.23,F:-0.23,G:-0.69,H:-1.67,K:-2.13};
const seats = []; const seatById = {};
function ecoX(row){ let x = -10.6 + (row-20)*0.81; if(row>=37) x += 2.4; return x; }
function buildSeatData(){
  seats.length=0;
  const r = rng((trip.flight?.no||'UL503')+trip.dep);
  for(const row of BIZ.rows) for(const L of BIZ.letters){
    const s={id:row+L,row,L,cls:'Business',x:BIZ.x0+(row-1)*BIZ.pitch,z:BIZ.z[L],window:L==='A'||L==='K',aisle:true,middle:false,legroom:false,overWing:false,side:BIZ.z[L]>0?'L':'R'};
    s.yaw = {A:0.5,E:-0.5,F:0.5,K:-0.5}[L]; s.occ = r()<0.4; s.price=0; seats.push(s); }
  for(let row=20; row<=53; row++){
    const letters = row===53 ? ['A','C','H','K'] : ECO_L;
    for(const L of letters){
      const s={id:row+L,row,L,cls:'Economy',x:ecoX(row),z:ECO_Z[L],window:L==='A'||L==='K',aisle:'CDGH'.includes(L),middle:'EF'.includes(L),
        legroom: row===20||row===37, overWing: row>=26&&row<=36, side:ECO_Z[L]>0?'L':'R', yaw:0};
      s.price = s.legroom?45 : s.middle?10 : 15; s.bassinet = (row===20||row===37) && 'DEFG'.includes(L);
      s.occ = r() < (s.legroom?0.35:0.5); seats.push(s); }
  }
  seats.forEach((s,i)=>{s.i=i; seatById[s.id]=s;});
}

/* passengers */
const PCOL = ['#e8a23a','#e5537a','#11a38f','#7a5ce0','#2f86d6','#d9682b'];
let pax = [], active = 0;
function initPax(){ pax = Array.from({length:trip.pax},(_,i)=>({n:i+1,seat:null,nf:false,first:'',last:'',title:'Mr'})); active=0; }

/* ---------------- Three.js scene ---------------- */
let cabinLight, renderer, scene, camera, controls, inited=false, ecoInst={}, bizInst={}, roofGroup, sitMode=false, focusSeat=null, hoverSeat=null;
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const COL = { avail:new THREE.Color('#3fa3ea'), leg:new THREE.Color('#0fb5a6'), biz:new THREE.Color('#1d3f86'), occ:new THREE.Color('#c4cfdc'),
  mine:new THREE.Color('#e8a23a'), hover:new THREE.Color('#ffd27a'), nf:new THREE.Color('#8fd0f7'), focus:new THREE.Color('#ffc15a') };

function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
function mat(color,o={}){ return new THREE.MeshStandardMaterial({color,roughness:o.r??0.6,metalness:o.m??0.05,side:o.side??THREE.FrontSide,transparent:o.t??false,opacity:o.op??1,emissive:o.e??0x000000,emissiveIntensity:o.ei??0}); }

function initThree(){
  if(inited){ resize(); return; } inited = true;
  buildSeatData(); initPax(); renderPax(); updateSummary();
  const cv = $('#three');
  renderer = new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, 0.05, 600);
  camera.position.set(-40,38,52);
  controls = new OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.target.set(-2,-1.5,0);
  controls.minDistance = 4; controls.maxDistance = 95; controls.maxPolarAngle = Math.PI*0.495;

  scene.add(new THREE.HemisphereLight(0xe3f3ff, 0x3a5a8a, 1.25));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(12,30,14); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbfe3ff, 0.55); fill.position.set(-20,10,-20); scene.add(fill);
  cabinLight = new THREE.AmbientLight(0xfff4e6, 0); scene.add(cabinLight);

  buildAircraft(); buildSeats(); buildClouds();
  ro.observe($('#stage')); resize();
  $('#loading').remove();
  cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointerleave', ()=>{ setHover(null); });
  animate();
}
const ro = new ResizeObserver(()=>resize());
function resize(){ if(!renderer) return; const st=$('#stage'); const w=st.clientWidth, h=st.clientHeight; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }

/* ---------- Aircraft ---------- */
function buildAircraft(){
  const g = new THREE.Group(); scene.add(g);
  const white = mat(0xf4f8fc,{r:0.35,m:0.1,side:THREE.DoubleSide});
  const navy = mat(0x0b2f6e,{r:0.4,m:0.15,side:THREE.DoubleSide});
  const xS=-25, xE=21.6, L=xE-xS, xC=(xS+xE)/2;
  const cut = 1.169; // half-angle removed from top ≈ 67°
  // roofless fuselage shell
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R,R,L,96,1,true,Math.PI/2+cut,Math.PI*2-2*cut), white);
  shell.rotation.z = Math.PI/2; shell.position.x = xC; g.add(shell);
  // inner wall lining (warm white)
  const lining = new THREE.Mesh(new THREE.CylinderGeometry(R-0.06,R-0.06,L,96,1,true,Math.PI/2+cut,Math.PI*2-2*cut), mat(0xe9eef4,{side:THREE.BackSide,r:0.8}));
  lining.rotation.z = Math.PI/2; lining.position.x = xC; g.add(lining);
  // belly livery band
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(R+0.012,R+0.012,L,64,1,true,Math.PI+0.55,Math.PI-1.1), navy);
  belly.rotation.z = Math.PI/2; belly.position.x = xC; g.add(belly);
  // sky-blue cheatline
  const cheat = new THREE.Mesh(new THREE.CylinderGeometry(R+0.015,R+0.015,L,64,1,true,Math.PI+0.48,0.07), mat(0x3fa3ea,{side:THREE.DoubleSide}));
  cheat.rotation.z = Math.PI/2; cheat.position.x = xC; g.add(cheat);
  const cheat2 = cheat.clone(); cheat2.geometry = new THREE.CylinderGeometry(R+0.015,R+0.015,L,64,1,true,2*Math.PI-0.55,0.07); g.add(cheat2);
  // cut-edge rims
  const rimM = mat(0x3fa3ea,{r:0.3,e:0x3fa3ea,ei:0.35});
  for(const s of [1,-1]){ const rim=new THREE.Mesh(new THREE.BoxGeometry(L,0.07,0.14),rimM); rim.position.set(xC,Math.cos(cut)*R,s*Math.sin(cut)*R); rim.userData.rim=true; g.add(rim); }

  // floor + carpet
  const carpet = canvasTex(512,512,(c,w,h)=>{ c.fillStyle='#22396b'; c.fillRect(0,0,w,h); c.globalAlpha=.18; c.strokeStyle='#8fd0f7';
    for(let i=0;i<w;i+=32){ c.beginPath(); c.arc(i,i%64?16:48,10,0,Math.PI*2); c.stroke(); } for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){ c.beginPath(); c.arc(x+32,y+32,12,0,Math.PI*2); c.stroke(); } });
  carpet.wrapS=carpet.wrapT=THREE.RepeatWrapping; carpet.repeat.set(L/2,2.6);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(L,0.1,2*Math.sqrt(R*R-FLOOR*FLOOR)-0.05), new THREE.MeshStandardMaterial({map:carpet,roughness:1}));
  floor.position.set(xC,FLOOR-0.05,0); g.add(floor);
  const aisleM = mat(0x355ea8,{r:1});
  for(const z of [1.185,-1.185]){ const a=new THREE.Mesh(new THREE.BoxGeometry(L-1,0.012,0.5),aisleM); a.position.set(xC,FLOOR+0.006,z); g.add(a); }

  // nose (closed cockpit)
  const np=[]; for(let i=0;i<=24;i++){ const t=i/24; np.push(new THREE.Vector2(Math.max(0.001,R*Math.pow(1-Math.pow(t,2.1),0.55)), t*6.2)); }
  const noseG = new THREE.LatheGeometry(np,64); noseG.rotateZ(Math.PI/2);
  const pos=noseG.attributes.position; for(let i=0;i<pos.count;i++){ const t=-pos.getX(i)/6.2; pos.setY(i,pos.getY(i)-t*t*0.7); } noseG.computeVertexNormals();
  const nose = new THREE.Mesh(noseG, white); nose.position.x=xS; g.add(nose);
  const cockpitM = mat(0x0a1b3a,{r:0.15,m:0.6});
  for(const s of [1,-1]) { const w=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.35,0.05),cockpitM); w.position.set(xS-4.1,1.05,s*1.25); w.rotation.y=s*0.55; w.rotation.x=-s*0.5; g.add(w); }
  const fw=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.32,1.5),cockpitM); fw.position.set(xS-4.55,1.0,0); fw.rotation.z=-0.75; g.add(fw);
  // cockpit bulkhead (visible from roofless cabin)
  const bh = new THREE.Mesh(new THREE.CircleGeometry(R-0.05,64), mat(0xdfe6ee,{side:THREE.DoubleSide})); bh.rotation.y=Math.PI/2; bh.position.x=xS+0.02; g.add(bh);
  const bhAft = bh.clone(); bhAft.position.x=xE-0.02; g.add(bhAft);

  // tail cone (upswept)
  const tg = new THREE.CylinderGeometry(0.45,R,11,64,24,false); tg.rotateZ(-Math.PI/2);
  const tp=tg.attributes.position; for(let i=0;i<tp.count;i++){ const t=(tp.getX(i)+5.5)/11; tp.setY(i,tp.getY(i)+t*t*1.9); } tg.computeVertexNormals();
  const tail = new THREE.Mesh(tg, white); tail.position.x = xE+5.5; g.add(tail);
  // vertical fin with livery
  const fin = new THREE.Shape(); fin.moveTo(0,0); fin.lineTo(7.5,0); fin.lineTo(9.6,8.6); fin.lineTo(7.3,8.6); fin.closePath();
  const finTex = canvasTex(512,512,(c,w,h)=>{ const gr=c.createLinearGradient(0,h,w,0); gr.addColorStop(0,'#071f4d'); gr.addColorStop(.6,'#1659b8'); gr.addColorStop(1,'#3fa3ea'); c.fillStyle=gr; c.fillRect(0,0,w,h);
    c.fillStyle='#e8a23a'; c.beginPath(); c.arc(w*.68,h*.32,46,0,Math.PI*2); c.fill(); c.strokeStyle='#fff'; c.lineWidth=14; c.lineCap='round'; c.beginPath(); c.moveTo(w*.38,h*.55); c.quadraticCurveTo(w*.62,h*.42,w*.92,h*.5); c.stroke(); });
  const finG = new THREE.ExtrudeGeometry(fin,{depth:0.32,bevelEnabled:true,bevelSize:0.06,bevelThickness:0.06,bevelSegments:2});
  const uv=finG.attributes.uv, fp=finG.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,fp.getX(i)/9.6,fp.getY(i)/8.6);
  const finM = new THREE.Mesh(finG, new THREE.MeshStandardMaterial({map:finTex,roughness:0.4})); finM.position.set(xE+2.2,1.6,-0.16); g.add(finM);
  // horizontal stabilisers
  for(const s of [1,-1]){ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(3.6,0); sh.lineTo(5.8,s*8.2); sh.lineTo(4.4,s*8.2); sh.closePath();
    const sg=new THREE.ExtrudeGeometry(sh,{depth:0.18,bevelEnabled:false}); sg.rotateX(Math.PI/2); const m=new THREE.Mesh(sg,white); m.position.set(xE+5.2,2.0,0); g.add(m); }

  // wings + engines + pylons
  const wingM = mat(0xd6e0ea,{r:0.35,m:0.25,side:THREE.DoubleSide});
  for(const s of [1,-1]){
    const sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(9.2,0); sh.lineTo(16.2,s*26.4); sh.lineTo(14.0,s*26.4); sh.closePath();
    const wg=new THREE.ExtrudeGeometry(sh,{depth:0.32,bevelEnabled:true,bevelSize:0.08,bevelThickness:0.08,bevelSegments:1}); wg.rotateX(Math.PI/2);
    const w=new THREE.Mesh(wg,wingM); w.position.set(-6.2,-1.75,s*2.4); w.rotation.x = -s*0.07; g.add(w);
    const tip=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.6,0.08),wingM); tip.position.set(9.0,0.75,s*28.75); tip.rotation.x=s*0.25; tip.rotation.z=-0.3; g.add(tip);
    const navL=new THREE.Mesh(new THREE.SphereGeometry(0.14,12,12),new THREE.MeshBasicMaterial({color:s>0?0xff3344:0x22ff66})); navL.position.set(8.2,0.15,s*28.85); navL.userData.blink=true; g.add(navL);
    const eng=new THREE.Group();
    const nac=new THREE.Mesh(new THREE.CylinderGeometry(1.22,1.05,5.4,40,1,false),white); nac.rotation.z=Math.PI/2; eng.add(nac);
    const inlet=new THREE.Mesh(new THREE.TorusGeometry(1.15,0.12,12,40),mat(0xb8c6d6,{m:0.6,r:0.25})); inlet.rotation.y=Math.PI/2; inlet.position.x=-2.7; eng.add(inlet);
    const fan=new THREE.Mesh(new THREE.CircleGeometry(1.08,40),mat(0x1a2333,{m:0.7,r:0.3})); fan.rotation.y=-Math.PI/2; fan.position.x=-2.55; eng.add(fan);
    const spin=new THREE.Mesh(new THREE.ConeGeometry(0.32,0.6,24),mat(0xdfe6ee,{m:0.6})); spin.rotation.z=Math.PI/2; spin.position.x=-2.75; eng.add(spin);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(1.235,1.235,0.5,40,1,true),navy); band.rotation.z=Math.PI/2; band.position.x=0.6; eng.add(band);
    const ex=new THREE.Mesh(new THREE.ConeGeometry(0.55,1.3,24),mat(0x8b97a6,{m:0.7})); ex.rotation.z=-Math.PI/2; ex.position.x=3.2; eng.add(ex);
    eng.position.set(-4.3,-3.15,s*9.6); g.add(eng);
    const py=new THREE.Mesh(new THREE.BoxGeometry(4.2,1.1,0.32),white); py.position.set(-2.8,-2.25,s*9.6); g.add(py);
  }
  // landing gear fairing
  const fair=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),white); fair.scale.set(6,1.1,2.3); fair.position.set(-1.5,-2.35,0); g.add(fair);

  // windows (inside lit panes + outside dark panes), skip at doors
  const doors=[-24.0,-15.5,3.7,19.6];
  const wx=[]; for(let x=-24.3;x<=21;x+=0.53){ if(doors.some(d=>Math.abs(x-d)<0.6)) continue; wx.push(x); }
  const wy=0.32, wr=Math.sqrt(R*R-wy*wy);
  const paneTex = canvasTex(64,96,(c,w,h)=>{ const gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#3d8fe0'); gr.addColorStop(.6,'#bfe6ff'); gr.addColorStop(1,'#ffffff'); c.fillStyle=gr; c.beginPath(); c.roundRect(4,4,w-8,h-8,26); c.fill(); });
  const inGeo=new THREE.PlaneGeometry(0.26,0.38), inM=new THREE.MeshBasicMaterial({map:paneTex,transparent:true});
  const outTex=canvasTex(64,96,(c,w,h)=>{c.fillStyle='#fff';c.beginPath();c.roundRect(6,6,w-12,h-12,24);c.fill();});
  const outM=new THREE.MeshStandardMaterial({color:0x12284f,roughness:0.2,metalness:0.3,alphaMap:outTex,transparent:true});
  const outGeo=new THREE.PlaneGeometry(0.2,0.3);
  const inI=new THREE.InstancedMesh(inGeo,inM,wx.length*2), outI=new THREE.InstancedMesh(outGeo,outM,wx.length*2);
  const d=new THREE.Object3D(); let k=0;
  for(const x of wx) for(const s of [1,-1]){
    d.position.set(x,wy,s*(wr-0.075)); d.rotation.set(0,s>0?Math.PI:0,0); d.updateMatrix(); inI.setMatrixAt(k,d.matrix);
    d.position.set(x,wy,s*(wr+0.02)); d.rotation.set(0,s>0?0:Math.PI,0); d.updateMatrix(); outI.setMatrixAt(k,d.matrix); k++; }
  g.add(inI,outI);
  // doors outline
  for(const x of doors) for(const s of [1,-1]){ const dr=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.95,0.02),mat(0xc9d6e4)); dr.position.set(x,FLOOR+1.05,s*(R+0.005)); g.add(dr); }

  // galleys / lavatories blocks
  const galM = mat(0xdfe7f0,{r:0.5});
  const blocks=[[-16.4,2.6],[-12.9,1.2],[2.9,1.5],[20.4,1.8]];
  for(const [x,len] of blocks){ for(const z of [1.7,-1.7]){ const b=new THREE.Mesh(new THREE.BoxGeometry(len,1.95,1.5),galM); b.position.set(x,FLOOR+0.98,z); g.add(b); }
    const c=new THREE.Mesh(new THREE.BoxGeometry(len,1.95,1.1),galM); c.position.set(x,FLOOR+0.98,0); if(len>1.4) g.add(c); }
  // class divider curtain
  const cur=new THREE.Mesh(new THREE.BoxGeometry(0.05,1.7,5.0),mat(0x1659b8,{t:true,op:0.55})); cur.position.set(-11.6,FLOOR+0.9,0); g.add(cur);

  // roof + overhead bins (shown in sit mode / toggle)
  roofGroup = new THREE.Group(); roofGroup.visible=false; g.add(roofGroup);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(R,R,L,96,1,true,Math.PI/2-cut,2*cut), mat(0xf2f6fa,{side:THREE.DoubleSide,r:0.7}));
  roof.rotation.z=Math.PI/2; roof.position.x=xC; roofGroup.add(roof);
  const binM=mat(0xf7f9fc,{r:0.45});
  for(const z of [1.95,-1.95,0.55,-0.55]){ const b=new THREE.Mesh(new THREE.BoxGeometry(L-2,0.42,z*z>1?0.75:0.7),binM); b.position.set(xC+0.5,1.48,z); roofGroup.add(b); }
  const lightStrip=new THREE.Mesh(new THREE.BoxGeometry(L-2,0.02,0.08),new THREE.MeshBasicMaterial({color:0xbfe3ff})); lightStrip.position.set(xC,1.25,0); roofGroup.add(lightStrip);

  // labels
  const label=(txt,x,y,z,sc=1,bg='rgba(7,31,77,.85)')=>{ const t=canvasTex(256,96,(c,w,h)=>{ c.fillStyle=bg; c.beginPath(); c.roundRect(4,8,w-8,h-16,40); c.fill(); c.fillStyle='#fff'; c.font='800 44px Manrope, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(txt,w/2,h/2+2); });
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:true})); sp.position.set(x,y,z); sp.scale.set(1.6*sc,0.6*sc,1); scene.add(sp); return sp; };
  label('BUSINESS',-18.2,2.9,0,2.4); label('ECONOMY',3.5,2.9,0,2.4,'rgba(22,89,184,.9)');
  const rowLabel=(n,x)=>{ const t=canvasTex(64,64,(c)=>{ c.fillStyle='rgba(255,255,255,.95)'; c.beginPath(); c.arc(32,32,28,0,Math.PI*2); c.fill(); c.fillStyle='#071f4d'; c.font='800 28px Manrope, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(n,32,34); });
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t})); sp.position.set(x,FLOOR+0.12,1.185); sp.scale.set(0.34,0.34,1); scene.add(sp); };
  BIZ.rows.forEach(r=>rowLabel(r,BIZ.x0+(r-1)*BIZ.pitch)); for(let r=20;r<=53;r++) rowLabel(r,ecoX(r));
  // exit signs
  for(const x of doors.slice(1)) label('EXIT',x,1.25,0,0.6,'rgba(26,163,107,.95)');
}

/* ---------- Seats (instanced) ---------- */
function makeInst(geo, material, n){ const m=new THREE.InstancedMesh(geo,material,n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; }
const dummy = new THREE.Object3D(), tmpM = new THREE.Matrix4(), baseM = new THREE.Matrix4();
function place(inst, idx, s, lx, ly, lz, tilt=0){
  baseM.makeRotationY(s.yaw); baseM.setPosition(s.x, FLOOR, s.z);
  dummy.position.set(lx,ly,lz); dummy.rotation.set(0,0,tilt); dummy.scale.set(1,1,1); dummy.updateMatrix();
  tmpM.multiplyMatrices(baseM, dummy.matrix); inst.setMatrixAt(idx, tmpM);
}
function buildSeats(){
  const eco = seats.filter(s=>s.cls==='Economy'), biz = seats.filter(s=>s.cls==='Business');
  const stM = new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.55});
  // economy
  ecoInst.cush = makeInst(new THREE.BoxGeometry(0.48,0.13,0.44), stM, eco.length);
  ecoInst.back = makeInst(new THREE.BoxGeometry(0.11,0.74,0.44), stM.clone(), eco.length);
  ecoInst.head = makeInst(new THREE.BoxGeometry(0.115,0.17,0.36), mat(0xffffff,{r:0.9}), eco.length);
  ecoInst.frame= makeInst(new THREE.BoxGeometry(0.36,0.34,0.06), mat(0x5c6b80,{m:0.5,r:0.4}), eco.length*2);
  ecoInst.arm  = makeInst(new THREE.BoxGeometry(0.42,0.05,0.05), mat(0x8a96a8,{m:0.3}), eco.length);
  ecoInst.map = eco.map(s=>s.i);
  eco.forEach((s,i)=>{
    place(ecoInst.cush,i,s,0,0.46,0); place(ecoInst.back,i,s,0.25,0.84,0,-0.13); place(ecoInst.head,i,s,0.27,1.14,0,-0.13);
    place(ecoInst.frame,i*2,s,0,0.17,0.16); place(ecoInst.frame,i*2+1,s,0,0.17,-0.16); place(ecoInst.arm,i,s,0.02,0.62,0.22);
  });
  // business pods
  const n=biz.length;
  bizInst.cush = makeInst(new THREE.BoxGeometry(0.7,0.15,0.58), stM.clone(), n);
  bizInst.back = makeInst(new THREE.BoxGeometry(0.13,0.92,0.58), stM.clone(), n);
  bizInst.shell= makeInst(new THREE.BoxGeometry(1.5,1.18,0.07), mat(0xf3efe8,{r:0.5}), n);
  bizInst.cons = makeInst(new THREE.BoxGeometry(1.15,0.68,0.26), mat(0x7a5a3a,{r:0.45}), n);
  bizInst.otto = makeInst(new THREE.BoxGeometry(0.46,0.44,0.52), mat(0x22355e,{r:0.7}), n);
  bizInst.base = makeInst(new THREE.BoxGeometry(0.66,0.44,0.54), mat(0x2b3448,{r:0.6}), n);
  bizInst.scr  = makeInst(new THREE.BoxGeometry(0.04,0.36,0.56), mat(0x0a0f1a,{r:0.2,m:0.4,e:0x2a6fd0,ei:0.25}), n);
  bizInst.map = biz.map(s=>s.i);
  biz.forEach((s,i)=>{
    const w = {A:-1,E:1,F:-1,K:1}[s.L]; // wall side (local z) toward aisle
    place(bizInst.base,i,s,0,0.22,0); place(bizInst.cush,i,s,0,0.52,0); place(bizInst.back,i,s,0.38,0.98,0,-0.22);
    place(bizInst.otto,i,s,-0.72,0.22,0); place(bizInst.scr,i,s,-1.0,1.0,0);
    place(bizInst.shell,i,s,-0.15,0.59,w*0.42); place(bizInst.cons,i,s,-0.1,0.34,-w*0.45);
  });
  Object.values(ecoInst).concat(Object.values(bizInst)).forEach(m=>{ if(m.isInstancedMesh){ m.instanceMatrix.needsUpdate=true; m.computeBoundingSphere(); }});
  seats.forEach(paintSeat);
}
function seatColor(s){
  const p = pax.find(p=>p.seat===s.id);
  if (p) return new THREE.Color(PCOL[p.n-1]);
  if (s.nfBlocked) return COL.nf;
  if (s.occ) return COL.occ;
  if (hoverSeat===s) return COL.hover;
  if (focusSeat===s) return COL.focus;
  return s.cls==='Business' ? COL.biz : s.legroom ? COL.leg : COL.avail;
}
function paintSeat(s){
  const set = s.cls==='Business' ? bizInst : ecoInst; const idx = set.map.indexOf(s.i); const c = seatColor(s);
  set.cush.setColorAt(idx,c); set.back.setColorAt(idx,c); set.cush.instanceColor.needsUpdate=true; set.back.instanceColor.needsUpdate=true;
}

/* ---------- Clouds around ---------- */
let clouds=[];
function buildClouds(){
  const tex = canvasTex(256,256,(c,w,h)=>{ for(let i=0;i<7;i++){ const x=60+Math.random()*136,y=100+Math.random()*60,r=50+Math.random()*50; const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(255,255,255,.95)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; c.fillRect(0,0,w,h);} });
  for(let i=0;i<22;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,opacity:0.55+Math.random()*0.35,depthWrite:false}));
    const s=14+Math.random()*24; sp.scale.set(s,s*0.55,1); sp.position.set(-90+Math.random()*180,-12-Math.random()*16,-70+Math.random()*140); sp.userData.v=0.02+Math.random()*0.04; scene.add(sp); clouds.push(sp); }
}

/* ---------- Interaction ---------- */
let downPos=null;
function pick(e){
  const r=e.target.getBoundingClientRect(); mouse.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(mouse,camera);
  const hits = ray.intersectObjects([ecoInst.cush,ecoInst.back,bizInst.cush,bizInst.back],false);
  if(!hits.length) return null;
  const h=hits[0]; const set = (h.object===ecoInst.cush||h.object===ecoInst.back)?ecoInst:bizInst;
  return seats[set.map[h.instanceId]];
}
function setHover(s){ if(hoverSeat===s) return; const prev=hoverSeat; hoverSeat=s; if(prev) paintSeat(prev); if(s) paintSeat(s); $('#three').classList.toggle('pointer',!!s);
  const tip=$('#tip'); if(!s){ tip.style.opacity=0; return; }
  tip.innerHTML = `<b>${s.id}</b> · ${seatKind(s)}<br><span class="muted">${s.cls}${s.legroom?' · Extra legroom':''}${s.overWing?' · Over wing':''}</span><br>${s.occ?'<span style="color:var(--danger);font-weight:700">Occupied</span>':`<span style="color:var(--ok);font-weight:700">${s.cls==='Business'?'Included':'USD '+s.price}</span>`}`;
  tip.style.opacity=1; }
function seatKind(s){ return s.window?'Window':s.aisle?'Aisle':'Middle'; }
function onMove(e){ if(sitMode){ lookDrag(e); return; } const s=pick(e); setHover(s);
  if(s){ const r=$('#stage').getBoundingClientRect(); const t=$('#tip'); t.style.left=Math.min(e.clientX-r.left+16,r.width-180)+'px'; t.style.top=(e.clientY-r.top+16)+'px'; } }
function onDown(e){ downPos=[e.clientX,e.clientY]; if(sitMode){ look.drag=[e.clientX,e.clientY]; e.target.setPointerCapture(e.pointerId); } }
function onUp(e){ if(sitMode){ look.drag=null; return; } if(!downPos) return; const moved=Math.hypot(e.clientX-downPos[0],e.clientY-downPos[1]); downPos=null; if(moved>5) return;
  const s=pick(e); if(s) selectSeat(s,true); }

function selectSeat(s, assign){
  const prevF=focusSeat; focusSeat=s; if(prevF) paintSeat(prevF); paintSeat(s);
  showSeatCard(s); UL.click(true);
  if(assign && !s.occ) assignSeat(s);
  else if(s.occ) toast(`${s.id} is already taken — you can still preview its view`);
}
function assignSeat(s){
  if(s.occ || s.nfBlocked) return toast(`${s.id} is not available`);
  if(s.cls!==trip.cabin) return toast(s.cls==='Business' ? 'Business seats need a Business fare — try “Bid for a Business Class Seat”' : 'Your Business fare includes a flat-bed seat — pick a Business seat');
  const owner = pax.find(p=>p.seat===s.id); if(owner){ active = owner.n-1; renderPax(); return; }
  const p = pax[active]; const old = p.seat && seatById[p.seat]; p.seat = s.id;
  if(old){ clearNF(p,old); paintSeat(old); }
  if(p.nf) applyNF(p);
  paintSeat(s); syncNF(); toast(`Seat ${s.id} assigned to Passenger ${p.n}`);
  const next = pax.findIndex(q=>!q.seat); if(next>=0) active=next;
  renderPax(); updateSummary();
}
function neighbour(s){ // seat next to s in the same block
  if(s.cls!=='Economy') return null;
  const blocks=[['A','C'],['D','E','F','G'],['H','K']]; const b=blocks.find(b=>b.includes(s.L)); const i=b.indexOf(s.L);
  const cand=[b[i+1],b[i-1]].filter(Boolean).map(L=>seatById[s.row+L]).filter(n=>n&&!n.occ&&!pax.some(p=>p.seat===n.id)&&!n.nfBlocked);
  return cand[0]||null;
}
function applyNF(p){ const s=seatById[p.seat]; const n=neighbour(s); if(n){ n.nfBlocked=p.n; p.nfSeat=n.id; paintSeat(n); } else { p.nf=false; toast('No free neighbouring seat in this block'); } }
function clearNF(p){ if(p.nfSeat){ const n=seatById[p.nfSeat]; n.nfBlocked=0; paintSeat(n); p.nfSeat=null; } }
function syncNF(){ const p=pax[active]; $('#nfChk').checked=!!p?.nf; }
$('#nfChk').onchange=e=>{ const p=pax.find(p=>p.seat===focusSeat?.id)||pax[active]; if(!p.seat){ e.target.checked=false; return toast('Assign a seat first'); }
  if(seatById[p.seat].cls==='Business'){ e.target.checked=false; return toast('Business pods already have direct aisle access'); }
  p.nf=e.target.checked; if(p.nf) applyNF(p); else clearNF(p); e.target.checked=p.nf; updateSummary(); };

function showSeatCard(s){
  $('#seatCard').classList.add('on'); $('#scNo').textContent=s.id;
  const tags=[seatKind(s), s.cls]; if(s.legroom) tags.push('Extra legroom'); if(s.overWing) tags.push('Over wing'); if(s.bassinet) tags.push('Bassinet');
  $('#scTags').innerHTML=tags.map((t,i)=>`<span class="${i>1?'g':''}">${t}</span>`).join('');
  $('#scZone').textContent = `${s.side==='L'?'Left':'Right'} side · Row ${s.row}` + (s.occ?' · Occupied':'');
  const pitch = s.cls==='Business'?'79" flat bed':s.legroom?'36"+ pitch':'31–32" pitch';
  $('#scFeat').innerHTML = `<div><b>${pitch}</b>Legroom</div><div><b>${s.cls==='Business'?'180°':'5"'}</b>Recline</div><div><b>${s.cls==='Business'?'Direct':'Shared'}</b>Aisle access</div><div><b>${s.cls==='Business'?'Included':'USD '+s.price}</b>Seat price</div>`;
  $('#assignBtn').disabled = s.occ; $('#assignBtn').style.opacity = s.occ?.5:1;
  $('#assignBtn').textContent = pax.some(p=>p.seat===s.id) ? `Assigned to Passenger ${pax.find(p=>p.seat===s.id).n}` : `Assign to Passenger ${active+1}`;
}
$('#assignBtn').onclick=()=>focusSeat&&assignSeat(focusSeat);
$('#viewBtn').onclick=()=>focusSeat&&openWindowView(focusSeat);
$('#sitBtn').onclick=()=>focusSeat&&sitDown(focusSeat);

function renderPax(){
  $('#paxList').innerHTML = pax.map((p,i)=>`<div class="pax ${i===active?'on':''}" data-i="${i}"><span class="nm"><span class="av" style="background:${PCOL[i]}">P${p.n}</span>Passenger ${p.n}${p.nf?' <small style="color:var(--ocean);margin-left:6px">+NF</small>':''}</span><span class="st">${p.seat||'—'}</span></div>`).join('');
  $$('#paxList .pax').forEach(el=>el.onclick=()=>{ active=+el.dataset.i; renderPax(); syncNF(); const s=pax[active].seat&&seatById[pax[active].seat]; if(s){ selectSeat(s,false); flyToSeat(s); } });
  if(focusSeat) showSeatCard(focusSeat);
}
function fee(p){ if(!p.seat) return 0; const s=seatById[p.seat]; return s.price + (p.nf?60:0); }
function updateSummary(){
  $('#sumRows').innerHTML = pax.map(p=>`<div class="sum-row"><span>Passenger ${p.n} · ${p.seat||'no seat'}${p.nf?' + neighbour free':''}</span><b>${p.seat?(fee(p)?'USD '+fee(p):'Included'):'—'}</b></div>`).join('');
  $('#sumTotal').textContent = 'USD '+pax.reduce((a,p)=>a+fee(p),0);
}
$('#toPax').onclick=()=>{ const miss=pax.filter(p=>!p.seat); if(miss.length) return toast(`Please choose a seat for Passenger ${miss[0].n}`); go(3); };
$('#findForm').onsubmit=e=>{ e.preventDefault(); const id=$('#findInp').value.toUpperCase().replace(/\s/g,''); const s=seatById[id]; if(!s) return toast('Seat not found on this aircraft'); selectSeat(s,false); flyToSeat(s); };

/* ---------- Camera views ---------- */
const VIEWS = { overview:{p:[-40,38,52],t:[-2,-1.5,0]}, business:{p:[-27,8.5,10],t:[-18,-0.6,0]}, economy:{p:[-4,12,15],t:[3,-0.6,0]}, top:{p:[-1.5,58,0.01],t:[-1.5,0,0]} };
let camTween=null;
function tweenCam(p,t,dur=1100){ camTween={p0:camera.position.clone(),t0:controls.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),s:performance.now(),d:dur}; }
$$('#views [data-v]').forEach(b=>b.onclick=()=>{ if(sitMode) standUp(); $$('#views [data-v]').forEach(x=>x.classList.remove('on')); b.classList.add('on'); const v=VIEWS[b.dataset.v]; tweenCam(v.p,v.t); UL.click(); });
$('#roofBtn').onclick=e=>{ roofGroup.visible=!roofGroup.visible; scene.traverse(o=>{if(o.userData.rim)o.visible=!roofGroup.visible}); e.target.textContent=roofGroup.visible?'Hide roof':'Show roof'; e.target.classList.toggle('on',roofGroup.visible); };
function flyToSeat(s){ if(sitMode) return; tweenCam([s.x-4.5, 5.5, s.z+(s.z>=0?5.5:-5.5)],[s.x,FLOOR+0.5,s.z]); }

/* ---------- Sit mode (first-person 360°) ---------- */
const look={yaw:0,pitch:0,drag:null}; let saved=null;
function sitDown(s){
  saved={p:camera.position.clone(),t:controls.target.clone(),fov:camera.fov};
  sitMode=true; controls.enabled=false; roofGroup.visible=true; setHover(null); cabinLight.intensity=1.3; $('.legend').style.display='none'; scene.traverse(o=>{if(o.userData.rim)o.visible=false});
  const eye = new THREE.Vector3(s.cls==='Business'?0.1:0.12, s.cls==='Business'?1.18:1.14, 0).applyAxisAngle(new THREE.Vector3(0,1,0),s.yaw).add(new THREE.Vector3(s.x,FLOOR,s.z));
  camTween={p0:camera.position.clone(),t0:controls.target.clone(),p1:eye,t1:eye.clone().add(new THREE.Vector3(-1,0,0)),s:performance.now(),d:1300,sit:true};
  look.yaw = Math.PI/2 + s.yaw + (s.window ? (s.side==='L'?0.42:-0.42) : 0); look.pitch=-0.14;
  $('#sitUI').classList.add('on'); $('#hint').style.display='none'; $('#views').style.display='none';
  $('#sitCap').textContent = `Seated in ${s.id} · ${seatKind(s)} · drag to look around`;
  $('#sitWin').style.display = 'inline-flex'; $('#sitWin').textContent = s.window?'Open window view':'View nearest window';
  UL.cabinHum(true);
}
function standUp(){
  if(!sitMode) return; sitMode=false; roofGroup.visible=$('#roofBtn').classList.contains('on'); cabinLight.intensity=0; $('.legend').style.display=''; scene.traverse(o=>{if(o.userData.rim)o.visible=true});
  camera.fov=saved.fov; camera.updateProjectionMatrix();
  camera.position.copy(saved.p); controls.target.copy(saved.t); controls.enabled=true;
  $('#sitUI').classList.remove('on'); $('#hint').style.display=''; $('#views').style.display=''; UL.cabinHum(false);
}
function lookDrag(e){ if(!look.drag) return; const dx=e.clientX-look.drag[0], dy=e.clientY-look.drag[1]; look.drag=[e.clientX,e.clientY];
  look.yaw+=dx*0.005; look.pitch=Math.max(-1.2,Math.min(1.1,look.pitch+dy*0.004)); }
$('#standBtn').onclick=standUp; $('#sitWin').onclick=()=>focusSeat&&openWindowView(focusSeat);
addEventListener('keydown',e=>{ if(e.key==='Escape'){ if($('#wvModal').classList.contains('on')) closeWV(); else standUp(); }});

/* ---------- Loop ---------- */
const clock=new THREE.Clock(); let paused=false;
function animate(){
  requestAnimationFrame(animate); if(paused) return;
  const t=clock.getElapsedTime();
  if(camTween){ const k=Math.min(1,(performance.now()-camTween.s)/camTween.d), e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    camera.position.lerpVectors(camTween.p0,camTween.p1,e);
    if(camTween.sit){ camera.fov = saved.fov + (72-saved.fov)*e; camera.updateProjectionMatrix();
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(look.pitch,look.yaw,0,'YXZ')); const lookAt=new THREE.Vector3(0,0,-1).applyQuaternion(q).add(camTween.p1);
      const tgt=new THREE.Vector3().lerpVectors(camTween.t0,lookAt,e); camera.lookAt(tgt); }
    else { controls.target.lerpVectors(camTween.t0,camTween.t1,e); }
    if(k>=1) camTween=null; }
  if(sitMode && !camTween){ camera.rotation.order='YXZ'; camera.rotation.set(look.pitch,look.yaw,0); }
  else if(!sitMode) controls.update();
  for(const c of clouds){ c.position.x+=c.userData.v*3; if(c.position.x>95) c.position.x=-95; }
  scene.traverse(o=>{ if(o.userData.blink) o.visible = (t*1.2%1)<0.55; });
  renderer.render(scene,camera);
}

/* =========================================================
   WINDOW VIEW — painted, animated view from the chosen seat
   ========================================================= */
const wv = { cv:$('#wvCanvas'), tod:'day', shade:0, seat:null, hx:0, hy:0, tx:0, ty:0, raf:0, t:0, layers:null };
const wctx = wv.cv.getContext('2d');
function initLayers(){
  const R2=rng('wv'); const mk=(n,y0,y1,s0,s1)=>Array.from({length:n},()=>({x:R2()*2400-400,y:y0+R2()*(y1-y0),s:s0+R2()*(s1-s0),p:Array.from({length:6},()=>[R2()*2-1,R2()*.6-.3,.5+R2()*.6])}));
  wv.layers={ far:mk(14,540,600,30,70), mid:mk(8,600,700,60,120), near:mk(4,680,860,120,200), high:mk(5,120,300,60,120),
    stars:Array.from({length:180},()=>[R2()*1600,R2()*520,R2()*1.4+.3,R2()]), lights:Array.from({length:120},()=>[R2()*2400,640+R2()*200,R2()]) };
}
const TOD = {
  sunrise:{sky:['#2a3d7a','#c76f7d','#ffc58a'],sea:['#7a6aa0','#3b4f86'],cloud:'255,226,206',sun:[0.82,0.53,'#fff2c8'],amb:.85},
  day:{sky:['#1f6fd0','#6fb8f2','#d8f0ff'],sea:['#4d8cc4','#1f5a92'],cloud:'255,255,255',sun:[0.85,0.14,'#ffffff'],amb:1},
  sunset:{sky:['#1d2459','#b5486a','#ffa860'],sea:['#6b4a7a','#2a2e5e'],cloud:'255,196,160',sun:[0.18,0.55,'#ffd27a'],amb:.8},
  night:{sky:['#020615','#071636','#13294f'],sea:['#060d20','#030812'],cloud:'120,140,180',sun:[0.8,0.18,'#f3f6ff'],amb:.35}
};
function openWindowView(s){
  wv.seat=s; if(!wv.layers) initLayers();
  $('#wvTitle').textContent = `View from ${s.id}`;
  $('#wvSub').textContent = `${s.side==='L'?'Left (A side)':'Right (K side)'} · ${s.window?'Window seat':seatKind(s)+' seat — nearest window shown'}${s.overWing?' · over the wing':''} · ${s.cls}`;
  $('#wvSelect').style.display = s.occ?'none':''; $('#wvModal').classList.add('on'); paused=true; UL.cabinHum(true);
  cancelAnimationFrame(wv.raf); let last=performance.now();
  const loop=now=>{ wv.t+=(now-last)/1000; last=now; wv.hx+=(wv.tx-wv.hx)*.08; wv.hy+=(wv.ty-wv.hy)*.08; drawWV(); wv.raf=requestAnimationFrame(loop); }; wv.raf=requestAnimationFrame(loop);
}
function closeWV(){ $('#wvModal').classList.remove('on'); cancelAnimationFrame(wv.raf); paused=false; if(!sitMode) UL.cabinHum(false); }
$('#wvClose').onclick=closeWV; $('#wvModal').onclick=e=>{ if(e.target.id==='wvModal') closeWV(); };
$$('[data-tod]').forEach(b=>b.onclick=()=>{ $$('[data-tod]').forEach(x=>x.classList.remove('on')); b.classList.add('on'); wv.tod=b.dataset.tod; UL.click(); });
$('#shadeBtn').onclick=e=>{ const target=wv.shade>.5?0:.82; const s0=wv.shade, st=performance.now(); const an=n=>{ const k=Math.min(1,(n-st)/600); wv.shade=s0+(target-s0)*(1-Math.pow(1-k,3)); if(k<1) requestAnimationFrame(an); }; requestAnimationFrame(an); e.target.textContent=target?'Raise shade':'Lower shade'; UL.click(); };
$('#wvSelect').onclick=()=>{ closeWV(); if(sitMode) standUp(); assignSeat(wv.seat); };
// drag / mouse parallax
wv.cv.addEventListener('pointermove',e=>{ const r=wv.cv.getBoundingClientRect(); wv.tx=((e.clientX-r.left)/r.width-.5)*2; wv.ty=((e.clientY-r.top)/r.height-.5)*2; });
wv.cv.addEventListener('pointerleave',()=>{ wv.tx=0; wv.ty=0; });
$('#arBtn').onclick=async()=>{
  try{ if(typeof DeviceOrientationEvent!=='undefined' && DeviceOrientationEvent.requestPermission){ const r=await DeviceOrientationEvent.requestPermission(); if(r!=='granted') throw 0; } }catch(_){ return toast('Motion access was not granted'); }
  if(!('ondeviceorientation' in window)) return toast('Move your mouse over the window to look around');
  let got=false; addEventListener('deviceorientation',e=>{ if(e.gamma==null) return; got=true; wv.tx=Math.max(-1,Math.min(1,e.gamma/30)); wv.ty=Math.max(-1,Math.min(1,((e.beta||45)-45)/30)); });
  setTimeout(()=>{ if(!got) toast('No motion sensor found — move your mouse to look around'); else toast('AR look-around on: tilt your phone'); },800);
  $('#arBtn').classList.add('on');
};

function drawWV(){
  const c=wctx, W=1600, H=900, s=wv.seat, P=TOD[wv.tod], t=wv.t;
  const dir = s.side==='L' ? -1 : 1;           // scenery drift: left side sees it move right→left
  const isWin = s.window;
  const sc = isWin?1:0.5;                      // non-window: smaller, farther window
  const cx = isWin ? 800 - wv.hx*40 : (s.side==='L'? 380:1220) - wv.hx*20;
  const cy = isWin ? 430 - wv.hy*30 : 330 - wv.hy*15;
  const ww=430*sc, wh=600*sc;
  const px = wv.hx*120, py = wv.hy*80;          // outside parallax
  // ---------- outside ----------
  c.save();
  const sky=c.createLinearGradient(0,0,0,H*.62); sky.addColorStop(0,P.sky[0]); sky.addColorStop(.6,P.sky[1]); sky.addColorStop(1,P.sky[2]);
  c.fillStyle=sky; c.fillRect(0,0,W,H);
  const hz = 560 + py*.4;
  if(wv.tod==='night'){ for(const [x,y,r,tw] of wv.layers.stars){ c.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.5+tw*9)); c.fillStyle='#fff'; c.beginPath(); c.arc((x+px*.1)%W,y,r,0,7); c.fill(); } c.globalAlpha=1; }
  // sun / moon
  const sx=W*P.sun[0]+px*.15, sy=H*P.sun[1]+py*.15;
  const sg=c.createRadialGradient(sx,sy,0,sx,sy,wv.tod==='day'?260:340); sg.addColorStop(0,P.sun[2]); sg.addColorStop(.12,P.sun[2]); sg.addColorStop(.3,wv.tod==='night'?'rgba(200,210,255,.12)':'rgba(255,230,180,.35)'); sg.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=sg; c.fillRect(0,0,W,H);
  // sea / land below
  const sea=c.createLinearGradient(0,hz,0,H); sea.addColorStop(0,P.sea[0]); sea.addColorStop(1,P.sea[1]); c.fillStyle=sea; c.fillRect(0,hz,W,H-hz);
  c.fillStyle=`rgba(${P.cloud},.25)`; c.fillRect(0,hz-6,W,10);
  if(wv.tod==='night'){ for(const l of wv.layers.lights){ l[0]+= dir*0.35; if(l[0]<-200) l[0]+=2400; if(l[0]>2200) l[0]-=2400; c.fillStyle=`rgba(255,${200+l[2]*40|0},120,${.5+l[2]*.5})`; c.fillRect(l[0]-200+px*.6,l[1]+py*.6,2.2,2.2); } }
  // high cirrus + cloud layers
  const puff=(cl,spd,alpha,yScale)=>{ cl.x+=dir*spd; if(cl.x<-500) cl.x+=2600; if(cl.x>2100) cl.x-=2600;
    for(const [dx,dy,r] of cl.p){ const X=cl.x+dx*cl.s+px*(spd*.6), Y=cl.y+dy*cl.s*yScale+py*(spd*.4), RR=cl.s*r; const g=c.createRadialGradient(X,Y,0,X,Y,RR);
      g.addColorStop(0,`rgba(${P.cloud},${alpha})`); g.addColorStop(1,`rgba(${P.cloud},0)`); c.fillStyle=g; c.fillRect(X-RR,Y-RR,RR*2,RR*2); } };
  wv.layers.high.forEach(cl=>puff(cl,.15,.35,.25));
  wv.layers.far.forEach(cl=>puff(cl,.4,.7*P.amb,.4));
  wv.layers.mid.forEach(cl=>puff(cl,.9,.8*P.amb,.45));
  wv.layers.near.forEach(cl=>puff(cl,2.0,.45*P.amb,.5));
  // wing + engine
  if(s.overWing){
    c.save(); if(dir>0){ c.translate(W,0); c.scale(-1,1); } c.translate(800,620); c.scale(1.18,1.18); c.translate(-730,-700);
    const ox = -px*1.4*(dir>0?-1:1), oy = -py*1.2 + Math.sin(t*1.3)*2;
    // wing seen from the cabin: root at lower right (forward), tip far out to the left (aft), with sharklet
    const X=v=>800+v+ox, Y=v=>v+oy, LT=wv.tod==='night'?.45:wv.tod==='day'?1:.8;
    const wg=c.createLinearGradient(0,560,0,H); wg.addColorStop(0,`rgba(${210*LT|0},${220*LT|0},${232*LT|0},1)`); wg.addColorStop(1,`rgba(${120*LT|0},${136*LT|0},${158*LT|0},1)`);
    c.fillStyle=wg; c.beginPath(); c.moveTo(X(360),H+30); c.lineTo(X(-150),Y(560)); c.lineTo(X(-215),Y(572)); c.lineTo(X(-420),H+30); c.closePath(); c.fill();
    c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=4; c.beginPath(); c.moveTo(X(360),H+30); c.lineTo(X(-150),Y(560)); c.stroke(); // leading edge
    c.strokeStyle='rgba(60,75,100,.45)'; c.lineWidth=2; for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(X(-420+i*95),H+30); c.lineTo(X(-215+i*14),Y(572-i*3)); c.stroke(); } // flap tracks
    c.fillStyle='rgba(7,31,77,.18)'; c.beginPath(); c.moveTo(X(-120),H+30); c.lineTo(X(-195),Y(570)); c.lineTo(X(-215),Y(572)); c.lineTo(X(-420),H+30); c.fill();
    c.fillStyle=`rgba(${200*LT|0},${212*LT|0},${226*LT|0},1)`; c.beginPath(); c.moveTo(X(-150),Y(560)); c.lineTo(X(-170),Y(470)); c.lineTo(X(-196),Y(474)); c.lineTo(X(-215),Y(572)); c.fill(); // sharklet
    c.fillStyle='#0b2f6e'; c.beginPath(); c.moveTo(X(-170),Y(470)); c.lineTo(X(-196),Y(474)); c.lineTo(X(-204),Y(520)); c.lineTo(X(-178),Y(516)); c.fill();
    const blink=(t*1.2%1)<.55; c.fillStyle=dir<0?(blink?'#ff3b4a':'#5a1a20'):(blink?'#2bff7a':'#145a2e'); c.beginPath(); c.arc(X(-160),Y(560),7,0,7); c.fill();
    if(blink){ const hg=c.createRadialGradient(X(-160),Y(560),0,X(-160),Y(560),40); hg.addColorStop(0,dir<0?'rgba(255,60,70,.6)':'rgba(40,255,120,.6)'); hg.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=hg; c.fillRect(X(-200),Y(520),80,80); }
    if((t%1.6)<.07){ c.fillStyle='rgba(255,255,255,.95)'; c.beginPath(); c.arc(X(-168),Y(552),24,0,7); c.fill(); }
    // engine nacelle under the wing
    const eg=c.createLinearGradient(0,Y(700),0,Y(860)); eg.addColorStop(0,`rgba(${246*LT|0},${249*LT|0},${252*LT|0},1)`); eg.addColorStop(1,`rgba(${130*LT|0},${150*LT|0},${172*LT|0},1)`);
    c.fillStyle=eg; c.beginPath(); c.ellipse(X(120),Y(790),190,62,-0.1,0,7); c.fill();
    c.fillStyle='#0b2f6e'; c.beginPath(); c.ellipse(X(295),Y(772),26,58,-0.1,0,7); c.fill();
    c.fillStyle='#3fa3ea'; c.fillRect(X(30),Y(740),6,98);
    c.restore();
  }
  c.restore();
  // glass tint + reflection
  // ---------- cabin wall with window cut-out ----------
  const win = new Path2D(); win.ellipse(cx,cy,ww/2,wh/2,0,0,Math.PI*2);
  const wall = new Path2D(); wall.rect(0,0,W,H); wall.addPath(win);
  const wgr=c.createLinearGradient(0,0,W,H); const L=wv.tod==='night'?0.55:1;
  wgr.addColorStop(0,`rgb(${236*L|0},${240*L|0},${245*L|0})`); wgr.addColorStop(1,`rgb(${206*L|0},${214*L|0},${224*L|0})`);
  c.save(); c.fillStyle=wgr; c.fill(wall,'evenodd');
  // panel seams
  c.strokeStyle='rgba(120,135,155,.25)'; c.lineWidth=3; c.beginPath(); c.moveTo(cx-ww*1.05,0); c.lineTo(cx-ww*1.05,H); c.moveTo(cx+ww*1.05,0); c.lineTo(cx+ww*1.05,H); c.stroke();
  // window reveal (bevel)
  for(let i=0;i<5;i++){ c.strokeStyle=`rgba(${150-i*15},${160-i*15},${175-i*15},${.5-i*.07})`; c.lineWidth=26*sc-i*4*sc; c.beginPath(); c.ellipse(cx,cy,ww/2+16*sc-i*3,wh/2+16*sc-i*3,0,0,7); c.stroke(); }
  c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=3; c.beginPath(); c.ellipse(cx,cy,ww/2+30*sc,wh/2+30*sc,0,0,7); c.stroke();
  // shade
  if(wv.shade>0.01){ c.save(); c.clip(win); const sh=wh*wv.shade; const sgr=c.createLinearGradient(0,cy-wh/2,0,cy-wh/2+sh); sgr.addColorStop(0,'#eef2f6'); sgr.addColorStop(1,'#d5dde6');
    c.fillStyle=sgr; c.fillRect(cx-ww/2,cy-wh/2,ww,sh); c.fillStyle='#b9c4d1'; c.fillRect(cx-ww*.18,cy-wh/2+sh-14*sc,ww*.36,10*sc); c.restore(); }
  // glass reflection
  c.save(); c.clip(win); const rg=c.createLinearGradient(cx-ww/2,cy-wh/2,cx+ww/2,cy+wh/2); rg.addColorStop(0,'rgba(255,255,255,.18)'); rg.addColorStop(.35,'rgba(255,255,255,0)'); rg.addColorStop(.6,'rgba(255,255,255,.06)'); rg.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=rg; c.fillRect(0,0,W,H); c.restore();
  c.restore();
  // non-window seat: seat-back + IFE screen in foreground
  if(!isWin){
    const bx=800+wv.hx*60, by=H+40+wv.hy*30;
    c.fillStyle=s.cls==='Business'?'#2b3448':'#1d3f86'; c.beginPath(); c.roundRect(bx-330,by-470,660,520,60); c.fill();
    c.fillStyle='rgba(255,255,255,.9)'; c.beginPath(); c.roundRect(bx-230,by-470,460,90,30); c.fill();
    c.fillStyle='#0a0f1a'; c.beginPath(); c.roundRect(bx-190,by-360,380,230,18); c.fill();
    const sg2=c.createLinearGradient(0,by-350,0,by-140); sg2.addColorStop(0,'#0d3d8f'); sg2.addColorStop(1,'#3fa3ea'); c.fillStyle=sg2; c.beginPath(); c.roundRect(bx-178,by-348,356,206,12); c.fill();
    c.fillStyle='#fff'; c.font='700 22px Manrope'; c.textAlign='center'; c.fillText(`${trip.from}  ✈  ${trip.to}`,bx,by-260); c.font='500 16px Manrope'; c.globalAlpha=.8; c.fillText('Flight map · Entertainment',bx,by-228); c.globalAlpha=1;
    const prog=(t*0.02)%1; c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=4; c.beginPath(); c.moveTo(bx-130,by-190); c.lineTo(bx+130,by-190); c.stroke(); c.strokeStyle='#e8a23a'; c.beginPath(); c.moveTo(bx-130,by-190); c.lineTo(bx-130+260*prog,by-190); c.stroke();
  }
  // caption
  c.fillStyle='rgba(7,31,77,.75)'; c.beginPath(); c.roundRect(24,24,330,48,14); c.fill();
  c.fillStyle='#fff'; c.font='800 20px Manrope'; c.textAlign='left'; c.fillText(`ROW ${s.row} · SEAT ${s.L} · ${s.side==='L'?'LEFT':'RIGHT'}`,42,55);
}

/* ---------------- Step 3: passenger form ---------------- */
function buildPaxForm(){
  $('#paxForm').innerHTML = pax.map(p=>`<div class="pcard"><h4><span class="av" style="width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:12px;background:${PCOL[p.n-1]}">P${p.n}</span>Passenger ${p.n} · Seat ${p.seat}</h4>
    <div class="form-grid">
      <div class="field"><label>Title</label><select name="title${p.n}"><option>Mr</option><option>Mrs</option><option>Ms</option><option>Dr</option><option>Rev</option></select></div>
      <div class="field"><label>First name</label><input name="first${p.n}" required value="${p.first}"></div>
      <div class="field"><label>Last name</label><input name="last${p.n}" required value="${p.last}"></div>
      <div class="field"><label>FlySmiLes no. (optional)</label><input name="ff${p.n}" inputmode="numeric"></div>
    </div></div>`).join('') + `<div class="pcard"><h4>Contact details</h4><div class="form-grid"><div class="field"><label>Email</label><input type="email" name="email" required></div><div class="field"><label>Mobile</label><input name="mobile" type="tel" required placeholder="+94 7X XXX XXXX"></div></div></div>
    <div style="display:flex;gap:10px"><button type="button" class="btn btn-ghost" id="bkSeats">← Back to seats</button><button class="btn btn-primary">Review booking →</button></div>`;
  $('#bkSeats').onclick=()=>go(2);
  $('#paxForm').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target); pax.forEach(p=>{ p.title=f.get('title'+p.n); p.first=f.get('first'+p.n); p.last=f.get('last'+p.n); }); trip.email=f.get('email'); buildConfirm(); go(4); };
}
/* ---------------- Step 4: confirm ---------------- */
function buildConfirm(){
  const fare=trip.flight?.fare||0, seatsTotal=pax.reduce((a,p)=>a+fee(p),0), total=fare*pax.length+seatsTotal;
  $('#confirmOut').innerHTML = `
   <div class="bp"><div class="l"><small style="letter-spacing:3px;opacity:.75">SRILANKAN AIRLINES · ${trip.flight?.no||'UL 503'}</small>
     <div style="display:flex;align-items:center;gap:20px;margin:16px 0"><div><b style="font-family:Fraunces;font-size:54px;font-weight:500">${trip.from}</b><br><small>${apF[1]}</small></div><span style="font-size:28px">✈</span><div><b style="font-family:Fraunces;font-size:54px;font-weight:500">${trip.to}</b><br><small>${apT[1]}</small></div></div>
     <div style="display:flex;gap:28px;flex-wrap:wrap;font-size:13px;opacity:.9"><span>DATE<br><b style="font-size:16px">${fmtDate(trip.dep)}</b></span><span>DEPARTS<br><b style="font-size:16px">${trip.flight?.time||'08:40'}</b></span><span>CABIN<br><b style="font-size:16px">${trip.cabin}</b></span><span>AIRCRAFT<br><b style="font-size:16px">A330-300</b></span></div>
     <div style="margin-top:18px;display:grid;gap:6px">${pax.map(p=>`<div style="display:flex;justify-content:space-between;background:rgba(255,255,255,.1);padding:8px 12px;border-radius:10px"><span>${p.title} ${p.first} ${p.last}</span><b>${p.seat}${p.nf?' + '+p.nfSeat+' (NF)':''}</b></div>`).join('')}</div></div>
    <div class="r"><h4 style="color:var(--navy);margin-bottom:10px">Price summary</h4>
     <div class="sum-row"><span>Fare × ${pax.length}</span><b>USD ${fare*pax.length}</b></div>
     <div class="sum-row"><span>Seat selection</span><b>USD ${seatsTotal}</b></div>
     <div class="sum-row sum-total"><span>Total</span><b>USD ${total}</b></div>
     <div class="notice">Payment hands off to the approved payment gateway. This prototype does not collect card details.</div>
     <button class="btn btn-primary" style="width:100%" id="payBtn">Confirm booking (demo)</button>
     <button class="btn btn-ghost" style="width:100%;margin-top:8px" onclick="history.back()">← Edit</button></div></div>
   <div id="doneOut"></div>`;
  $('#payBtn').onclick=()=>{ const pnr=Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
    UL.playChime();
    $('#doneOut').innerHTML=`<div class="pcard" style="text-align:center;padding:36px"><div style="font-size:13px;letter-spacing:3px;color:var(--ocean);font-weight:800">BOOKING CONFIRMED (DEMO)</div><div class="pnr" style="color:var(--navy);margin:8px 0">${pnr}</div><p class="muted">Your booking reference. A confirmation will be sent to ${trip.email||'your email'}.<br>Online check-in opens 48 hours before departure.</p><a class="btn btn-gold" style="margin-top:16px" href="index.html">Back to home</a></div>`;
    $('#payBtn').disabled=true; $('#payBtn').style.opacity=.5; $('#doneOut').scrollIntoView({behavior:'smooth'}); };
}

/* ---------------- Start ---------------- */
if(Q.get('manage')){ trip.flight={no:'UL 503',time:'08:40',fare:0}; go(2); }
else go(1);
// avoid initial step-2 setup when a direct seats link has from/to only
window.__UL={get camera(){return camera},get controls(){return controls},get scene(){return scene},seats,go,selectSeat:id=>selectSeat(seatById[id],false),sit:id=>sitDown(seatById[id]),view:id=>openWindowView(seatById[id]),trip};
