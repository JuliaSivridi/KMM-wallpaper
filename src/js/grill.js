// Grill. In spring, summer and autumn (not late autumn, not winter) one adult grills for half an hour at a metal grill on legs that stands in front of the cabin,
// between the skeleton corner and the jack-o'-lantern spot (L.grill, js/layout.js). Allowed only to start in the hour 12:00–13:00 or 18:00–19:00: one grilling per window, then not until the next one.
// The grill exists only while he grills (he rolls it back to the shed afterwards, no animation). When he is done, everyone sits down by the fire for a while (GRILL.feast) — the fire need not be lit.
const GRILL_SEC = 1800, GRILL_FEAST_SEC = 600;   // grilling takes half an hour; afterwards everybody who may sit by the fire does so for about ten minutes
const GRILL = { on: false, who: null, t: 0, used: '', feast: 0, smT: 0 };   // on — he is grilling now; who — his id; used — the window (day + A or B) that has already had its grilling; feast — seconds of the shared meal left
const GRILL_SPR = ['..m.mm.m.', 'ggggggggg', '.DDDDDDD.', '..DDDDD..', '..l...l..', '..l...l..', '.ll...ll.'];
const GRILL_PAL = { m: '#a8442f', g: '#b9c2cd', D: '#4a4d55', l: '#6f7a88' };
const grillStand = () => ({ x: L.grill.x + 9, y: L.grill.y });   // the adult stands to the right of the grill and faces it
const grillSeason = E => E.season === 'spring' || E.season === 'summer' || E.season === 'autumn';
function grillWindow() {   // key of the open window (12–13 or 18–19), otherwise null
  const t = clock(), slot = t.h >= 12 && t.h < 13 ? 'A' : t.h >= 18 && t.h < 19 ? 'B' : null;
  return slot && t.year + '.' + t.month + '.' + t.day + slot;
}
function wantsGrill(a, E) {
  if (!isGrownUp(a.person) || !grillSeason(E) || E.wet || GRILL.on) return false;
  const key = grillWindow();
  return !!key && key !== GRILL.used && Math.random() < 0.5;
}
function chooseGrill(a) {
  GRILL.used = grillWindow();   // the window is spent as soon as somebody goes to grill
  const s = grillStand();
  go(a, s.x, s.y, 'grill', 3600, -1);
  return true;
}
// The cook's work in mode 'grill'; called from updateAgent every frame.
function updateGriller(a, dt) {
  a.bmove = false; a.face = -1;
  if (!GRILL.on) { GRILL.on = true; GRILL.who = a.id; GRILL.t = 0; }
  GRILL.t += dt;
  if (GRILL.t < GRILL_SEC) return;
  GRILL.on = false; GRILL.who = null; GRILL.feast = GRILL_FEAST_SEC;
  a.mode = 'idle'; a.timer = rand(2, 5);
  for (const b of FOLK) if (!b.hidden && b !== a && ['idle', 'play', 'pick', 'sit'].includes(b.mode) && !(b.mode === 'sit' && Math.abs(b.x - L.fireX) < 70)) b.timer = Math.min(b.timer, rand(1, 10));   // call everybody to the fire
}
function grillAbort(a) { if (GRILL.who === a.id) { GRILL.on = false; GRILL.who = null; } }   // went to sleep, rain, the action was switched off...
function updateGrill(dt, E) {
  if (GRILL.feast > 0) GRILL.feast -= dt;
  if (GRILL.on && !FOLK.some(b => b.id === GRILL.who && b.mode === 'grill')) { GRILL.on = false; GRILL.who = null; }   // the cook is gone (removed from the family)
  if (!GRILL.on) return;
  GRILL.smT -= dt;
  if (GRILL.smT <= 0) { GRILL.smT = 0.35; P.smoke.push({ x: L.grill.x + rand(-2, 2), y: L.grill.y - 8, vx: P.wdir * (0.5 + E.wx.wind / 4) * rand(0.5, 2), vy: rand(-6, -4), life: 3, max: 3 }); }
}
function drawGrill(g) {
  const x = L.grill.x - 4, y = L.grill.y - GRILL_SPR.length;
  R(g, x, L.grill.y, 9, 1, 'rgba(0,0,0,0.18)');
  GRILL_SPR.forEach((row, j) => { for (let i = 0; i < 9; i++) { const c = row[i]; if (c !== '.') R(g, x + i, y + j, 1, 1, GRILL_PAL[c]); } });
  if (Math.random() < 0.6) R(g, x + 1 + Math.floor(Math.random() * 7), y + 2, 1, 1, '#ff8a30');   // glowing coals
}
const grillItems = () => GRILL.on ? [{ y: L.grill.y, x: L.grill.x, d: c => drawGrill(c) }] : [];
