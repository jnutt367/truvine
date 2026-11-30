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
    markCompleted: S.mk.completed, litCapernaum: S.litCapernaum, markRecallDone: S.markRecallDone };
  if (window.PRState && window.PRState.save) window.PRState.save(data); else { try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {} }
}
const saved = (window.PRState && window.PRState.load) ? window.PRState.load() : loadSave();
const S = {
  mode: 'title',            // title | opening | play | dialogue | chapter | map | menu | prayer | end | resting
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
function solidAt(map, tx, ty) {
  if (map === 'road' && ty === 16 && tx >= 11 && tx <= 14) return !S.dawn;   // gully crossing (planks + packed earth)
  const t = TILES[tileAt(map, tx, ty)]; return t ? !!t[1] : true;
}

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
  E('fire-gully', 'road', 10, 15, 'prop', { img: 'prop-fire.png', w: 40, label: 'a fire ring by the gully', fire: true, gully: true }),
  E('innkeeper', 'bethlehem', 12, 5, 'npc', { img: 'npc-innkeeper.png', h: 48, name: 'The innkeeper' }),
  E('trav2', 'bethlehem', 6, 9, 'npc', { img: 'npc-traveler-2.png', h: 46, name: 'A traveler in the street' }),
  E('mary-b', 'bethlehem', 17, 4, 'npc', { img: 'npc-mary.png', h: 46, name: 'Mary' }),
  E('joseph-b', 'bethlehem', 19, 4, 'npc', { img: 'npc-joseph.png', h: 46, name: 'Joseph' }),
  E('trough', 'bethlehem', 18, 3, 'prop', { img: 'prop-trough.png', w: 58, label: 'the feeding trough' }),
  E('lamp-stable', 'bethlehem', 16, 3, 'prop', { img: 'prop-lamp.png', w: 17, label: 'a clay oil lamp' }),
  E('shep1', 'bethlehem', 25, 6, 'npc', { img: 'npc-shepherd-1.png', h: 46, name: 'A shepherd', field: true }),
  E('shep2', 'bethlehem', 27, 8, 'npc', { img: 'npc-shepherd-2.png', h: 46, name: 'A shepherd', field: true }),
  E('fire-field', 'bethlehem', 26, 7, 'prop', { img: 'prop-fire.png', w: 40, label: 'the shepherds\u2019 fire', fire: true }),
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
  E('fire-camp', 'jordan', 5, 16, 'prop', { img: 'prop-fire.png', w: 40, label: 'a camp fire at the wilderness edge', fire: true, camp: true }),
  E('boat', 'galilee', 5, 8, 'prop', { img: 'prop-mk-boat.png', w: 118, label: 'a fishing boat', noInteract: true }),
  E('nets', 'galilee', 13, 13, 'prop', { img: 'prop-mk-nets.png', w: 46, label: 'fishing nets', noInteract: true, noSolid: true }),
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
  E('jars', 'galilee', 20, 13, 'prop', { img: 'prop-mk-jars.png', w: 30, label: 'water jars', noInteract: true }),
  E('basket', 'galilee', 24, 13, 'prop', { img: 'prop-mk-basket-wide.png', w: 34, label: 'a basket', noInteract: true }),
  E('fire-town', 'galilee', 25, 13, 'prop', { img: 'prop-fire.png', w: 40, label: 'a fire in the street', fire: true, town: true }),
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

/* ---------------- DOM ---------------- */
const $ = id => document.getElementById(id);
const cv = $('game'), ctx = cv.getContext('2d');
const dlgEl = $('dlg'), dlgWho = $('dlg-who'), dlgText = $('dlg-text'), dlgPortrait = $('dlg-portrait'), dlgChoices = $('dlg-choices');
dlgPortrait.src = A + 'teddy-portrait.png';
function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast._h); toast._h = setTimeout(() => t.style.display = 'none', ms || 3400); }
function setObjective(s) { S.objective = s; $('objective').textContent = 'Road: ' + s; }
function statusLine() { $('status').innerHTML = 'Bread bundle \u00D7 ' + S.bread + ' of ' + BUNDLE_CAP; }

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
  say([
    teddy('The field was dark, and ordinary, and quiet \u2014 shepherds keeping watch by night over their flock. And then the glory of the Lord shone around them.'),
    scripture('The angel of the Lord', T.angel_1, 'Luke 2:10'),
    scripture('The angel of the Lord', T.angel_2, 'Luke 2:11'),
    scripture('The angel of the Lord', T.angel_3, 'Luke 2:12'),
    scripture('A multitude of the heavenly army', T.host, 'Luke 2:14'),
    scripture('The shepherds', T.shepherds, 'Luke 2:15'),
    teddy('The light faded. The field was just a field again \u2014 and the shepherds were already running for the town. Go with them, traveler. To the stable.'),
  ], () => setObjective('Return to the stable behind the inn.'));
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
  say([
    teddy('The bank of the Jordan. All the country of Judea and all those of Jerusalem have come out \u2014 and you stand where they stood: in the crowd, at the edge of the water. John is preaching:'),
    scripture('John', TM.m1_7_8, 'Mark 1:7\u20138'),
    teddy('And then \u2014 one comes down into the water who has no sin to confess. You see it from the bank, the way the crowd saw it:'),
    scripture('Mark 1:9', TM.m1_9, 'Mark 1:9'),
    scripture('Mark 1:10', TM.m1_10, 'Mark 1:10'),
    scripture('A voice from the sky', TM.m1_11_spoken, 'Mark 1:11'),
    teddy('And immediately the Spirit drives him out into the wilderness \u2014 forty days. You do not follow, traveler. There is no room beside that forty days, and a witness does not invent one. Wait instead: the camp at the south-west, by the wilderness edge. Pray there, and rest, and let the word come down the road in its time.'),
  ], () => setObjective('Wait at the camp by the wilderness edge \u2014 pray, then rest.'));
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
  const sig = $('sig'); sig.currentTime = 0; sig.play().catch(() => {});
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
  function place(x, y, lit, label, sub) {
    if (lit) { const gr = g.createRadialGradient(x, y, 2, x, y, 32); gr.addColorStop(0, 'rgba(255,215,120,.95)'); gr.addColorStop(1, 'rgba(255,215,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 32, 0, 7); g.fill(); }
    g.fillStyle = lit ? '#ffd97a' : '#5a5470'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    g.fillStyle = lit ? '#ffe9b0' : '#8a84a0'; g.font = '14px Georgia'; g.textAlign = 'center'; g.fillText(label, x, y + 24);
    if (sub) { g.fillStyle = '#8a84a0'; g.font = '11px Georgia'; g.fillText(sub, x, y + 38); }
  }
  // Mark's road: its lights stand along the south-west arc
  place(92, 316, S.litCapernaum, S.litCapernaum ? 'Capernaum \u2014 lit' : 'Capernaum');
  place(142, 264, S.mk.bankSeen, 'The Jordan');
  // Luke's road: from Nazareth in the south, through Bethlehem, toward Jerusalem
  place(250, 326, true, 'Nazareth');
  place(248, 272, S.litBethlehem, S.litBethlehem ? 'Bethlehem \u2014 lit' : 'Bethlehem');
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
  duckMusic(true); S.prayed = true;
}
function endPrayer() { $('prayer').className = 'overlay'; S.pose = null; S.mode = 'play'; duckMusic(false); }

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

/* ---------------- interactions ---------------- */
function facingTile() {
  const cx = Math.floor((S.px + 10) / TILE), cy = Math.floor((S.py + 10) / TILE);
  const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[S.dir];
  return [cx + d[0], cy + d[1]];
}
function interact() {
  if (S.mode === 'dialogue') { if (dlg && dlg.choice) { chooseOption(dlg.choice.sel); return; } dlgAdvance(); return; }
  if (S.mode === 'prayer') { if (prayerT > 1.2) endPrayer(); return; }
  if (S.mode !== 'play') return;
  const [fx, fy] = facingTile();
  const e = entityAt(fx, fy) || entityAt(Math.floor((S.px + 10) / TILE), Math.floor((S.py + 10) / TILE));
  if (!e) return;
  if (e.kind === 'prop' && e.id === 'bread') {
    if (S.bread >= BUNDLE_CAP) { toast('The bundle is full \u2014 bread is for sharing, not for storing up.'); return; }
    S.gotBread = true; S.bread++; statusLine(); toast('You take the loaf. Bread bundle \u00D7 ' + S.bread + '.'); return;
  }
  if (e.kind === 'prop' && e.fire) { restAtFire(e); return; }
  if (e.id === 'trough') { stableVisit(); return; }
  if (e.id === 'innkeeper') { innkeeperTalk(); return; }
  if (e.id === 'trav1') { traveler1Talk(); return; }
  if (e.id === 'trav2') { traveler2Talk(); return; }
  if (e.id === 'mary' || e.id === 'joseph') { if (!S.metMJ) maryJosephScene(); return; }
  if (e.id === 'mary-b' || e.id === 'joseph-b') { stableVisit(); return; }
  if (e.id === 'shep1' || e.id === 'shep2') { shepherdTalk(); return; }
  if (e.id === 'shep1s' || e.id === 'shep2s') { shepherdStableTalk(); return; }
  if (e.id === 'lamp-stable') { say([teddy('A clay oil lamp, burning low in the stable. Small light, faithfully kept \u2014 the way most light in this world is.')]); return; }
  // the Mark road
  if (e.id === 'host') { hostReceive(); return; }
  if (e.id === 'hungry') { hungryTalk(); return; }
  if (e.id === 'pilgrim-m-rd' || e.id === 'pilgrim-w-rd') { pilgrimTalk(); return; }
  if (e.id === 'crowd-j1' || e.id === 'crowd-j2' || e.id === 'crowd-j3' || e.id === 'crowd-j4') { crowdTalk(); return; }
  if (e.id === 'john') { johnTalk(); return; }
  if (e.id === 'simon' || e.id === 'andrew' || e.id === 'james' || e.id === 'johnz') { fishermanTalk(e.name); return; }
  if (e.id === 'crowd-e1' || e.id === 'crowd-e2' || e.id === 'crowd-e3') { crowdEveningTalk(); return; }
  if (e.id === 'leper') { leperScene(); return; }
}

/* ---------------- music: a small bed composed in code (zero generations) ---------------- */
let AC = null, musicGain = null;
function startMusic() {
  if (AC) { AC.resume && AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    musicGain = AC.createGain(); musicGain.gain.value = 0.9; musicGain.connect(AC.destination);
    const CH = [
      [146.83, 220.00, 293.66, 369.99], [123.47, 185.00, 246.94, 293.66],
      [98.00, 196.00, 246.94, 293.66], [110.00, 164.81, 220.00, 277.18]];
    let ci = 0;
    const bar = () => {
      if (!AC) return;
      const t0 = AC.currentTime + 0.05, ch = CH[ci % 4]; ci++;
      const tone = (f, t, d, type, v) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + d + 0.1); };
      tone(ch[0] / 2, t0, 2.3, 'triangle', 0.16);
      tone(ch[1], t0 + 0.1, 1.1, 'square', 0.028); tone(ch[2], t0 + 0.7, 1.1, 'square', 0.028); tone(ch[3], t0 + 1.3, 1.1, 'square', 0.024);
    };
    bar(); setInterval(bar, 2400);
  } catch (e) { /* no audio: the road is quiet */ }
}
function duckMusic(on) { if (AC && musicGain) musicGain.gain.linearRampToValueAtTime(on ? 0.06 : 0.9, AC.currentTime + 0.8); }

/* ---------------- input: keyboard + touch + gamepad ---------------- */
const keys = {}, touch = {}, pad = { up: 0, down: 0, left: 0, right: 0, run: 0 };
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
$('tp-act').addEventListener('pointerdown', e => { e.preventDefault(); interact(); });
addEventListener('gamepadconnected', () => toast('Controller connected \u2014 the stick walks, one button talks.'));
function pollPad() {
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null; for (const g of gps) if (g) { gp = g; break; }
  if (!gp) { pad.up = pad.down = pad.left = pad.right = pad.run = 0; return; }
  const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  pad.left = b(14) || ax < -0.35; pad.right = b(15) || ax > 0.35; pad.up = b(12) || ay < -0.35; pad.down = b(13) || ay > 0.35;
  pad.run = b(1) || b(2) || b(5);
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

/* ---------------- movement, triggers, maps ---------------- */
function gotoMap(name, tx, ty, dir) { S.map = name; S.px = tx * TILE; S.py = ty * TILE; S.dir = dir; }
function entSolidAt(tx, ty) {
  return ENTITIES.some(e => e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty && e.kind === 'npc')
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
function update(dt) {
  if (S.mode !== 'play') return;
  const v = inputVec();
  S.moving = !!(v.x || v.y);
  if (v.x) S.dir = v.x < 0 ? 'left' : 'right'; else if (v.y) S.dir = v.y < 0 ? 'up' : 'down';
  const sp = v.run ? 245 : 132;
  S.runHeld = v.run && S.moving;
  if (S.moving) {
    const len = Math.hypot(v.x, v.y) || 1;
    const dx = v.x / len * sp * dt, dy = v.y / len * sp * dt;
    if (!boxHits(S.px + dx, S.py)) S.px += dx;
    if (!boxHits(S.px, S.py + dy)) S.py += dy;
    S.px = Math.max(0, Math.min(MW * TILE - 20, S.px)); S.py = Math.max(0, Math.min(MH * TILE - 20, S.py));
    S.animT += dt * (v.run ? 1.9 : 1);
    triggers();
  }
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
      continue;
    }
    const e = d.e, im = img(e.img); if (im.naturalWidth === 0) continue;
    if (e.kind === 'npc' || e.kind === 'figure') { const h = e.h, w = h * (im.naturalWidth / im.naturalHeight); ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + 30 - h, w, h); }
    else { let w = e.w, h = w * (im.naturalHeight / im.naturalWidth); if (e.fire) { const p = 1 + 0.05 * Math.sin(S.time * 9 + e.x); w *= p; h *= p; } if (e.id === 'star') { const bob = 2.5 * Math.sin(S.time * 1.4); ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + bob, w, h); } else ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + 30 - h, w, h); }
  }
  // light and dark
  if (S.map === 'bethlehem') { ctx.fillStyle = 'rgba(16,14,48,0.16)'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = 'rgba(8,8,36,0.20)'; ctx.fillRect(23 * TILE, 0, 7 * TILE, cv.height); }
  if (S.map === 'road') { S._duskA = S._duskA || 0; const target = (S.dusk && !S.dawn) ? 0.44 : 0; S._duskA += (target - S._duskA) * 0.02; if (S._duskA > 0.01) { ctx.fillStyle = 'rgba(10,10,52,' + S._duskA.toFixed(3) + ')'; ctx.fillRect(0, 0, cv.width, cv.height); } }
  if (S.map === 'galilee') { S._duskG = S._duskG || 0; const target = S.mk.dusk ? 0.38 : 0; S._duskG += (target - S._duskG) * 0.02; if (S._duskG > 0.01) { ctx.fillStyle = 'rgba(10,10,52,' + S._duskG.toFixed(3) + ')'; ctx.fillRect(0, 0, cv.width, cv.height); } }
  if (S.map === 'jordan' && entVisible(ENTITIES.find(e => e.id === 'jesus-jordan'))) { const g = ctx.createRadialGradient(21 * TILE + 16, 10 * TILE + 8, 4, 21 * TILE + 16, 10 * TILE + 8, 110); g.addColorStop(0, 'rgba(255,240,190,0.34)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height); }
  if (S.witnessed && S.map === 'bethlehem') { const g = ctx.createRadialGradient(26 * TILE + 16, 1 * TILE, 4, 26 * TILE + 16, 1 * TILE, 90); g.addColorStop(0, 'rgba(255,230,150,0.30)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height); }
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
    if (S.mode === 'dialogue') { dlgT += dt; while (dlgT > 0.022) { dlgTick(); dlgT -= 0.022; } }
    if (S.mode === 'prayer') prayerT += dt;
    if (S.poseT > 0) { S.poseT -= dt; if (S.poseT <= 0 && S.mode !== 'resting') S.pose = null; }
    const steps = Math.max(1, Math.ceil(dt / 0.034)), sdt = dt / steps;
    for (let i = 0; i < steps; i++) update(sdt);
    draw();
  } catch (err) { /* skip the bad frame; the road goes on */ }
}

/* ---------------- boot / title ---------------- */
$('title').style.backgroundImage = 'url(' + A + 'title-art.jpg)';
if (S.completed || S.mk.completed || S.mk.started || S.lukeStarted) { $('new-journey').style.display = 'inline-block'; $('begin-btn').textContent = 'Continue walking'; }
$('begin-btn').onclick = () => {
  $('title').className = 'overlay';
  const sig = $('sig'); sig.currentTime = 0; sig.play().catch(() => {});
  startMusic();
  openRoads(false);
  statusLine();
};
$('opening-btn').onclick = () => { $('opening').className = 'overlay'; S.mode = 'play'; gateDialogue(); };
$('new-journey').onclick = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} if (window.PRState && window.PRState.clear) window.PRState.clear(); location.reload(); };
$('btn-pray').onclick = () => { if (S.mode === 'play') pray(); };
$('btn-case').onclick = () => { if (S.mode === 'play') openMenu(); };
$('btn-map').onclick = () => { if (S.mode === 'play') openRoads(false); };
setObjective('Choose a road.');
statusLine();
window.PilgrimsRoad = { getState: () => S, version: 'two-roads-mark-quest-one' };
requestAnimationFrame(loop);
})();
