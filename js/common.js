/* Shared: brand mark, airliner SVG, sky/cloud canvas, synthesized jet + chime audio */
(function(){
const UL = window.UL = {};
/* HTML-escape any value before it is placed in markup */
UL.esc = v => String(v ?? '').replace(/[&<>"'`=\/]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;','=':'&#61;','/':'&#47;'}[c]));
UL.isCode = v => typeof v === 'string' && /^[A-Z]{3}$/.test(v);
UL.isISODate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + 'T00:00'));

/* Original placeholder emblem (sun over wing). Replace with the official logo asset. */
UL.brandMark = (light) => `
<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
  <defs><linearGradient id="bm${light?'l':'d'}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${light?'#ffffff':'#3fa3ea'}"/><stop offset="1" stop-color="${light?'#8fd0f7':'#071f4d'}"/></linearGradient></defs>
  <circle cx="32" cy="32" r="30" fill="url(#bm${light?'l':'d'})"/>
  <circle cx="40" cy="22" r="7" fill="#e8a23a"/>
  <path d="M8 40 C 22 30, 38 28, 58 34 C 44 34, 30 38, 18 48 Z" fill="${light?'#071f4d':'#ffffff'}" opacity=".95"/>
  <path d="M14 48 C 26 42, 40 41, 54 44" stroke="${light?'#071f4d':'#ffffff'}" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/>
</svg>`;
/* Official logo: put the airline-supplied files in assets/ (logo.png for light backgrounds, logo-white.png for dark).
   When the file exists it replaces the placeholder automatically. */
UL.LOGO = { light:'assets/logo.png', dark:'assets/logo-white.png' };
UL.brand = (light) => `<a href="index.html" class="brand" aria-label="SriLankan Airlines home"><img class="brand-logo" src="${light?UL.LOGO.dark:UL.LOGO.light}" alt="SriLankan Airlines">${UL.brandMark(light)}<span class="brand-text"><b>SriLankan</b><small>Airlines</small></span></a>`;
/* official logo files swap in automatically when present (no inline handlers → CSP-safe) */
UL.mountBrand = (el, light) => { el.innerHTML = UL.brand(light); const img = el.querySelector('.brand-logo');
  img.addEventListener('load', () => img.parentNode.classList.add('has-logo')); img.addEventListener('error', () => img.remove()); };

/* Side-view airliner, nose pointing LEFT (flies right → left). Original illustration. */
UL.planeSVG = (id='p') => `
<svg viewBox="0 0 1000 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
  <linearGradient id="${id}body" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f3f8fd"/><stop offset="1" stop-color="#c9d9ea"/></linearGradient>
  <linearGradient id="${id}tail" x1="0" y1="1" x2="1" y2="0">
   <stop offset="0" stop-color="#071f4d"/><stop offset=".6" stop-color="#1659b8"/><stop offset="1" stop-color="#3fa3ea"/></linearGradient>
  <linearGradient id="${id}wing" x1="0" y1="0" x2="1" y2="1">
   <stop offset="0" stop-color="#b8c8da"/><stop offset="1" stop-color="#8197b0"/></linearGradient>
  <linearGradient id="${id}eng" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9fb2c8"/></linearGradient>
 </defs>
 <!-- far wing -->
 <path d="M520 128 L640 70 L668 70 L600 132 Z" fill="#9fb2c8"/>
 <!-- tail fin -->
 <path d="M792 112 L878 14 L938 12 L912 118 Z" fill="url(#${id}tail)"/>
 <circle cx="900" cy="58" r="11" fill="#e8a23a"/>
 <path d="M860 78 C 880 66, 905 64, 928 70" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
 <!-- fuselage -->
 <path d="M38 156 C38 128 78 111 142 109 L822 107 C884 107 932 118 968 133 L978 142 C962 162 922 181 862 190 L142 193 C78 193 38 180 38 156 Z" fill="url(#${id}body)"/>
 <!-- belly + cheatline -->
 <path d="M60 176 C 90 190, 120 193, 150 193 L862 190 C 900 185, 935 172, 960 158 C 900 172, 860 176, 820 176 Z" fill="#071f4d" opacity=".9"/>
 <path d="M70 168 L 940 150" stroke="#3fa3ea" stroke-width="5" stroke-linecap="round"/>
 <!-- cockpit -->
 <path d="M66 138 L104 126 L112 137 L76 146 Z" fill="#0b2f6e"/>
 <path d="M116 125 L132 122 L136 133 L118 136 Z" fill="#0b2f6e"/>
 <!-- windows -->
 <g fill="#0b2f6e">${Array.from({length:32},(_,i)=>`<rect x="${190+i*19}" y="128" width="9" height="12" rx="4"/>`).join('')}</g>
 <!-- doors -->
 <rect x="160" y="120" width="16" height="44" rx="5" fill="none" stroke="#9fb2c8" stroke-width="2"/>
 <rect x="790" y="118" width="16" height="44" rx="5" fill="none" stroke="#9fb2c8" stroke-width="2"/>
 <text x="420" y="160" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="30" fill="#071f4d" opacity=".85">SriLankan</text>
 <!-- horizontal stabiliser -->
 <path d="M858 150 L962 180 L980 172 L902 140 Z" fill="url(#${id}wing)"/>
 <!-- near wing -->
 <path d="M372 170 L556 262 L604 262 L520 176 Z" fill="url(#${id}wing)"/>
 <path d="M556 262 L604 262 L606 252 Z" fill="#071f4d"/>
 <!-- engine -->
 <ellipse cx="474" cy="218" rx="62" ry="22" fill="url(#${id}eng)"/>
 <ellipse cx="414" cy="218" rx="8" ry="20" fill="#0b2f6e"/>
 <path d="M440 200 L520 200" stroke="#3fa3ea" stroke-width="3"/>
 <rect x="470" y="186" width="40" height="12" fill="#b8c8da"/>
</svg>`;

/* Sky canvas with drifting parallax clouds */
UL.sky = function(canvas, opts={}){
  const ctx = canvas.getContext('2d');
  let w,h,dpr, clouds=[], t=0, raf, speed = opts.speed||1; const y0=opts.yMin??0.15;
  function resize(){
    dpr=Math.min(devicePixelRatio||1,2);
    w=canvas.clientWidth; h=canvas.clientHeight;
    canvas.width=w*dpr; canvas.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function make(){
    clouds=[];
    const n = opts.count || 14;
    for(let i=0;i<n;i++){
      const depth = Math.random();
      clouds.push({x:Math.random()*w*1.4, y:h*(y0+Math.random()*(0.9-y0)), s:40+depth*130, d:depth,
        puffs:Array.from({length:5+Math.floor(Math.random()*4)},()=>({dx:(Math.random()-.5)*2.4,dy:(Math.random()-.3)*.7,r:.5+Math.random()*.6}))});
    }
    clouds.sort((a,b)=>a.d-b.d);
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    for(const c of clouds){
      c.x -= (0.15+c.d*0.9)*speed;
      if(c.x < -c.s*3) { c.x = w + c.s*2; c.y = h*(y0+Math.random()*(0.9-y0)); }
      const a = 0.35 + c.d*0.55;
      for(const p of c.puffs){
        const px=c.x+p.dx*c.s, py=c.y+p.dy*c.s, r=c.s*p.r;
        const g=ctx.createRadialGradient(px,py-r*.2,r*.1,px,py,r);
        g.addColorStop(0,`rgba(255,255,255,${a})`); g.addColorStop(.6,`rgba(255,255,255,${a*.55})`); g.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,r,0,Math.PI*2); ctx.fill();
      }
    }
    t++; raf=requestAnimationFrame(draw);
  }
  resize(); make(); draw();
  addEventListener('resize',()=>{resize();});
  return {setSpeed:v=>speed=v, stop:()=>cancelAnimationFrame(raf)};
};

/* ---------- Synthesized audio (no external files) ---------- */
let ac=null, master=null;
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch {} } };
UL.muted = store.get('ul-muted')==='1';
function ctx(){
  if(!ac){ ac=new (window.AudioContext||window.webkitAudioContext)(); master=ac.createGain(); master.gain.value=UL.muted?0:0.9; master.connect(ac.destination); }
  if(ac.state==='suspended') ac.resume();
  return ac;
}
function noiseBuf(sec){
  const a=ctx(), b=a.createBuffer(2,a.sampleRate*sec,a.sampleRate);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch); let last=0; for(let i=0;i<d.length;i++){const wv=Math.random()*2-1; last=(last+0.02*wv)/1.02; d[i]=last*3.5 + wv*0.25;}}
  return b;
}
/* Jet fly-by: rumble + roar + turbine whine, panned right → left with doppler drop */
UL.playFlyby = function(dur=3.6){
  const a=ctx(), now=a.currentTime;
  const pan=a.createStereoPanner(); pan.pan.setValueAtTime(0.95,now); pan.pan.linearRampToValueAtTime(-0.95,now+dur);
  const out=a.createGain(); out.gain.setValueAtTime(0.0001,now);
  out.gain.exponentialRampToValueAtTime(0.55,now+dur*0.42);
  out.gain.exponentialRampToValueAtTime(0.25,now+dur*0.62);
  out.gain.exponentialRampToValueAtTime(0.0001,now+dur+1.4);
  out.connect(pan).connect(master);
  // roar
  const n=a.createBufferSource(); n.buffer=noiseBuf(dur+2);
  const lp=a.createBiquadFilter(); lp.type='lowpass'; lp.Q.value=0.8;
  lp.frequency.setValueAtTime(500,now); lp.frequency.exponentialRampToValueAtTime(2600,now+dur*0.45); lp.frequency.exponentialRampToValueAtTime(380,now+dur+1.2);
  n.connect(lp).connect(out); n.start(now); n.stop(now+dur+1.6);
  // low rumble
  const r=a.createOscillator(); r.type='sawtooth'; r.frequency.setValueAtTime(52,now); r.frequency.linearRampToValueAtTime(41,now+dur);
  const rl=a.createBiquadFilter(); rl.type='lowpass'; rl.frequency.value=140;
  const rg=a.createGain(); rg.gain.value=0.35; r.connect(rl).connect(rg).connect(out); r.start(now); r.stop(now+dur+1.6);
  // turbine whine with doppler
  const wv=a.createOscillator(); wv.type='triangle';
  wv.frequency.setValueAtTime(1480,now); wv.frequency.setValueAtTime(1480,now+dur*0.38); wv.frequency.exponentialRampToValueAtTime(980,now+dur*0.58); wv.frequency.linearRampToValueAtTime(940,now+dur+1);
  const wg=a.createGain(); wg.gain.setValueAtTime(0.0001,now); wg.gain.exponentialRampToValueAtTime(0.05,now+dur*0.4); wg.gain.exponentialRampToValueAtTime(0.0001,now+dur+0.8);
  wv.connect(wg).connect(out); wv.start(now); wv.stop(now+dur+1.2);
};
/* Two-tone cabin chime */
UL.playChime = function(){
  const a=ctx(), now=a.currentTime;
  [[1318.5,0],[987.8,0.42]].forEach(([f,t])=>{
    [1,2.01,3.02].forEach((m,i)=>{
      const o=a.createOscillator(); o.type='sine'; o.frequency.value=f*m;
      const g=a.createGain(); const v=[0.22,0.05,0.02][i];
      g.gain.setValueAtTime(0.0001,now+t); g.gain.exponentialRampToValueAtTime(v,now+t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,now+t+1.8);
      o.connect(g).connect(master); o.start(now+t); o.stop(now+t+1.9);
    });
  });
};
UL.click = function(hi=false){
  if(UL.muted) return;
  const a=ctx(), now=a.currentTime, o=a.createOscillator(), g=a.createGain();
  o.type='sine'; o.frequency.setValueAtTime(hi?1200:700,now); o.frequency.exponentialRampToValueAtTime(hi?1700:420,now+0.08);
  g.gain.setValueAtTime(0.12,now); g.gain.exponentialRampToValueAtTime(0.0001,now+0.12);
  o.connect(g).connect(master); o.start(now); o.stop(now+0.13);
};
/* Gentle in-cabin hum for seat view */
let hum=null;
UL.cabinHum = function(on){
  if(on && !hum && !UL.muted){
    const a=ctx(); const n=a.createBufferSource(); n.buffer=noiseBuf(4); n.loop=true;
    const lp=a.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=300;
    const g=a.createGain(); g.gain.value=0; g.gain.linearRampToValueAtTime(0.25,a.currentTime+1);
    n.connect(lp).connect(g).connect(master); n.start(); hum={n,g};
  } else if(!on && hum){ const a=ctx(); hum.g.gain.linearRampToValueAtTime(0,a.currentTime+0.6); const h=hum; setTimeout(()=>h.n.stop(),700); hum=null; }
};
UL.setMuted = function(m){ UL.muted=m; store.set('ul-muted',m?'1':'0'); if(master) master.gain.value=m?0:0.9; document.querySelectorAll('[data-sound-icon]').forEach(el=>el.innerHTML=UL.soundIcon()); };
UL.soundIcon = () => UL.muted
  ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg>'
  : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';

/* Airports (network + popular routes from srilankan.com) */
UL.airports = [
 ['CMB','Colombo','Sri Lanka','Bandaranaike Intl'],['HRI','Hambantota','Sri Lanka','Mattala Rajapaksa Intl'],
 ['LHR','London','United Kingdom','Heathrow'],['SIN','Singapore','Singapore','Changi'],['DXB','Dubai','UAE','Dubai Intl'],
 ['MEL','Melbourne','Australia','Tullamarine'],['SYD','Sydney','Australia','Kingsford Smith'],['BKK','Bangkok','Thailand','Suvarnabhumi'],
 ['NRT','Tokyo','Japan','Narita'],['MAA','Chennai','India','Chennai Intl'],['DOH','Doha','Qatar','Hamad Intl'],
 ['KUL','Kuala Lumpur','Malaysia','KLIA'],['DEL','New Delhi','India','Indira Gandhi Intl'],['MLE','Malé','Maldives','Velana Intl'],
 ['BOM','Mumbai','India','Chhatrapati Shivaji'],['BLR','Bengaluru','India','Kempegowda Intl'],['DAC','Dhaka','Bangladesh','Hazrat Shahjalal'],
 ['KTM','Kathmandu','Nepal','Tribhuvan Intl'],['RUH','Riyadh','Saudi Arabia','King Khalid Intl'],['DMM','Dammam','Saudi Arabia','King Fahd Intl'],
 ['KWI','Kuwait','Kuwait','Kuwait Intl'],['AUH','Abu Dhabi','UAE','Zayed Intl'],['MCT','Muscat','Oman','Muscat Intl'],
 ['FRA','Frankfurt','Germany','Frankfurt'],['CDG','Paris','France','Charles de Gaulle'],['PEK','Beijing','China','Capital Intl'],
 ['PVG','Shanghai','China','Pudong'],['HKG','Hong Kong','Hong Kong','Hong Kong Intl'],['CGK','Jakarta','Indonesia','Soekarno-Hatta'],
 ['TRZ','Tiruchirappalli','India','Trichy Intl'],['COK','Kochi','India','Cochin Intl'],['TRV','Thiruvananthapuram','India','Trivandrum Intl']
];
UL.ap = code => UL.airports.find(a=>a[0]===code);
})();
