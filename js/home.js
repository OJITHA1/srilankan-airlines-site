/* Home page controller (no inline scripts → strict CSP) */
import { startIntro, startHero, startFleet, hasWebGL } from './home3d.js';
import { FLEET, aircraftFor } from './aircraft.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = UL.esc;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600); }

UL.mountBrand($('#introBrand'), true); UL.mountBrand($('#hdrBrand'), false); UL.mountBrand($('#ftBrand'), true);
$('#yr').textContent = new Date().getFullYear();
$$('[data-sound-icon]').forEach(el => el.innerHTML = UL.soundIcon());
$('#soundBtn').addEventListener('click', () => UL.setMuted(!UL.muted));

/* ---------- Time of day (Sri Lanka local time by default) ---------- */
function slTime() { const h = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Colombo' }).format(new Date()); return h >= 5 && h < 8 ? 'sunrise' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'sunset' : 'night'; }

/* ---------- Intro ---------- */
let hero = null;
function launchHero() {
  if (hero || !hasWebGL) return;
  try { hero = startHero($('#heroCanvas'), { time: 'day' }); markTod(hero.time); } catch (e) { console.warn(e); document.body.classList.add('no-webgl'); }
}
function endIntro() { $('#intro').classList.add('done'); document.body.classList.remove('locked'); try { sessionStorage.setItem('ul-intro', '1'); } catch {} launchHero(); }
let intro = null;
let seen = false; try { seen = !!sessionStorage.getItem('ul-intro'); } catch {}
if (seen) { $('#intro').classList.add('done'); launchHero(); }
else {
  document.body.classList.add('locked');
  if (hasWebGL) { try { intro = startIntro($('#introCanvas'), { onTitle: () => { $('#introTitle').classList.add('show'); if (!UL.muted) UL.playChime(); }, onDone: endIntro }); } catch (e) { intro = null; } }
  if (!intro) $('#introPlane').innerHTML = UL.planeSVG('ip');
}
$('#boardBtn').addEventListener('click', () => {
  $('#introCenter').classList.add('gone');
  if (!UL.muted) UL.playFlyby(3.8);
  if (intro) intro.play();
  else { $('#introPlane').classList.add('fly'); setTimeout(() => { $('#introTitle').classList.add('show'); if (!UL.muted) UL.playChime(); }, 2600); setTimeout(endIntro, 4700); }
});
$('#skipIntro').addEventListener('click', () => { intro && intro.stop(); endIntro(); });
if (!hasWebGL) { document.body.classList.add('no-webgl'); $('#heroFallback').innerHTML = UL.planeSVG('hp'); }

/* hero time-of-day chips */
function markTod(t) { $$('#heroTod button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }
$$('#heroTod button').forEach(b => b.addEventListener('click', () => { if (hero) { hero.setTime(b.dataset.t); markTod(b.dataset.t); UL.click(); } }));

/* ---------- Header / menu ---------- */
addEventListener('scroll', () => $('#hdr').classList.toggle('scrolled', scrollY > 10), { passive: true });
$$('#menu>li>button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const li = b.parentElement, was = li.classList.contains('open');
  $$('#menu>li').forEach(l => { l.classList.remove('open'); l.querySelector('button')?.setAttribute('aria-expanded', 'false'); });
  if (!was) { li.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } }));
document.addEventListener('click', e => { if (!e.target.closest('#menu')) $$('#menu>li').forEach(l => l.classList.remove('open')); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('#menu>li').forEach(l => l.classList.remove('open')); });
$('#burger').addEventListener('click', e => { const m = $('#menu'); m.classList.toggle('mobile-open'); e.currentTarget.setAttribute('aria-expanded', m.classList.contains('mobile-open')); });
$$('[data-tab]').forEach(a => a.addEventListener('click', () => setTimeout(() => selectPane(a.dataset.tab), 50)));

/* ---------- Booking widget ---------- */
function selectPane(p) { $$('.b-tabs button').forEach(b => { const on = b.dataset.pane === p; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); }); $$('.b-pane').forEach(f => f.classList.toggle('active', f.dataset.pane === p)); }
$$('.b-tabs button').forEach(b => b.addEventListener('click', () => { UL.click(); selectPane(b.dataset.pane); }));
$$('form[data-toast]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); toast(f.dataset.toast); }));

let trip = 'return';
$$('#tripType [data-trip]').forEach(c => c.addEventListener('click', () => { $$('#tripType [data-trip]').forEach(x => x.classList.remove('active')); c.classList.add('active'); trip = c.dataset.trip;
  $('#retField').classList.toggle('dim', trip === 'oneway'); $('#ret').disabled = trip === 'oneway'; if (trip === 'multi') toast('Multi-city: add up to 6 segments on the next step'); }));
$('#flexChip').addEventListener('click', e => e.currentTarget.classList.toggle('active'));

const d0 = new Date(); d0.setDate(d0.getDate() + 14); const d1 = new Date(d0); d1.setDate(d1.getDate() + 10);
const iso = d => d.toISOString().slice(0, 10);
$('#dep').value = iso(d0); $('#ret').value = iso(d1); $('#dep').min = iso(new Date()); $('#ret').min = iso(new Date()); $('#fdate').value = iso(new Date());
$('#dep').addEventListener('change', () => { $('#ret').min = $('#dep').value; if ($('#ret').value < $('#dep').value) $('#ret').value = $('#dep').value; });

function ac(inputId, listId, subId) {
  const inp = $('#' + inputId), list = $('#' + listId);
  const render = q => { q = q.toLowerCase().trim(); const m = UL.airports.filter(a => a.join(' ').toLowerCase().includes(q)).slice(0, 8);
    list.innerHTML = m.map(a => `<button type="button" role="option" data-c="${esc(a[0])}"><span>${esc(a[1])}, ${esc(a[2])}<br><small>${esc(a[3])}</small></span><b>${esc(a[0])}</b></button>`).join('');
    list.classList.toggle('show', m.length > 0); };
  inp.addEventListener('focus', () => { inp.select(); render(''); });
  inp.addEventListener('input', () => render(inp.value));
  list.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (!b) return; const a = UL.ap(b.dataset.c); inp.value = `${a[1]} (${a[0]})`; $('#' + subId).textContent = `${a[3]}, ${a[2]}`; list.classList.remove('show'); UL.click(true); updateAcHint(); });
  inp.addEventListener('blur', () => setTimeout(() => list.classList.remove('show'), 150));
}
ac('from', 'fromList', 'fromSub'); ac('to', 'toList', 'toSub');
const code = v => { const m = (v.match(/\(([A-Z]{3})\)/) || [])[1]; return m && UL.ap(m) ? m : null; };
function updateAcHint() { const f = code($('#from').value), t = code($('#to').value); if (!f || !t) return; const type = aircraftFor(f === 'CMB' ? t : f); $('#acHint').innerHTML = `Aircraft on this route: <b>${esc(FLEET[type].name)}</b> · choose your seat in 3D after search`; }
$('#swap').addEventListener('click', () => { UL.click(); [$('#from').value, $('#to').value] = [$('#to').value, $('#from').value]; [$('#fromSub').textContent, $('#toSub').textContent] = [$('#toSub').textContent, $('#fromSub').textContent]; updateAcHint(); });
$('#searchForm').addEventListener('submit', e => {
  e.preventDefault(); const f = code($('#from').value), t = code($('#to').value);
  if (!f || !t) return toast('Please choose airports from the list');
  if (f === t) return toast('Origin and destination must differ');
  if (f !== 'CMB' && t !== 'CMB') return toast('Routes connect through Colombo — choose CMB as origin or destination');
  UL.click(true);
  const q = new URLSearchParams({ from: f, to: t, dep: $('#dep').value, ret: trip === 'oneway' ? '' : $('#ret').value, pax: $('#pax').value, cabin: $('#cabin').value === 'Business' ? 'Business' : 'Economy', trip });
  location.href = 'seats.html?' + q;
});

/* flight status (demo data, rendered safely) */
$('#statusForm').addEventListener('submit', e => { e.preventDefault();
  const raw = $('#fno').value.toUpperCase().replace(/\s/g, ''); const out = $('#statusOut'); out.textContent = '';
  if (!/^UL\d{3,4}$/.test(raw)) { out.textContent = 'Enter a SriLankan flight number, e.g. UL 503'; return; }
  const s = ['On time', 'Departed', 'Boarding', 'Landed'][raw.length % 4];
  const box = document.createElement('div'); box.className = 'status-card';
  const b = document.createElement('b'); b.textContent = raw.replace('UL', 'UL ');
  const r = document.createElement('span'); r.textContent = 'CMB 08:40 → LHR 16:00';
  const p = document.createElement('span'); p.className = 'pill-ok'; p.textContent = s;
  const n = document.createElement('small'); n.textContent = 'Demo data — connects to the live flight status API';
  box.append(b, r, p, n); out.append(box); });

/* ---------- Destinations with photography ---------- */
const PH = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1100&q=70`;
const dests = [
  ['LHR', 'London', '11h 20m', 'photo-1513635269975-59663e0ac1ad', 'Aerial view of the London skyline', true],
  ['MLE', 'Malé', '1h 25m', 'photo-1759676015346-a2ea5f4a3caa', 'Turquoise water and palm-lined beach'],
  ['SIN', 'Singapore', '3h 45m', 'photo-1525625293386-3f8f99389edd', 'Marina Bay Sands, Singapore'],
  ['DXB', 'Dubai', '4h 40m', 'photo-1512453979798-5ea266f8880c', 'Burj Khalifa and the Dubai skyline'],
  ['MEL', 'Melbourne', '10h 05m', 'photo-1595434971780-79d5c20c5090', 'Melbourne city skyline'],
  ['BKK', 'Bangkok', '3h 20m', 'photo-1563492065599-3520f775eeed', 'Temples in Bangkok'],
  ['NRT', 'Tokyo', '8h 50m', 'photo-1513407030348-c983a97b98d8', 'Tokyo Tower at dusk'],
  ['SYD', 'Sydney', '10h 30m', 'photo-1624138784614-87fd1b6528f8', 'Sydney Opera House by the harbour'],
  ['KUL', 'Kuala Lumpur', '3h 30m', 'photo-1596422846543-75c6fc197f07', 'Petronas Towers at night'],
  ['DOH', 'Doha', '4h 30m', 'photo-1700901742651-6b353164caf3', 'Katara Towers on the waterfront'],
  ['DEL', 'New Delhi', '3h 30m', 'photo-1587474260584-136574528ed5', 'India Gate under a pink sky'],
  ['CMB', 'Explore Sri Lanka', 'Stopover', 'photo-1580910527739-556eb89f9d65', 'Palm-lined beach in Sri Lanka']
];
$('#destGrid').innerHTML = dests.map(([c, n, t, ph, alt, big]) => `
 <a class="dest rv ${big ? 'big' : ''}" href="${c === 'CMB' ? '#discover' : 'seats.html?from=CMB&to=' + esc(c)}">
  <img class="art" src="${esc(PH(ph))}" alt="${esc(alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
  <div class="info"><div><span class="code">${c === 'CMB' ? 'Colombo · CMB' : 'CMB → ' + esc(c)}</span><h3>${esc(n)}</h3></div><div class="from">${c === 'CMB' ? 'Plan' : 'Non-stop'}<b>${esc(t)}</b><small>${c === 'CMB' ? '' : esc(FLEET[aircraftFor(c)].name.replace('Airbus ', ''))}</small></div></div>
 </a>`).join('');
$$('.dest img').forEach(img => img.addEventListener('error', () => img.classList.add('broken')));

/* ---------- Offers + VAS rails ---------- */
const offers = [['Europe', 'London & Frankfurt', 'Seasonal fares to Europe from Colombo.', 'photo-1486299267070-83823f5448dd'], ['Island hop', 'Maldives Getaway', 'Quick escapes to Malé, 1h 25m away.', 'photo-1578922746465-3a80a228f223'],
  ['Students', 'Study Abroad Fares', 'Extra baggage and flexible changes for students.', 'photo-1545044846-351ba102b6d5'], ['Family', 'Fly Together', 'Special fares for families travelling with children.', 'photo-1506973035872-a4ec16b8e8d9'],
  ['Business', 'Bid for Business', 'Name your price for an upgrade to Business Class.', 'photo-1518684079-3c830dcef090'], ['Asia', 'Tokyo & Bangkok', 'Temples, neon and street food — one stop away.', 'photo-1545569341-9eb8b30979d9']];
$('#offerRail').innerHTML = offers.map(([tag, h, p, ph]) => `<div class="card"><div class="top"><img src="${esc(PH(ph).replace('w=1100', 'w=700'))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="tag">${esc(tag)}</span></div><div class="bd"><h4>${esc(h)}</h4><p>${esc(p)}</p><a class="lnk" href="#book">Find out more →</a></div></div>`).join('');
const vas = [['Neighbour Free Seats', 'Buy the seat next to you for extra space.', 'seats.html'], ['Extra Legroom Seats', 'Stretch out in bulkhead and exit rows.', 'seats.html'], ['Advanced Seat Reservation', 'Choose your seat in our 3D cabin.', 'seats.html'], ['Pre-Paid Extra Baggage', 'Save when you add bags online.', '#book'], ['Pre-Order DutyFree', 'Shop before you fly, collect on board.', '#book'], ['Celebrate On-board', 'Birthdays, honeymoons and anniversaries.', '#book'], ['Serendib Delights', 'Pre-order your favourite meal.', '#book'], ['Travel Insurance', 'Cover for every journey.', '#book']];
$('#vasRail').innerHTML = vas.map(([h, p, href], i) => `<div class="card vas"><div class="top"><span class="tag">Add-on</span><b>0${i + 1}</b></div><div class="bd"><h4>${esc(h)}</h4><p>${esc(p)}</p><a class="lnk" href="${href}">${href === 'seats.html' ? 'Choose in 3D →' : 'Add to booking →'}</a></div></div>`).join('');
$$('[data-rail]').forEach(b => b.addEventListener('click', () => $('#offerRail').scrollBy({ left: +b.dataset.rail * 340, behavior: 'smooth' })));

/* ---------- Fleet viewer ---------- */
const SPEC = { 'A330-300': [['Seats', '297 · 28 Business (1-2-1) · 269 Economy (2-4-2)'], ['Business', '79" flat bed, 180° recline'], ['Economy', '31–32" pitch, 17.5" wide'], ['Length / span', '63.7 m / 60.3 m'], ['Engines', 'Rolls-Royce Trent 772B'], ['Flies', 'Long-haul: Europe, Australia, Japan, Middle East']],
  'A321neo': [['Seats', '188 · 12 Business (2-2) · 176 Economy (3-3)'], ['Length / span', '44.5 m / 35.8 m'], ['Comfort', 'Wi-Fi, in-seat power, mobile connectivity'], ['Flies', 'Medium-haul: India, Bangladesh, Nepal']],
  'A320neo': [['Seats', '150 · 12 Business (2-2) · 138 Economy (3-3)'], ['Length / span', '37.6 m / 35.8 m'], ['Comfort', 'Wi-Fi, in-seat power, mobile connectivity'], ['Flies', 'Short-haul: South India, Maldives']] };
function renderSpec(t) { $('#fleetSpec').innerHTML = SPEC[t].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join(''); }
renderSpec('A330-300');
let fleet = null, fleetReq = null;
if (hasWebGL) {
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !fleetReq) { fleetReq = startFleet($('#fleetCanvas')).then(f => fleet = f).catch(() => {}); o.disconnect(); } }, { rootMargin: '300px' }).observe($('#fleetCanvas'));
} else $('.fleet-stage').classList.add('hidden');
$$('#fleetTabs button').forEach(b => b.addEventListener('click', () => { $$('#fleetTabs button').forEach(x => x.classList.toggle('on', x === b)); renderSpec(b.dataset.ac); fleet && fleet.show(b.dataset.ac); UL.click(); }));

/* ---------- Reveal + counters ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in');
  const c = e.target.querySelector('[data-count]'); if (c) { const n = +c.dataset.count; let i = 0; const st = setInterval(() => { i += Math.ceil(n / 40); if (i >= n) { i = n; clearInterval(st); } c.textContent = i; }, 30); }
  io.unobserve(e.target); }), { threshold: 0.12 });
$$('.rv').forEach(el => io.observe(el));
