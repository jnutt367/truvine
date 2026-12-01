/* ============================================================
   THE PILGRIM'S ROAD — two roads stand open:
   Quest One (Luke 2): "The Road to Bethlehem"
   The Mark Road, Quest One (Mark 1): "The Beginning by the Jordan"
   One engine, two shells (standalone preview + Word of God Risen app page).
   Fences (crowned Design Brief §5 + Nov 30 addenda):
   - Jesus is never playable or controllable. On Luke's road He is present
     only through the trough and the quoted text; on Mark's road He is a
     witnessed figure seen at distance, speaking only His verbatim words.
   - The Witness Rule (Jason, Nov 30): the Traveler stands only where
     Scripture leaves unnamed room; he speaks into no recorded scene,
     hands nothing into one, and alters no outcome.
   - Bread is for sharing: received at doors, given on the road, eaten at
     tables and fires in fellowship. No stockpiling, no weariness or life
     meter anywhere (the prototype's bar is removed by the crowned law).
   - Scripture dialogue is the app's WEB text verbatim (texts.js, extracted
     from data/chapters/). Teddy's lines are labeled narration.
   - Doorways and exits (Jason's playtest catch, Nov 30): exits trigger by
     walking onto the mat — never by hunting for a button — and every
     doorway wears a lit threshold with its name shown when near.
   - The Glory Pass (Jason, Nov 30): heaven-breaks-in moments — the angel
     and the host in Luke 2, the baptism in Mark 1 — play as whole
     takeover scenes in 80s reveal grammar, the Double Dribble cut-in:
     the game steps aside, the scene plays, and the road is handed back
     with the traveler standing where he stood. The ordinary is rendered
     honestly ordinary first; then the glory at its true scale. The
     scenes are pure presentation — they move no one and write no gate.
   - Clear the Way (Jason, Nov 30, from his live play — he got stuck
     between barriers): a traveler steps over, pushes aside, and asks
     pardon — he does not fly. Loose props push one tile (Mark 1:3's own
     verb); people stepped against for a breath step aside with a
     pardon; and a traveler wedged against solids for three seconds
     squeezes past to the nearest free tile his own feet could lawfully
     reach — never across a wall, water, a locked gate, or a map edge.
   - The Pulse toggle (Jason, Nov 30): the techno layer under the bed is
     the listener's own choice — its own switch beside Sound, default
     on, persisted. Off is the pure bed alone, untouched; the layer is
     already zero in prayer and at the signature, and stays so.
   ============================================================ */
(() => {
'use strict';
const T = window.PR_TEXTS;
const TM = T.mark1 || {};
const CFG = Object.assign({}, window.PR_CONFIG_DEFAULT || {}, window.PR_CONFIG || {});
const A = window.PR_ASSET_BASE || 'assets/';
const TILE = 32, MW = 30, MH = 20;
const BUNDLE_CAP = 3;
/* Voice gate (build-time, MARK-QUEST1-BUILD-REPORT.md): the served mark-1
   audio passed the whole-chapter gate (correlation 0.98030 at lag 0 vs the
   local Teddy master, identical sample counts; ASR ratios in the report).
   If a future chapter fails, its hearing path ships disabled like this. */
const MARK_AUDIO_VERIFIED = true;

/* ---------------- save / state ---------------- */
const SAVE_KEY = 'pilgrims-road-save-v1';
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') return s; } catch (e) {}
  return null;
}
function persist() {
  const data = { completed: S.completed, litBethlehem: S.litBethlehem, journal: S.journal, recallDone: S.recallDone,
    markCompleted: S.mk.completed, litCapernaum: S.litCapernaum, markRecallDone: S.markRecallDone, soundOff: S.soundOff, pulseOff: S.pulseOff };
  if (window.PRState && window.PRState.save) window.PRState.save(data); else { try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {} }
}
const saved = (window.PRState && window.PRState.load) ? window.PRState.load() : loadSave();
const S = {
  mode: 'title',            // title | opening | play | dialogue | chapter | map | menu | prayer | end | resting | glory
  quest: 'luke2',           // the road the Traveler is on: 'luke2' | 'mark1'
  map: 'road',
  px: 14 * TILE, py: 3 * TILE, dir: 'down', moving: false, runHeld: false, animT: 0, pose: null, poseT: 0,
  bread: 2,
  // Luke 2 quest state (unchanged from the prototype)
  prayed: false, metMJ: false, metTrav: false, gotBread: false, askedInn: false, visitedStable: false,
  dusk: false, dawn: false, witnessed: false, lukeStarted: false, lukeWordReady: false,
  completed: false, litBethlehem: false, recallDone: false,
  // Mark 1 quest state
  mk: { started: false, received: false, gave: false, bankSeen: false, waited: false,
        callsSeen: false, doorwaySeen: false, eveningSeen: false, leperSeen: false,
        dusk: false, wordReady: false, completed: false },
  litCapernaum: false, markRecallDone: false,
  // Road Joys (crowned plan, Nov 30, 2026): transient states only — a fish
  // being carried, a carrier being accompanied. Never persisted as counts;
  // no joy is tallied anywhere. soundOff is a preference, not a tally.
  fish: 0, cookedAt: null, cooking: null, carry: null, soundOff: false, pulseOff: false,
  // Clear the Way transients (never persisted): who the Traveler is
  // stepped against, how long the wedge has held, and the squeeze-past
  // step itself. pulseOff above IS persisted — a preference, not a tally.
  _pushId: null, _pushT: 0, _wedgeT: 0, _settle: null, _yieldToastAt: 0, _settleToastAt: 0,
  sing: { on: false, step: 0, stepT: 0, lineI: 0, lineT: 0 },
  haul: { on: false, t: 0, spoke: false, gave: false },
  _trail: [], _carryDone: {}, _greetRot: 0, _ripT: 0, _sparkT: 0, sigUntil: 0,
  // chapter panel progress, per quest
  chapRead: { luke2: false, mark1: false }, chapHeard: { luke2: false, mark1: false },
  journal: [], objective: 'Choose a road.',
  posSave: {}, _lastMat: null, _lockMsgAt: 0,
  time: 0,
};
if (saved) {
  S.completed = !!saved.completed; S.litBethlehem = !!saved.litBethlehem;
  S.journal = saved.journal || []; S.recallDone = !!saved.recallDone;
  S.mk.completed = !!saved.markCompleted; S.litCapernaum = !!saved.litCapernaum; S.markRecallDone = !!saved.markRecallDone;
  S.soundOff = !!saved.soundOff;
  S.pulseOff = !!saved.pulseOff;
  if (S.completed) { S.witnessed = true; S.dawn = true; S.lukeStarted = true; S.lukeWordReady = true; S.chapRead.luke2 = true; }
  if (S.mk.completed) { S.mk.started = true; S.mk.bankSeen = true; S.mk.waited = true; S.mk.callsSeen = true; S.mk.doorwaySeen = true; S.mk.eveningSeen = true; S.mk.leperSeen = true; S.mk.wordReady = true; S.chapRead.mark1 = true; }
}

/* ---------------- assets ---------------- */
const IMG = {};
function img(name) {
  if (!IMG[name]) {
    const i = new Image();
    // A tile or figure that fails to load on a phone connection must heal,
    // not haunt: retry the request once, a breath later. (Freeze fix, Nov 30.)
    i.onerror = () => { if (!i._retried) { i._retried = true; setTimeout(() => { i.src = A + name + '?retry=1'; }, 1500); } };
    i.src = A + name; IMG[name] = i;
  }
  return IMG[name];
}
const TILES = { // char -> [file, solid]
  '.': ['ov-00.png', 0], ',': ['ov-48.png', 0], 'W': ['ov-49.png', 0], 'w': ['ov-01.png', 0],
  'D': ['ov-02.png', 0], 'V': ['ov-09.png', 0], 's': ['ov-51.png', 0], 'M': ['rd-05.png', 0],
  'T': ['ov-16.png', 1], 't': ['ov-34.png', 1], 'B': ['ov-44.png', 1], 'r': ['ov-33.png', 1],
  'G': ['ov-41.png', 1], 'K': ['rd-35.png', 0],
  'F': ['tn-28.png', 1], '#': ['tn-31.png', 1], 'R': ['tn-05.png', 1],
  'a': ['tn-08.png', 1], 'b': ['tn-09.png', 1], 'c': ['tn-13.png', 1], 'd': ['tn-14.png', 1],
  'e': ['tn-30.png', 0], 'j': ['tn-35.png', 1], 'S': ['tn-37.png', 0], 'i': ['tn-21.png', 0],
  'n': ['rd-00.png', 0], 'N': ['rd-01.png', 0],
  // Mark set 1 — Jordan & wilderness (jd)
  'q': ['jd-00.png', 1], 'Q': ['jd-02.png', 1], 'y': ['jd-06.png', 0], 'Y': ['jd-05.png', 1],
  'z': ['jd-27.png', 0], 'Z': ['jd-17.png', 0], 'x': ['jd-24.png', 1], 'X': ['jd-35.png', 1],
  'u': ['jd-28.png', 0], 'U': ['jd-08.png', 0], 'v': ['jd-12.png', 0],
  // Mark set 2 — Galilee shore & Capernaum (gl)
  'h': ['gl-00.png', 1], 'H': ['gl-49.png', 1], 'g': ['gl-02.png', 1], 'k': ['gl-04.png', 0],
  'l': ['gl-50.png', 0], 'L': ['gl-46.png', 0], 'o': ['gl-13.png', 1], 'O': ['gl-14.png', 1],
  'p': ['gl-21.png', 1], 'P': ['gl-24.png', 1], 'A': ['gl-55.png', 1], 'C': ['gl-35.png', 1],
  'E': ['gl-31.png', 0], 'J': ['gl-06.png', 0],
};
function buildRoad() {
  const m = [];
  for (let y = 0; y < MH; y++) { const row = []; for (let x = 0; x < MW; x++) row.push(((x * 7 + y * 13) % 5 === 0) ? ',' : '.'); m.push(row); }
  const set = (x, y, c) => { m[y][x] = c; };
  for (let x = 0; x < MW; x++) set(x, 1, 'F'); set(14, 1, ','); set(15, 1, ',');       // farm fence + gate
  for (let y = 2; y <= 7; y++) { set(14, y, 'D'); set(15, y, 'D'); }                  // road south
  for (let x = 12; x <= 15; x++) { set(x, 8, 'D'); set(x, 9, 'D'); }                  // bend west
  for (let y = 10; y <= 19; y++) { set(12, y, 'D'); set(13, y, 'D'); }                // road to gully and beyond
  for (let x = 9; x <= 16; x++) set(x, 16, 'G');                                      // the washed-out gully
  set(11, 14, 'M');                                                                   // blank milestone
  for (let x = 1; x <= 6; x++) for (let y = 10; y <= 14; y++) set(x, y, 'W');         // wheat west
  for (let x = 20; x <= 27; x++) for (let y = 4; y <= 8; y++) set(x, y, 'w');         // dry field east
  [[2,3],[5,2],[8,4],[11,2],[19,3],[24,2],[27,10],[3,16],[6,17],[21,15],[25,17],[18,6],[9,11],[22,11],[4,7],[27,5]].forEach(([x,y]) => set(x, y, 'T'));
  [[7,6],[17,9],[23,13],[5,18],[26,3],[10,4]].forEach(([x,y]) => set(x, y, 't'));
  [[12,4],[17,4],[8,13],[19,13],[24,16],[6,9]].forEach(([x,y]) => set(x, y, 'B'));
  [[8,15],[15,15],[15,17],[10,17]].forEach(([x,y]) => set(x, y, 'r'));
  return m;
}
function buildBethlehem() {
  const m = [];
  for (let y = 0; y < MH; y++) { const row = []; for (let x = 0; x < MW; x++) row.push('e'); m.push(row); }
  const set = (x, y, c) => { m[y][x] = c; };
  for (let x = 23; x < MW; x++) for (let y = 0; y < MH; y++) set(x, y, ((x + y) % 6 === 0) ? 'N' : 'n'); // shepherds' field (night)
  for (let y = 0; y < MH; y++) set(22, y, '#'); set(22, 9, 'S'); set(22, 10, 'S'); set(22, 11, 'S');        // dividing wall + gate (3 tall, forgiving)
  for (let x = 0; x < MW; x++) { set(x, 10, 'S'); set(x, 11, 'S'); }                                      // main street
  for (let x = 2; x <= 5; x++) set(x, 3, 'a'); for (let x = 6; x <= 8; x++) set(x, 3, '#');               // houses NW
  for (let x = 10; x <= 14; x++) set(x, 3, 'b');                                                          // the inn front
  set(12, 4, 'e');                                                                                        // inn doorway ground
  for (let x = 2; x <= 14; x++) set(x, 2, 'R');                                                           // rooftops behind fronts
  for (let x = 16; x <= 20; x++) { set(x, 2, 'c'); set(x, 3, 'd'); }                                      // stable shelter
  for (let x = 16; x <= 20; x++) { set(x, 4, 'i'); set(x, 5, 'i'); }                                      // stable floor
  set(16, 6, 'F'); set(17, 6, 'F'); set(19, 6, 'F'); set(20, 6, 'F');                                     // stable yard fence (gap at 18)
  for (let x = 2; x <= 8; x++) { set(x, 17, '#'); set(x, 16, 'R'); }                                      // south houses
  set(15, 7, 'j'); set(4, 13, 'j'); set(19, 13, 'j');                                                     // clay jars (decor, solid)
  set(9, 13, 'e'); set(10, 13, 'e');                                                                      // town square ground
  return m;
}
function buildMarkRoad() {
  const m = [];
  for (let y = 0; y < MH; y++) { const row = []; for (let x = 0; x < MW; x++) row.push(((x * 7 + y * 13) % 5 === 0) ? ',' : '.'); m.push(row); }
  const set = (x, y, c) => { m[y][x] = c; };
  for (let x = 0; x < MW; x++) set(x, 1, 'F'); set(14, 1, ','); set(15, 1, ',');       // Teddy's farm fence + gate
  for (let y = 2; y <= 7; y++) { set(14, y, 'D'); set(15, y, 'D'); }                  // road south from the gate
  for (let x = 12; x <= 15; x++) { set(x, 8, 'D'); set(x, 9, 'D'); }                  // bend west
  for (let y = 10; y <= 19; y++) { set(12, y, 'v'); set(13, y, 'v'); }                // the country changes: dirt path to the Jordan
  for (let y = 12; y <= 19; y++) for (let x = 0; x < MW; x++) if (m[y][x] === '.' || m[y][x] === ',') set(x, y, ((x * 3 + y * 7) % 4 === 0) ? 'Z' : 'z'); // wilderness scrub south
  for (let x = 5; x <= 7; x++) { set(x, 7, 'R'); set(x, 8, 'a'); }                    // a village house west of the bend
  set(11, 14, 'M');                                                                   // blank milestone
  [[2,3],[5,2],[8,4],[11,2],[19,3],[24,2],[27,10],[21,15],[25,17],[18,6],[22,11],[4,7]].forEach(([x,y]) => set(x, y, 'T'));
  [[7,5],[17,9],[23,13],[5,18],[26,3],[10,4]].forEach(([x,y]) => set(x, y, 't'));
  [[19,13],[24,16],[6,10]].forEach(([x,y]) => set(x, y, 'B'));
  [[3,14],[27,15],[20,18]].forEach(([x,y]) => set(x, y, 'x'));                        // thorn scrub in the south country
  return m;
}
function buildJordan() {
  const m = [];
  for (let y = 0; y < MH; y++) { const row = []; for (let x = 0; x < MW; x++) row.push(((x * 37 + y * 91) % 13 === 0) ? 'Z' : 'z'); m.push(row); }
  const set = (x, y, c) => { m[y][x] = c; };
  for (let y = 0; y < MH; y++) { for (let x = 21; x < MW; x++) set(x, y, 'q'); set(20, y, 'Y'); set(19, y, 'y'); }  // the river, its edge, the bank
  [3, 7, 12, 16].forEach(y => set(20, y, 'Q'));                                       // reeds at the water's edge
  for (let y = 0; y <= 2; y++) { set(13, y, 'v'); set(14, y, 'v'); set(15, y, 'v'); }   // the north path (to Galilee, after the waiting)
  for (let y = 8; y <= 11; y++) { set(0, y, 'v'); set(1, y, 'v'); }                    // the west path (back to the road)
  for (let x = 2; x <= 9; x++) for (let y = 14; y <= 18; y++) set(x, y, 'u');          // the camp clearing, south-west
  [[2,2],[5,5],[9,3],[11,12],[16,4],[3,11],[24,18]].forEach(([x,y]) => { if (x < 20) set(x, y, 'x'); });  // thorn scrub west
  [[26,3],[28,8],[25,14],[27,17]].forEach(([x,y]) => set(x, y, 'Q'));                 // reeds on the far bank (seen, not reached)
  [[12,6],[17,15],[8,8]].forEach(([x,y]) => set(x, y, 'X'));                          // rocks
  return m;
}
function buildGalilee() {
  const m = [];
  for (let y = 0; y < MH; y++) { const row = []; for (let x = 0; x < MW; x++) row.push('l'); m.push(row); }
  const set = (x, y, c) => { m[y][x] = c; };
  for (let y = 0; y < MH; y++) { for (let x = 0; x <= 4; x++) set(x, y, 'h'); set(5, y, 'H'); set(6, y, 'g'); set(7, y, 'k'); }  // the sea, shallows, waterline, wet sand
  set(3, 5, 'C'); set(2, 14, 'C');                                                    // rocks in the water
  for (let y = 0; y < MH; y++) { set(9, y, 'l'); set(10, y, 'l'); }                   // the shore path
  set(9, 13, 'E');                                                                    // nets drying on the sand
  for (let x = 16; x < MW; x++) for (let y = 0; y <= 6; y++) set(x, y, ((x * 29 + y * 43) % 11 === 0) ? 'J' : 'l'); // sandy ground, pebbly in patches, north of the town
  for (let x = 16; x < MW; x++) { set(x, 10, 'L'); set(x, 11, 'L'); }                 // Capernaum's street
  for (let x = 16; x < MW; x++) set(x, 12, 'L');                                      // street-side paving
  for (let x = 16; x <= 19; x++) set(x, 8, 'o');                                       // basalt houses, north side
  set(20, 8, 'O'); set(21, 8, 'o');                                                   // Simon's house front (door) + wall
  for (let x = 22; x <= 24; x++) set(x, 8, 'p');                                       // light stone houses
  set(25, 8, 'A'); set(26, 8, 'P'); set(27, 8, 'A'); set(28, 8, 'A'); set(29, 8, 'o'); // the synagogue facade and its doorway
  for (let x = 16; x < MW; x++) set(x, 7, 'R');                                        // rooftops behind the fronts
  for (let x = 17; x <= 28; x++) set(x, 16, 'o'); set(17, 15, 'R'); set(28, 15, 'R');  // south wall of the town
  for (let y = 13; y <= 19; y++) { set(9, y, 'v'); set(10, y, 'v'); }                 // the road south, out of the town
  return m;
}
const MAPS = { road: buildRoad(), bethlehem: buildBethlehem(), markroad: buildMarkRoad(), jordan: buildJordan(), galilee: buildGalilee() };
function tileAt(map, tx, ty) { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return '#'; return MAPS[map][ty][tx]; }
/* WADE (Road Joys): one column of shallows per water map is wadeable — the
   Galilee waterline and the Jordan's edge. The sea and the river stay solid:
   a traveler wades at the edge; he does not swim. Both columns run parallel
   to their shores and reach nothing the shore does not. */
function isWade(map, tx, ty) {
  const t = tileAt(map, tx, ty);
  return (map === 'galilee' && t === 'g') || (map === 'jordan' && t === 'Y');
}
function solidAt(map, tx, ty) {
  if (map === 'road' && ty === 16 && tx >= 11 && tx <= 14) return !S.dawn;   // gully crossing (planks + packed earth)
  if (isWade(map, tx, ty)) return false;
  const t = TILES[tileAt(map, tx, ty)]; return t ? !!t[1] : true;
}
function wading() { return isWade(S.map, Math.floor((S.px + 10) / TILE), Math.floor((S.py + 10) / TILE)); }

/* ---------------- entities ---------------- */
function E(id, map, x, y, kind, data) { return Object.assign({ id, map, x, y, kind }, data || {}); }
const ENTITIES = [
  // Luke's road (prototype, unchanged)
  E('fire-gate', 'road', 17, 2, 'prop', { img: 'prop-fire.png', w: 40, label: 'the gate fire', fire: true }),
  E('trav1', 'road', 17, 5, 'npc', { img: 'npc-traveler-1.png', h: 46, name: 'A fellow traveler' }),
  E('mary', 'road', 13, 6, 'npc', { img: 'npc-mary.png', h: 46, name: 'Mary' }),
  E('joseph', 'road', 16, 6, 'npc', { img: 'npc-joseph.png', h: 46, name: 'Joseph' }),
  E('bread', 'road', 11, 10, 'prop', { img: 'prop-bread.png', w: 24, label: 'a loaf of bread on a stone' }),
  E('fire-road', 'road', 18, 12, 'prop', { img: 'prop-fire.png', w: 40, label: 'a wayside fire', fire: true }),
  E('branch-rd', 'road', 21, 13, 'prop', { img: 'prop-firewood.png', w: 30, label: 'a fallen branch', movable: true }),
  E('fire-gully', 'road', 10, 15, 'prop', { img: 'prop-fire.png', w: 40, label: 'a fire ring by the gully', fire: true, gully: true, sky: true }),
  E('carrier-lk', 'road', 16, 13, 'npc', { img: 'npc-traveler-2.png', h: 46, name: 'A traveler under a bundle', carrier: true, home: [16, 13], dest: [16, 9], cstate: 'waiting' }),
  E('innkeeper', 'bethlehem', 12, 5, 'npc', { img: 'npc-innkeeper.png', h: 48, name: 'The innkeeper' }),
  E('trav2', 'bethlehem', 6, 9, 'npc', { img: 'npc-traveler-2.png', h: 46, name: 'A traveler in the street' }),
  E('mary-b', 'bethlehem', 17, 4, 'npc', { img: 'npc-mary.png', h: 46, name: 'Mary' }),
  E('joseph-b', 'bethlehem', 19, 4, 'npc', { img: 'npc-joseph.png', h: 46, name: 'Joseph' }),
  E('trough', 'bethlehem', 18, 3, 'prop', { img: 'prop-trough.png', w: 58, label: 'the feeding trough' }),
  E('lamp-stable', 'bethlehem', 16, 3, 'prop', { img: 'prop-lamp.png', w: 17, label: 'a clay oil lamp' }),
  E('basket-b', 'bethlehem', 20, 4, 'prop', { img: 'prop-mk-basket-tall.png', w: 26, label: 'a tall basket', movable: true }),
  E('shep1', 'bethlehem', 25, 6, 'npc', { img: 'npc-shepherd-1.png', h: 46, name: 'A shepherd', field: true }),
  E('shep2', 'bethlehem', 27, 8, 'npc', { img: 'npc-shepherd-2.png', h: 46, name: 'A shepherd', field: true }),
  E('fire-field', 'bethlehem', 26, 7, 'prop', { img: 'prop-fire.png', w: 40, label: 'the shepherds\u2019 fire', fire: true, sky: true }),
  E('carrier-mk', 'markroad', 15, 13, 'npc', { img: 'npc-traveler-1.png', h: 46, name: 'A traveler under a bundle', carrier: true, home: [15, 13], dest: [15, 18], cstate: 'waiting' }),
  E('branch-mk', 'markroad', 20, 12, 'prop', { img: 'prop-firewood.png', w: 30, label: 'a fallen branch', movable: true }),
  E('star', 'bethlehem', 26, 1, 'prop', { img: 'prop-star.png', w: 30, label: 'the star', noInteract: true }),
  E('fire-square', 'bethlehem', 9, 13, 'prop', { img: 'prop-fire.png', w: 40, label: 'a fire in the square', fire: true, square: true }),
  // The Mark road
  E('fire-gate-mk', 'markroad', 17, 2, 'prop', { img: 'prop-fire.png', w: 40, label: 'the gate fire', fire: true }),
  E('host', 'markroad', 7, 9, 'npc', { img: 'npc-traveler-1.png', h: 46, name: 'A doorway host' }),
  E('hungry', 'markroad', 17, 12, 'npc', { img: 'npc-mk-hungry.png', h: 46, name: 'A hungry traveler' }),
  E('pilgrim-m-rd', 'markroad', 16, 5, 'npc', { img: 'npc-mk-pilgrim-m.png', h: 46, name: 'A pilgrim going down to the river' }),
  E('pilgrim-w-rd', 'markroad', 11, 6, 'npc', { img: 'npc-mk-pilgrim-w.png', h: 46, name: 'A pilgrim going down to the river' }),
  E('john', 'jordan', 18, 9, 'npc', { img: 'npc-mk-john.png', h: 48, name: 'John' }),
  E('jesus-jordan', 'jordan', 21, 10, 'figure', { img: 'npc-mk-jesus.png', h: 48, name: '', noInteract: true }),
  E('crowd-j1', 'jordan', 15, 6, 'npc', { img: 'npc-mk-pilgrim-m.png', h: 46, name: 'One of the crowd' }),
  E('crowd-j2', 'jordan', 17, 7, 'npc', { img: 'npc-mk-pilgrim-w.png', h: 46, name: 'One of the crowd' }),
  E('crowd-j3', 'jordan', 16, 12, 'npc', { img: 'npc-mk-townsman.png', h: 46, name: 'One of the crowd' }),
  E('crowd-j4', 'jordan', 14, 13, 'npc', { img: 'npc-mk-townswoman.png', h: 46, name: 'One of the crowd' }),
  E('fire-camp', 'jordan', 5, 16, 'prop', { img: 'prop-fire.png', w: 40, label: 'a camp fire at the wilderness edge', fire: true, camp: true, sky: true }),
  E('bucket-j', 'jordan', 8, 15, 'prop', { img: 'prop-bucket.png', w: 24, label: 'a water bucket', movable: true }),
  E('boat', 'galilee', 5, 8, 'prop', { img: 'prop-mk-boat.png', w: 118, label: 'a fishing boat', noInteract: true }),
  E('nets', 'galilee', 13, 13, 'prop', { img: 'prop-mk-nets.png', w: 46, label: 'fishing nets', noSolid: true }),
  E('jesus-shore', 'galilee', 9, 10, 'figure', { img: 'npc-mk-jesus.png', h: 48, name: '', noInteract: true }),
  E('simon', 'galilee', 10, 7, 'npc', { img: 'npc-mk-simon.png', h: 46, name: 'Simon' }),
  E('andrew', 'galilee', 11, 8, 'npc', { img: 'npc-mk-andrew.png', h: 46, name: 'Andrew' }),
  E('james', 'galilee', 13, 11, 'npc', { img: 'npc-mk-james.png', h: 46, name: 'James' }),
  E('johnz', 'galilee', 14, 12, 'npc', { img: 'npc-mk-johnz.png', h: 46, name: 'John' }),
  E('jesus-door', 'galilee', 22, 9, 'figure', { img: 'npc-mk-jesus.png', h: 48, name: '', noInteract: true }),
  E('crowd-e1', 'galilee', 21, 10, 'npc', { img: 'npc-mk-townsman.png', h: 46, name: 'One of the evening crowd' }),
  E('crowd-e2', 'galilee', 23, 10, 'npc', { img: 'npc-mk-townswoman.png', h: 46, name: 'One of the evening crowd' }),
  E('crowd-e3', 'galilee', 22, 11, 'npc', { img: 'npc-mk-pilgrim-w.png', h: 46, name: 'One of the evening crowd' }),
  E('leper', 'galilee', 10, 16, 'npc', { img: 'npc-traveler-2.png', h: 46, name: 'A man with leprosy' }),
  E('jesus-leper', 'galilee', 11, 15, 'figure', { img: 'npc-mk-jesus.png', h: 48, name: '', noInteract: true }),
  E('jars', 'galilee', 20, 13, 'prop', { img: 'prop-mk-jars.png', w: 30, label: 'water jars', noInteract: true, movable: true }),
  E('basket', 'galilee', 24, 13, 'prop', { img: 'prop-mk-basket-wide.png', w: 34, label: 'a basket', noInteract: true, movable: true }),
  E('fire-town', 'galilee', 25, 13, 'prop', { img: 'prop-fire.png', w: 40, label: 'a fire in the street', fire: true, town: true, sky: true }),
];
function entVisible(e) {
  if (e.id === 'bread') return !S.gotBread;
  if (e.id === 'mary' || e.id === 'joseph') return !S.metMJ;
  if (e.id === 'shep1' || e.id === 'shep2') return !S.witnessed;
  if (e.id === 'shep1s' || e.id === 'shep2s') return S.witnessed;
  if (e.id === 'jesus-jordan') return !S.mk.bankSeen;                    // after the baptism he is driven into the wilderness
  if (e.id === 'john') return !S.mk.waited;                              // Mark 1:14 — once the arrest is told at the camp, John is taken into custody; he no longer stands at the water's edge
  if (e.id === 'crowd-j1' || e.id === 'crowd-j2' || e.id === 'crowd-j3' || e.id === 'crowd-j4') return !S.mk.waited; // the crowd came out to John; that gathering ends when he is taken
  if (e.id === 'pilgrim-m-rd' || e.id === 'pilgrim-w-rd') return !S.mk.waited; // pilgrims still on their way down to John — once he is taken, the road no longer carries them to him
  if (e.id === 'jesus-shore' || e.id === 'simon' || e.id === 'andrew' || e.id === 'james' || e.id === 'johnz') return !S.mk.callsSeen;
  if (e.id === 'jesus-door' || e.id === 'crowd-e1' || e.id === 'crowd-e2' || e.id === 'crowd-e3') return S.mk.doorwaySeen && !S.mk.eveningSeen;
  if (e.id === 'leper' || e.id === 'jesus-leper') return S.mk.eveningSeen && !S.mk.leperSeen;
  return true;
}
ENTITIES.push(E('shep1s', 'bethlehem', 16, 5, 'npc', { img: 'npc-shepherd-1.png', h: 46, name: 'A shepherd' }));
ENTITIES.push(E('shep2s', 'bethlehem', 20, 5, 'npc', { img: 'npc-shepherd-2.png', h: 46, name: 'A shepherd' }));
/* CLEAR THE WAY: every movable prop remembers its home tile. Props are
   set back on their home tiles at every map entry (gotoMap/switchQuest),
   so a pushed jar can never seal a road across visits — no soft-lock
   can persist past the walk that made it. */
for (const e of ENTITIES) if (e.movable) { e.homeX = e.x; e.homeY = e.y; }
function resetMovables() {
  for (const e of ENTITIES) if (e.movable) { e.x = e.homeX; e.y = e.homeY; e.slide = null; }
}
function entityAt(tx, ty) {
  return ENTITIES.find(e => e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty && !e.noInteract);
}

/* ---------------- exits, door mats, passages ----------------
   Jason's playtest catch (Nov 30, 2026): leaving a place must never be a
   hunt. Exits fire by WALKING ONTO the mat; every doorway wears a lit
   threshold, and its name is shown, engine-rendered, when the Traveler
   is near. The same pattern serves every interior on both roads. */
const EXITS = [
  { map: 'road', x: 11, y: 18, w: 4, h: 2, label: 'To Bethlehem', to: { map: 'bethlehem', x: 1, y: 10, dir: 'right' }, arrive: () => { setObjective(S.completed ? 'Bethlehem. Walk it freely.' : 'Ask at the inn \u2014 the wide front on the north street.'); toast('Bethlehem \u2014 David\u2019s city.'); } },
  { map: 'bethlehem', x: 0, y: 10, w: 1, h: 2, label: 'To the road', to: { map: 'road', x: 12, y: 17, dir: 'up' } },
  { map: 'markroad', x: 12, y: 19, w: 2, h: 1, label: 'To the Jordan', to: { map: 'jordan', x: 5, y: 1, dir: 'down' }, arrive: () => { if (!S.mk.bankSeen) setObjective('Join the crowd on the bank of the Jordan.'); } },
  { map: 'jordan', x: 0, y: 9, w: 1, h: 2, label: 'Back to the road', to: { map: 'markroad', x: 12, y: 18, dir: 'up' } },
  { map: 'jordan', x: 13, y: 0, w: 3, h: 1, label: 'To Galilee', to: { map: 'galilee', x: 10, y: 18, dir: 'up' }, if: () => S.mk.waited, locked: () => say([teddy('The road north waits, traveler. First, the waiting \u2014 the camp is at the south-west, by the wilderness edge. Pray there, and rest, and let the word come to you in its time.')]) },
  { map: 'galilee', x: 9, y: 19, w: 2, h: 1, label: 'Back toward the Jordan', to: { map: 'jordan', x: 14, y: 1, dir: 'down' } },
];
const DOORMATS = [
  { id: 'inn-door', map: 'bethlehem', x: 12, y: 4, label: 'The inn door', fn: () => { if (!S.askedInn) innkeeperTalk(); } },
  { id: 'host-door', map: 'markroad', x: 8, y: 9, label: 'A doorway', fn: () => hostReceive() },
  { id: 'synagogue-door', map: 'galilee', x: 26, y: 9, label: 'The synagogue door', fn: () => doorwayScene() },
  { id: 'simon-door', map: 'galilee', x: 20, y: 9, label: 'Simon\u2019s house door', fn: () => simonDoorMat() },
];
const PASSAGES = [ // lit thresholds that are passages, not map changes
  { map: 'bethlehem', x: 18, y: 6, w: 1, h: 1, label: 'The yard gate' },
  { map: 'bethlehem', x: 22, y: 9, w: 1, h: 3, label: 'The field gate' },
  { map: 'galilee', x: 12, y: 11, w: 2, h: 1, label: 'The way into Capernaum' },
];
function inRect(tx, ty, r) { return tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h; }

/* ---------------- CLEAR THE WAY (Jason, Nov 30, 2026) ----------------
   Born in his live play: he got stuck between barriers, and his word
   was "we should be able to jump and or move things out of the way or
   maybe it should be a clear the way action." Built in the Gospel-Verbs
   spirit — a traveler steps over, pushes aside, and asks pardon; he
   does not fly. Three layers:
   1. CLEAR THE WAY — the context action pushes a loose prop (a fallen
      branch, loose jars, a basket, a bucket) one tile the way the
      Traveler faces. Mark 1:3's own verb: prepare the way, make the
      paths straight. Only props flagged movable move; walls, water,
      doors, fires, and quest furniture never do.
   2. PEOPLE YIELD — an NPC the Traveler steps against for ~1 second
      steps aside one tile with a small shuffle and a spoken pardon.
      A person is never a permanent wall. (Carriers are excepted: a man
      under a bundle has the CARRY conversation instead, and a carrier
      on the move is never solid at all.)
   3. THE SQUEEZE-PAST — held against solids for ~3 seconds without
      moving, the Traveler settles to the nearest free tile his own feet
      could lawfully reach: the search walks only passable ground, no
      more than three tiles, and never lands on a threshold — so it
      cannot cross a wall, deep water, the shut gully, a locked gate,
      or a map edge, and the stillness gates are untouched by it. */
function matTile(map, tx, ty) {
  return EXITS.some(r => r.map === map && inRect(tx, ty, r))
      || DOORMATS.some(r => r.map === map && r.x === tx && r.y === ty)
      || PASSAGES.some(r => r.map === map && inRect(tx, ty, r));
}
/* Would every threshold on this map still be reachable from the
   Traveler's feet if `prop` stood at (nx, ny)? People are not counted
   as walls here — people yield; props and terrain are the seal risk. */
function pathTargetsReachable(map, prop, nx, ny) {
  const targets = new Set();
  for (const r of EXITS) if (r.map === map) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) targets.add(x + ',' + y);
  for (const r of DOORMATS) if (r.map === map) targets.add(r.x + ',' + r.y);
  for (const r of PASSAGES) if (r.map === map) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) targets.add(x + ',' + y);
  const blocked = (tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true;
    if (solidAt(map, tx, ty) || isWade(map, tx, ty)) return true;
    return ENTITIES.some(e => e.map === map && entVisible(e) && e.kind === 'prop' && e.id !== 'bread' && e.id !== 'star' && !e.noSolid
      && Math.floor(e === prop ? nx : e.x) === tx && Math.floor(e === prop ? ny : e.y) === ty);
  };
  const sx = Math.floor((S.px + 10) / TILE), sy = Math.floor((S.py + 10) / TILE);
  const seen = new Set([sx + ',' + sy]); const q = [[sx, sy]];
  while (q.length) {
    const [cx, cy] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ax = cx + dx, ay = cy + dy, k = ax + ',' + ay;
      if (seen.has(k) || blocked(ax, ay)) continue;
      seen.add(k); q.push([ax, ay]);
    }
  }
  for (const t of targets) if (!seen.has(t)) return false;
  return true;
}
function movableAt(tx, ty) {
  return ENTITIES.find(e => e.movable && e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty);
}
function tryPush(e) {
  if (e.slide) return;
  const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[S.dir];
  const nx = Math.floor(e.x) + d[0], ny = Math.floor(e.y) + d[1];
  const refuse = (text) => say([teddy(text)]);
  if (nx < 0 || ny < 0 || nx >= MW || ny >= MH || solidAt(S.map, nx, ny) || isWade(S.map, nx, ny))
    return refuse('It will not move that way, traveler \u2014 the ground beyond is shut. Some things are cleared by going around them.');
  if (matTile(S.map, nx, ny))
    return refuse('Not there \u2014 a threshold is not a place to leave things. The doorway stays clear.');
  const ptx = Math.floor((S.px + 10) / TILE), pty = Math.floor((S.py + 10) / TILE);
  if (nx === ptx && ny === pty)
    return refuse('You are standing in its way yourself, traveler.');
  const occ = ENTITIES.find(o => o !== e && o.map === S.map && entVisible(o) && Math.floor(o.x) === nx && Math.floor(o.y) === ny);
  if (occ)
    return refuse(occ.kind === 'prop'
      ? 'Something already rests there. One thing at a time \u2014 and the road stays passable.'
      : 'Someone stands there, traveler. The way is cleared by asking, not by pushing.');
  if (!pathTargetsReachable(S.map, e, nx, ny))
    return refuse('Best leave it where it lies \u2014 pushed there, it would shut the road behind us. A clearing that seals the way is no clearing at all.');
  e.slide = { x0: e.x, y0: e.y, x1: nx, y1: ny, t: 0, dur: 0.18 };
  plip(130, 0.035, 0.08);
}
/* Slides (a pushed prop, a yielding neighbor) run off the main loop,
   in every mode, so nothing is ever left standing between tiles. */
function slideTick(dt) {
  for (const e of ENTITIES) {
    if (!e.slide) continue;
    e.slide.t += dt;
    const k = Math.min(1, e.slide.t / e.slide.dur), s = k * k * (3 - 2 * k);
    e.x = e.slide.x0 + (e.slide.x1 - e.slide.x0) * s;
    e.y = e.slide.y0 + (e.slide.y1 - e.slide.y0) * s;
    if (k >= 1) { e.x = e.slide.x1; e.y = e.slide.y1; e.slide = null; }
  }
}
const YIELD_LINES = ['Pardon me, friend.', 'After you, traveler.', 'The road is wide enough for two.'];
function npcFreeTile(tx, ty, self) {
  if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return false;
  if (solidAt(S.map, tx, ty) || isWade(S.map, tx, ty)) return false;
  if (matTile(S.map, tx, ty)) return false;   // no one is shuffled onto a threshold
  if (ENTITIES.some(o => o !== self && o.map === S.map && entVisible(o) && Math.floor(o.x) === tx && Math.floor(o.y) === ty)) return false;
  const bx0 = Math.floor(S.px / TILE), bx1 = Math.floor((S.px + 19) / TILE), by0 = Math.floor(S.py / TILE), by1 = Math.floor((S.py + 19) / TILE);
  if (tx >= bx0 && tx <= bx1 && ty >= by0 && ty <= by1) return false;   // never onto the Traveler's own ground
  return true;
}
function yieldNPC(e, dirx, diry) {
  const tx = Math.floor(e.x), ty = Math.floor(e.y);
  const perp = dirx !== 0 ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
  for (const [cx, cy] of [perp[0], perp[1], [dirx, diry]]) {   // aside first — a step sideways, not a shove backward
    const ax = tx + cx, ay = ty + cy;
    if (!npcFreeTile(ax, ay, e)) continue;
    e.slide = { x0: e.x, y0: e.y, x1: ax, y1: ay, t: 0, dur: 0.3 };
    e._yieldCd = S.time + 2.5;
    if (S.time - S._yieldToastAt > 4) {
      S._yieldToastAt = S.time;
      toast((e.name || 'A traveler') + ': \u201C' + YIELD_LINES[Math.floor(Math.random() * YIELD_LINES.length)] + '\u201D');
    }
    return true;
  }
  return false;
}
/* The squeeze-past: nearest free tile within three steps, over ground
   the Traveler's own feet could lawfully cross — solidAt already holds
   the shut gully and every locked terrain gate, exits and mats are
   refused as landing tiles, and the search never leaves the map. */
function settleStep() {
  const sx = Math.floor((S.px + 10) / TILE), sy = Math.floor((S.py + 10) / TILE);
  const pathFree = (tx, ty) => !solidAt(S.map, tx, ty) && !isWade(S.map, tx, ty) && !entSolidAt(tx, ty);
  const landFree = (tx, ty) => pathFree(tx, ty) && !matTile(S.map, tx, ty)
    && !ENTITIES.some(e => e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty);
  const seen = new Map([[sx + ',' + sy, 0]]); const q = [[sx, sy]];
  let best = null;
  while (q.length && !best) {
    const [cx, cy] = q.shift(); const d = seen.get(cx + ',' + cy);
    if (d >= 3) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ax = cx + dx, ay = cy + dy, k = ax + ',' + ay;
      if (ax < 0 || ay < 0 || ax >= MW || ay >= MH || seen.has(k) || !pathFree(ax, ay)) continue;
      seen.set(k, d + 1);
      if (landFree(ax, ay)) { best = [ax, ay]; break; }
      q.push([ax, ay]);
    }
  }
  if (!best) return;
  S._settle = { x0: S.px, y0: S.py, x1: best[0] * TILE + 6, y1: best[1] * TILE + 6, t: 0, dur: 0.32 };
  if (S.time - S._settleToastAt > 6) { S._settleToastAt = S.time; toast('You squeeze past, careful and quiet.'); }
}
/* Per-frame bookkeeping while the Traveler intends to move but the
   world says no: who is the bar (a person yields at ~1s), and how long
   has the wedge held (the squeeze-past answers at ~3s)? */
function stuckWork(dt, v, dx, dy, ox, oy) {
  if (S.px !== ox || S.py !== oy) { S._pushId = null; S._pushT = 0; S._wedgeT = 0; return; }
  let blocker = null;
  const tries = [];
  if (v.x) tries.push([ox + dx, oy]);
  if (v.y) tries.push([ox, oy + dy]);
  outer:
  for (const [bx, by] of tries) {
    for (const e of ENTITIES) {
      if (e.map !== S.map || !entVisible(e) || e.kind !== 'npc' || e.carrier || e.slide) continue;
      if (S.time < (e._yieldCd || 0)) continue;
      const etx = Math.floor(e.x), ety = Math.floor(e.y);
      if (Math.floor(bx / TILE) <= etx && etx <= Math.floor((bx + 19) / TILE)
        && Math.floor(by / TILE) <= ety && ety <= Math.floor((by + 19) / TILE)) { blocker = e; break outer; }
    }
  }
  if (blocker) {
    if (S._pushId === blocker.id) S._pushT += dt; else { S._pushId = blocker.id; S._pushT = dt; }
    if (S._pushT >= 1.0) {
      const dirx = v.x ? Math.sign(v.x) : 0, diry = v.x ? 0 : Math.sign(v.y);
      if (yieldNPC(blocker, dirx, diry)) { S._pushId = null; S._pushT = 0; }
    }
  } else { S._pushId = null; S._pushT = 0; }
  S._wedgeT += dt;
  if (S._wedgeT >= 3) { S._wedgeT = 0; settleStep(); }
}

/* ---------------- DOM ---------------- */
const $ = id => document.getElementById(id);
const cv = $('game'), ctx = cv.getContext('2d');
const dlgEl = $('dlg'), dlgWho = $('dlg-who'), dlgText = $('dlg-text'), dlgPortrait = $('dlg-portrait'), dlgChoices = $('dlg-choices');
dlgPortrait.src = A + 'teddy-portrait.png';
function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast._h); toast._h = setTimeout(() => t.style.display = 'none', ms || 3400); }
function setObjective(s) { S.objective = s; $('objective').textContent = 'Road: ' + s; }
function statusLine() { $('status').innerHTML = 'Bread bundle \u00D7 ' + S.bread + ' of ' + BUNDLE_CAP + (S.fish ? ' \u00B7 a fish for the fire' : ''); }
/* Road Joys shared state: tended fires are visit-scoped (cleared at every
   map change, never persisted); fx are canvas particles (rings, stones,
   sparks) drawn by the engine — the threshold-glow class of effect. */
const tended = new Set();
const fx = [];

/* ---------------- dialogue ---------------- */
let dlg = null;
function say(lines, onDone) { S.mode = 'dialogue'; dlg = { lines: lines.slice(), i: 0, shown: 0, onDone: onDone || null, choice: null }; renderDlgLine(); }
function line(kind, who, text, ref) { return { kind, who, text, ref }; }
function teddy(text) { return line('narration', 'Teddy — narration', text); }
function scripture(who, text, ref) { return line('scripture', who, text, ref); }
function speech(who, text) { return line('speech', who, text); }
function renderDlgLine() {
  const L = dlg.lines[dlg.i];
  dlgEl.className = L.kind === 'scripture' ? 'show scripture' : 'show';
  dlgPortrait.style.display = L.kind === 'narration' ? 'block' : 'none';
  dlgWho.textContent = L.kind === 'scripture' ? (L.who + ' · ' + (L.ref || '')) : L.who;
  dlgText.textContent = ''; dlg.shown = 0; dlgChoices.className = ''; dlgChoices.innerHTML = '';
  $('dlg-next').style.visibility = 'hidden';
}
function dlgAdvance() {
  if (!dlg) return;
  if (dlg.choice) return;
  const L = dlg.lines[dlg.i];
  if (dlg.shown < L.text.length) { dlg.shown = L.text.length; dlgText.textContent = L.text; $('dlg-next').style.visibility = 'visible'; return; }
  dlg.i++;
  if (dlg.i >= dlg.lines.length) { const cb = dlg.onDone; dlg = null; dlgEl.className = ''; S.mode = 'play'; if (cb) cb(); return; }
  renderDlgLine();
}
function dlgTick() {
  if (!dlg || dlg.choice) return;
  const L = dlg.lines[dlg.i];
  if (dlg.shown < L.text.length) { dlg.shown = Math.min(L.text.length, dlg.shown + 1); dlgText.textContent = L.text.slice(0, dlg.shown); if (dlg.shown >= L.text.length) $('dlg-next').style.visibility = 'visible'; }
}
function showChoices(options, cb) {
  dlg.choice = { options, sel: 0, cb };
  dlgChoices.className = 'show'; dlgChoices.innerHTML = '';
  options.forEach((o, i) => {
    const b = document.createElement('button'); b.className = 'choice' + (i === 0 ? ' sel' : ''); b.textContent = o.label;
    b.onclick = () => chooseOption(i); dlgChoices.appendChild(b);
  });
  $('dlg-next').style.visibility = 'hidden';
}
function chooseOption(i) {
  if (!dlg || !dlg.choice) return;
  const o = dlg.choice.options[i]; const cb = dlg.choice.cb; dlg.choice = null; dlgChoices.className = ''; dlgChoices.innerHTML = '';
  if (o && o.fn) o.fn();
  if (cb) cb(o);
}
function choiceNav(d) {
  if (!dlg || !dlg.choice) return;
  const n = dlg.choice.options.length; dlg.choice.sel = (dlg.choice.sel + d + n) % n;
  [...dlgChoices.children].forEach((c, i) => c.className = 'choice' + (i === dlg.choice.sel ? ' sel' : ''));
}
function dlgAdvanceForce() { if (dlg) { dlg = null; dlgEl.className = ''; S.mode = 'play'; } }

/* ---------------- the story script: Luke's road (prototype, unchanged) ---------------- */
function gateDialogue() {
  S.lukeStarted = true;
  say([
    teddy('Welcome to the road, traveler. I\u2019m Teddy. Every journey in this country begins the same way \u2014 somebody was sought before they ever started seeking.'),
    teddy('Here is how the road works. Walk with the stick, the keys, or the arrows. One button does whatever is in front of you \u2014 talk, pick up, open. Hold the run button on the long stretches. Your scroll case, up in the corner, holds your journal, your map, and your bread.'),
    teddy('And learn this first, because you will need it: prayer is not a tool for the road \u2014 some days it IS the road. Press Pray anywhere. Kneel. Be still. Let the Word speak. Some parts of the road are walked by standing still.'),
    teddy('Now \u2014 a decree has gone out from Caesar Augustus, and all the world is on the road to be enrolled. A carpenter and his young wife are traveling south to Bethlehem. Take this bread, and walk with them a while.'),
  ], () => setObjective('Walk south. Mary and Joseph are on the road.'));
}
function maryJosephScene() {
  S.metMJ = true;
  say([
    teddy('You fall in beside a carpenter from Nazareth and his wife. She is with child, and the road is long. They do not travel as strangers to this story \u2014 hear why they are on it:'),
    scripture('Luke 2:4\u20135', T.luke2_4_5, 'Luke 2:4\u20135'),
    teddy('Bethlehem. David\u2019s city. They walk on ahead \u2014 the day is coming for her, and they must not linger. Keep south, traveler.'),
  ], () => setObjective('Keep south on the census road.'));
}
function traveler1Talk() {
  if (!S.metTrav) { S.metTrav = true; say([speech('A fellow traveler', 'The whole country is walking, friend. Caesar wants every name written down, so everyone is bound for the town of their fathers. Mine is Bethlehem \u2014 same road as yours, by the look of you.')]); }
  else say([speech('A fellow traveler', 'Nearly there, friend. Mind the gully at the bottom of the hill \u2014 and mind the dark, if it catches you.')]);
}
function duskScene() {
  S.dusk = true;
  say([
    teddy('Night is coming on, and faster than your feet. The gully at the bottom of the hill is washed out, and crossing it in the dark would be foolish.'),
    teddy('This part of the road is not walked by walking. There is a fire ring on the north bank. Rest there \u2014 and if you have not prayed yet, pray first. Then wait for the morning. The way will open; it was never your job to force it.'),
  ], () => setObjective('Night is falling. Rest at the fire by the gully \u2014 pray, then rest.'));
}
function innkeeperTalk() {
  S.askedInn = true;
  say([
    speech('The innkeeper', 'No room, friend \u2014 not a corner left in the house. The enrollment has filled every bed in Bethlehem.'),
    speech('The innkeeper', 'But there is shelter round the back, where the animals are kept \u2014 through the yard, under the thatch. The young couple from Nazareth is there. You are welcome to look in, such as it is.'),
  ], () => { if (!S.witnessed) setObjective('Visit the stable, then find the shepherds\u2019 field east of town.'); });
}
function traveler2Talk() {
  say([speech('A traveler in the street', 'They say a child was born tonight, up in the animals\u2019 shelter behind the inn. In a feeding trough, of all places. Strange days, friend \u2014 the whole world walks to be written in Caesar\u2019s book, and heaven writes something of its own.')]);
}
function stableVisit() {
  if (!S.witnessed) {
    S.visitedStable = true;
    say([
      teddy('Here they are \u2014 Joseph, and Mary, and the little one laid in the feeding trough, wrapped in bands of cloth. The inn had no room; heaven had a plan.'),
      teddy('But wait \u2014 the night is not finished. There are shepherds in the field east of town, keeping watch over their flock. Go and stand with them a while.'),
    ], () => setObjective('Go east, through the gate, to the shepherds\u2019 field.'));
  } else {
    openWordBeat();
  }
}
function witnessScene() {
  S.witnessed = true; persist();
  // The Glory Pass: the field, the angel, and the host now play as a whole
  // takeover scene (see the glory section below); the shepherds' own words
  // and Teddy's closing follow it, back on the road.
  startGlory('luke', () => {
    say([
      scripture('The shepherds', T.shepherds, 'Luke 2:15'),
      teddy('The blaze settled, but the field kept the light \u2014 and the shepherds were already running for the town. Go with them, traveler. To the stable.'),
    ], () => setObjective('Return to the stable behind the inn.'));
  });
}
function openWordBeat() {
  S.lukeWordReady = true;
  say([
    teddy('They found Mary and Joseph, and the baby lying in the feeding trough \u2014 just as it was told them.'),
    scripture('Luke 2:7', T.luke2_7, 'Luke 2:7'),
    teddy('You have walked the road and seen the sign. Now hear the whole story as it is written. Open the chapter \u2014 read it, or hear it read. The quest is not finished until the Word itself has been opened.'),
  ], () => openChapter('luke2'));
}
function shepherdTalk() { say([speech('A shepherd', 'We keep watch by night, friend. Quiet work. Nothing ever happens out here \u2014 nothing you could write down, anyway.')]); }
function shepherdStableTalk() { say([scripture('The shepherds, afterward', T.luke2_20, 'Luke 2:20')]); }

/* ---------------- the story script: the Mark road ---------------- */
function markGateDialogue() {
  S.mk.started = true;
  say([
    teddy('Welcome back to the gate, traveler. This is Mark\u2019s road \u2014 the fast road, the servant\u2019s road. It begins where the book begins: in the wilderness, by a river.'),
    teddy('Hear the rule of this road before your feet learn it the hard way: you will see much on this road, and none of it is yours to steer. Stand where a man could stand, and hear. A witness sees everything and changes nothing \u2014 and that is not a small part. It is the part every one of us actually has.'),
    teddy('Bread on this road has its true job: it is received at doors and given on the road, and eaten at tables in fellowship. It is never stored up, and it never keeps you alive \u2014 the road does that. Your bundle holds ' + BUNDLE_CAP + ' at most.'),
    teddy('All Judea is going out to John at the Jordan. Walk south, traveler, and join them.'),
  ], () => setObjective('Walk south. A doorway is on the west bend; the Jordan lies beyond.'));
}
function pilgrimTalk() {
  say([speech('A pilgrim going down to the river', 'All the country is going out to him, friend \u2014 John, in the wilderness, baptizing in the Jordan. We are confessing our sins and being baptized, every one of us. Come and stand with the crowd.')]);
}
function hostReceive() {
  if (S.mk.received) return;
  S.mk.received = true;
  const gave = Math.min(BUNDLE_CAP - S.bread, 2);
  S.bread += Math.max(0, gave); statusLine();
  say([
    speech('A doorway host', 'Going down to the river, are you? Then take bread for the road. A house that receives a traveler sends him on fed \u2014 that is the custom of this country, and a good one.'),
    teddy('Receiving at doors \u2014 that is how bread comes on this road. You did not buy it, and you cannot store it up. It is for the road, and the road has hungry people on it.'),
  ], () => setObjective('Keep south to the Jordan. Watch for a hungry traveler on the way.'));
}
function hungryTalk() {
  if (S.mk.gave) { say([speech('A hungry traveler', 'You fed me on this road, friend. I will not forget it \u2014 nor, I think, will heaven.')]); return; }
  if (S.bread > 0) {
    S.bread--; S.mk.gave = true; statusLine();
    say([
      speech('A hungry traveler', 'Bread, friend, if you have any to spare \u2014 the road down is longer than my strength.'),
      teddy('You open the bundle and give. Bread given is bread multiplied \u2014 that is the arithmetic of this kingdom, and no ledger anywhere records your giving. The road simply goes on, lighter.'),
    ], () => setObjective('Keep south \u2014 the Jordan is at the road\u2019s end.'));
  } else {
    say([
      speech('A hungry traveler', 'Bread, friend, if you have any to spare \u2014 the road down is longer than my strength.'),
      teddy('Your bundle is empty, traveler. Bread is received at doors on this road \u2014 there is a doorway on the west bend, above. What is received can be given; what was never received cannot.'),
    ]);
  }
}
function crowdTalk() { say([speech('One of the crowd', 'From Jerusalem, from all Judea \u2014 we have all come out to him. Stand with us, friend. Something is beginning here.')]); }
function johnTalk() {
  if (!S.mk.bankSeen) { baptismScene(); return; }
  say([speech('John', 'I baptized you in water. He will baptize you in the Holy Spirit.')]);
}
function baptismScene() {
  if (S.mk.bankSeen) return;
  S.mk.bankSeen = true; persist();
  // The Glory Pass: the baptism plays as a whole takeover scene (see the
  // glory section below); Teddy's wilderness closing follows it, back on
  // the bank.
  startGlory('mark', () => {
    say([
      teddy('And immediately the Spirit drives him out into the wilderness \u2014 forty days. You do not follow, traveler. There is no room beside that forty days, and a witness does not invent one. Wait instead: the camp at the south-west, by the wilderness edge. Pray there, and rest, and let the word come down the road in its time.'),
    ], () => setObjective('Wait at the camp by the wilderness edge \u2014 pray, then rest.'));
  });
}
function callsScene() {
  if (S.mk.callsSeen) return;
  S.mk.callsSeen = true; persist();
  say([
    teddy('The shore of the Sea of Galilee. A teacher walks by the water, and fishermen are at their nets \u2014 Simon and Andrew casting, a little farther on James and John mending. You are on the shore path when he passes them, and you hear what the whole shore heard:'),
    scripture('Jesus', TM.m1_17_spoken, 'Mark 1:17'),
    scripture('Mark 1:18', TM.m1_18, 'Mark 1:18'),
    scripture('Mark 1:20', TM.m1_20, 'Mark 1:20'),
    teddy('They pass you on the path, going after him, and you step aside and let the story go by. Hear it plainly, and kindly, traveler: the call was theirs. The hearing is yours. Follow the road east, into Capernaum.'),
  ], () => setObjective('Walk east along the shore into Capernaum. The synagogue stands on the north street.'));
}
function doorwayScene() {
  if (S.mk.doorwaySeen) return;
  S.mk.doorwaySeen = true; persist();
  say([
    teddy('The synagogue is full \u2014 there is no seat inside with your name on it, and this plan invents none. But a doorway is honest ground for a witness, and from the doorway you hear the amazement spill out into the street:'),
    scripture('Voices from the synagogue', TM.m1_27_spoken, 'Mark 1:27'),
    scripture('Mark 1:28', TM.m1_28, 'Mark 1:28'),
    teddy('Simon\u2019s house is on this street, west of here \u2014 a filled house, and its door is not yours to enter. But at evening, when the sun sets, the whole city will gather at that door. Be there, traveler. Stand at the back of the crowd. Standing is the move.'),
  ], () => { S.mk.dusk = true; setObjective('Evening is coming. Go west to Simon\u2019s house door and stand with the crowd.'); });
}
function simonDoorMat() {
  if (!S.mk.doorwaySeen) { say([teddy('Simon\u2019s house \u2014 a filled house, and not yours to enter. The synagogue stands east on this street; its doorway is a witness\u2019s ground.')]); return; }
  if (!S.mk.eveningSeen) eveningScene();
}
function eveningScene() {
  if (S.mk.eveningSeen) return;
  S.mk.eveningSeen = true; persist();
  say([
    teddy('Evening, and the sun is set. You stand at the back of the crowd at the door \u2014 you carry no one, and you touch no one; that work belongs to the hands the story names. Yours is to be here, and to see:'),
    scripture('Mark 1:32', TM.m1_32, 'Mark 1:32'),
    scripture('Mark 1:33', TM.m1_33, 'Mark 1:33'),
    scripture('Mark 1:34', TM.m1_34b, 'Mark 1:34'),
    teddy('Before dawn he will withdraw to a solitary place \u2014 and that road is not followed either; Simon and those with him fill the seeking. Your road leads south, out of the town, in the morning light. Walk it.'),
  ], () => setObjective('Walk south out of Capernaum, on the shore road.'));
}
function leperScene() {
  if (S.mk.leperSeen) return;
  S.mk.leperSeen = true; S.mk.wordReady = true; persist();
  say([
    teddy('On the road out of town, a man comes to him, kneeling \u2014 a man with leprosy, whom no one touches. You step off the road\u2019s center; the meeting is theirs. But a road is public ground, and you hear what the road heard:'),
    scripture('A man with leprosy', TM.m1_40_spoken, 'Mark 1:40'),
    scripture('Jesus', TM.m1_41_spoken, 'Mark 1:41'),
    scripture('Mark 1:42', TM.m1_42, 'Mark 1:42'),
    teddy('He hurries away to show himself to the priest, and the report of it runs ahead of you both, town to town. You have stood everywhere a witness could stand in this chapter, traveler. Now hear the whole of it as it is written. Open the chapter \u2014 read it, or hear it read. The quest is not finished until the Word itself has been opened.'),
  ], () => openChapter('mark1'));
}
function fishermanTalk(name) {
  if (!S.mk.callsSeen) say([speech(name, 'Mind the nets, friend. The sea is generous today, but she makes you work for it.')]);
}
function crowdEveningTalk() { say([speech('One of the evening crowd', 'The whole city is at this door tonight. They are bringing everyone \u2014 everyone. Stand with us, friend; there is room at the back.')]); }

/* ---------------- chapter panel: the Open the Word gate ---------------- */
const CHAPTERS = {
  luke2: { title: 'Luke 2', full: () => T.chapter2_full, audio: () => CFG.audioUrl, reader: () => CFG.readerUrl,
           place: 'Bethlehem \u2014 lit', ref: 'Luke 2:11', quote: () => T.journal_line,
           taught: 'God keeps His word in small places: a feeding trough, in David\u2019s city, just as it was told.' },
  mark1: { title: 'Mark 1', full: () => TM.mark1_full, audio: () => CFG.markAudioUrl, reader: () => CFG.markReaderUrl,
           place: 'Capernaum \u2014 lit', ref: 'Mark 1:15', quote: () => TM.mark_journal,
           taught: 'The beginning of the Good News: the Kingdom is at hand \u2014 and a witness hears it standing where the crowd stood.' },
};
let chapQuest = 'luke2';
const chapterEl = $('chapter'), chapterTextEl = $('chapter-text'), chapterAudio = $('chapter-audio');
function chapterDone(q) { return S.chapRead[q] || S.chapHeard[q]; }
function wordReady(q) { return q === 'luke2' ? S.lukeWordReady : S.mk.wordReady; }
function questCompleted(q) { return q === 'luke2' ? S.completed : S.mk.completed; }
function chapterStateMsg() {
  const C = CHAPTERS[chapQuest];
  $('chapter-state').textContent = S.chapRead[chapQuest] ? 'You have read ' + C.title + ' to the end. Close the chapter to finish the quest.'
    : S.chapHeard[chapQuest] ? 'You have heard ' + C.title + ' in full. Close the chapter to finish the quest.'
    : (chapQuest === 'mark1' && !MARK_AUDIO_VERIFIED) ? 'Read to the end of the chapter to finish the quest. (Hearing is not offered for this chapter yet \u2014 its voice is still being verified.)'
    : 'Read to the end of the chapter, or hear it in full, to finish the quest.';
}
function openChapter(q) {
  chapQuest = q || S.quest;
  const C = CHAPTERS[chapQuest];
  $('chapter-title').textContent = C.title;
  $('hear-btn').textContent = 'Hear ' + C.title;
  $('hear-btn').style.display = (chapQuest === 'mark1' && !MARK_AUDIO_VERIFIED) ? 'none' : '';
  chapterTextEl.textContent = C.full();
  chapterTextEl.scrollTop = 0;
  chapterAudio.src = C.audio();
  $('reader-link').href = C.reader();
  S.mode = 'chapter'; chapterEl.className = 'overlay show'; chapterStateMsg();
}
function closeChapter() {
  chapterEl.className = 'overlay'; chapterAudio.pause();
  if (chapterDone(chapQuest) && wordReady(chapQuest) && !questCompleted(chapQuest)) { completeQuest(chapQuest); return; }
  if (chapterDone(chapQuest) && !wordReady(chapQuest) && !questCompleted(chapQuest)) toast('You have opened the Word. The road still waits \u2014 walk it, and the Word will seal it.');
  S.mode = 'play';
}
chapterTextEl.addEventListener('scroll', () => {
  if (chapterTextEl.scrollTop + chapterTextEl.clientHeight >= chapterTextEl.scrollHeight - 10 && !S.chapRead[chapQuest]) {
    S.chapRead[chapQuest] = true; chapterStateMsg();
  }
});
$('hear-btn').onclick = () => { chapterAudio.currentTime = 0; chapterAudio.play(); toast('Hearing ' + CHAPTERS[chapQuest].title + ' \u2014 the app\u2019s own reading.'); };
chapterAudio.addEventListener('ended', () => { S.chapHeard[chapQuest] = true; chapterStateMsg(); toast('You have heard ' + CHAPTERS[chapQuest].title + ' in full.'); });
$('chapter-close').onclick = closeChapter;

function completeQuest(q) {
  const C = CHAPTERS[q];
  if (q === 'luke2') { S.completed = true; S.litBethlehem = true; }
  else { S.mk.completed = true; S.litCapernaum = true; }
  if (!S.journal.some(e => e.place === C.place)) S.journal.push({ place: C.place, ref: C.ref, quote: C.quote(), taught: C.taught });
  persist();
  S.sigUntil = S.time + 3.4;   // the signature stands alone: layer zero, bed ducked away (mixTick)
  if (!S.soundOff) { const sig = $('sig'); sig.currentTime = 0; sig.play().catch(() => {}); }
  toast(q === 'luke2' ? 'Quest complete \u2014 Bethlehem is lit.' : 'Quest complete \u2014 Capernaum is lit.', 5000);
  openRoads(true);
  setObjective(q === 'luke2' ? 'Rest at the fire in the town square.' : 'Rest at a fire \u2014 the gate fire, or the fire in Capernaum\u2019s street.');
}

/* ---------------- the four-roads frame ---------------- */
function drawRoads(justLit) {
  const c = $('mapcanvas'), g = c.getContext('2d');
  g.fillStyle = '#0a0916'; g.fillRect(0, 0, c.width, c.height);
  // the sea and the river, schematic
  g.fillStyle = '#1d3550'; g.beginPath(); g.ellipse(392, 52, 44, 26, 0, 0, 7); g.fill();
  g.strokeStyle = '#2c5a86'; g.lineWidth = 5; g.beginPath(); g.moveTo(392, 76); g.bezierCurveTo(380, 140, 404, 200, 396, 268); g.stroke();
  g.fillStyle = '#1d3550'; g.beginPath(); g.ellipse(398, 292, 20, 30, 0, 0, 7); g.fill();
  g.fillStyle = '#7d94ad'; g.font = '11px Georgia'; g.textAlign = 'center';
  g.fillText('the Sea of Galilee', 392, 24); g.fillText('the Jordan', 428, 180);
  const J = { x: 250, y: 198 };
  function road(x0, y0, cx, cy, color) {
    g.strokeStyle = color; g.lineWidth = 2.5; g.setLineDash([7, 6]);
    g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(cx, cy, cx, cy, J.x, J.y); g.stroke(); g.setLineDash([]);
  }
  road(36, 96, 120, 130, '#6a5a8a');      // Matthew, from the west
  road(64, 356, 120, 300, '#8a6a3a');     // Mark, from the south-west
  road(240, 388, 238, 310, '#7a8a4a');    // Luke, from the south
  road(452, 120, 360, 150, '#4a6a8a');    // John, from the east
  function place(x, y, lit, label, sub, glowR) {
    const gr2 = glowR || 32;
    if (lit) { const gr = g.createRadialGradient(x, y, 2, x, y, gr2); gr.addColorStop(0, 'rgba(255,215,120,.95)'); gr.addColorStop(1, 'rgba(255,215,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, gr2, 0, 7); g.fill(); }
    g.fillStyle = lit ? '#ffd97a' : '#5a5470'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    g.fillStyle = lit ? '#ffe9b0' : '#8a84a0'; g.font = '14px Georgia'; g.textAlign = 'center'; g.fillText(label, x, y + 24);
    if (sub) { g.fillStyle = '#8a84a0'; g.font = '11px Georgia'; g.fillText(sub, x, y + 38); }
  }
  // Mark's road: its lights stand along the south-west arc
  place(92, 316, S.litCapernaum, S.litCapernaum ? 'Capernaum \u2014 lit' : 'Capernaum');
  place(142, 264, S.mk.bankSeen, 'The Jordan');
  // Luke's road: from Nazareth in the south, through Bethlehem, toward Jerusalem.
  // The two lights stand only 54px apart on the same meridian, so their glows
  // wear a smaller radius (24, not 32) and stay two distinct lights instead of
  // one merged smear (Jason's live-play note, Dec 1, 2026).
  place(250, 326, true, 'Nazareth', undefined, 24);
  place(248, 272, S.litBethlehem, S.litBethlehem ? 'Bethlehem \u2014 lit' : 'Bethlehem', undefined, 24);
  // Jerusalem, where all roads meet — drawn, unentered
  g.fillStyle = '#cbbd93'; g.beginPath(); g.arc(J.x, J.y, 7, 0, 7); g.fill();
  g.fillStyle = '#e8dcbc'; g.font = '15px Georgia'; g.textAlign = 'center'; g.fillText('Jerusalem', J.x, J.y - 14);
  g.fillStyle = '#8a84a0'; g.font = '11px Georgia'; g.fillText('where all roads meet', J.x, J.y + 26);
  // road names
  g.font = '13px Georgia';
  g.fillStyle = '#a794c8'; g.fillText('MATTHEW \u2014 not yet open', 84, 84);
  g.fillStyle = '#d8b078'; g.fillText('MARK', 44, 378);
  g.fillStyle = '#b8cc90'; g.fillText('LUKE', 292, 372);
  g.fillStyle = '#90b4d8'; g.fillText('JOHN \u2014 not yet open', 408, 106);
  g.fillStyle = '#b9a888'; g.font = '13.5px Georgia';
  g.fillText(justLit ? 'A light was lit by opening His Word.' : 'Four roads, one ending. Towns light as their chapters are opened.', c.width / 2, 404);
}
function openRoads(justLit) {
  S.mode = 'map'; drawRoads(!!justLit);
  $('map-title').textContent = justLit ? 'The Roads \u2014 a light is lit' : 'The Roads \u2014 Four Roads, One Ending';
  $('map').className = 'overlay show panel';
}
$('map-close').onclick = () => { $('map').className = 'overlay'; if (S.mode === 'map') S.mode = 'play'; };
function closedRoad(name) { toast('Teddy: \u201CThat road is drawn, traveler, and it is ' + name + '\u2019s own \u2014 but its season has not come. It will be walked in its turn.\u201D', 4200); }
$('road-mark').onclick = () => { $('map').className = 'overlay'; switchQuest('mark1'); };
$('road-luke').onclick = () => { $('map').className = 'overlay'; switchQuest('luke2'); };
$('road-matthew').onclick = () => closedRoad('Matthew');
$('road-john').onclick = () => closedRoad('John');
/* The lights on the frame answer a tap (Jason's playtest catch, Nov 30,
   2026): a lit town that begs a tap and answers nothing under-communicates
   the same way the old inn door did. The places below mirror drawRoads. */
const ROAD_PLACES = [
  { name: 'Capernaum', x: 92, y: 316 },
  { name: 'The Jordan', x: 142, y: 264 },
  { name: 'Nazareth', x: 250, y: 326 },
  { name: 'Bethlehem', x: 248, y: 272 },
  { name: 'Jerusalem', x: 250, y: 198 },
];
function roadsPlaceTap(px, py) {
  let best = null, bd = 44;
  for (const p of ROAD_PLACES) { const d = Math.hypot(px - p.x, py - p.y); if (d < bd) { bd = d; best = p; } }
  if (!best) return;
  const T = (t) => toast('Teddy: \u201C' + t + '\u201D', 5400);
  if (best.name === 'Capernaum') T(S.litCapernaum
    ? 'Capernaum \u2014 lit by Mark 1, opened and heard. A light is not a door, traveler; it is a testimony. It stays.'
    : 'Capernaum still stands dark, traveler \u2014 Mark 1 has not been opened yet. The light comes by the opening.');
  else if (best.name === 'Bethlehem') T(S.litBethlehem
    ? 'Bethlehem \u2014 lit by Luke 2, opened and heard. A light is not a door, traveler; it is a testimony. It stays.'
    : 'Bethlehem still stands dark, traveler \u2014 Luke 2 has not been opened yet. The light comes by the opening.');
  else if (best.name === 'The Jordan') T(S.mk.bankSeen
    ? 'The Jordan \u2014 you stood on its bank among the crowd, and saw him baptized. A witness does not forget that river.'
    : 'The Jordan \u2014 the river where John baptizes. You have not stood on its bank yet, traveler.');
  else if (best.name === 'Nazareth') T('Nazareth \u2014 the town the road to Bethlehem set out from. Some lights are starting lines, traveler.');
  else if (best.name === 'Jerusalem') T('Jerusalem \u2014 drawn, where all roads meet, and not yet entered. Its season will come, traveler.');
}
let _roadsTapAt = 0;
function roadsTapEvent(ev) {
  const now = Date.now(); if (now - _roadsTapAt < 300) return; _roadsTapAt = now;
  const c = $('mapcanvas'), r = c.getBoundingClientRect();
  const src = (ev.changedTouches && ev.changedTouches[0]) || (ev.touches && ev.touches[0]) || ev;
  const x = (src.clientX - r.left) * c.width / r.width, y = (src.clientY - r.top) * c.height / r.height;
  roadsPlaceTap(x, y);
}
$('mapcanvas').addEventListener('click', roadsTapEvent);
$('mapcanvas').addEventListener('touchend', (ev) => { ev.preventDefault(); roadsTapEvent(ev); });
function switchQuest(q) {
  if (S.quest === q && (q === 'luke2' ? S.lukeStarted : S.mk.started)) { S.mode = 'play'; return; }
  S.posSave[S.quest] = { map: S.map, px: S.px, py: S.py, dir: S.dir };
  S.quest = q;
  S._pushId = null; S._pushT = 0; S._wedgeT = 0; S._settle = null;
  resetMovables();           // a road re-entered is a road as it was made (the `back` branches below set the map directly)
  const back = S.posSave[q];
  if (q === 'mark1') {
    if (!S.mk.started) { gotoMap('markroad', 14, 3, 'down'); S.mode = 'play'; markGateDialogue(); }
    else if (back) { S.map = back.map; S.px = back.px; S.py = back.py; S.dir = back.dir; S.mode = 'play'; }
    else { gotoMap('markroad', 14, 3, 'down'); S.mode = 'play'; }
    setObjective(S.mk.completed ? 'Capernaum is lit. Walk the Mark road freely.' : S.objective);
  } else {
    if (!S.lukeStarted && !S.completed) { gotoMap('road', 14, 3, 'down'); S.mode = 'opening'; $('opening').className = 'overlay show'; }
    else if (back) { S.map = back.map; S.px = back.px; S.py = back.py; S.dir = back.dir; S.mode = 'play'; }
    else if (S.completed) { gotoMap('bethlehem', 9, 12, 'down'); S.mode = 'play'; setObjective('Bethlehem is lit. Walk it freely \u2014 the fire in the square remembers.'); }
    else { gotoMap('road', 14, 3, 'down'); S.mode = 'play'; }
  }
  statusLine();
}

/* ---------------- scroll case (journal / chapters / pray / roads) ---------------- */
function renderJournal() {
  const j = $('journal-body');
  if (!S.journal.length) j.innerHTML = '<p>No chapters in the scroll case yet. The journal fills when a quest\u2019s chapter has been opened and heard.</p>';
  else j.innerHTML = S.journal.map(e => '<div class="jentry"><div>' + e.place + '</div><div class="q">\u201C' + e.quote + '\u201D</div><div>\u2014 ' + e.ref + '. The road taught: ' + e.taught + '</div></div>').join('');
}
function openMenu() { S.mode = 'menu'; renderJournal(); $('menu').className = 'overlay show panel'; }
function closeMenu() { $('menu').className = 'overlay'; if (S.mode === 'menu') S.mode = 'play'; }
$('menu-close').onclick = closeMenu;
$('menu-map-btn').onclick = () => { closeMenu(); openRoads(false); };
$('menu-chapter-luke').onclick = () => { closeMenu(); openChapter('luke2'); };
$('menu-chapter-mark').onclick = () => { closeMenu(); openChapter('mark1'); };
$('menu-pray-btn').onclick = () => { closeMenu(); pray(); };

/* Bread is for sharing (crowned law): eaten only at tables and fires, in
   fellowship — never as fuel. There is no meter for it to feed. */
function fellowshipEat() {
  if (S.bread <= 0) { toast('The bundle is empty. Bread is received at doors, and given on the road.'); return; }
  S.bread--; statusLine();
  toast('You break bread in fellowship. The table is glad, and so is the road.');
}

/* ---------------- prayer (available anywhere; never a power-up) ---------------- */
const PRAYERS = {
  luke2: [
    { text: T.host, ref: 'Luke 2:14' }, { text: T.luke2_19, ref: 'Luke 2:19' },
    { text: T.luke2_20, ref: 'Luke 2:20' }, { text: T.angel_2, ref: 'Luke 2:11' },
  ],
  mark1: [
    { text: TM.m1_15_spoken, ref: 'Mark 1:15' }, { text: TM.m1_11_spoken, ref: 'Mark 1:11' },
    { text: TM.m1_3_spoken, ref: 'Mark 1:3' }, { text: TM.m1_8_spoken, ref: 'Mark 1:8' },
  ],
};
const prayerIdx = { luke2: 0, mark1: 0 };
let prayerT = 0;
function pray() {
  if (S.mode !== 'play') return;
  S.mode = 'prayer'; S.pose = 'kneel'; prayerT = 0;
  const list = PRAYERS[S.quest] || PRAYERS.luke2;
  const p = list[prayerIdx[S.quest] % list.length]; prayerIdx[S.quest]++;
  $('prayer-verse').textContent = '\u201C' + p.text + '\u201D';
  $('prayer-ref').textContent = p.ref + ' \u2014 be still a moment.';
  $('prayer').className = 'overlay show';
  S.prayed = true;   // the mix stills itself: mode 'prayer' in mixTick
}
function endPrayer() { $('prayer').className = 'overlay'; S.pose = null; S.mode = 'play'; }

/* ---------------- rest / fires ---------------- */
function restAtFire(e) {
  const intro = e.gully && !S.dawn
    ? 'The fire ring by the gully. Night has the road now \u2014 but a fire, a prayer, and a night\u2019s rest are also ways of walking.'
    : e.camp && !S.mk.waited
    ? 'A camp fire at the wilderness edge. He is in the wilderness, and you are not \u2014 but waiting is also a way of walking this road. Pray, and rest, and let the days do what your feet cannot.'
    : 'A fire, a seat, and a quiet minute. The road will still be there when you rise.';
  say([teddy(intro)], () => {
    say([teddy('What will you do?')], () => {});
    const opts = [];
    if (!tended.has(e.id)) opts.push({ label: 'Tend the fire', fn: () => tendFire(e) });
    if (S.fish === 1) opts.push({ label: 'Cook the fish', fn: () => cookFish(e) });
    if (S.cookedAt === e.id) opts.push({ label: 'Eat the cooked fish', fn: () => eatCookedFish() });
    if (skyAvailable(e)) opts.push({ label: 'Watch the sky', fn: () => watchSky(e) });
    opts.push({ label: 'Rest here', fn: () => doRest(e) });
    opts.push({ label: 'Break bread in fellowship (have ' + S.bread + ')', fn: () => { dlgAdvanceForce(); fellowshipEat(); } });
    const q = S.quest;
    if (questCompleted(q)) opts.push({ label: 'Hear ' + CHAPTERS[q].title + ' again', fn: () => { dlgAdvanceForce(); openChapter(q); } });
    opts.push({ label: 'Rise and go on', fn: () => dlgAdvanceForce() });
    showChoices(opts, null);
  });
}
function doRest(e) {
  dlgAdvanceForce();
  if (e.gully && !S.dawn) {
    if (!S.prayed) {
      say([teddy('You lie down \u2014 but your heart is still racing the road, and sleep will not come. Some parts of the road are walked by standing still. Pray first, traveler. Then rest, and let the morning do what your striving cannot.')]);
      S.pose = 'lie'; S.poseT = 1.6; return;
    }
    S.pose = 'lie'; S.mode = 'resting';
    setTimeout(() => { $('fade').style.opacity = '1'; }, 500);
    setTimeout(() => {
      S.dawn = true; S.dusk = false; S.pose = null; S.mode = 'play';
      $('fade').style.opacity = '0';
      say([teddy('Morning. While you rested, shepherds from the field dragged planks across the gully for their flocks \u2014 the way is open. You did not force it. You waited, and it was given. That is also walking, traveler.')],
        () => setObjective('Cross the gully and walk into Bethlehem.'));
    }, 2400);
    return;
  }
  if (e.camp && !S.mk.waited) {
    if (!S.prayed) {
      say([teddy('You lie down at the wilderness edge \u2014 but waiting without prayer is only fretting with your eyes closed. Pray first, traveler. Then rest, and let the days pass over you the way they passed over him.')]);
      S.pose = 'lie'; S.poseT = 1.6; return;
    }
    // the waiting beat: days pass in dawn cycles; then the word comes down the road
    S.pose = 'lie'; S.mode = 'resting';
    setTimeout(() => { $('fade').style.opacity = '1'; }, 500);
    setTimeout(() => { $('fade').style.opacity = '0'; toast('A day passes\u2026'); }, 1500);
    setTimeout(() => { $('fade').style.opacity = '1'; }, 2300);
    setTimeout(() => {
      $('fade').style.opacity = '0'; S.pose = null; S.mode = 'play'; S.mk.waited = true; persist();
      say([
        speech('A traveler from the north', 'Word from Galilee, friends: John is taken into custody. And Jesus has come into Galilee, preaching the Good News of God\u2019s Kingdom. The whole country is stirring.'),
        scripture('Jesus, preaching in Galilee', TM.m1_15_spoken, 'Mark 1:15'),
        teddy('There it is, traveler \u2014 the word came to you because you waited for it, in the place where waiting was the road. The north path is open now. Galilee, and the sea, and a shore full of fishermen.'),
      ], () => setObjective('Walk north to Galilee.'));
    }, 3400);
    return;
  }
  S.pose = 'lie'; S.mode = 'resting';
  setTimeout(() => { $('fade').style.opacity = '1'; }, 400);
  setTimeout(() => {
    S.pose = null; S.mode = 'play'; $('fade').style.opacity = '0';
    if (e.square && S.completed && !S.recallDone) closingFire();
    else if (S.mk.completed && !S.markRecallDone && (e.town || e.map === 'markroad' || e.camp)) closingFireMark();
    else toast('You rise rested. The road is glad to see you.');
  }, 2000);
}

/* ---------------- the Road Remembers (gentle recall at the closing fire) ---------------- */
const QUIZ = [
  { q: 'The decree sent Joseph to be enrolled in David\u2019s city. What is that city called?', a: ['Bethlehem', 'Nazareth', 'Jerusalem'], right: 0 },
  { q: 'Because there was no room for them in the inn, where was the baby laid?', a: ['In a feeding trough', 'In a cradle of cedar', 'In the inn\u2019s best room'], right: 0 },
  { q: 'The angel said: \u201CFor there is born to you today, in David\u2019s city, a Savior\u2026\u201D \u2014 who is He?', a: ['Christ the Lord', 'A prophet of Galilee', 'A king of Rome'], right: 0 },
];
const QUIZ_MARK = [
  { q: 'John baptized in the Jordan, preaching repentance. What was he clothed with?', a: ['Camel\u2019s hair, and a leather belt', 'Fine linen, white and clean', 'A soldier\u2019s cloak'], right: 0 },
  { q: 'As Jesus came up from the water, a voice came from the sky. What did it say?', a: ['\u201CYou are my beloved Son, in whom I am well pleased.\u201D', '\u201CGo, and tell no one yet.\u201D', '\u201CThe Kingdom is far from here.\u201D'], right: 0 },
  { q: 'Simon and Andrew were doing what, by the sea, when Jesus called them?', a: ['Casting a net into the sea', 'Mending sails in the market', 'Sleeping beside their boat'], right: 0 },
];
function closingFire() {
  say([teddy('Sit a while, traveler. The road remembers what it taught \u2014 let me ask you gently, the way a grandfather asks. Wrong answers cost nothing here; the chapter is simply offered again.')], () => quizStep(0, QUIZ, 'luke2'));
}
function closingFireMark() {
  say([teddy('Sit a while, traveler. Mark\u2019s road is a fast road, but its lessons are worth sitting with. Let me ask you gently \u2014 wrong answers cost nothing here; the chapter is simply offered again.')], () => quizStep(0, QUIZ_MARK, 'mark1'));
}
function quizStep(i, quiz, q) {
  if (i >= quiz.length) {
    if (q === 'luke2') { S.recallDone = true; persist(); say([teddy('That is the whole of it. You came seeking \u2014 but remember how this story started: He sought you first. Rest now. The map keeps the light, and so will we.')], () => showEnd('luke2')); }
    else { S.markRecallDone = true; persist(); say([teddy('That is the whole of it. The beginning of the Good News \u2014 and you heard it the way the crowd heard it: standing still, in the open air, with your own two feet on the road. Rest now.')], () => showEnd('mark1')); }
    return;
  }
  const item = quiz[i];
  say([teddy(item.q)], () => {
    say([teddy('Take your time.')], () => {});
    showChoices(item.a.map((label, ai) => ({ label, fn: () => {
      dlgAdvanceForce();
      if (ai === item.right) { toast('Yes \u2014 just as it was told.'); quizStep(i + 1, quiz, q); }
      else say([teddy('Not quite \u2014 and no shame in it. The road offers the chapter again; hear it, and come back to the fire.')], () => openChapter(q));
    } })), null);
  });
}
function showEnd(q) {
  $('toast').className = '';
  if (q === 'mark1') {
    $('end-title').textContent = 'Quest Complete \u2014 The Beginning by the Jordan';
    $('end-text').textContent = 'Capernaum is lit on the roads frame, and Mark 1 rests in your scroll case. You stood in the crowd at the river, waited at the wilderness edge, and heard the Kingdom announced \u2014 a witness, beginning to end. The Mark road goes on from here.';
  } else {
    $('end-title').textContent = 'Quest Complete \u2014 The Road to Bethlehem';
    $('end-text').textContent = 'Bethlehem is lit on the map, and Luke 2 rests in your scroll case. The road goes on from here \u2014 but for today, traveler, you may simply walk it and be glad.';
  }
  S.mode = 'end'; $('end').className = 'overlay show';
}
$('end-walk').onclick = () => { $('end').className = 'overlay'; S.mode = 'play'; };
$('end-map').onclick = () => { $('end').className = 'overlay'; openRoads(false); };
$('end-journal').onclick = () => { $('end').className = 'overlay'; openMenu(); };

/* ---------------- Road Joys: nine verbs for the waiting ----------------
   Crowned plan (ROAD-JOYS-PLAN.md, Nov 30, 2026). Every verb below obeys
   the fences: no joy advances the story, none is won, scored, or tallied,
   and none writes to any quest flag or stillness gate (prayed, dawn,
   waited). Joys run only in play mode. */
function plip(freq, vol, dur) {
  if (!AC || S.soundOff) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.55), t + (dur || 0.09));
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.09));
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + (dur || 0.09) + 0.05);
  } catch (e) { /* quiet is fine */ }
}

/* 1. GREET — the context action beside unnamed folk, once their own
   written talk is spent. Plain road speech, rotating, never the same
   exchange twice in a row. Named and story figures are untouched. */
const GREET_LINES = [
  ['Peace to you.', 'And to you, friend. The road is kind today.'],
  ['Peace to you, friend.', 'Peace. Mind the sun on the long stretch \u2014 and stop at the fires when you can.'],
  ['The Lord watch your road.', 'And yours, friend. We are all of us expected somewhere.'],
  ['Peace to you.', 'Peace to you. It is a good day for walking \u2014 and a better one for arriving.'],
];
function greet(e) {
  S.pose = 'wave'; S.poseT = 1.0;
  const pair = GREET_LINES[S._greetRot % GREET_LINES.length]; S._greetRot++;
  say([speech('You', pair[0]), speech(e.name, pair[1])]);
}

/* 4. SKIP STONES — facing the water at a waterline. The rings are the
   whole event; no count of skips is kept or shown anywhere. */
function facingWaterTile() {
  const [fx2, fy2] = facingTile(); const t = tileAt(S.map, fx2, fy2);
  if (S.map === 'galilee' && (t === 'g' || t === 'H' || t === 'h')) return true;
  if (S.map === 'jordan' && (t === 'Y' || t === 'q')) return true;
  return false;
}
function skipStones() {
  const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[S.dir];
  S.pose = 'cast'; S.poseT = 0.7;
  fx.push({ type: 'stone', map: S.map, x: (S.px + 10) / TILE + d[0] * 0.4, y: (S.py + 10) / TILE + d[1] * 0.4, dx: d[0], dy: d[1], t: 0, skips: 2 + Math.floor(Math.random() * 3), next: 1 });
  plip(640, 0.04);
}
function waterAction() { if (facingWaterTile()) skipStones(); }

/* 6+8. MEND & HAUL, and COOK's first link — the shared fish. Hauling is
   hold-driven in update(); a tap on the nets only speaks the hint, so the
   press that begins a hold never opens a dialogue over it. */
function netsTap() {
  if (!S.mk.callsSeen) toast('The fishermen\u2019s nets. Hold the action to haul with them, hand over hand.');
  else toast('The nets hang where they were left. Hold the action to haul a while, if you like.');
}
function receiveFish() {
  S.fish = 1; statusLine();
  say([
    speech('James', 'You hauled with us, friend, and asked for nothing. Take this fish \u2014 it is yours.'),
    speech('James', 'Cook it at a fire, and eat it sitting down, and think of the shore. That is what fires are for.'),
    teddy('A fish for the fire. Received, never gathered \u2014 the same law as the bread, in a plainer coat.'),
  ]);
}

/* 3. HELP CARRY — the plan's one NPC who walks. He follows the Traveler's
   own trail at a respectful distance, never steps onto a mat or an exit,
   and stops when the Traveler stops. Nothing is rewarded or recorded. */
function startCarry(e) {
  S.carry = e.id; e.cstate = 'following'; S._trail = [];
  toast('You shoulder his bundle. Walk \u2014 he will keep pace behind you.');
}
function completeCarry(e) {
  S.carry = null; e.cstate = 'returning'; S._carryDone[e.id] = true;
  say([
    speech(e.name, 'Here my road turns off. You carried what I could not, and asked nothing for it. The Lord repay you, friend \u2014 I cannot.'),
    teddy('Bread is not the only thing on this road that is for sharing. Shoulders are, too.'),
  ]);
}
function releaseCarrierHome() {
  if (!S.carry) return;
  const c = ENTITIES.find(e => e.id === S.carry);
  if (c) { c.x = c.home[0]; c.y = c.home[1]; c.cstate = S._carryDone[c.id] ? 'done' : 'waiting'; }
  S.carry = null;
}
function carrierTalk(e) {
  if (e.cstate === 'following') { say([speech(e.name, 'I am right behind you, friend. You carry it kindly.')]); return; }
  if (S._carryDone[e.id]) { greet(e); return; }
  say([speech(e.name, 'Friend \u2014 this bundle is heavier than my years. Would you shoulder it a stretch of the road? Only to where my road turns off, just ahead.')], () => {
    say([speech(e.name, 'Well?')], () => {});
    showChoices([
      { label: 'Shoulder his bundle', fn: () => { dlgAdvanceForce(); startCarry(e); } },
      { label: 'Walk on', fn: () => dlgAdvanceForce() },
    ], null);
  });
}
function carrierStep(e, tx, ty, dt, speed) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d < 0.06) return true;
  const step = Math.min(d, speed * dt / TILE);
  const nx = e.x + dx / d * step, ny = e.y + dy / d * step;
  const ntx = Math.floor(nx + 0.5), nty = Math.floor(ny + 0.5);
  if (solidAt(e.map, ntx, nty)) return false;
  if (DOORMATS.some(m => m.map === e.map && m.x === ntx && m.y === nty)) return false;
  if (EXITS.some(x => x.map === e.map && inRect(ntx, nty, x))) return false;
  if (ntx === Math.floor((S.px + 10) / TILE) && nty === Math.floor((S.py + 10) / TILE)) return false;
  e.x = nx; e.y = ny; return false;
}
function updateCarriers(dt) {
  for (const e of ENTITIES) {
    if (!e.carrier || e.map !== S.map) continue;
    if (e.cstate === 'following' && S.carry === e.id) {
      const pcx = (S.px + 10) / TILE, pcy = (S.py + 10) / TILE;
      const last = S._trail[S._trail.length - 1];
      if (!last || Math.hypot(pcx - last[0], pcy - last[1]) > 0.25) { S._trail.push([pcx, pcy]); if (S._trail.length > 60) S._trail.shift(); }
      // his place: about a tile and a half back along the Traveler's trail
      let acc = 0, tgt = null;
      for (let i = S._trail.length - 1; i > 0; i--) {
        acc += Math.hypot(S._trail[i][0] - S._trail[i - 1][0], S._trail[i][1] - S._trail[i - 1][1]);
        if (acc >= 1.5) { tgt = S._trail[i - 1]; break; }
      }
      if (tgt) carrierStep(e, tgt[0] - 0.5, tgt[1] - 0.5, dt, 168);
      const dd = Math.hypot(pcx - (e.dest[0] + 0.5), pcy - (e.dest[1] + 0.5));
      const fromHome = Math.hypot(pcx - (e.home[0] + 0.5), pcy - (e.home[1] + 0.5));
      // arrival counts only once the pair has truly left the meeting place —
      // a turning-off two steps from where he stood is not a carried stretch
      if (dd < 1.5 && fromHome > 2.0 && Math.hypot(e.x + 0.5 - pcx, e.y + 0.5 - pcy) < 3.2) completeCarry(e);
    } else if (e.cstate === 'returning') {
      if (carrierStep(e, e.home[0], e.home[1], dt, 168)) { e.x = e.home[0]; e.y = e.home[1]; e.cstate = 'done'; }
    }
  }
}

/* 7. TEND THE FIRE — a menu verb at every fire. It sets no flag any gate
   reads; a tended fire is only gladder, and Rest is unchanged by it. */
function tendFire(e) {
  dlgAdvanceForce();
  const dx = e.x - Math.floor((S.px + 10) / TILE), dy = e.y - Math.floor((S.py + 10) / TILE);
  if (Math.abs(dx) > Math.abs(dy)) S.dir = dx > 0 ? 'right' : 'left'; else if (dy) S.dir = dy > 0 ? 'down' : 'up';
  S.pose = 'kneel'; S.poseT = 2.4; tended.add(e.id);
  for (let i = 0; i < 6; i++) fx.push({ type: 'spark', map: S.map, x: e.x + 0.5 + (Math.random() - 0.5) * 0.5, y: e.y + 0.6, t: Math.random() * 0.4 });
  say([teddy('Cold hands, warm fire, a road that waits without hurrying you. Some mercies are small and entirely enough.')]);
}

/* 8. COOK — links two and three: cook at a fire, eat at the same fire.
   The fish was received at the nets (receiveFish); there is no hunger
   anywhere for any of this to answer. */
function cookFish(e) {
  dlgAdvanceForce();
  if (S.fish !== 1) return;
  S.fish = 0; statusLine();
  const dx = e.x - Math.floor((S.px + 10) / TILE), dy = e.y - Math.floor((S.py + 10) / TILE);
  if (Math.abs(dx) > Math.abs(dy)) S.dir = dx > 0 ? 'right' : 'left'; else if (dy) S.dir = dy > 0 ? 'down' : 'up';
  S.pose = 'kneel'; S.poseT = 2.6;
  S.cooking = { id: e.id, map: e.map, t: 0 };
  toast('The fish goes over the coals\u2026');
}
function finishCook() {
  const id = S.cooking.id; S.cooking = null; S.cookedAt = id;
  say([teddy('Bread and fish over coals, eaten sitting down. The road has fed better men than us in exactly this way.')], () => {
    say([teddy('Eat while it is warm?')], () => {});
    showChoices([
      { label: 'Eat it here, sitting down', fn: () => eatCookedFish() },
      { label: 'Not yet', fn: () => dlgAdvanceForce() },
    ], null);
  });
}
function eatCookedFish() {
  dlgAdvanceForce();
  if (!S.cookedAt) return;
  S.cookedAt = null; S.pose = 'sit'; S.poseT = 2.2;
  toast('You eat the fish where it was cooked \u2014 sitting down, in fellowship, in no hurry at all.');
}

/* 9. WATCH THE SKY — at fires under a dark sky. Watching is NOT rest: it
   sets neither prayed nor dawn nor waited, and the player who watches
   must still pray and rest, exactly as before. */
function skyAvailable(e) {
  if (!e.sky) return false;
  if (e.id === 'fire-gully') return S.dusk && !S.dawn;
  if (e.id === 'fire-camp') return !S.mk.waited;
  if (e.id === 'fire-town') return S.mk.dusk;
  return true; // the shepherds' field fire: night by the story
}
const SKY_STARS = [];
for (let i = 0; i < 190; i++) SKY_STARS.push({ x: (i * 137.5) % 480, y: (i * 89.3) % 330, r: 0.6 + ((i * 7) % 10) / 6, ph: i * 1.7 });
function watchSky(e) {
  dlgAdvanceForce();
  S.mode = 'sky'; S._skyField = e.id === 'fire-field';
  $('sky-verse').textContent = '\u201C' + T.psalm19_1 + '\u201D';
  $('sky').className = 'overlay show';
}
function closeSky() { $('sky').className = 'overlay'; if (S.mode === 'sky') S.mode = 'play'; }
function drawSky() {
  const c = $('skycanvas'); if (!c) return;
  const g = c.getContext('2d');
  g.fillStyle = '#05060f'; g.fillRect(0, 0, c.width, c.height);
  for (const s of SKY_STARS) {
    const a = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(S.time * 1.6 + s.ph));
    g.fillStyle = 'rgba(235,240,255,' + a.toFixed(2) + ')';
    g.fillRect(s.x, s.y, s.r, s.r);
  }
  if (S._skyField) { // the field fire's sky carries the star's own motif
    const sx = 392, sy = 58, pulse = 0.75 + 0.25 * Math.sin(S.time * 1.4);
    const gr = g.createRadialGradient(sx, sy, 2, sx, sy, 44);
    gr.addColorStop(0, 'rgba(255,233,176,' + (0.85 * pulse).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,233,176,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, 44, 0, 7); g.fill();
    g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(sx, sy, 3.4, 0, 7); g.fill();
  }
  g.fillStyle = 'rgba(10,10,24,0.9)'; g.fillRect(0, c.height - 26, c.width, 26);
}

/* 2. SING — a hold, not a tap. The hum rides the real bed (the music
   section stills the techno layer and dips the bed while it lasts), and
   a psalm line rests at the top of the screen. Singing changes nothing,
   unlocks nothing, and is recorded nowhere. */
const HUM_NOTES = [329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 261.63, 293.66]; // E4 G4 A4 G4 E4 D4 C4 D4 — C major, the bed's measured key
let humOsc = null, humGain = null;
function startSing() {
  S.sing.on = true; S.sing.step = 0; S.sing.stepT = 0; S.sing.lineT = 0;
  const L = (T.psalmLines || [])[S.sing.lineI % (T.psalmLines || [1]).length];
  if (L) { $('singline-text').textContent = '\u201C' + L.text + '\u201D'; $('singline-ref').textContent = L.ref; }
  $('singline').className = 'show';
  if (AC && !humOsc) {
    try {
      humOsc = AC.createOscillator(); humGain = AC.createGain();
      humOsc.type = 'square'; humGain.gain.value = 0;
      humOsc.connect(humGain); humGain.connect(AC.destination); humOsc.start();
    } catch (e) { humOsc = null; }
  }
}
function stopSing() {
  S.sing.on = false; $('singline').className = '';
  if (humOsc) { try { humGain.gain.setTargetAtTime(0, AC.currentTime, 0.08); const o = humOsc; setTimeout(() => { try { o.stop(); } catch (e) {} }, 350); } catch (e) {} humOsc = null; }
}
function singTick(dt) {
  if (!S.sing.on) return;
  S.sing.stepT -= dt; S.sing.lineT += dt;
  if (S.sing.stepT <= 0) {
    S.sing.stepT += BED_BEAT;
    if (humOsc && AC) {
      const t = AC.currentTime;
      humOsc.frequency.setValueAtTime(HUM_NOTES[S.sing.step % HUM_NOTES.length], t);
      humGain.gain.cancelScheduledValues(t);
      humGain.gain.setTargetAtTime(S.soundOff ? 0 : 0.038, t, 0.04);
      humGain.gain.setTargetAtTime(0.012, t + BED_BEAT * 0.55, 0.12);
    }
    S.sing.step++;
  }
  if (S.sing.lineT > 9) {
    S.sing.lineT = 0; S.sing.lineI++;
    const L = (T.psalmLines || [])[S.sing.lineI % (T.psalmLines || [1]).length];
    if (L) { $('singline-text').textContent = '\u201C' + L.text + '\u201D'; $('singline-ref').textContent = L.ref; }
  }
}
function fxTick(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const p = fx[i];
    if (p.type === 'stone') {
      p.t += dt;
      const dist = p.t * 2.3;
      if (dist >= p.next * 0.85) {
        fx.push({ type: 'ring', map: p.map, x: p.x + p.dx * p.next * 0.85, y: p.y + p.dy * p.next * 0.85, t: 0 });
        plip(540 - p.next * 50, 0.035);
        p.next++;
        if (p.next > p.skips) fx.splice(i, 1);
      }
    } else if (p.type === 'ring') { p.t += dt * 1.15; if (p.t > 1) fx.splice(i, 1); }
    else if (p.type === 'spark') { p.t += dt * 0.75; if (p.t > 1) fx.splice(i, 1); }
  }
}

/* ---------------- interactions ---------------- */
function facingTile() {
  const cx = Math.floor((S.px + 10) / TILE), cy = Math.floor((S.py + 10) / TILE);
  const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[S.dir];
  return [cx + d[0], cy + d[1]];
}
function interact() {
  if (S.mode === 'glory') { skipGlory(); return; }
  if (S.mode === 'dialogue') { if (dlg && dlg.choice) { chooseOption(dlg.choice.sel); return; } dlgAdvance(); return; }
  if (S.mode === 'prayer') { if (prayerT > 1.2) endPrayer(); return; }
  if (S.mode === 'sky') { closeSky(); return; }
  if (S.mode !== 'play') return;
  const [fx, fy] = facingTile();
  const mv = movableAt(fx, fy);
  if (mv) { tryPush(mv); return; }   // CLEAR THE WAY: a loose thing in the path is pushed, not talked to
  const e = entityAt(fx, fy) || entityAt(Math.floor((S.px + 10) / TILE), Math.floor((S.py + 10) / TILE));
  if (!e) { waterAction(); return; }
  if (e.carrier) { carrierTalk(e); return; }
  if (e.id === 'nets') { netsTap(); return; }
  if (e.kind === 'prop' && e.id === 'bread') {
    if (S.bread >= BUNDLE_CAP) { toast('The bundle is full \u2014 bread is for sharing, not for storing up.'); return; }
    S.gotBread = true; S.bread++; statusLine(); toast('You take the loaf. Bread bundle \u00D7 ' + S.bread + '.'); return;
  }
  if (e.kind === 'prop' && e.fire) { restAtFire(e); return; }
  if (e.id === 'trough') { stableVisit(); return; }
  if (e.id === 'innkeeper') { innkeeperTalk(); return; }
  if (e.id === 'trav1') { if (!S.metTrav) traveler1Talk(); else greet(e); return; }
  if (e.id === 'trav2') { if (!S._t2) { S._t2 = true; traveler2Talk(); } else greet(e); return; }
  if (e.id === 'mary' || e.id === 'joseph') { if (!S.metMJ) maryJosephScene(); return; }
  if (e.id === 'mary-b' || e.id === 'joseph-b') { stableVisit(); return; }
  if (e.id === 'shep1' || e.id === 'shep2') { if (!S._sh) { S._sh = true; shepherdTalk(); } else greet(e); return; }
  if (e.id === 'shep1s' || e.id === 'shep2s') { shepherdStableTalk(); return; }
  if (e.id === 'lamp-stable') { say([teddy('A clay oil lamp, burning low in the stable. Small light, faithfully kept \u2014 the way most light in this world is.')]); return; }
  // the Mark road
  if (e.id === 'host') { hostReceive(); return; }
  if (e.id === 'hungry') { hungryTalk(); return; }
  if (e.id === 'pilgrim-m-rd' || e.id === 'pilgrim-w-rd') { if (!S._pg) { S._pg = true; pilgrimTalk(); } else greet(e); return; }
  if (e.id === 'crowd-j1' || e.id === 'crowd-j2' || e.id === 'crowd-j3' || e.id === 'crowd-j4') { if (!S._cj) { S._cj = true; crowdTalk(); } else greet(e); return; }
  if (e.id === 'john') { johnTalk(); return; }
  if (e.id === 'simon' || e.id === 'andrew' || e.id === 'james' || e.id === 'johnz') { fishermanTalk(e.name); return; }
  if (e.id === 'crowd-e1' || e.id === 'crowd-e2' || e.id === 'crowd-e3') { if (!S._ce) { S._ce = true; crowdEveningTalk(); } else greet(e); return; }
  if (e.id === 'leper') { leperScene(); return; }
}

/* ---------------- music: the app's real bed, with a light techno layer ----
   Crowned plan §3 (Nov 30, 2026). The bed is the house bed itself —
   music-bed.mp3, the master's own bytes (md5 30e6934d\u2026, verified at
   build time), played untouched and looped; no remixed file exists or is
   ever made. The techno is a live WebAudio layer under it. Tempo and key
   were MEASURED from the file at build time (ROAD-JOYS-BUILD-REPORT.md):
   79 BPM — the onset comb-fit stands alone at 79.0, the flux periodicity
   is 1.316 Hz, and the swell phrase is 12 beats (9.11 s); key C major —
   Krumhansl correlation 0.88 against 0.65 for the runner-up, the chroma
   led by C and G. So the layer's grid is 79 BPM anchored to the bed
   element's own clock, and its sparse arpeggio speaks only C-major notes.
   Three-state mix, computed per frame in mixTick: full / ducked under
   words / stilled (prayer, and the signature moments, where the layer is
   zero and the standalone signature clip stands alone). The Sound toggle
   silences bed + layer together; it never touches the chapter audio.
   The Pulse toggle (Jason's refinement) governs the layer alone: off,
   the bed plays pure and untouched, exactly as mastered. */
const BED_BPM = 79, BED_BEAT = 60 / BED_BPM;
let AC = null, layerGain = null, noiseBuf = null, bedWanted = false, layerBeat = -1;
const bedEl = $('bed');
bedEl.src = CFG.musicBedUrl || (A + 'music-bed.mp3');
bedEl.loop = true;
function startMusic() {
  bedWanted = true;
  if (!S.soundOff) { bedEl.volume = 0.1; bedEl.play().catch(() => {}); }
  if (AC) { AC.resume && AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    layerGain = AC.createGain(); layerGain.gain.value = 0; layerGain.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.1), AC.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    setInterval(layerSchedule, 110);
  } catch (e) { /* no WebAudio: the bed alone, which is the house sound anyway */ }
}
function envGain(g, t, peak, dur) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function kick(t) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.10); envGain(g, t, 0.5, 0.15); o.connect(g); g.connect(layerGain); o.start(t); o.stop(t + 0.22); }
function hat(t) { const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500; const g = AC.createGain(); envGain(g, t, 0.10, 0.05); s.connect(f); f.connect(g); g.connect(layerGain); s.start(t); s.stop(t + 0.09); }
function subPulse(t, idx) { if (idx % 4 !== 0) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = 65.41; envGain(g, t, 0.34, 0.42); o.connect(g); g.connect(layerGain); o.start(t); o.stop(t + 0.5); }
const ARP_NOTES = [261.63, 329.63, 392.00, 493.88, 587.33]; // C4 E4 G4 B4 D5 — the measured key, nothing else
function arpNote(t, idx) { if (idx % 8 !== 6) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = ARP_NOTES[Math.floor(idx / 8) % ARP_NOTES.length]; envGain(g, t, 0.085, 0.5); o.connect(g); g.connect(layerGain); o.start(t); o.stop(t + 0.6); }
function layerSchedule() {
  if (!AC || !layerGain || !bedWanted || bedEl.paused) return;
  const base = Math.floor(bedEl.currentTime / BED_BEAT);
  if (base < layerBeat - 4) layerBeat = base - 1;   // the bed looped; re-anchor
  const ahead = AC.currentTime + 0.3;
  for (let k = 0; k < 8; k++) {
    const idx = base + k;
    if (idx <= layerBeat) continue;
    const when = AC.currentTime + (idx * BED_BEAT - bedEl.currentTime);
    if (when > ahead) break;
    layerBeat = idx;
    if (when < AC.currentTime - 0.05) continue;
    kick(when); subPulse(when, idx); hat(when + BED_BEAT / 2); arpNote(when, idx);
  }
}
function mixTick(dt) {
  if (!bedWanted) return;
  let bedT = 0.9, layT = 0.3;
  if (S.soundOff) { bedT = 0; layT = 0; }
  else if (S.mode === 'glory') { bedT = glory ? glory.mixBed : 0.3; layT = 0; }   // the techno layer falls away for the whole scene; the bed carries it
  else if (S.time < S.sigUntil || S.mode === 'prayer') { bedT = 0.08; layT = 0; }
  else if (S.sing.on) { bedT = 0.55; layT = 0; }
  else if (S.mode === 'dialogue' || S.mode === 'chapter' || S.mode === 'menu' || S.mode === 'map' || S.mode === 'sky') { bedT = 0.35; layT = 0.08; }
  if (S.pulseOff) layT = 0;   // the Pulse toggle: the listener's own switch — the bed is never touched by it
  if (!bedEl.paused) bedEl.volume += (bedT - bedEl.volume) * Math.min(1, dt * 2.5);
  if (layerGain && AC) layerGain.gain.setTargetAtTime(layT, AC.currentTime, 0.25);
}
function soundLabel() { $('btn-sound').textContent = S.soundOff ? 'Sound: Off' : 'Sound: On'; }
function toggleSound() {
  S.soundOff = !S.soundOff; persist(); soundLabel();
  if (S.soundOff) { bedEl.pause(); if (humOsc && humGain && AC) humGain.gain.setTargetAtTime(0, AC.currentTime, 0.05); }
  else if (bedWanted) bedEl.play().catch(() => {});
  // A glory scene's reading is game sound, not the chapter panel: muting
  // stills it, and the scene carries on by its timers from the same story
  // beat. (The chapter audio is never touched, here or anywhere.)
  if (glory && glory.kind === 'luke' && S.soundOff && glory.audioLive) {
    try { gloryAudio.pause(); } catch (e) {}
    glory.audioLive = false; glory.timerMode = true; glory.fallbackT0 = glory.t - Math.max(0, glory.st);
  }
  toast(S.soundOff ? 'Sound off. The road is quiet.' : 'Sound on.');
}
/* The Pulse toggle (Jason's refinement, Nov 30): the techno layer is the
   listener's choice, its own switch beside Sound. On = bed + layer as
   crowned; off = the pure bed alone, untouched. It is persisted like
   soundOff, and it reaches nothing else — not the bed, not the chapter
   audio, not prayer's stilling, not the signature (the layer is already
   zero in those states; with Pulse off it is simply always zero). */
function pulseLabel() { $('btn-pulse').textContent = S.pulseOff ? 'Pulse: Off' : 'Pulse: On'; }
function togglePulse() {
  S.pulseOff = !S.pulseOff; persist(); pulseLabel();
  toast(S.pulseOff ? 'Pulse off \u2014 the bed alone, as it was made.' : 'Pulse on \u2014 a light beat under the bed.');
}

/* ---------------- input: keyboard + touch + gamepad ---------------- */
const keys = {}, touch = {}, pad = { up: 0, down: 0, left: 0, right: 0, run: 0, act: 0, sing: 0 };
let touchAct = false;
const padPrev = { action: 0, pray: 0, menu: 0 };
addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  keys[e.key.toLowerCase()] = true;
  if (e.repeat) return;
  if (e.key === 'e' || e.key === ' ' || e.key === 'Enter') interact();
  else if (e.key.toLowerCase() === 'p') { if (S.mode === 'play') pray(); }
  else if (e.key.toLowerCase() === 'm') { if (S.mode === 'play') openMenu(); else if (S.mode === 'menu') closeMenu(); }
  else if (e.key === 'Escape') { if (S.mode === 'menu') closeMenu(); else if (S.mode === 'map') $('map-close').onclick(); }
  else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') choiceNav(-1);
  else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') choiceNav(1);
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
cv.addEventListener('pointerdown', () => { if (S.mode === 'dialogue' || S.mode === 'prayer') interact(); });
function bindHold(id, prop) {
  const el = $(id);
  const on = e => { e.preventDefault(); touch[prop] = true; el.classList.add('held'); };
  const off = e => { e.preventDefault(); touch[prop] = false; el.classList.remove('held'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
}
bindHold('tp-up', 'up'); bindHold('tp-down', 'down'); bindHold('tp-left', 'left'); bindHold('tp-right', 'right'); bindHold('tp-run', 'run');
bindHold('tp-sing', 'sing');
$('tp-act').addEventListener('pointerdown', e => { e.preventDefault(); touchAct = true; interact(); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('tp-act').addEventListener(ev, () => { touchAct = false; }));
addEventListener('gamepadconnected', () => toast('Controller connected \u2014 the stick walks, one button talks.'));
function pollPad() {
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null; for (const g of gps) if (g) { gp = g; break; }
  if (!gp) { pad.up = pad.down = pad.left = pad.right = pad.run = pad.act = pad.sing = 0; return; }
  const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  pad.left = b(14) || ax < -0.35; pad.right = b(15) || ax > 0.35; pad.up = b(12) || ay < -0.35; pad.down = b(13) || ay > 0.35;
  pad.run = b(1) || b(5);   // button 2 left the RUN set: it is SING now (plan §5, named there so it never surprises)
  pad.act = b(0); pad.sing = b(2);
  const edge = (now, name, fn) => { if (now && !padPrev[name]) fn(); padPrev[name] = now; };
  edge(b(0), 'action', () => interact());
  edge(b(3), 'pray', () => { if (S.mode === 'play') pray(); });
  edge(b(9), 'menu', () => { if (S.mode === 'play') openMenu(); else if (S.mode === 'menu') closeMenu(); });
}
function inputVec() {
  const x = ((keys['arrowright'] || keys['d'] || touch.right || pad.right) ? 1 : 0) - ((keys['arrowleft'] || keys['a'] || touch.left || pad.left) ? 1 : 0);
  const y = ((keys['arrowdown'] || keys['s'] || touch.down || pad.down) ? 1 : 0) - ((keys['arrowup'] || keys['w'] || touch.up || pad.up) ? 1 : 0);
  const run = !!(keys['shift'] || touch.run || pad.run);
  return { x, y, run };
}
/* Held-state for the two hold verbs (plan §5): the context action held is
   MEND & HAUL's hands; the SING hold is its own input on every platform. */
function actHeldNow() { return !!(keys['e'] || keys[' '] || keys['enter'] || touchAct || pad.act); }
function singHeld() { return !!(keys['h'] || touch.sing || pad.sing); }

/* ---------------- movement, triggers, maps ---------------- */
function gotoMap(name, tx, ty, dir) {
  tended.clear();            // a tended fire stays tended for that visit only
  S.cooking = null; S.cookedAt = null;
  S._pushId = null; S._pushT = 0; S._wedgeT = 0; S._settle = null;
  resetMovables();           // pushed props stand home again on a fresh entry — no seal outlives its walk
  if (S.sing.on) stopSing();
  releaseCarrierHome();      // leaving the road ends the carrying, kindly and silently
  S.map = name; S.px = tx * TILE; S.py = ty * TILE; S.dir = dir;
}
function entSolidAt(tx, ty) {
  // a carrier on the move walks WITH the Traveler — he is never a wall
  return ENTITIES.some(e => e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty && e.kind === 'npc' && !(e.carrier && (e.cstate === 'following' || e.cstate === 'returning')))
    || ENTITIES.some(e => e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty && e.kind === 'prop' && e.id !== 'bread' && e.id !== 'star' && !e.noSolid);
}
function boxHits(nx, ny) {
  const x0 = Math.floor(nx / TILE), x1 = Math.floor((nx + 19) / TILE), y0 = Math.floor(ny / TILE), y1 = Math.floor((ny + 19) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solidAt(S.map, tx, ty) || entSolidAt(tx, ty)) return true;
  return false;
}
function triggers() {
  const tx = Math.floor((S.px + 10) / TILE), ty = Math.floor((S.py + 10) / TILE);
  // exits: walking onto the mat is the whole interaction (Jason's catch)
  for (const ex of EXITS) {
    if (ex.map !== S.map || !inRect(tx, ty, ex)) continue;
    if (ex.if && !ex.if()) {
      if (S.time - S._lockMsgAt > 6) { S._lockMsgAt = S.time; if (ex.locked) ex.locked(); }
      S.py += TILE; // a gentle step back from a road that is not open yet
      return;
    }
    gotoMap(ex.to.map, ex.to.x, ex.to.y, ex.to.dir);
    if (ex.arrive) ex.arrive();
    return;
  }
  // door mats: stepping onto the threshold is the interaction
  let matId = null;
  for (const mt of DOORMATS) {
    if (mt.map === S.map && mt.x === tx && mt.y === ty) { matId = mt.id; if (S._lastMat !== mt.id) { S._lastMat = mt.id; mt.fn(); } break; }
  }
  if (!matId) S._lastMat = null;
  if (S.mode !== 'play') return;
  if (S.map === 'road') {
    if (!S.metMJ && ty >= 4 && ty <= 8 && tx >= 11 && tx <= 18) { maryJosephScene(); return; }
    if (!S.dusk && !S.dawn && ty >= 13) { duskScene(); return; }
  } else if (S.map === 'bethlehem') {
    if (!S.witnessed && tx >= 23) { witnessScene(); return; }
  } else if (S.map === 'jordan') {
    if (!S.mk.bankSeen && tx >= 12 && tx <= 19 && ty >= 4 && ty <= 15) { baptismScene(); return; }
  } else if (S.map === 'galilee') {
    if (!S.mk.callsSeen && tx >= 7 && tx <= 13 && ty >= 5 && ty <= 15) { callsScene(); return; }
    if (S.mk.doorwaySeen && !S.mk.eveningSeen && tx >= 19 && tx <= 25 && ty >= 9 && ty <= 12) { eveningScene(); return; }
    if (S.mk.eveningSeen && !S.mk.leperSeen && tx >= 8 && tx <= 12 && ty >= 14 && ty <= 18) { leperScene(); return; }
  }
}
function haulTarget() {
  const [fx2, fy2] = facingTile();
  const e = entityAt(fx2, fy2) || entityAt(Math.floor((S.px + 10) / TILE), Math.floor((S.py + 10) / TILE));
  return e && e.id === 'nets' ? e : null;
}
function update(dt) {
  if (S.mode !== 'play') return;
  /* THE SQUEEZE-PAST, mid-step: a small settle, not a teleport — the
     feet stay down and the world waits a breath. */
  if (S._settle) {
    const st = S._settle; st.t += dt;
    const k = Math.min(1, st.t / st.dur), sm = k * k * (3 - 2 * k);
    S.px = st.x0 + (st.x1 - st.x0) * sm; S.py = st.y0 + (st.y1 - st.y0) * sm;
    S.moving = false;
    if (k >= 1) { S.px = st.x1; S.py = st.y1; S._settle = null; }
    return;
  }
  /* MEND & HAUL: while the action is held facing the nets, the hands are
     on the rope and the feet stay planted. Releasing rests the work where
     it is — there is no meter, no finished net, no tally. */
  if (actHeldNow() && haulTarget()) {
    if (!S.haul.on) { S.haul.on = true; S.haul.t = 0; S.haul.spoke = false; S.haul.gave = false; }
    S.haul.t += dt; S.pose = 'pull'; S.moving = false;
    if (!S.mk.callsSeen && !S.haul.spoke && S.haul.t >= 1.2) { S.haul.spoke = true; toast('Simon: \u201CHand over hand, friend \u2014 that\u2019s the way.\u201D'); }
    if (!S.mk.callsSeen && !S.haul.gave && S.haul.t >= 3 && S.fish === 0) { S.haul.gave = true; S.haul.on = false; S.pose = null; receiveFish(); }
    return;
  }
  if (S.haul.on) { S.haul.on = false; if (S.pose === 'pull') S.pose = null; }
  /* SING: a hold, anywhere on foot. It never blocks the feet. */
  if (singHeld()) { if (!S.sing.on) startSing(); singTick(dt); }
  else if (S.sing.on) stopSing();
  /* COOK: the fish over the coals takes a few breaths, with soft pops. */
  if (S.cooking) {
    S.cooking.t += dt;
    if (Math.random() < dt * 2.2) plip(150 + Math.random() * 90, 0.02, 0.05);
    if (S.cooking.t >= 2.6) finishCook();
    return;
  }
  updateCarriers(dt);
  /* tended fires breathe sparks now and then */
  if (tended.size) {
    S._sparkT += dt;
    if (S._sparkT > 0.45) {
      S._sparkT = 0;
      for (const e of ENTITIES) if (e.fire && e.map === S.map && tended.has(e.id)) fx.push({ type: 'spark', map: S.map, x: e.x + 0.5 + (Math.random() - 0.5) * 0.5, y: e.y + 0.6, t: 0 });
    }
  }
  const v = inputVec();
  S.moving = !!(v.x || v.y);
  if (v.x) S.dir = v.x < 0 ? 'left' : 'right'; else if (v.y) S.dir = v.y < 0 ? 'up' : 'down';
  const wad = wading();
  const sp = wad ? 132 * 0.55 : (v.run ? 245 : 132);   // WADE: slower steps, and running is ignored in the water
  S.runHeld = v.run && S.moving && !wad;
  if (S.moving) {
    const len = Math.hypot(v.x, v.y) || 1;
    const dx = v.x / len * sp * dt, dy = v.y / len * sp * dt;
    const ox = S.px, oy = S.py;
    if (!boxHits(S.px + dx, S.py)) S.px += dx;
    if (!boxHits(S.px, S.py + dy)) S.py += dy;
    S.px = Math.max(0, Math.min(MW * TILE - 20, S.px)); S.py = Math.max(0, Math.min(MH * TILE - 20, S.py));
    S.animT += dt * (v.run && !wad ? 1.9 : 1);
    if (wad) { S._ripT += dt; if (S._ripT > 0.3) { S._ripT = 0; fx.push({ type: 'ring', map: S.map, x: (S.px + 10) / TILE, y: (S.py + 20) / TILE, t: 0 }); if (Math.random() < 0.5) plip(280, 0.015, 0.06); } }
    triggers();
    stuckWork(dt, v, dx, dy, ox, oy);   // PEOPLE YIELD + the squeeze-past keep their own clocks
  } else { S._pushId = null; S._pushT = 0; S._wedgeT = 0; }
}

/* ---------------- rendering ---------------- */
const FR = {
  down: ['walk-down-0', 'walk-down-1', 'walk-down-2', 'walk-down-1'],
  left: ['walk-left-0', 'walk-left-1', 'walk-left-2', 'walk-left-1'],
  right: ['walk-right-0', 'walk-right-1', 'walk-right-2', 'walk-right-1'],
  up: ['walk-up-0', 'walk-up-1', 'walk-up-0', 'walk-up-1'],
  runleft: ['run-left-0', 'run-left-1', 'run-left-2', 'run-left-1'],
  runright: ['run-right-0', 'run-right-1', 'run-right-2', 'run-right-3', 'run-right-4', 'run-right-5'],
};
function travelerFrame() {
  if (S.pose === 'kneel') return img('traveler-kneel.png');
  if (S.pose === 'sit') return img('traveler-sit.png');
  if (S.pose === 'lie') return img('traveler-lie.png');
  if (S.pose === 'wave') return img('traveler-wave-' + (S.dir === 'up' ? 'down' : S.dir) + '.png');
  if (S.pose === 'cast') return img('traveler-cast-' + (S.dir === 'left' ? 'left' : 'right') + '.png');
  if (S.pose === 'pull') { const d = S.dir === 'down' ? 'up' : S.dir; return img('traveler-pull-' + d + '-' + (Math.floor(S.time * 2.2) % 2) + '.png'); }
  if (S.carry && S.moving && (S.dir === 'left' || S.dir === 'right')) return img('traveler-carry-' + S.dir + '-' + (Math.floor(S.animT * 6) % 2) + '.png');
  if (!S.moving) return img('traveler-stand.png');
  const step = Math.floor(S.animT * 6) % 4;
  if (S.runHeld && S.dir === 'left') return img('traveler-' + FR.runleft[Math.floor(S.animT * 8) % 4] + '.png');
  if (S.runHeld && S.dir === 'right') return img('traveler-' + FR.runright[Math.floor(S.animT * 8) % 6] + '.png');
  return img('traveler-' + FR[S.dir][step] + '.png');
}
function drawThresholds() {
  const ptx = Math.floor((S.px + 10) / TILE), pty = Math.floor((S.py + 10) / TILE);
  const rects = [];
  EXITS.filter(r => r.map === S.map).forEach(r => rects.push(r));
  DOORMATS.filter(r => r.map === S.map).forEach(r => rects.push({ x: r.x, y: r.y, w: 1, h: 1, label: r.label }));
  PASSAGES.filter(r => r.map === S.map).forEach(r => rects.push(r));
  const pulse = 0.16 + 0.09 * Math.sin(S.time * 3);
  for (const r of rects) {
    ctx.fillStyle = 'rgba(255,205,100,' + pulse.toFixed(3) + ')';
    ctx.fillRect(r.x * TILE, r.y * TILE, r.w * TILE, r.h * TILE);
    ctx.strokeStyle = 'rgba(255,220,130,0.75)'; ctx.lineWidth = 2;
    ctx.strokeRect(r.x * TILE + 1, r.y * TILE + 1, r.w * TILE - 2, r.h * TILE - 2);
    // the one-line prompt, engine-rendered, when the Traveler is near
    const near = ptx >= r.x - 2 && ptx < r.x + r.w + 2 && pty >= r.y - 2 && pty < r.y + r.h + 2;
    if (near && r.label) {
      ctx.font = '13px Georgia'; const w = ctx.measureText(r.label).width + 16;
      const lx = Math.max(4, Math.min(cv.width - w - 4, (r.x + r.w / 2) * TILE - w / 2));
      const ly = Math.max(4, r.y * TILE - 26);
      ctx.fillStyle = 'rgba(12,10,24,0.85)'; ctx.fillRect(lx, ly, w, 20);
      ctx.strokeStyle = 'rgba(255,220,130,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(lx, ly, w, 20);
      ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center'; ctx.fillText(r.label, lx + w / 2, ly + 14);
    }
  }
}
function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    let ch = MAPS[S.map][y][x];
    if (S.map === 'road' && y === 16 && x >= 11 && x <= 14 && S.dawn) ch = 'K';
    // naturalWidth > 0 is the only safe draw test: a still-loading image has 0,
    // and a BROKEN image (a failed request on a phone connection) is 'complete'
    // yet also 0 — drawing it throws and once froze the whole game on the
    // walk north into Galilee. Skip it this frame; the loader retries it.
    const t = TILES[ch]; if (t) { const tim = img(t[0]); if (tim.naturalWidth > 0) ctx.drawImage(tim, x * TILE, y * TILE, TILE, TILE); }
  }
  drawThresholds();
  const drawables = ENTITIES.filter(e => e.map === S.map && entVisible(e)).map(e => ({ e, y: e.y }));
  drawables.push({ e: null, y: (S.py + 10) / TILE });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) {
    if (!d.e) {
      const f = travelerFrame(); if (f.naturalWidth === 0) continue;
      const w = S.pose === 'lie' ? 56 : 44, h = S.pose === 'lie' ? 30 : 42;
      ctx.drawImage(f, S.px + 10 - w / 2, S.py + 20 - h, w, h);
      // HELP CARRY: on the up/down facings (and standing) the bundle rides
      // drawn over the walk frames; the side facings have their own frames.
      if (S.carry && !(S.moving && (S.dir === 'left' || S.dir === 'right'))) {
        const b = img('prop-mk-bundle.png');
        if (b.naturalWidth > 0) { const bw = 21, bh = bw * b.naturalHeight / b.naturalWidth; ctx.drawImage(b, S.px + 10 - bw / 2 + 7, S.py + 20 - h + 1, bw, bh); }
      }
      continue;
    }
    const e = d.e, im = img(e.img); if (im.naturalWidth === 0) continue;
    if (e.kind === 'npc' || e.kind === 'figure') { const h = e.h, w = h * (im.naturalWidth / im.naturalHeight); ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + 30 - h, w, h); if (e.carrier && e.cstate === 'waiting' && !S._carryDone[e.id]) { const b = img('prop-mk-bundle.png'); if (b.naturalWidth > 0) { const bw = 24, bh = bw * b.naturalHeight / b.naturalWidth; ctx.drawImage(b, e.x * TILE + 26, e.y * TILE + 32 - bh, bw, bh); } } }
    else { let w = e.w, h = w * (im.naturalHeight / im.naturalWidth); if (e.fire) { const p = 1 + (tended.has(e.id) ? 0.13 : 0.05) * Math.sin(S.time * 9 + e.x); w *= p; h *= p; } const xoff = e.id === 'nets' && S.haul.on ? Math.sin(S.time * 26) * 1.6 : 0; if (e.id === 'star') { const bob = 2.5 * Math.sin(S.time * 1.4); ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + bob, w, h); } else ctx.drawImage(im, e.x * TILE + 16 - w / 2 + xoff, e.y * TILE + 30 - h, w, h); }
    // TEND THE FIRE: the stick bundle laid on a tended fire, drawn into it
    if (e.fire && tended.has(e.id)) { const fw2 = img('prop-firewood.png'); if (fw2.naturalWidth > 0) { const ww = 30, wh = ww * fw2.naturalHeight / fw2.naturalWidth; ctx.drawImage(fw2, e.x * TILE + 16 - ww / 2 + 7, e.y * TILE + 31 - wh, ww, wh); } }
  }
  // COOK: the fish on its stick, over the coals, while it cooks
  if (S.cooking && S.cooking.map === S.map) {
    const fe = ENTITIES.find(e => e.id === S.cooking.id);
    const fi = img('prop-fish-stick.png');
    if (fe && fi.naturalWidth > 0) { const fw = 36, fh = fw * fi.naturalHeight / fi.naturalWidth; ctx.drawImage(fi, fe.x * TILE + 16 - fw / 2, fe.y * TILE + 26 - fh, fw, fh); }
  }
  // WADE: the water takes the Traveler's lower legs, and rings his steps
  if (wading()) {
    ctx.strokeStyle = 'rgba(190,220,255,0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(S.px + 10, S.py + 20, 12 + 2 * Math.sin(S.time * 3), 4.2, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(40,80,130,0.22)'; ctx.fillRect(S.px - 1, S.py + 11, 22, 9);
  }
  // joy particles: stone arcs, water rings, fire sparks
  for (const p of fx) {
    if (p.map !== S.map) continue;
    if (p.type === 'ring') {
      ctx.strokeStyle = 'rgba(200,225,255,' + (0.65 * (1 - p.t)).toFixed(2) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(p.x * TILE, p.y * TILE, 3 + p.t * 15, (3 + p.t * 15) * 0.42, 0, 0, 7); ctx.stroke();
    } else if (p.type === 'stone') {
      const dist = p.t * 2.3, sx = (p.x + p.dx * dist) * TILE, sy = (p.y + p.dy * dist) * TILE - Math.abs(Math.sin(p.t * 9)) * 3;
      ctx.fillStyle = '#9a958c'; ctx.beginPath(); ctx.ellipse(sx, sy, 3, 2.2, 0, 0, 7); ctx.fill();
    } else if (p.type === 'spark') {
      ctx.fillStyle = 'rgba(255,190,90,' + (0.85 * (1 - p.t)).toFixed(2) + ')';
      ctx.fillRect(p.x * TILE - 1, p.y * TILE - p.t * 24, 2, 2);
    }
  }
  // light and dark
  if (S.map === 'bethlehem') { ctx.fillStyle = 'rgba(16,14,48,0.16)'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = 'rgba(8,8,36,0.20)'; ctx.fillRect(23 * TILE, 0, 7 * TILE, cv.height); }
  if (S.map === 'road') { S._duskA = S._duskA || 0; const target = (S.dusk && !S.dawn) ? 0.44 : 0; S._duskA += (target - S._duskA) * 0.02; if (S._duskA > 0.01) { ctx.fillStyle = 'rgba(10,10,52,' + S._duskA.toFixed(3) + ')'; ctx.fillRect(0, 0, cv.width, cv.height); } }
  if (S.map === 'galilee') { S._duskG = S._duskG || 0; const target = S.mk.dusk ? 0.38 : 0; S._duskG += (target - S._duskG) * 0.02; if (S._duskG > 0.01) { ctx.fillStyle = 'rgba(10,10,52,' + S._duskG.toFixed(3) + ')'; ctx.fillRect(0, 0, cv.width, cv.height); } }
  if (S.map === 'jordan' && entVisible(ENTITIES.find(e => e.id === 'jesus-jordan'))) { const g = ctx.createRadialGradient(21 * TILE + 16, 10 * TILE + 8, 4, 21 * TILE + 16, 10 * TILE + 8, 110); g.addColorStop(0, 'rgba(255,240,190,0.34)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height); }
  if (S.witnessed && S.map === 'bethlehem') { const g = ctx.createRadialGradient(26 * TILE + 16, 1 * TILE, 4, 26 * TILE + 16, 1 * TILE, 90); g.addColorStop(0, 'rgba(255,230,150,0.30)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
    // the field keeps the light (Glory Pass): a soft afterglow rests over
    // the shepherds' field for the rest of the night — it does not snap back
    const g2 = ctx.createRadialGradient(26 * TILE, 8 * TILE, 10, 26 * TILE, 8 * TILE, 190); g2.addColorStop(0, 'rgba(255,226,160,0.13)'); g2.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = g2; ctx.fillRect(23 * TILE, 0, 7 * TILE, cv.height); }
}

/* ---------------- the Glory Pass: heaven breaks in ----------------
   Jason's staging law (Nov 30, 2026): "The field was dark, and ordinary,
   and quiet — shepherds keeping watch by night over their flock. And
   then the glory of the Lord shone around them… when things like this
   happen it should look and sound like the great event that IT IS."
   His shape: the 80s video-game reveal, named by him as the Double
   Dribble dunk cut-in — the game flows, a whole scene comes in and
   plays, then the game hands the road back with the traveler standing
   where he stood. Grammar: freeze → flash + rays → fanfare (the tada)
   → the revealed thing centered and glowing, held → the world resumes,
   marked by the light. Luke's order at full weight: glory → TERRIBLE
   fear → the angel's reassurance → joy.

   The Luke reading: after the tada, Teddy reads Luke 2:8–14 aloud over
   the scene, sliced from the very file the chapter panel streams — the
   voice-gated luke:2 master on R2. The slice boundaries were MEASURED
   on that served file (build/measure_luke2_slice.py: faster-whisper
   word timestamps aligned to the game's verbatim WEB text; 96.5% of the
   chapter's words aligned). The slice plays on its OWN audio element,
   built for this scene alone: it has no path to chapHeard, and the
   chapter still completes whole — read or heard in full, in the panel —
   exactly as before. 0 new TTS; the voice is the master's own.

   The scenes are pure presentation: they write no quest flag (the two
   story flags — witnessed, bankSeen — are set by the scene functions
   before the cut, as they always were), move no one, and touch no
   stillness gate. */
const GLORY_SLICE = { in: 55.10, out: 108.30 };   // seconds in the served luke-2.mp3: v8's first word − a breath, to v14's last word + its decay
const gloryAudio = new Audio();
gloryAudio.preload = 'auto';
let glory = null;
gloryAudio.addEventListener('playing', () => { if (glory && glory.kind === 'luke' && !glory.timerMode) glory.audioLive = true; });

function startGlory(kind, onDone) {
  if (S.sing.on) stopSing();
  glory = { kind, t: 0, st: -1, phase: 'ordinary', onDone, ended: false,
            audioLive: false, timerMode: false, playTried: false, fallbackT0: 0,
            sliceDone: false, settleT0: 0, mixBed: 0.16, flashA: 0, presence: 0,
            fear: 0, hostA: 0, sparks: [], audio: gloryAudio };
  S.mode = 'glory';
  $('glory').className = 'overlay show';
  if (kind === 'luke' && !S.soundOff) { try { gloryAudio.src = CFG.audioUrl; } catch (e) {} }
}
function endGlory() {
  if (!glory || glory.ended) return;
  glory.ended = true;
  try { gloryAudio.pause(); } catch (e) {}
  $('glory').className = 'overlay';
  const cb = glory.onDone; glory = null;
  S.mode = 'play';
  if (cb) cb();
}
function skipGlory() { if (glory && glory.t > 0.6) endGlory(); }

/* The fanfare — the tada. A bright C-major arpeggio and chord swell,
   synthesized live (no file, no generation); Mark's is rooted deeper,
   a voice out of the sky rather than a shout over a field. */
function fanfare(deep) {
  if (!AC || S.soundOff) return;
  try {
    const t0 = AC.currentTime + 0.02;
    const master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination);
    const notes = deep ? [130.81, 196.00, 261.63, 329.63, 392.00, 523.25] : [261.63, 329.63, 392.00, 523.25, 659.25];
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      const ts = t0 + i * 0.07;
      g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(0.16, ts + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ts + 1.5);
      o.connect(g); g.connect(master); o.start(ts); o.stop(ts + 1.6);
    });
    [523.25, 659.25, 783.99].forEach(f => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 2.5);
    });
  } catch (e) { /* the light still speaks */ }
}
function voiceTone() {
  if (!AC || S.soundOff) return;
  try {
    const t0 = AC.currentTime + 0.02;
    [65.41, 98.00, 130.81].forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const peak = i === 0 ? 0.11 : 0.06;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + 0.9);
      g.gain.setValueAtTime(peak, t0 + 3.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.2);
      o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + 5.3);
    });
  } catch (e) { /* the words still stand */ }
}

/* Luke phases ride the story clock st — seconds of the reading itself
   (audio time − slice in; the timer fallback keeps the same clock). The
   marks are the measured verse boundaries: freeze in the breath before
   "Behold" (v9, st 7.39), reassurance at v10 (15.79), the host appears
   at v13 (39.97) and sings at v14 (47.05), the reading ends at 53.20. */
function lukePhase(gr) {
  if (gr.sliceDone) return 'settle';
  const st = gr.st;
  if (st < 6.70) return 'ordinary';
  if (st < 7.39) return 'freeze';
  if (st < 9.20) return 'reveal';
  if (st < 15.79) return 'fear';
  if (st < 39.97) return 'comfort';
  return 'host';
}
function markPhase(t) {
  if (t < 3.4) return 'ordinary';
  if (t < 10.0) return 'preach';
  if (t < 14.6) return 'descent';
  if (t < 15.3) return 'freeze';
  if (t < 20.3) return 'reveal';
  if (t < 26.3) return 'voice';
  return 'settle';
}
function gloryTick(dt) {
  const gr = glory; if (!gr) return;
  gr.t += dt;
  const prev = gr.phase;
  if (gr.kind === 'luke') {
    if (!gr.audioLive && !gr.timerMode) {
      if (gr.t >= 1.2 && !gr.playTried && !S.soundOff) {
        gr.playTried = true;
        try { gloryAudio.currentTime = GLORY_SLICE.in; const p = gloryAudio.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
      }
      if (gr.t >= 6) { gr.timerMode = true; gr.fallbackT0 = gr.t; }
    }
    if (gr.audioLive && !gr.sliceDone) {
      gr.st = gloryAudio.currentTime - GLORY_SLICE.in;
      if (gloryAudio.currentTime >= GLORY_SLICE.out) { gr.sliceDone = true; try { gloryAudio.pause(); } catch (e) {} }
    } else if (gr.timerMode && !gr.sliceDone) {
      gr.st = gr.t - gr.fallbackT0;
      if (gr.st >= GLORY_SLICE.out - GLORY_SLICE.in) gr.sliceDone = true;
    }
    gr.phase = lukePhase(gr);
    if (gr.phase === 'settle' && !gr.settleT0) gr.settleT0 = gr.t;
    if (gr.phase === 'reveal' && prev !== 'reveal') fanfare(false);
    const st = gr.st;
    gr.flashA = gr.phase === 'reveal' ? Math.max(0, 1 - (st - 7.39) / 1.05) : 0;
    if (gr.sliceDone) { const k = Math.min(1, (gr.t - gr.settleT0) / 3); gr.presence = 1 - 0.15 * k; gr.fear = 0.45 * (1 - k); gr.hostA = 1 - 0.2 * k; }
    else if (st >= 7.39) {
      gr.presence = Math.min(1, (st - 7.39) / 1.2);
      gr.fear = Math.min(1, (st - 7.39) / 1.1);
      if (st >= 15.79 && st < 39.97) gr.fear = 1 - 0.55 * Math.min(1, (st - 15.79) / 4);
      else if (st >= 39.97) { gr.fear = 0.45; gr.hostA = Math.min(1, (st - 39.97) / 2.2); }
    }
    gr.mixBed = { ordinary: 0.16, freeze: 0.08, reveal: 0.95, fear: 0.5, comfort: 0.4, host: 0.62, settle: 0.35 }[gr.phase];
    if (gr.phase === 'settle' && gr.t - gr.settleT0 > 4.6) { endGlory(); return; }
  } else {
    gr.phase = markPhase(gr.t);
    if (gr.phase === 'reveal' && prev !== 'reveal') fanfare(true);
    if (gr.phase === 'voice' && prev !== 'voice') voiceTone();
    gr.flashA = gr.phase === 'reveal' ? Math.max(0, 1 - (gr.t - 15.3) / 1.05) : 0;
    gr.presence = gr.phase === 'reveal' || gr.phase === 'voice' || gr.phase === 'settle' ? 1 : 0;
    gr.mixBed = { ordinary: 0.22, preach: 0.3, descent: 0.42, freeze: 0.08, reveal: 0.95, voice: 0.5, settle: 0.35 }[gr.phase];
    if (gr.t > 30.6) { endGlory(); return; }
  }
  if ((gr.phase === 'reveal' || gr.phase === 'host') && Math.random() < dt * 14) {
    gr.sparks.push({ x: 40 + Math.random() * 400, y: 30 + Math.random() * 200, t: 0, ph: Math.random() * 6.28 });
  }
  for (let i = gr.sparks.length - 1; i >= 0; i--) { gr.sparks[i].t += dt; if (gr.sparks[i].t > 1.6) gr.sparks.splice(i, 1); }
}

/* ---------------- glory rendering (480×360, the scene's own frame) ---------------- */
const gloryCv = $('glorycanvas'), gtx = gloryCv.getContext('2d');
function wrapText(g, text, maxW) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (g.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; }
  if (cur) lines.push(cur);
  return lines;
}
function gloryCaption(g, who, text) {
  const bandH = 76;
  g.fillStyle = 'rgba(5,4,12,0.85)'; g.fillRect(0, 360 - bandH, 480, bandH);
  g.fillStyle = 'rgba(217,164,65,0.8)'; g.fillRect(0, 360 - bandH, 480, 1);
  g.textAlign = 'left'; g.font = '10px Georgia'; g.fillStyle = '#d9a441';
  g.fillText(who.toUpperCase(), 16, 360 - bandH + 16);
  g.font = 'italic 14.5px Georgia';
  let lines = wrapText(g, text, 448);
  if (lines.length > 3) { g.font = 'italic 13px Georgia'; lines = wrapText(g, text, 448); }
  g.fillStyle = '#f7ecd2';
  lines.slice(0, 3).forEach((ln, i) => g.fillText(ln, 16, 360 - bandH + 37 + i * 17));
}
function gImg(g, name, cx, baseY, h) {
  const im = img(name); if (im.naturalWidth === 0) return;
  const w = h * im.naturalWidth / im.naturalHeight;
  g.drawImage(im, cx - w / 2, baseY - h, w, h);
}
/* A figure of light: no portrait exists for the angel, and none is
   invented — the glory itself is the figure: a radiant form, head and
   robe, drawn in light the way the text gives him: shining. */
function lightFigure(g, x, y, h, a) {
  if (a <= 0) return;
  const gr2 = g.createRadialGradient(x, y - h * 0.55, 2, x, y - h * 0.55, h * 0.95);
  gr2.addColorStop(0, 'rgba(255,244,205,' + (0.5 * a).toFixed(2) + ')'); gr2.addColorStop(1, 'rgba(255,244,205,0)');
  g.fillStyle = gr2; g.beginPath(); g.arc(x, y - h * 0.55, h * 0.95, 0, 7); g.fill();
  g.save(); g.globalAlpha = a;
  const grad = g.createLinearGradient(x, y - h, x, y);
  grad.addColorStop(0, '#fffbe8'); grad.addColorStop(1, '#f3d98a');
  g.fillStyle = grad;
  const w = h * 0.34;
  g.beginPath();
  g.moveTo(x - w * 0.30, y - h * 0.84);
  g.quadraticCurveTo(x, y - h * 0.92, x + w * 0.30, y - h * 0.84);
  g.lineTo(x + w * 0.52, y); g.lineTo(x - w * 0.52, y); g.closePath(); g.fill();
  g.beginPath(); g.arc(x, y - h * 0.92, h * 0.075, 0, 7); g.fill();
  g.restore();
}
function lightRays(g, x, y, R, n, a, rot) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = rot + i * (Math.PI * 2 / n);
    g.fillStyle = 'rgba(255,230,160,' + (a * (0.5 + 0.5 * Math.sin(i * 2.7))).toFixed(3) + ')';
    g.beginPath(); g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang - 0.05) * R, y + Math.sin(ang - 0.05) * R);
    g.lineTo(x + Math.cos(ang + 0.05) * R, y + Math.sin(ang + 0.05) * R);
    g.closePath(); g.fill();
  }
  g.restore();
}
function drawSparks(g, gr) {
  for (const s of gr.sparks) {
    const a = Math.sin(Math.min(1, s.t / 1.6) * Math.PI) * (0.5 + 0.5 * Math.sin(gr.t * 7 + s.ph));
    g.fillStyle = 'rgba(255,236,180,' + (0.85 * Math.max(0, a)).toFixed(2) + ')';
    g.fillRect(s.x - 1, s.y - 3, 2, 6); g.fillRect(s.x - 3, s.y - 1, 6, 2);
  }
}
function gloryFade(g, gr) {
  let fade = 0;
  if (gr.t < 1.1) fade = 1 - gr.t / 1.1;
  if (gr.kind === 'luke' && gr.phase === 'settle' && gr.settleT0) fade = Math.max(fade, Math.min(1, Math.max(0, (gr.t - gr.settleT0 - 3.4) / 1.2)));
  if (gr.kind === 'mark') fade = Math.max(fade, Math.min(1, Math.max(0, (gr.t - 29.4) / 1.2)));
  if (fade > 0) { g.fillStyle = 'rgba(0,0,0,' + fade.toFixed(3) + ')'; g.fillRect(0, 0, 480, 360); }
}
function drawGlory() { if (!glory) return; if (glory.kind === 'luke') drawGloryLuke(gtx); else drawGloryMark(gtx); }

function drawGloryLuke(g) {
  const gr = glory, ph = gr.phase, t = gr.t, st = gr.st;
  // the night sky, and the field below it
  const sky = g.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, '#04050d'); sky.addColorStop(1, '#101830');
  g.fillStyle = sky; g.fillRect(0, 0, 480, 232);
  const starA = (ph === 'ordinary' || ph === 'freeze') ? 0.45 : 0.9;
  for (const s of SKY_STARS) {
    if (s.y > 210) continue;
    const a = starA * (0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.6 + s.ph)));
    g.fillStyle = 'rgba(235,240,255,' + a.toFixed(2) + ')';
    g.fillRect(s.x, s.y * 0.62, s.r, s.r);
  }
  // the star, already in their sky that night
  const star = img('prop-star.png');
  if (star.naturalWidth > 0) { const sw = 20; g.drawImage(star, 398 - sw / 2, 30 + 2 * Math.sin(t * 1.4), sw, sw * star.naturalHeight / star.naturalWidth); }
  g.fillStyle = '#070a12';
  g.beginPath(); g.moveTo(0, 216); g.quadraticCurveTo(120, 200, 260, 212); g.quadraticCurveTo(390, 222, 480, 208); g.lineTo(480, 232); g.lineTo(0, 232); g.closePath(); g.fill();
  const gg = g.createLinearGradient(0, 210, 0, 360);
  gg.addColorStop(0, '#0b0e08'); gg.addColorStop(1, '#040503');
  g.fillStyle = gg; g.fillRect(0, 216, 480, 144);
  // the light the glory lays on the ground — and, in the settling, the
  // afterglow that stays (the field does not snap back to plain dark)
  if (gr.presence > 0) {
    const gl2 = g.createRadialGradient(240, 252, 8, 240, 252, 215);
    gl2.addColorStop(0, 'rgba(255,232,170,' + (0.30 * gr.presence).toFixed(2) + ')'); gl2.addColorStop(1, 'rgba(255,232,170,0)');
    g.fillStyle = gl2; g.fillRect(0, 60, 480, 300);
  }
  // sheep: dark shapes at rest, honest and ordinary
  g.fillStyle = '#0d0f14'; g.strokeStyle = 'rgba(180,190,220,0.20)'; g.lineWidth = 1;
  [[86, 312, 1], [128, 326, 0.85], [318, 318, 0.95], [356, 330, 0.8], [238, 330, 0.75]].forEach(([x, y, s]) => {
    g.beginPath(); g.ellipse(x, y, 13 * s, 8 * s, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(x + 12 * s, y - 3 * s, 4.5 * s, 0, 7); g.fill();
  });
  // the shepherds' fire, small in a big dark
  const fim = img('prop-fire.png');
  if (fim.naturalWidth > 0) {
    const fg = g.createRadialGradient(118, 292, 2, 118, 292, 44);
    fg.addColorStop(0, 'rgba(255,170,80,' + (0.20 + 0.04 * Math.sin(t * 9)).toFixed(2) + ')'); fg.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = fg; g.fillRect(70, 244, 96, 96);
    const p = 1 + 0.06 * Math.sin(t * 9), fw = 32 * p, fh = fw * fim.naturalHeight / fim.naturalWidth;
    g.drawImage(fim, 118 - fw / 2, 298 - fh, fw, fh);
  }
  // the shepherds — standing in the ordinary; fallen in the terror;
  // kneeling under the comfort; standing again in the settling
  const f = gr.fear;
  [[150, 296, 86, 'npc-shepherd-1.png', 0], [200, 302, 82, 'npc-shepherd-2.png', 1]].forEach(([x, y, h, name, i]) => {
    const jx = f > 0.7 ? Math.sin(t * 47 + i * 2.4) * 0.9 : 0;
    gImg(g, name, x + jx, y, h * (1 - 0.30 * f));
  });
  // the Traveler, at the field's edge — a witness, in shadow
  gImg(g, 'traveler-stand.png', 34, 292, 78);
  const sh = g.createLinearGradient(0, 0, 110, 0);
  sh.addColorStop(0, 'rgba(2,2,8,0.55)'); sh.addColorStop(1, 'rgba(2,2,8,0)');
  g.fillStyle = sh; g.fillRect(0, 0, 110, 360);
  // the host: rows of light across the sky, appearing with verse 13
  if (gr.hostA > 0) {
    for (let i = 0; i < 14; i++) {
      const hx = 34 + (i * 67) % 412, hy = 128 + (i * 29) % 66, hh = 40 + (i % 3) * 8;
      lightFigure(g, hx, hy, hh, gr.hostA * Math.min(1, Math.max(0, (st - 39.97 - i * 0.12) / 1.5)) * 0.85);
    }
  }
  // the angel, centered and glowing, held
  if (gr.presence > 0) {
    lightRays(g, 240, 128, 150, 9, 0.10 * gr.presence, t * 0.05);
    lightFigure(g, 240, 208, 118, gr.presence);
  }
  drawSparks(g, gr);
  if (gr.flashA > 0) { g.fillStyle = 'rgba(255,246,214,' + (0.92 * gr.flashA).toFixed(3) + ')'; g.fillRect(0, 0, 480, 360); }
  // captions: the words themselves, as Teddy reads them
  if (ph === 'ordinary') { if (st < 0) gloryCaption(g, 'Teddy \u2014 narration', 'The field was dark, and ordinary, and quiet \u2014 shepherds keeping watch by night over their flock.'); else gloryCaption(g, 'Luke 2:8', T.luke2_8); }
  else if (ph === 'reveal' || ph === 'fear') gloryCaption(g, 'Luke 2:9', T.luke2_9);
  else if (ph === 'comfort') {
    if (st < 28.59) gloryCaption(g, 'Luke 2:10 \u2014 the angel of the Lord', T.angel_1);
    else if (st < 32.19) gloryCaption(g, 'Luke 2:11 \u2014 the angel of the Lord', T.angel_2);
    else gloryCaption(g, 'Luke 2:12 \u2014 the angel of the Lord', T.angel_3);
  }
  else if (ph === 'host') { if (st < 47.05) gloryCaption(g, 'Luke 2:13', T.luke2_13); else gloryCaption(g, 'Luke 2:14 \u2014 a multitude of the heavenly army', T.host); }
  gloryFade(g, gr);
}

function drawDove(g, x, y, s, flap, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const gr2 = g.createRadialGradient(x, y, 1, x, y, 26 * s);
  gr2.addColorStop(0, 'rgba(255,250,225,0.55)'); gr2.addColorStop(1, 'rgba(255,250,225,0)');
  g.fillStyle = gr2; g.beginPath(); g.arc(x, y, 26 * s, 0, 7); g.fill();
  g.fillStyle = '#fdf6da';
  for (const d of [-1, 1]) {
    g.save(); g.translate(x - 1.5 * s, y - 1.5 * s); g.rotate(d * (0.55 + flap * 0.5));
    g.beginPath(); g.ellipse(d * 7.5 * s, 0, 8.5 * s, 3 * s, 0, 0, 7); g.fill(); g.restore();
  }
  g.beginPath(); g.ellipse(x, y, 7.5 * s, 4.6 * s, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(x + 7.5 * s, y - 2.4 * s, 2.6 * s, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x - 12.5 * s, y + 3.4 * s); g.lineTo(x - 6.5 * s, y + 3.8 * s); g.closePath(); g.fill();
  g.restore();
}
function drawGloryMark(g) {
  const gr = glory, ph = gr.phase, t = gr.t;
  // morning sky over the river
  const sky = g.createLinearGradient(0, 0, 0, 170);
  sky.addColorStop(0, '#0a1122'); sky.addColorStop(0.55, '#31435f'); sky.addColorStop(1, '#8a6f42');
  g.fillStyle = sky; g.fillRect(0, 0, 480, 172);
  // the heavens, and their parting
  let gw = 6;
  if (ph === 'reveal') gw = 6 + 46 * Math.min(1, (t - 15.3) / 1.6);
  else if (ph === 'voice') gw = 52;
  else if (ph === 'settle') gw = 52 - 36 * Math.min(1, (t - 26.3) / 3.5);
  if (gw > 8) {
    const cg = g.createLinearGradient(0, 0, 0, 120);
    cg.addColorStop(0, 'rgba(255,246,210,0.95)'); cg.addColorStop(1, 'rgba(255,246,210,0)');
    g.fillStyle = cg; g.fillRect(240 - gw / 2, 0, gw, 120);
  }
  g.fillStyle = '#0a0f1e';
  for (const side of [-1, 1]) {
    const cx0 = side < 0 ? 0 : 240 + gw / 2, cw = side < 0 ? 240 - gw / 2 : 240 - gw / 2;
    for (let i = 0; i < 5; i++) {
      const ex = cx0 + (i * 53) % Math.max(1, cw), ey = 12 + (i * 23) % 34;
      g.beginPath(); g.ellipse(ex + 20, ey, 44, 15 + (i % 3) * 4, 0, 0, 7); g.fill();
    }
    g.fillRect(cx0, 0, cw, 26);
  }
  // the shaft of light, once the heavens part
  const shaftA = ph === 'reveal' || ph === 'voice' ? 1 : (ph === 'settle' ? 1 - 0.75 * Math.min(1, (t - 26.3) / 3.5) : 0);
  if (shaftA > 0) {
    const sg = g.createLinearGradient(0, 0, 0, 260);
    sg.addColorStop(0, 'rgba(255,240,200,' + (0.36 * shaftA).toFixed(2) + ')'); sg.addColorStop(1, 'rgba(255,240,200,' + (0.08 * shaftA).toFixed(2) + ')');
    g.fillStyle = sg;
    g.beginPath(); g.moveTo(240 - gw * 0.4, 0); g.lineTo(240 + gw * 0.4, 0); g.lineTo(240 + 58, 252); g.lineTo(240 - 58, 252); g.closePath(); g.fill();
    lightRays(g, 240, 60, 120, 7, 0.07 * shaftA, t * 0.04);
  }
  // far bank and the river
  g.fillStyle = '#0c141f';
  g.beginPath(); g.moveTo(0, 158); g.quadraticCurveTo(130, 142, 270, 154); g.quadraticCurveTo(400, 164, 480, 152); g.lineTo(480, 174); g.lineTo(0, 174); g.closePath(); g.fill();
  const wg = g.createLinearGradient(0, 168, 0, 360);
  wg.addColorStop(0, '#16324a'); wg.addColorStop(1, '#0a1826');
  g.fillStyle = wg; g.fillRect(0, 168, 480, 192);
  g.strokeStyle = 'rgba(170,205,235,0.16)'; g.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const y = 182 + i * 20, off = Math.sin(t * 0.9 + i * 1.7) * 14;
    g.beginPath(); g.moveTo(30 + (i * 47) % 300 + off, y); g.lineTo(86 + (i * 47) % 300 + off, y); g.stroke();
  }
  if (shaftA > 0) { g.fillStyle = 'rgba(255,240,200,' + (0.10 * shaftA).toFixed(2) + ')'; g.beginPath(); g.moveTo(240 - 52, 252); g.lineTo(240 + 52, 252); g.lineTo(240 + 84, 344); g.lineTo(240 - 84, 344); g.closePath(); g.fill(); }
  // Jesus comes down into the water; at the parting, he comes up out of it
  let jx = 296, jy = 250;
  if (ph === 'descent' || ph === 'freeze' || ph === 'reveal' || ph === 'voice' || ph === 'settle') {
    const k = ph === 'descent' ? Math.min(1, (t - 10.0) / 4.2) : 1;
    jx = 296 - 44 * k;
    jy = 250 + 7 * Math.sin(Math.min(1, Math.max(0, (t - 13.6) / 1.7)) * Math.PI) * (ph === 'descent' || ph === 'freeze' ? 1 : 0);
  }
  gImg(g, 'npc-mk-john.png', 186, 246, 98);
  gImg(g, 'npc-mk-jesus.png', jx, jy, 98);
  // the water over their legs, and rings at their feet
  const wgr = g.createLinearGradient(0, 226, 0, 254);
  wgr.addColorStop(0, 'rgba(18,44,70,0.66)'); wgr.addColorStop(1, 'rgba(18,44,70,0)');
  g.fillStyle = wgr; g.fillRect(0, 226, 480, 28);
  g.strokeStyle = 'rgba(190,220,255,0.4)'; g.lineWidth = 1.5;
  [[186, 248], [jx, jy + 2]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 17 + 2 * Math.sin(t * 2.4), 4.6, 0, 0, 7); g.stroke(); });
  // the dove, descending the shaft
  if (ph === 'reveal' || ph === 'voice' || ph === 'settle') {
    let dx = 240, dy = 30, da = 1;
    if (ph === 'reveal') { const p = Math.min(1, (t - 15.3) / 4.6); dx = 240 + Math.sin(p * 2.2) * 14; dy = 26 + p * 112; }
    else if (ph === 'voice') { dx = 254; dy = 138 + Math.sin(t * 1.8) * 3; }
    else { const k = Math.min(1, (t - 26.3) / 3.5); dx = 254; dy = 138 - 14 * k; da = 1 - k; }
    drawDove(g, dx, dy, 1.15, Math.sin(t * 10) * 0.5 + 0.5, da * (ph === 'reveal' ? Math.min(1, (t - 15.3) / 0.8) : 1));
  }
  // a settling glow rests on him in the water
  if (ph === 'settle') {
    const gl3 = g.createRadialGradient(jx, jy - 40, 4, jx, jy - 40, 110);
    gl3.addColorStop(0, 'rgba(255,240,190,0.30)'); gl3.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = gl3; g.fillRect(0, 60, 480, 300);
  }
  // the crowd on the near bank — backs to the river, witnesses all
  gImg(g, 'npc-mk-pilgrim-m.png', 56, 358, 56);
  gImg(g, 'npc-mk-townswoman.png', 104, 360, 54);
  gImg(g, 'npc-mk-townsman.png', 152, 358, 56);
  gImg(g, 'npc-mk-pilgrim-w.png', 336, 358, 56);
  gImg(g, 'traveler-stand.png', 420, 358, 60);
  const bg = g.createLinearGradient(0, 300, 0, 360);
  bg.addColorStop(0, 'rgba(3,4,10,0)'); bg.addColorStop(1, 'rgba(3,4,10,0.62)');
  g.fillStyle = bg; g.fillRect(0, 300, 480, 60);
  drawSparks(g, gr);
  if (gr.flashA > 0) { g.fillStyle = 'rgba(255,246,214,' + (0.92 * gr.flashA).toFixed(3) + ')'; g.fillRect(0, 0, 480, 360); }
  // captions: the words themselves
  if (ph === 'ordinary') gloryCaption(g, 'Teddy \u2014 narration', 'The bank of the Jordan. All the country of Judea and all those of Jerusalem have come out \u2014 and you stand where they stood: in the crowd, at the edge of the water.');
  else if (ph === 'preach') gloryCaption(g, 'Mark 1:7\u20138 \u2014 John', TM.m1_7_8);
  else if (ph === 'descent') { if (t < 12.4) gloryCaption(g, 'Teddy \u2014 narration', 'And then \u2014 one comes down into the water who has no sin to confess. You see it from the bank, the way the crowd saw it:'); else gloryCaption(g, 'Mark 1:9', TM.m1_9); }
  else if (ph === 'reveal') gloryCaption(g, 'Mark 1:10', TM.m1_10);
  else if (ph === 'voice') {
    const vlines = wrapText(g, '\u201C' + TM.m1_11_spoken + '\u201D', 380);
    g.textAlign = 'center';
    g.shadowColor = 'rgba(255,240,190,0.8)'; g.shadowBlur = 18;
    g.font = 'italic 21px Georgia'; g.fillStyle = '#fff6d8';
    vlines.forEach((ln, i) => g.fillText(ln, 240, 70 + i * 27));
    g.shadowBlur = 0;
    g.font = '11px Georgia'; g.fillStyle = '#ffe9b0';
    g.fillText('MARK 1:11 \u2014 A VOICE FROM THE SKY', 240, 70 + vlines.length * 27 + 16);
  }
  gloryFade(g, gr);
}

/* ---------------- main loop ---------------- */
let last = 0, dlgT = 0;
function loop(ts) {
  // The next frame is booked FIRST and the body is guarded: no single bad
  // frame — a broken image, a stray error — may ever end the road again.
  // (Freeze fix, Nov 30: an unguarded throw here once froze the game for
  // good on the walk north into Galilee.)
  requestAnimationFrame(loop);
  try {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; S.time += dt;
    pollPad();
    fxTick(dt); slideTick(dt); mixTick(dt);
    if (S.mode !== 'play' && S.sing.on) stopSing();
    if (S.mode === 'dialogue') { dlgT += dt; while (dlgT > 0.022) { dlgTick(); dlgT -= 0.022; } }
    if (S.mode === 'prayer') prayerT += dt;
    if (S.poseT > 0) { S.poseT -= dt; if (S.poseT <= 0 && S.mode !== 'resting') S.pose = null; }
    const steps = Math.max(1, Math.ceil(dt / 0.034)), sdt = dt / steps;
    for (let i = 0; i < steps; i++) update(sdt);
    draw();
    if (S.mode === 'sky') drawSky();
    if (S.mode === 'glory') { gloryTick(dt); drawGlory(); }
  } catch (err) { /* skip the bad frame; the road goes on */ }
}

/* ---------------- boot / title ---------------- */
$('title').style.backgroundImage = 'url(' + A + 'title-art.jpg)';
if (S.completed || S.mk.completed || S.mk.started || S.lukeStarted) { $('new-journey').style.display = 'inline-block'; $('begin-btn').textContent = 'Continue walking'; }
$('begin-btn').onclick = () => {
  $('title').className = 'overlay';
  S.sigUntil = S.time + 3.4;   // the signature stands alone at Begin, as at completion
  if (!S.soundOff) { const sig = $('sig'); sig.currentTime = 0; sig.play().catch(() => {}); }
  startMusic();
  openRoads(false);
  statusLine();
};
$('btn-sound').onclick = () => toggleSound();
soundLabel();
$('btn-pulse').onclick = () => togglePulse();
pulseLabel();
$('opening-btn').onclick = () => { $('opening').className = 'overlay'; S.mode = 'play'; gateDialogue(); };
$('new-journey').onclick = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} if (window.PRState && window.PRState.clear) window.PRState.clear(); location.reload(); };
$('sky').addEventListener('pointerdown', () => { if (S.mode === 'sky') closeSky(); });
$('glory').addEventListener('pointerdown', () => { if (S.mode === 'glory') skipGlory(); });
$('btn-pray').onclick = () => { if (S.mode === 'play') pray(); };
$('btn-case').onclick = () => { if (S.mode === 'play') openMenu(); };
$('btn-map').onclick = () => { if (S.mode === 'play') openRoads(false); };
setObjective('Choose a road.');
statusLine();
window.PilgrimsRoad = { getState: () => S, version: 'two-roads-glory-clear-lights', glory: () => glory,
  entities: () => ENTITIES, solidAt: (m, x, y) => solidAt(m, x, y), gotoMap: (m, x, y, d) => gotoMap(m, x, y, d || 'down'),
  pathCheck: (m, id, x, y) => { const e = ENTITIES.find(en => en.id === id); return e ? pathTargetsReachable(m, e, x, y) : null; } };
requestAnimationFrame(loop);
})();
