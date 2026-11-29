// Firewood. A woodshed to the left of the house and a chopping block a bit in front. An adult chops wood (mode 'chop') when there is room in the woodshed and it isn't summer:
// puts a log on the block, swings and strikes, the halves fly apart; having collected an armful, carries it to the woodshed (it grows) or puts it
// into the fire (the flame flares up). Wood is consumed while the fire burns and the stove smokes. Only one adult chops at a time.
const WOOD_KEY = 'forest.wood.v1';
const PILE_MAX = 17;   // log ends in the woodshed: 6 + 5 + 6 in three rows
// Logs are a real resource. The woodshed (pile) is the store; the fire pit (fire, up to FIRE_MAX) and the stove in the house (stove, up to STOVE_MAX) have logs of their own
// that burn down: the fire while it is lit (a log in 25 minutes), the stove while it is heated (a log in 40 minutes). Without logs the fire is not lit and the stove is cold,
// and the adults chop. When the fire holds less than a quarter of its logs an adult carries an armful from the woodshed to it; when the stove holds less than a quarter — into the house (a minute inside).
// The stove is lit by an adult who goes inside for 5 minutes: not in summer, in spring and autumn from 20:00 till midnight, in late autumn and winter from 16:00 (stoveFrom).
const FIRE_MAX = 10, STOVE_MAX = 12, FIRE_LOG_SEC = 1500, STOVE_LOG_SEC = 2400;
const HAUL_MIN = 3;   // fewer logs than this in the woodshed are not worth a trip: chop first
const STOVE_LIGHT_SEC = 300, STOVE_STOCK_SEC = 60;
const WOOD = { pieces: [], logOn: false, flare: 0, pile: 6, fire: 0, stove: 0, stoveOn: false, saveT: 30, loaded: false };   // pile — how many logs are in the woodshed, use — accumulated consumption, pieces — halves on the ground, logOn — a log on the block, flare — seconds of bright fire flare-up
const woodSeason = E => E.season === 'autumn' || E.season === 'late';   // for cones
const woodSave = () => { try { localStorage.setItem(WOOD_KEY, JSON.stringify({ p: WOOD.pile, f: Math.round(WOOD.fire * 100) / 100, s: Math.round(WOOD.stove * 100) / 100, o: WOOD.stoveOn ? 1 : 0 })); } catch (e) {} };
// Do the wood chores matter at all: only while some adult may chop (✋ and the person's own switch). Otherwise the fire and the stove work as before, without logs.
const woodChores = () => actionOnGlobal('chop') && FOLK.some(a => isGrownUp(a.person) && canDo(a.person, 'chop'));
const stoveFrom = season => season === 'summer' ? null : (season === 'spring' || season === 'autumn') ? 20 : 16;
const fireNeeded = E => woodChores() && E.fireTime && WOOD.fire < FIRE_MAX / 4;
const stoveNeeded = E => woodChores() && E.season !== 'summer' && WOOD.stove < STOVE_MAX / 4;
const woodUrgent = E => WOOD.pile < HAUL_MIN && (fireNeeded(E) || stoveNeeded(E));   // the woodshed is almost empty and somebody is waiting for logs
const woodSite = (x, wa) => Math.abs(x - (L.cabin.x - 4)) < 12 + wa / 2;   // woodshed and block spot: no sitting and berry picking next to it
const CHOP_STAND = () => ({ x: L.block.x + 9, y: L.block.y });             // the adult stands to the right of the block and faces it
const PILE_SPOT = () => ({ x: L.pile.x + L.pile.w + 2, y: 146 });          // puts the armful by the woodshed
const FIRE_SPOT = () => ({ x: L.fireX - 12, y: 160 });

// Log ends in the woodshed from bottom up: bottom row 6, middle 5, top 6.
function pileSlots() {
  const p = L.pile, out = [];
  for (const k of [2, 1, 0]) for (let i = 0; i < (k === 1 ? 5 : 6); i++) out.push({ x: p.x + i * 2 + (k % 2), y: p.base - 6 + k * 2, row: k });
  return out;
}
// Woodshed: two uprights and log ends, as many as there are (drawn every frame because the number of logs changes); in winter snow on the top row.
function drawPile(g, S) {
  const p = L.pile, slots = pileSlots(), n = Math.min(PILE_MAX, WOOD.pile);
  R(g, p.x - 1, p.base - 7, 1, 7, '#5e4129'); R(g, p.x + p.w, p.base - 7, 1, 7, '#5e4129');
  for (let j = 0; j < n; j++) {
    const { x, y } = slots[j];
    R(g, x, y, 1, 1, '#d2ab7a'); R(g, x + 1, y, 1, 1, '#a9794a'); R(g, x, y + 1, 1, 1, '#8a5a36'); R(g, x + 1, y + 1, 1, 1, '#6b4a2f');
  }
  if (S.snow && n > 0) { const top = slots[n - 1], cnt = slots.slice(0, n).filter(s => s.row === top.row); R(g, cnt[0].x, top.y - 1, cnt.length * 2, 1, '#eef3f8'); }
  R(g, p.x - 1, p.base, p.w + 3, 1, 'rgba(0,0,0,0.18)');
}
// Chopping block: a stump with an end on top, in winter with a cap of snow.
function chopBlock(g, S) {
  const x = L.block.x, y = L.block.y;
  R(g, x - 3, y - 3, 7, 3, '#7a5230'); R(g, x - 2, y - 3, 1, 3, '#5e4129'); R(g, x + 2, y - 2, 1, 2, '#5e4129');
  R(g, x - 3, y - 4, 7, 1, S.snow ? '#eef3f8' : '#c9a27a'); if (!S.snow) R(g, x - 1, y - 4, 3, 1, '#a9794a');
  R(g, x - 3, y, 8, 1, 'rgba(0,0,0,0.18)');
}

// Axe pose: the handle goes from the hand to the butt at the end; everything above and below the shoulder is counted from sy (shoulder height by growth).
function drawAxe(g, a, pal, pose) {
  const f = a.face, x = Math.round(a.x), y = Math.round(a.y);
  const dh = Math.max(-1, Math.min(1, +a.person.height || 0)), sy = -6 - dh;
  const px = (dx, dy, c) => R(g, x + f * dx, y + dy, 1, 1, c);
  const P = { low: [[3, sy + 1], [6, sy + 5]], mid: [[3, sy], [5, sy - 5]], up: [[3, sy - 1], [0, sy - 8]], hit: [[4, sy + 1], [8, -4]] }[pose];
  const [h, t] = P, n = Math.max(Math.abs(t[0] - h[0]), Math.abs(t[1] - h[1])), pts = [];
  for (let k = 0; k <= n; k++) pts.push([Math.round(h[0] + (t[0] - h[0]) * k / n), Math.round(h[1] + (t[1] - h[1]) * k / n)]);
  for (const [dx, dy] of pts) px(dx, dy, '#d3a867');                      // handle (light: on autumn ground a dark one blends in)
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) px(t[0] + dx, t[1] + dy, '#b9c2cd');   // axe head
  px(h[0], h[1], pal.S); px(pts[Math.min(1, n)][0] + (pose === 'up' ? 0 : 0), pts[Math.min(1, n)][1], pal.S);   // two hands at the shoulder
}
// An armful of logs at the chest, two hands under it.
function drawLogs(g, a, pal) {
  const f = a.face, x = Math.round(a.x), y = Math.round(a.y), dh = Math.max(-1, Math.min(1, +a.person.height || 0)), sy = -6 - dh;
  const px = (dx, dy, c) => R(g, x + f * dx, y + dy, 1, 1, c);
  for (let i = 0; i < 4; i++) { px(3 + i, sy + 1, '#c9a27a'); px(3 + i, sy + 2, '#9a6b3c'); }
  px(3, sy + 3, pal.S); px(5, sy + 3, pal.S);
}
// Axe pose by the chopping state.
const chopPose = C => C.s === 'raise' ? (C.t < 0.25 ? 'mid' : 'up') : C.s === 'strike' ? 'hit' : 'low';

function endWork(a) {   // abandoned the job: firewood and cones don't get stuck
  a.stJob = null;
  if (typeof grillAbort === 'function') grillAbort(a);   // the grill job was interrupted
  if (a.ch) { if (a.ch.haul && a.logs) WOOD.pile = Math.min(PILE_MAX, WOOD.pile + a.ch.n); a.ch = null; WOOD.logOn = false; WOOD.pieces.length = 0; }
  a.logs = false;
  if (typeof releaseCones === 'function') releaseCones(a);
}
const choppers = a => !a.hidden && (a.mode === 'chop' || (a.mode === 'walk' && a.next && a.next.mode === 'chop'));
const pileHasRoom = () => WOOD.pile <= PILE_MAX - 4;   // an armful is four to eight logs
function wantsChop(a, E) {
  const need = woodUrgent(E);   // in summer they chop only when the fire is waiting for logs
  if (!isGrownUp(a.person) || (E.season === 'summer' && !need) || E.wet || !pileHasRoom() || FOLK.some(b => b !== a && choppers(b))) return false;
  return Math.random() < (need ? 0.95 : a.mode === 'chop' ? 0.8 : 0.25);
}
// Wood chores that are not chopping: carry logs to the fire or into the house, light the stove. Fire first, then the stove (the stock before the lighting). No chore — false.
function chooseWoodChore(a, E) {
  if (!isGrownUp(a.person) || !canDo(a.person, 'chop') || !woodChores() || E.wet) return false;
  if (WOOD.pile >= HAUL_MIN && !FOLK.some(b => b !== a && choppers(b))) {
    if (fireNeeded(E)) return startHaul(a, 'fire');
    if (stoveNeeded(E)) return startHaul(a, 'stove');
  }
  if (E.stoveTime && !WOOD.stoveOn && WOOD.stove >= 1 && !FOLK.some(b => b.stJob)) {
    a.stJob = 'light'; go(a, L.doorX, L.cabin.base, 'indoor', STOVE_LIGHT_SEC, 1); a.next.job = 'light'; return true;
  }
  return false;
}
// Goes to the woodshed (mode 'chop' with ch.haul: only one person works with wood at a time), takes an armful, carries it to the fire or into the house.
function startHaul(a, kind) {
  a.ch = { s: 'take', t: 0, n: 0, haul: kind, toFire: kind === 'fire' }; a.logs = false;
  go(a, PILE_SPOT().x, 160, 'chop', rand(60, 120), -1); return true;
}
function haulStep(a, dt, C, stepTo) {
  const fire = C.haul === 'fire', pk = PILE_SPOT();
  const done = () => { a.mode = 'idle'; a.timer = rand(3, 8); a.ch = null; a.logs = false; };
  if (C.s === 'take') {
    if (!stepTo(pk.x, pk.y, 9)) return;
    a.face = -1; C.t += dt;
    if (C.t < 0.6) return;
    const n = Math.min(WOOD.pile, fire ? 6 : 8, Math.floor(fire ? FIRE_MAX - WOOD.fire : STOVE_MAX - WOOD.stove));
    if (n < 1) { done(); return; }
    WOOD.pile -= n; woodSave(); C.n = n; a.logs = true; C.s = 'carry'; C.t = 0;
    return;
  }
  if (C.s === 'carry') {
    const tg = fire ? FIRE_SPOT() : { x: L.doorX, y: L.cabin.base };
    if (!stepTo(tg.x, tg.y, 9)) return;
    if (fire) { a.face = 1; C.s = 'put'; C.t = 0; return; }
    WOOD.stove = Math.min(STOVE_MAX, WOOD.stove + C.n); woodSave();   // into the house: stays inside for a minute
    a.logs = false; a.ch = null; a.mode = 'idle'; a.timer = 5; a.x = L.doorX; a.y = L.cabin.base;
    a.hidden = true; a.hideT = STOVE_STOCK_SEC; a.hideJob = null; returnBucket(a);
    return;
  }
  C.t += dt;   // puts the armful into the fire
  if (C.t >= 0.4 && a.logs) { a.logs = false; WOOD.fire = Math.min(FIRE_MAX, WOOD.fire + C.n); WOOD.flare = 1.2; woodSave(); }
  if (C.t >= 0.9) done();
}
function chooseChop(a) { const s = CHOP_STAND(); a.ch = null; a.logs = false; go(a, s.x, 160, 'chop', rand(60, 120), -1); return true; }

function fireBurst(n) { for (let i = 0; i < n; i++) P.sparks.push({ x: L.fireX + rand(-2, 2), y: 152, vx: rand(-8, 8), vy: rand(-34, -14), life: rand(0.7, 1.4) }); }
function splitLog() {
  const x = L.block.x, gy = L.block.y + 1;
  for (const d of [-1, 1]) WOOD.pieces.push({ x: x + d, y: L.block.y - 5, vx: d * rand(14, 24), vy: rand(-45, -30), gy: gy + Math.round(rand(0, 2)), lie: false });
  if (WOOD.pieces.length > 16) WOOD.pieces.splice(0, WOOD.pieces.length - 16);
}
function updateWood(dt, E) {
  if (!WOOD.loaded) { WOOD.loaded = true; try { const o = JSON.parse(localStorage.getItem(WOOD_KEY) || 'null'); if (o && isFinite(o.p)) WOOD.pile = Math.max(0, Math.min(PILE_MAX, Math.round(o.p))); if (o && isFinite(o.f)) WOOD.fire = Math.max(0, Math.min(FIRE_MAX, o.f)); if (o && isFinite(o.s)) WOOD.stove = Math.max(0, Math.min(STOVE_MAX, o.s)); if (o && o.o) WOOD.stoveOn = true; } catch (e) {} }
  if (woodChores()) {
    if (E.fireLit) WOOD.fire = Math.max(0, WOOD.fire - dt / FIRE_LOG_SEC);   // the fire burns its own logs
    if (!E.stoveTime) WOOD.stoveOn = false;                                   // midnight, or summer: the stove goes out
    if (WOOD.stoveOn) { WOOD.stove = Math.max(0, WOOD.stove - dt / STOVE_LOG_SEC); if (WOOD.stove <= 0) WOOD.stoveOn = false; }
    WOOD.saveT -= dt; if (WOOD.saveT <= 0) { WOOD.saveT = 30; woodSave(); }
  }
  if (WOOD.flare > 0) WOOD.flare -= dt;
  for (const p of WOOD.pieces) if (!p.lie) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 150 * dt; if (p.y >= p.gy) { p.y = p.gy; p.lie = true; } }
}

// The adult's work in mode 'chop'; called from updateAgent every frame.
function updateChopper(a, dt, E) {
  a.bmove = false;
  const C = a.ch = a.ch || { s: 'goto', t: 0, n: 0, goal: 5 + Math.floor(Math.random() * 4), toFire: false };
  const stepTo = (tx, ty, sp) => {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy); if (d < 0.6) return true;
    const st = Math.min(d, sp * dt); a.x += dx / d * st; a.y += dy / d * st; a.bmove = true; if (Math.abs(dx) > 0.3) a.face = dx > 0 ? 1 : -1; return false;
  };
  if (C.haul) { haulStep(a, dt, C, stepTo); return; }
  const stand = CHOP_STAND();
  if (C.s === 'goto') { if (stepTo(stand.x, stand.y, 9)) { a.face = -1; C.s = 'place'; C.t = 0; } return; }
  C.t += dt;
  if (C.s === 'place') { a.face = -1; WOOD.logOn = true; if (C.t >= 0.5) { C.s = 'raise'; C.t = 0; } }
  else if (C.s === 'raise') { if (C.t >= 0.5) { C.s = 'strike'; C.t = 0; } }
  else if (C.s === 'strike') { if (C.t >= 0.16) { splitLog(); WOOD.logOn = false; C.n++; C.s = 'rest'; C.t = 0; } }
  else if (C.s === 'rest') { if (C.t >= 0.4) { C.s = C.n >= C.goal ? 'collect' : 'place'; C.t = 0; } }
  else if (C.s === 'collect') {   // gathers the halves into an armful
    if (C.t >= 0.6) { WOOD.pieces.length = 0; a.logs = true; C.toFire = fireNeeded(E); C.s = 'carry'; }   // if the fire is waiting for logs, the armful goes straight there
  } else if (C.s === 'carry') {
    const tg = C.toFire ? FIRE_SPOT() : PILE_SPOT();
    if (stepTo(tg.x, tg.y, 9)) { a.face = C.toFire ? 1 : -1; C.s = 'put'; C.t = 0; }
  } else if (C.s === 'put') {   // puts the armful down
    if (C.t >= 0.4 && a.logs) { a.logs = false; if (C.toFire) { WOOD.fire = Math.min(FIRE_MAX, WOOD.fire + C.n); WOOD.flare = 1.2; } else WOOD.pile = Math.min(PILE_MAX, WOOD.pile + C.n); woodSave(); }
    if (C.t >= 0.9) {
      if (!pileHasRoom() || E.wet || (E.season === 'summer' && !woodUrgent(E))) { a.mode = 'idle'; a.timer = rand(4, 10); a.ch = null; return; }   // woodshed is full: enough
      C.n = 0; C.goal = 5 + Math.floor(Math.random() * 4); C.s = 'goto';
    }
  }
}

// What firewood adds to the depth-sorted object list: the woodshed (number of logs changes), a log on the block and halves on the ground.
function woodItems(S) {
  const o = [{ y: L.pile.base + 0.3, x: L.pile.x, d: c => drawPile(c, S) }];
  if (WOOD.logOn) o.push({ y: L.block.y - 0.1, x: L.block.x, d: c => { R(c, L.block.x - 1, L.block.y - 8, 3, 4, '#9a6b3c'); R(c, L.block.x - 1, L.block.y - 8, 3, 1, '#c9a27a'); } });
  for (const p of WOOD.pieces) o.push({ y: p.gy, x: p.x, d: c => { const x = Math.round(p.x), y = Math.round(p.y); if (p.lie) { R(c, x - 1, y - 1, 3, 1, '#9a6b3c'); R(c, x - 1, y - 2, 2, 1, '#c9a27a'); } else { R(c, x, y - 3, 2, 3, '#9a6b3c'); R(c, x, y - 3, 2, 1, '#c9a27a'); } } });
  return o;
}