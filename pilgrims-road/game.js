/* ============================================================
   THE PILGRIM'S ROAD — Quest One: The Road to Bethlehem (Luke 2)
   One engine, two shells (standalone preview + Word of God Risen app page).
   Fences (crowned Design Brief §5): Jesus is never playable or depicted as a
   sprite — He is present only in the witnessed scene through the passage's own
   words and the feeding trough. No combat. Scripture dialogue is the app's WEB
   text verbatim (texts.js, extracted from data/chapters/luke_data.json).
   Teddy's lines are connective narration and are labeled as narration.
   All visible text is rendered here from real text; art carries no lettering.
   ============================================================ */
(() => {
'use strict';
const T = window.PR_TEXTS;
const CFG = Object.assign({}, window.PR_CONFIG_DEFAULT || {}, window.PR_CONFIG || {});
const A = window.PR_ASSET_BASE || 'assets/';
const TILE = 32, MW = 30, MH = 20;

/* ---------------- save / state ---------------- */
const SAVE_KEY = 'pilgrims-road-save-v1';
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') return s; } catch (e) {}
  return null;
}
function persist() {
  const data = { completed: S.completed, litBethlehem: S.litBethlehem, journal: S.journal, recallDone: S.recallDone };
  if (window.PRState && window.PRState.save) window.PRState.save(data); else { try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {} }
}
const saved = (window.PRState && window.PRState.load) ? window.PRState.load() : loadSave();
const S = {
  mode: 'title',            // title | opening | play | dialogue | chapter | map | menu | prayer | end
  map: 'road',
  px: 14 * TILE, py: 3 * TILE, dir: 'down', moving: false, runHeld: false, animT: 0, pose: null, poseT: 0,
  bread: 2, weariness: 100, wearyWarned: false,
  prayed: false, metMJ: false, metTrav: false, gotBread: false, askedInn: false, visitedStable: false,
  dusk: false, dawn: false, witnessed: false, chapterOpened: false, heardChapter: false, readChapter: false,
  completed: false, litBethlehem: false, journal: [], recallDone: false, quizStep: -1,
  objective: 'Begin the road south.',
  time: 0,
};
if (saved) { S.completed = !!saved.completed; S.litBethlehem = !!saved.litBethlehem; S.journal = saved.journal || []; S.recallDone = !!saved.recallDone; if (S.completed) { S.chapterOpened = true; S.witnessed = true; S.dawn = true; } }

/* ---------------- assets ---------------- */
const IMG = {};
function img(name) { if (!IMG[name]) { const i = new Image(); i.src = A + name; IMG[name] = i; } return IMG[name]; }
const TILES = { // char -> [file, solid]
  '.': ['ov-00.png', 0], ',': ['ov-48.png', 0], 'W': ['ov-49.png', 0], 'w': ['ov-01.png', 0],
  'D': ['ov-02.png', 0], 'V': ['ov-09.png', 0], 's': ['ov-51.png', 0], 'M': ['rd-05.png', 0],
  'T': ['ov-16.png', 1], 't': ['ov-34.png', 1], 'B': ['ov-44.png', 1], 'r': ['ov-33.png', 1],
  'G': ['ov-41.png', 1], 'K': ['rd-35.png', 0],
  'F': ['tn-28.png', 1], '#': ['tn-31.png', 1], 'R': ['tn-05.png', 1],
  'a': ['tn-08.png', 1], 'b': ['tn-09.png', 1], 'c': ['tn-13.png', 1], 'd': ['tn-14.png', 1],
  'e': ['tn-30.png', 0], 'j': ['tn-35.png', 1], 'S': ['tn-37.png', 0], 'i': ['tn-21.png', 0],
  'n': ['rd-00.png', 0], 'N': ['rd-01.png', 0],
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
const MAPS = { road: buildRoad(), bethlehem: buildBethlehem() };
function tileAt(map, tx, ty) { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return '#'; return MAPS[map][ty][tx]; }
function solidAt(map, tx, ty) {
  if (map === 'road' && ty === 16 && tx >= 11 && tx <= 14) return !S.dawn;   // gully crossing (planks + packed earth)
  const t = TILES[tileAt(map, tx, ty)]; return t ? !!t[1] : true;
}

/* ---------------- entities ---------------- */
function E(id, map, x, y, kind, data) { return Object.assign({ id, map, x, y, kind }, data || {}); }
const ENTITIES = [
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
];
function entVisible(e) {
  if (e.id === 'bread') return !S.gotBread;
  if (e.id === 'mary' || e.id === 'joseph') return !S.metMJ;
  if (e.id === 'shep1' || e.id === 'shep2') return !S.witnessed;      // after the announcement they are at the stable
  if (e.id === 'shep1s' || e.id === 'shep2s') return S.witnessed;
  return true;
}
ENTITIES.push(E('shep1s', 'bethlehem', 16, 5, 'npc', { img: 'npc-shepherd-1.png', h: 46, name: 'A shepherd' }));
ENTITIES.push(E('shep2s', 'bethlehem', 20, 5, 'npc', { img: 'npc-shepherd-2.png', h: 46, name: 'A shepherd' }));
function entityAt(tx, ty) {
  return ENTITIES.find(e => e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty && !e.noInteract);
}

/* ---------------- DOM ---------------- */
const $ = id => document.getElementById(id);
const cv = $('game'), ctx = cv.getContext('2d');
const dlgEl = $('dlg'), dlgWho = $('dlg-who'), dlgText = $('dlg-text'), dlgPortrait = $('dlg-portrait'), dlgChoices = $('dlg-choices');
dlgPortrait.src = A + 'teddy-portrait.png';
function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast._h); toast._h = setTimeout(() => t.style.display = 'none', ms || 3400); }
function setObjective(s) { S.objective = s; $('objective').textContent = 'Road: ' + s; }
function statusLine() { $('status').innerHTML = 'Bread × ' + S.bread + '<div id="wearbar"><div id="wearfill" style="width:' + Math.round(S.weariness) + '%"></div></div>'; }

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
  if (dlg.choice) return; // choices are chosen, not advanced past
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
  // options: [{label, fn}] rendered inside the dialogue box; also used by rest menu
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

/* ---------------- the story script ---------------- */
function gateDialogue() {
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
  say([
    teddy('They found Mary and Joseph, and the baby lying in the feeding trough \u2014 just as it was told them.'),
    scripture('Luke 2:7', T.luke2_7, 'Luke 2:7'),
    teddy('You have walked the road and seen the sign. Now hear the whole story as it is written. Open the chapter \u2014 read it, or hear it read. The quest is not finished until the Word itself has been opened.'),
  ], () => openChapter());
}
function shepherdTalk() { say([speech('A shepherd', 'We keep watch by night, friend. Quiet work. Nothing ever happens out here \u2014 nothing you could write down, anyway.')]); }
function shepherdStableTalk() { say([scripture('The shepherds, afterward', T.luke2_20, 'Luke 2:20')]); }

/* ---------------- chapter panel: the Open the Word gate ---------------- */
const chapterEl = $('chapter'), chapterTextEl = $('chapter-text'), chapterAudio = $('chapter-audio');
chapterAudio.src = CFG.audioUrl;
$('reader-link').href = CFG.readerUrl;
chapterTextEl.textContent = T.chapter2_full;
function chapterStateMsg() {
  $('chapter-state').textContent = S.readChapter ? 'You have read Luke 2 to the end. Close the chapter to finish the quest.'
    : S.heardChapter ? 'You have heard Luke 2 in full. Close the chapter to finish the quest.'
    : 'Read to the end of the chapter, or hear it in full, to finish the quest.';
}
function openChapter() { S.mode = 'chapter'; chapterEl.className = 'overlay show'; chapterStateMsg(); }
function closeChapter() {
  chapterEl.className = 'overlay'; chapterAudio.pause();
  if (S.chapterOpened && !S.completed) { completeQuest(); return; }
  S.mode = 'play';
}
chapterTextEl.addEventListener('scroll', () => {
  if (chapterTextEl.scrollTop + chapterTextEl.clientHeight >= chapterTextEl.scrollHeight - 10 && !S.readChapter) {
    S.readChapter = true; S.chapterOpened = true; chapterStateMsg();
  }
});
$('hear-btn').onclick = () => { chapterAudio.currentTime = 0; chapterAudio.play(); toast('Hearing Luke 2 \u2014 the app\u2019s own reading.'); };
chapterAudio.addEventListener('ended', () => { S.heardChapter = true; S.chapterOpened = true; chapterStateMsg(); toast('You have heard Luke 2 in full.'); });
$('chapter-close').onclick = closeChapter;

function completeQuest() {
  S.completed = true; S.litBethlehem = true;
  S.journal.push({ place: 'Bethlehem \u2014 lit', ref: 'Luke 2:11', quote: T.journal_line, taught: 'God keeps His word in small places: a feeding trough, in David\u2019s city, just as it was told.' });
  persist();
  const sig = $('sig'); sig.currentTime = 0; sig.play().catch(() => {});
  S.mode = 'map'; drawMap(true);
  $('map').className = 'overlay show panel';
  toast('Quest complete \u2014 Bethlehem is lit.', 5000);
  setObjective('Rest at the fire in the town square.');
}

/* ---------------- Map of Lights ---------------- */
function drawMap(justLit) {
  const c = $('mapcanvas'), g = c.getContext('2d');
  g.fillStyle = '#0a0916'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#3d3350'; g.lineWidth = 2; g.setLineDash([6, 6]);
  g.beginPath(); g.moveTo(150, 90); g.bezierCurveTo(220, 180, 260, 240, 330, 330); g.stroke(); g.setLineDash([]);
  function place(x, y, lit, label, star) {
    if (lit) { const gr = g.createRadialGradient(x, y, 2, x, y, 34); gr.addColorStop(0, 'rgba(255,215,120,.95)'); gr.addColorStop(1, 'rgba(255,215,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill(); }
    g.fillStyle = lit ? '#ffd97a' : '#5a5470'; g.beginPath(); g.arc(x, y, star ? 6 : 5, 0, 7); g.fill();
    g.fillStyle = lit ? '#ffe9b0' : '#8a84a0'; g.font = '15px Georgia'; g.textAlign = 'center'; g.fillText(label, x, y + 26);
  }
  place(150, 90, true, 'Nazareth \u2014 where the road began');
  place(330, 330, S.litBethlehem, S.litBethlehem ? 'Bethlehem \u2014 lit' : 'Bethlehem');
  g.fillStyle = '#b9a888'; g.font = '13.5px Georgia'; g.textAlign = 'center';
  g.fillText(justLit && S.litBethlehem ? 'The first light was lit by God. This one, by opening His Word.' : 'Towns light as their chapters are opened.', c.width / 2, 392);
}
$('map-close').onclick = () => { $('map').className = 'overlay'; if (S.mode === 'map') S.mode = 'play'; };
function openMap() { S.mode = 'map'; drawMap(false); $('map').className = 'overlay show panel'; }

/* ---------------- scroll case (journal / eat / pray / map) ---------------- */
function renderJournal() {
  const j = $('journal-body');
  if (!S.journal.length) j.innerHTML = '<p>No chapters in the scroll case yet. The journal fills when a quest\u2019s chapter has been opened and heard.</p>';
  else j.innerHTML = S.journal.map(e => '<div class="jentry"><div>' + e.place + '</div><div class="q">\u201C' + e.quote + '\u201D</div><div>\u2014 ' + e.ref + '. The road taught: ' + e.taught + '</div></div>').join('');
}
function openMenu() {
  S.mode = 'menu'; renderJournal();
  $('eat-btn').textContent = 'Eat bread (have ' + S.bread + ')';
  $('menu').className = 'overlay show panel';
}
function closeMenu() { $('menu').className = 'overlay'; if (S.mode === 'menu') S.mode = 'play'; }
$('menu-close').onclick = closeMenu;
$('menu-map-btn').onclick = () => { closeMenu(); openMap(); };
$('menu-chapter-btn').onclick = () => { closeMenu(); openChapter(); };
$('eat-btn').onclick = () => { closeMenu(); eatBread(); };
$('menu-pray-btn').onclick = () => { closeMenu(); pray(); };
function eatBread() {
  if (S.bread <= 0) { toast('The scroll case is empty. Bread is found on the road, and given at gates.'); return; }
  S.bread--; S.weariness = Math.min(100, S.weariness + 45); statusLine();
  toast('You eat bread on the road, and your strength comes back.');
}

/* ---------------- prayer (available anywhere; never a power-up) ---------------- */
const PRAYERS = [
  { text: T.host, ref: 'Luke 2:14' }, { text: T.luke2_19, ref: 'Luke 2:19' },
  { text: T.luke2_20, ref: 'Luke 2:20' }, { text: T.angel_2, ref: 'Luke 2:11' },
];
let prayerIdx = 0, prayerT = 0;
function pray() {
  if (S.mode !== 'play') return;
  S.mode = 'prayer'; S.pose = 'kneel'; prayerT = 0;
  const p = PRAYERS[prayerIdx % PRAYERS.length]; prayerIdx++;
  $('prayer-verse').textContent = '\u201C' + p.text + '\u201D';
  $('prayer-ref').textContent = p.ref + ' \u2014 be still a moment.';
  $('prayer').className = 'overlay show';
  duckMusic(true); S.prayed = true;
}
function endPrayer() { $('prayer').className = 'overlay'; S.pose = null; S.mode = 'play'; duckMusic(false); }

/* ---------------- rest / fires ---------------- */
function restAtFire(e) {
  const lines = [teddy(e.gully && !S.dawn
    ? 'The fire ring by the gully. Night has the road now \u2014 but a fire, a prayer, and a night\u2019s rest are also ways of walking.'
    : 'A fire, a seat, and a quiet minute. The road will still be there when you rise.')];
  say(lines, () => {
    say([teddy('What will you do?')], () => {});
    const opts = [];
    opts.push({ label: 'Rest here', fn: () => doRest(e) });
    opts.push({ label: 'Eat bread (have ' + S.bread + ')', fn: () => { dlgAdvanceForce(); eatBread(); } });
    if (S.completed) opts.push({ label: 'Hear Luke 2 again', fn: () => { dlgAdvanceForce(); openChapter(); } });
    opts.push({ label: 'Rise and go on', fn: () => dlgAdvanceForce() });
    showChoices(opts, null);
  });
}
function dlgAdvanceForce() { if (dlg) { dlg = null; dlgEl.className = ''; S.mode = 'play'; } }
function doRest(e) {
  dlgAdvanceForce();
  if (e.gully && !S.dawn) {
    if (!S.prayed) {
      say([teddy('You lie down \u2014 but your heart is still racing the road, and sleep will not come. Some parts of the road are walked by standing still. Pray first, traveler. Then rest, and let the morning do what your striving cannot.')]);
      S.pose = 'lie'; S.poseT = 1.6; return;
    }
    // the stillness beat: rest + prayer + waiting -> dawn opens the way
    S.pose = 'lie'; S.mode = 'resting';
    setTimeout(() => { $('fade').style.opacity = '1'; }, 500);
    setTimeout(() => {
      S.dawn = true; S.dusk = false; S.weariness = 100; statusLine(); S.pose = null; S.mode = 'play';
      $('fade').style.opacity = '0';
      say([teddy('Morning. While you rested, shepherds from the field dragged planks across the gully for their flocks \u2014 the way is open. You did not force it. You waited, and it was given. That is also walking, traveler.')],
        () => setObjective('Cross the gully and walk into Bethlehem.'));
    }, 2400);
    return;
  }
  S.pose = 'lie'; S.mode = 'resting';
  setTimeout(() => { $('fade').style.opacity = '1'; }, 400);
  setTimeout(() => {
    S.weariness = 100; statusLine(); S.pose = null; S.mode = 'play'; $('fade').style.opacity = '0';
    if (e.square && S.completed && !S.recallDone) closingFire();
    else toast('You rise rested. The road is glad to see you.');
  }, 2000);
}

/* ---------------- the Road Remembers (gentle recall at the closing fire) ---------------- */
const QUIZ = [
  { q: 'The decree sent Joseph to be enrolled in David\u2019s city. What is that city called?', a: ['Bethlehem', 'Nazareth', 'Jerusalem'], right: 0 },
  { q: 'Because there was no room for them in the inn, where was the baby laid?', a: ['In a feeding trough', 'In a cradle of cedar', 'In the inn\u2019s best room'], right: 0 },
  { q: 'The angel said: \u201CFor there is born to you today, in David\u2019s city, a Savior\u2026\u201D \u2014 who is He?', a: ['Christ the Lord', 'A prophet of Galilee', 'A king of Rome'], right: 0 },
];
function closingFire() {
  say([
    teddy('Sit a while, traveler. The road remembers what it taught \u2014 let me ask you gently, the way a grandfather asks. Wrong answers cost nothing here; the chapter is simply offered again.'),
  ], () => quizStep(0));
}
function quizStep(i) {
  if (i >= QUIZ.length) {
    S.recallDone = true; persist();
    say([teddy('That is the whole of it. You came seeking \u2014 but remember how this story started: He sought you first. Rest now. The map keeps the light, and so will we.')], () => showEnd());
    return;
  }
  const q = QUIZ[i];
  say([teddy(q.q)], () => {
    say([teddy('Take your time.')], () => {});
    showChoices(q.a.map((label, ai) => ({ label, fn: () => {
      dlgAdvanceForce();
      if (ai === q.right) { toast('Yes \u2014 just as it was told.'); quizStep(i + 1); }
      else say([teddy('Not quite \u2014 and no shame in it. The road offers the chapter again; hear it, and come back to the fire.')], () => openChapter());
    } })), null);
  });
}
function showEnd() {
  $('toast').className = ''; // clear any lingering toast so it cannot cross the end title
  S.mode = 'end'; $('end').className = 'overlay show';
}
$('end-walk').onclick = () => { $('end').className = 'overlay'; S.mode = 'play'; };
$('end-map').onclick = () => { $('end').className = 'overlay'; openMap(); };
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
  if (e.kind === 'prop' && e.id === 'bread') { S.gotBread = true; S.bread++; statusLine(); toast('You take the loaf. Bread × ' + S.bread + ' in the scroll case.'); return; }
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
}

/* ---------------- music: a small bed composed in code (zero generations) ---------------- */
let AC = null, musicGain = null;
function startMusic() {
  if (AC) { AC.resume && AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    musicGain = AC.createGain(); musicGain.gain.value = 0.9; musicGain.connect(AC.destination);
    const CH = [ // D — Bm — G — A : [bass, arp1, arp2, arp3]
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
  edge(b(0), 'action', () => interact());                       // one face button: talk / advance / use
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
    || ENTITIES.some(e => e.map === S.map && entVisible(e) && Math.floor(e.x) === tx && Math.floor(e.y) === ty && e.kind === 'prop' && e.id !== 'bread' && e.id !== 'star');
}
function boxHits(nx, ny) {
  const x0 = Math.floor(nx / TILE), x1 = Math.floor((nx + 19) / TILE), y0 = Math.floor(ny / TILE), y1 = Math.floor((ny + 19) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solidAt(S.map, tx, ty) || entSolidAt(tx, ty)) return true;
  return false;
}
function triggers() {
  const tx = Math.floor((S.px + 10) / TILE), ty = Math.floor((S.py + 10) / TILE);
  if (S.map === 'road') {
    if (!S.metMJ && ty >= 4 && ty <= 8 && tx >= 11 && tx <= 18) { maryJosephScene(); return; }
    if (!S.dusk && !S.dawn && ty >= 13) { duskScene(); return; }
    if (ty >= 18 && tx >= 11 && tx <= 14) { gotoMap('bethlehem', 1, 10, 'right'); setObjective(S.completed ? 'Bethlehem. Walk it freely.' : 'Ask at the inn \u2014 the wide front on the north street.'); toast('Bethlehem \u2014 David\u2019s city.'); return; }
  } else if (S.map === 'bethlehem') {
    if (tx <= 0 && (ty === 10 || ty === 11)) { gotoMap('road', 12, 18, 'up'); return; }
    if (!S.witnessed && tx >= 23) { witnessScene(); return; }
  }
}
function update(dt) {
  if (S.mode !== 'play') return;
  const v = inputVec();
  S.moving = !!(v.x || v.y);
  if (v.x) S.dir = v.x < 0 ? 'left' : 'right'; else if (v.y) S.dir = v.y < 0 ? 'up' : 'down';
  let sp = v.run ? 245 : 132;
  if (S.map === 'road') { if (S.weariness <= 0) sp *= 0.5; else if (S.weariness <= 25) sp *= 0.7; }
  S.runHeld = v.run && S.moving;
  if (S.moving) {
    const len = Math.hypot(v.x, v.y) || 1;
    const dx = v.x / len * sp * dt, dy = v.y / len * sp * dt;
    if (!boxHits(S.px + dx, S.py)) S.px += dx;
    if (!boxHits(S.px, S.py + dy)) S.py += dy;
    S.px = Math.max(0, Math.min(MW * TILE - 20, S.px)); S.py = Math.max(0, Math.min(MH * TILE - 20, S.py));
    S.animT += dt * (v.run ? 1.9 : 1);
    if (S.map === 'road') {
      S.weariness = Math.max(0, S.weariness - dt * (v.run ? 0.55 : 0.34));
      if (S.weariness <= 25 && !S.wearyWarned) { S.wearyWarned = true; toast('You are weary. Rest at a fire, or eat bread from the scroll case.'); }
      if (S.weariness > 60) S.wearyWarned = false;
      statusLine();
    }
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
function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    let ch = MAPS[S.map][y][x];
    if (S.map === 'road' && y === 16 && x >= 11 && x <= 14 && S.dawn) ch = 'K';
    const t = TILES[ch]; if (t) ctx.drawImage(img(t[0]), x * TILE, y * TILE, TILE, TILE);
  }
  const drawables = ENTITIES.filter(e => e.map === S.map && entVisible(e)).map(e => ({ e, y: e.y }));
  drawables.push({ e: null, y: (S.py + 10) / TILE });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) {
    if (!d.e) { // the Traveler
      const f = travelerFrame(); if (!f.complete) continue;
      const w = S.pose === 'lie' ? 56 : 44, h = S.pose === 'lie' ? 30 : 42;
      ctx.drawImage(f, S.px + 10 - w / 2, S.py + 20 - h, w, h);
      continue;
    }
    const e = d.e, im = img(e.img); if (!im.complete) continue;
    if (e.kind === 'npc') { const h = e.h, w = h * (im.naturalWidth / im.naturalHeight); ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + 30 - h, w, h); }
    else { let w = e.w, h = w * (im.naturalHeight / im.naturalWidth); if (e.fire) { const p = 1 + 0.05 * Math.sin(S.time * 9 + e.x); w *= p; h *= p; } if (e.id === 'star') { const bob = 2.5 * Math.sin(S.time * 1.4); ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + bob, w, h); } else ctx.drawImage(im, e.x * TILE + 16 - w / 2, e.y * TILE + 30 - h, w, h); }
  }
  // light and dark
  if (S.map === 'bethlehem') { ctx.fillStyle = 'rgba(16,14,48,0.16)'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = 'rgba(8,8,36,0.20)'; ctx.fillRect(23 * TILE, 0, 7 * TILE, cv.height); }
  if (S.map === 'road') { S._duskA = S._duskA || 0; const target = (S.dusk && !S.dawn) ? 0.44 : 0; S._duskA += (target - S._duskA) * 0.02; if (S._duskA > 0.01) { ctx.fillStyle = 'rgba(10,10,52,' + S._duskA.toFixed(3) + ')'; ctx.fillRect(0, 0, cv.width, cv.height); } }
  if (S.witnessed && S.map === 'bethlehem') { const g = ctx.createRadialGradient(26 * TILE + 16, 1 * TILE, 4, 26 * TILE + 16, 1 * TILE, 90); g.addColorStop(0, 'rgba(255,230,150,0.30)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height); }
}

/* ---------------- main loop ---------------- */
let last = 0, dlgT = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; S.time += dt;
  pollPad();
  if (S.mode === 'dialogue') { dlgT += dt; while (dlgT > 0.022) { dlgTick(); dlgT -= 0.022; } }
  if (S.mode === 'prayer') prayerT += dt;
  if (S.poseT > 0) { S.poseT -= dt; if (S.poseT <= 0 && S.mode !== 'resting') S.pose = null; }
  const steps = Math.max(1, Math.ceil(dt / 0.034)), sdt = dt / steps;
  for (let i = 0; i < steps; i++) update(sdt);
  draw();
  requestAnimationFrame(loop);
}

/* ---------------- boot / title ---------------- */
$('title').style.backgroundImage = 'url(' + A + 'title-art.jpg)';
if (S.completed) { $('new-journey').style.display = 'inline-block'; $('begin-btn').textContent = 'Continue walking'; }
$('begin-btn').onclick = () => {
  $('title').className = 'overlay';
  const sig = $('sig'); sig.currentTime = 0; sig.play().catch(() => {});
  startMusic();
  if (S.completed) { gotoMap('bethlehem', 9, 12, 'down'); S.mode = 'play'; setObjective('Bethlehem is lit. Walk it freely \u2014 the fire in the square remembers.'); toast('Welcome back, traveler.'); }
  else { S.mode = 'opening'; $('opening').className = 'overlay show'; }
  statusLine();
};
$('opening-btn').onclick = () => { $('opening').className = 'overlay'; S.mode = 'play'; gateDialogue(); };
$('new-journey').onclick = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} if (window.PRState && window.PRState.clear) window.PRState.clear(); location.reload(); };
$('btn-pray').onclick = () => { if (S.mode === 'play') pray(); };
$('btn-case').onclick = () => { if (S.mode === 'play') openMenu(); };
$('btn-map').onclick = () => { if (S.mode === 'play') openMap(); };
setObjective(S.completed ? 'Bethlehem is lit.' : 'Begin the road south.');
statusLine();
window.PilgrimsRoad = { getState: () => S, version: 'quest-one-prototype' };
requestAnimationFrame(loop);
})();
