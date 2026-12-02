// Birthdays. A person has an optional field birthday: "dd-mm-yyyy" (the "Born" row of the ⚙ Settings panel, kept in the family file).
// On that day (each person's own date, month and day only) the whole family wears colourful party hats, the trees carry multicoloured garlands,
// there is a gift pair by the porch and a cake on a little table in front of the fire; the candles on the cake are the digits of the age.
// With several birthdays on one day the candles show the age of the first of them in the family list.
// It is one more "holiday" of the registry (js/holidays.js, id 'birthday'): the ⚙ Holidays panel switches it and each decoration (hats, garlands, cake, gifts).
// While birthday garlands hang, the garlands of Halloween / New Year are not drawn (one day, same trees).
// For testing: ?bday=1 — everybody has a birthday today (the age comes from the date, 6 if there is none); or ?month=6&day=14 with a real date in a card.
const BD_COL = ['#ff3b3b', '#ff9a2e', '#ffe14d', '#4cd964', '#3fa9ff', '#b060ff', '#ff6fc8'];   // garland bulbs
const BD_CANDLE = ['#ff5fa0', '#4aa8ff'];                                                          // the colours of the two digits
const BD_DIGITS = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '###', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'], 6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '..#', '..#'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
};

// "dd-mm-yyyy" (also dd.mm.yyyy and dd/mm/yyyy) → { d, m, y } or null.
function parseBirthday(s) {
  const q = /^\s*(\d{1,2})[-./](\d{1,2})[-./](\d{4})\s*$/.exec(String(s || ''));
  if (!q) return null;
  const d = +q[1], m = +q[2], y = +q[3];
  if (y < 1900 || y > 2200 || m < 1 || m > 12) return null;
  const dt = new Date(y, m - 1, d);
  return dt.getMonth() === m - 1 && dt.getDate() === d ? { d, m, y } : null;
}
const normBirthday = s => { const b = parseBirthday(s); return b ? String(b.d).padStart(2, '0') + '-' + String(b.m).padStart(2, '0') + '-' + b.y : null; };
const isLeapYear = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
// Is it the birthday today (t is the result of clock()); 29 February is celebrated on the 28th in years that have no 29th.
const bdayToday = (b, t) => b.m - 1 === t.month && (b.d === t.day || (b.d === 29 && b.m === 2 && t.day === 28 && !isLeapYear(t.year)));

// For env(): { who: [{ p, age }], age } or null.
function bdayState(t) {
  if (!holidayOn('birthday')) return null;
  const test = Q.get('bday') === '1';
  if (t.ovMonth !== null && !test) return null;   // a season chosen by hand fixes the date at the 15th: no accidental birthdays
  const who = [];
  for (const p of window.FAMILY || []) {
    const b = parseBirthday(p.birthday);
    if (b ? (test || bdayToday(b, t)) : test) who.push({ p, age: b ? Math.max(0, t.year - b.y) : 6 });
  }
  return who.length ? { who, age: who[0].age } : null;
}
const bdayGar = E => !!E.bday && decorOn('birthday', 'garlands');
const bdayCakeOn = E => !!E.bday && decorOn('birthday', 'cake') && !!L && !!L.cake;

function layoutBirthday() {
  const r = rng(8821);
  // garlands as at New Year: a sagging wire between two front-row trees, bulbs 2×2 every 6 px, all the colours in turn
  L.bdGarlands = [];
  const cand = L.trees.filter(t => t.dep > 0.6 && t.x > L.cabin.x + 34 && t.x < W - 8).sort((a, b) => a.x - b.x), pairs = [];
  for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) {
    const d = cand[j].x - cand[i].x; if (d > 60) break;
    if (d >= 33 && Math.abs(cand[i].base - cand[j].base) <= 7) pairs.push([cand[i], cand[j]]);
  }
  pairs.sort((p, q) => (p[1].x - p[0].x) - (q[1].x - q[0].x));
  for (const gap of [24, 10, 4]) {
    const pool = pairs.slice();
    while (pool.length && L.bdGarlands.length < 5) {
      const [a, b] = pool.splice(Math.floor(r() * r() * pool.length), 1)[0], xa = a.x + 3, xb = b.x;
      if (L.bdGarlands.some(g => xa < g.x1 + gap && xb > g.x0 - gap)) continue;
      const ya = a.base - Math.round(a.h * 0.36), yb = b.base - Math.round(b.h * 0.36), G = { x0: xa, x1: xb, wire: [], bulbs: [], base: Math.max(a.base, b.base) + 0.05 };
      for (let x = xa; x <= xb; x++) { const k = (x - xa) / (xb - xa); G.wire.push({ x, y: Math.round(ya + (yb - ya) * k + 5 * 4 * k * (1 - k)) }); }
      for (let x = xa + 3, n = 0; x < xb - 2; x += 6, n++) G.bulbs.push({ x, y: G.wire[x - xa].y + 1, c: (n + Math.floor(r() * 3)) % BD_COL.length, ph: r() * 6.28 });
      if (G.bulbs.length < 5) continue;
      L.bdGarlands.push(G);
    }
  }
  L.cake = { x: L.fireX, y: 178 };   // a little table in front of the fire, below the people lines
  // two gifts, one on top of the other, right against the cabin wall to the right of the door (iy — the order of drawing, the upper one after the lower one)
  L.gifts = [{ x: L.doorX + 8, y: 144, iy: 144.2, w: 5, h: 4, c: '#e8588a', rb: '#ffe14d' }, { x: L.doorX + 9, y: 140, iy: 144.3, w: 3, h: 3, c: '#3f8fe0', rb: '#f4f4f4', stack: true }];
  L.bushes = L.bushes.filter(b => !(b.x > L.doorX + 10 && b.x < L.doorX + 22 && b.y > 141 && b.y < 160));   // so that no bush hides the gifts
}

/* ---------- garlands ---------- */
function drawBdWire(g, G) {
  for (const p of G.wire) R(g, p.x, p.y, 1, 1, '#26222c');
  for (const b of G.bulbs) R(g, b.x, b.y, 2, 2, mixHex(BD_COL[b.c], '#1a1a1a', 0.45));
}
function bdayLand(items, E) { if (bdayGar(E)) for (const G of L.bdGarlands) items.push([G.base, c => drawBdWire(c, G)]); }
function bdayGlow(g, E) {
  const k = bdayGar(E) ? halLit(E) : 0;
  if (k > 0) for (const G of L.bdGarlands) for (const b of G.bulbs) disc(g, b.x + 1, b.y + 1, 3, rgba(BD_COL[b.c], 0.07 * k * (0.7 + 0.3 * Math.sin(T * 2.3 + b.ph))));
  if (bdayCakeOn(E)) { const kk = halLit(E); if (kk > 0) for (const q of bdayCandles(E)) disc(g, q.left + 1, q.top - 1, 5, rgba('#ffb040', 0.07 * kk * (0.8 + Math.random() * 0.2))); }
}
function bdayBulbs(g, E) {
  const k = bdayGar(E) ? halLit(E) : 0;
  if (k > 0) for (const G of L.bdGarlands) for (const b of G.bulbs) R(g, b.x, b.y, 2, 2, rgba(BD_COL[b.c], k * (0.75 + 0.25 * Math.sin(T * 2.3 + b.ph))));
  if (bdayCakeOn(E)) { const kk = halLit(E); if (kk > 0) for (const q of bdayCandles(E)) { R(g, q.left + 1, q.top - 1, 1, 1, rgba('#ffd27a', kk)); R(g, q.left + 1, q.top - 2, 1, 1, rgba('#fff4b0', kk * (0.7 + Math.random() * 0.3))); } }
}

/* ---------- cake and gifts ---------- */
// The candles are the digits of the age (two digits at most), standing on the cake.
function bdayCandles(E) {
  const s = String(E.bday.age % 100), n = s.length, c = L.cake, left0 = c.x - Math.floor((n * 4 - 1) / 2);
  return [...s].map((ch, i) => ({ ch, left: left0 + i * 4, top: c.y - 15, col: BD_CANDLE[i % 2] }));
}
function drawCake(g, E) {
  const c = L.cake, x = c.x, y = c.y;
  R(g, x - 10, y, 21, 1, 'rgba(0,0,0,0.2)');
  R(g, x - 8, y - 2, 1, 2, '#5e4129'); R(g, x + 8, y - 2, 1, 2, '#5e4129');                 // legs
  R(g, x - 10, y - 4, 21, 1, '#b8854c'); R(g, x - 10, y - 3, 21, 1, '#8a5f3c');             // tabletop
  R(g, x - 8, y - 5, 17, 1, '#eef1f7');                                                     // plate
  R(g, x - 7, y - 10, 15, 1, '#fff3f6'); R(g, x - 7, y - 9, 15, 1, '#ff8fb3');              // cream and pink frosting
  R(g, x - 7, y - 8, 15, 1, '#d58b4b'); R(g, x - 7, y - 7, 15, 1, '#c47a3c'); R(g, x - 7, y - 6, 15, 1, '#a8632f');   // sponge
  for (const dx of [-5, -1, 3, 6]) R(g, x + dx, y - 8, 1, 1, '#ff8fb3');                    // drips
  R(g, x - 6, y - 11, 1, 1, '#d8323a'); R(g, x + 6, y - 11, 1, 1, '#d8323a');               // cherries
  for (const q of bdayCandles(E)) {
    BD_DIGITS[q.ch].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '#') R(g, q.left + i, q.top + j, 1, 1, j % 2 ? q.col : mixHex(q.col, '#ffffff', 0.35)); });
    R(g, q.left + 1, q.top - 1, 1, 1, '#ff8a30'); R(g, q.left + 1, q.top - 2, 1, 1, Math.random() < 0.3 ? '#fff0a0' : '#ffd24a');   // flame
  }
}
function drawGift(g, q) {
  const l = q.x, t = q.y - q.h, cx = l + Math.floor(q.w / 2);
  if (!q.stack) R(g, l, q.y, q.w + 1, 1, 'rgba(0,0,0,0.18)');
  R(g, l, t, q.w, q.h, q.c); R(g, l, t, q.w, 1, mixHex(q.c, '#ffffff', 0.3));
  R(g, cx, t, 1, q.h, q.rb); R(g, l, t + Math.floor(q.h / 2), q.w, 1, q.rb);
  R(g, cx - 1, t - 1, 1, 1, q.rb); R(g, cx + 1, t - 1, 1, 1, q.rb);
}
function bdayItems(E) {
  const o = [];
  if (!E.bday) return o;
  if (bdayCakeOn(E)) o.push({ y: L.cake.y, x: L.cake.x, d: c => drawCake(c, E) });
  if (decorOn('birthday', 'gifts') && L.gifts) for (const q of L.gifts) o.push({ y: q.iy, x: q.x, d: c => drawGift(c, q) });
  return o;
}
