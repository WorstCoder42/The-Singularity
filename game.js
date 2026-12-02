/* ===================================================================
   THE SINGULARITY — core logic (no DOM). Runs in the browser and in Node.
   Layers: Tribe → Canon (Knowledge) → Experiments (Science) → Network (Data)
           → Training (Compute) → Mind (Intelligence) → Cosmos
   Every chapter also has sub-systems that open partway through it (see SYS).
   =================================================================== */
(function (root) {
'use strict';
const Decimal = root.Decimal, F = root.Fmt;
const D = x => (x instanceof Decimal ? x : new Decimal(x));
const P10 = x => Decimal.pow(10, x);
const lg = x => { const d = D(x); return d.lte(0) ? -Infinity : d.log10().toNumber(); };
const lg1 = x => Math.max(0, lg(D(x).add(1)));
const fmt = (x, e) => F.fmt(x, e);
const tx = en => ({ en }); // text objects keep the { en } shape the UI reads
const x_ = v => '×' + fmt(v);
const e_ = v => '^' + (+v).toFixed(3);
// softcap: past 10^start the effect grows at the given power (in log space)
function softcap(d, start, p) { const l = lg(d); return l <= start ? d : P10(start + (l - start) * p); }
let player = null;

/* ---------------- tunables ---------------- */
const REQ = { insc: 9, rev: 60, dig: 480, scale: 7000 };      // log10 Thoughts needed
const GAIN = { insc: 0.3, rev: 0.08, dig: 0.3, scale: 36 };   // gain exponents (Compute uses log10(log T / REQ))
const AGI_Q = 210; // needs nearly every loss reduction in Chapter 5
const INTEL_GOAL = 12, INTEL_R = 0.00025;
const R_START = 7e-10, R_GOAL = 4.4e10;
const VERSION = 4;
const TSC = 9000; // Thought production softcap (log10)

/* ---------------- cost helpers ---------------- */
// log10 cost = L0 + inc·g + q·g²  (the quadratic term keeps buyables from compounding forever)
function costLog(L0, inc, g, q = 0) { return L0 + inc * g + q * g * g; }
function maxAff(L0, inc, logC, q = 0) {
  if (!(logC >= L0) || !isFinite(logC)) return -1;
  let g = q > 0 ? Math.floor((-inc + Math.sqrt(inc * inc + 4 * q * (logC - L0))) / (2 * q)) : Math.floor((logC - L0) / inc);
  while (g >= 0 && costLog(L0, inc, g, q) > logC) g--;
  while (costLog(L0, inc, g + 1, q) <= logC) g++;
  return g;
}
function buyGeneric(curKey, L0, inc, getLvl, setLvl, max, cap, q = 0) {
  const have = lg(player[curKey]);
  const lvl = getLvl();
  if (cap !== undefined && lvl >= cap) return false;
  let a = max ? maxAff(L0, inc, have, q) : (have >= costLog(L0, inc, lvl, q) ? lvl : -1);
  if (cap !== undefined) a = Math.min(a, cap - 1);
  if (a < lvl) return false;
  player[curKey] = player[curKey].sub(P10(costLog(L0, inc, a, q))).max(0);
  setLvl(a + 1); return true;
}

/* ---------------- player ---------------- */
function freshPlayer() {
  return {
    version: VERSION, created: Date.now(), lastTick: Date.now(), time: 0,
    chapter: 1, chapterTimes: {}, yearProg: 0, story: -1, ended: false,
    T: D(0), pop: 5, share: 0.5, u: {}, b: { shelter: 0, tools: 0 }, runTime: 0, runBest: D(0), revBest: D(0), digBest: D(0), kRun: D(0),
    K: D(0), totalK: D(0), insc: 0, disc: {}, canon: [], canonT: {}, kb: { scr: 0, gran: 0, sch: 0 },
    S: D(0), totalS: D(0), revs: 0, exps: [], expC: [0, 0, 0, 0, 0, 0], sb: { steam: 0, rail: 0, tele: 0 }, su: {}, revTime: 0,
    Dt: D(0), totalD: D(0), digs: 0, net: 0, proc: 0, trans: D(1), du: {}, digTime: 0,
    C: D(0), totalC: D(0), scales: 0, split: 0.5, best: { Q: 0, L: 0, logC: 0 }, cb: { gpu: 0, dc: 0 }, bu: {}, trains: 0, lastTrainC: 0, scaleTime: 0,
    intel: D(1), aug: [0, 0, 0, 0], align: 1,
    radius: D(R_START), comp: D(0), probes: D(0), cosB: [0, 0, 0, 0, 0], cosU: {},
    sys: {}, peak: D(0), reqDone: {},
    auto: { share: true, tribe: true, insc: true, inscX: 1, kb: true, rev: true, revX: 1, sb: true, dig: true, digX: 1, net: true, scale: true, scaleX: 1, train: true, cb: true },
    opt: { lang: 'en', notation: 'en', story: true },
    msgs: [],
  };
}
// Version 4 rebuilt every chapter's economy, so older saves start over (settings are kept).
function migrate(p) {
  if ((p.version || 2) < VERSION) { const fresh = freshPlayer(); fresh.opt = { ...fresh.opt, ...p.opt }; fresh.msgs.push({ type: 'rebuilt' }); return fresh; }
  for (const k in p.sys) { const s = p.sys[k]; s.r = D(s.r || 0); s.lv = s.lv || {}; s.up = s.up || {}; }
  return p;
}
function merge(def, src) {
  if (src === undefined || src === null) return def;
  if (def instanceof Decimal) { try { return D(src); } catch (e) { return def; } }
  if (Array.isArray(def)) return Array.isArray(src) ? (def.length ? def.map((d, i) => merge(d, src[i])) : src) : def;
  if (typeof def === 'object') {
    const out = {};
    for (const k in def) out[k] = merge(def[k], src[k]);
    for (const k in src) if (!(k in out)) out[k] = src[k];
    return out;
  }
  return src;
}

/* =================================================================
   SUB-SYSTEMS
   A sub-system has its own resource, levelled buyables and one-time upgrades, and opens
   partway through a chapter when its condition is met. `layer` is the reset that clears it:
   1 Inscribe, 2 Revolution, 3 Digitize, 4 Scale up, 9 never.
   Buyables and upgrades are paid in the system's own resource unless `cur` names a player currency.
   ================================================================= */
const SYS = [], SY = {};
function defSys(s) { s.buys = s.buys || []; s.upgs = s.upgs || []; s.B = Object.fromEntries(s.buys.map(b => [b.id, b])); s.Uu = Object.fromEntries(s.upgs.map(u => [u.id, u])); SYS.push(s); SY[s.id] = s; return s; }
const sysSt = id => player.sys[id] || (player.sys[id] = { r: D(0), lv: {}, up: {}, seen: false });
const sysOn = id => player.chapter >= SY[id].ch && SY[id].unlock();
const sR = id => sysSt(id).r;
const sL = (id, b) => sysSt(id).lv[b] || 0;
const sU = (id, u) => !!sysSt(id).up[u];
// a cost currency is the system's own resource (no cur), another system's resource (cur = its id), or a player field
const curGet = (s, cur) => (!cur ? sysSt(s.id).r : SY[cur] ? sysSt(cur).r : player[cur]);
function curSet(s, cur, v) { if (!cur) sysSt(s.id).r = v; else if (SY[cur]) sysSt(cur).r = v; else player[cur] = v; }
const sysCost = (id, bid, l) => { const b = SY[id].B[bid]; return costLog(b.base, typeof b.inc === 'function' ? b.inc() : b.inc, l === undefined ? sL(id, bid) : l, b.q || 0); };
const sysMaxed = (id, bid) => { const b = SY[id].B[bid]; return b.max !== undefined && sL(id, bid) >= b.max; };
function buySys(id, bid, max) {
  const s = SY[id], b = s.B[bid]; if (!b || !sysOn(id) || sysMaxed(id, bid)) return false;
  const inc = typeof b.inc === 'function' ? b.inc() : b.inc, have = lg(curGet(s, b.cur)), lvl = sL(id, bid);
  let a = max ? maxAff(b.base, inc, have, b.q || 0) : (have >= costLog(b.base, inc, lvl, b.q || 0) ? lvl : -1);
  if (b.max !== undefined) a = Math.min(a, b.max - 1);
  if (a < lvl) return false;
  curSet(s, b.cur, curGet(s, b.cur).sub(P10(costLog(b.base, inc, a, b.q || 0))).max(0));
  sysSt(id).lv[bid] = a + 1; return true;
}
const sysUReq = (id, uid) => { const u = SY[id].Uu[uid]; return !u.req || u.req(); };
function buySysU(id, uid) {
  const s = SY[id], u = s.Uu[uid]; if (!u || !sysOn(id) || sU(id, uid) || !sysUReq(id, uid)) return false;
  const c = P10(u.cost), have = curGet(s, u.cur); if (have.lt(c)) return false;
  curSet(s, u.cur, have.sub(c)); sysSt(id).up[uid] = true; return true;
}
// a sub-system's milestones may keep its one-time upgrades (keepU), its buyable levels (keepB) and part of its resource (keepR)
function resetSys(layer) {
  for (const s of SYS) if (s.layer <= layer) {
    const st = sysSt(s.id);
    st.r = s.keepR && s.keepR() ? st.r.mul(s.keepR()).floor() : D(0);
    if (!(s.keepB && s.keepB())) st.lv = {};
    if (!(s.keepU && s.keepU())) st.up = {};
  }
}
function sysTick(dt) {
  for (const s of SYS) {
    if (!sysOn(s.id)) continue;
    const st = sysSt(s.id);
    if (!st.seen) { st.seen = true; player.msgs.push({ type: 'sys', id: s.id }); }
    st.r = st.r.add(D(s.rate()).mul(dt)).max(0);
    if (s.cap) st.r = st.r.min(s.cap());
  }
}
const sysEff = id => (sysOn(id) && SY[id].eff ? SY[id].eff() : null);

/* =================================================================
   CHAPTER 1 — THE TRIBE
   Population grows only while people forage; only thinkers think.
   ================================================================= */
const TRIBE_UPGS = [
  { id: 'u1', cost: 1e2, name: tx('Control of Fire',0), desc: tx('Thoughts ×2',0) },
  { id: 'u2', cost: 6.25e2, name: tx('Language',0), desc: tx('Thoughts boost themselves',0), eff: () => 1 + lg1(player.T), fx: x_ },
  { id: 'u3', cost: 3e3, name: tx('Shell Beads',0), desc: tx('Growth ×2.5',0) },
  { id: 'u4', cost: 1.5e4, name: tx('Ochre Symbols',0), desc: tx('Population boosts Thoughts',0), eff: () => Math.pow(Math.max(1, player.pop), 0.25), fx: x_ },
  { id: 'u5', cost: 7.5e4, name: tx('Spear-thrower',0), desc: tx('Tribe cap ×2',0) },
  { id: 'u6', cost: 3.75e5, name: tx('Cave Painting',0), desc: tx('Thoughts +25% per discovery made',0), eff: () => 0.25 * nTribe(), fx: v => x_(1 + v) },
  { id: 'u7', cost: 1.75e6, name: tx('Music',0), desc: tx('Thoughts ×3',0) },
  { id: 'u8', cost: 8.75e6, name: tx('Domestic Dogs',0), desc: tx('Cap ×2, growth ×2',0) },
  { id: 'u9', cost: 5e7, name: tx('Agriculture',0), desc: tx('Cap ×8: villages',0) },
  { id: 'u10', cost: 3e8, name: tx('Pottery',0), desc: tx('Thoughts ×5',0) },
  { id: 'u11', cost: 2e9, name: tx('Tally Marks',0), desc: tx('Thoughts ×2',0) },
];
const TU = Object.fromEntries(TRIBE_UPGS.map(u => [u.id, u]));
const hasU = id => !!player.u[id];
const nTribe = () => Object.keys(player.u).length;

function shelterInc() { let r = Math.log10(hasDisc('d8') ? 2.4 : 3.2); if (inExp(4)) r *= 1.5; return r * (1 - 0.04 * player.expC[4]); }
function toolInc() { let r = Math.log10(3); if (inExp(4)) r *= 1.5; return r * (1 - 0.04 * player.expC[4]); }
const TQ = 0.025;
const shelterCost = l => costLog(Math.log10(15), shelterInc(), l, TQ);
const toolCost = l => costLog(1, toolInc(), l, TQ);
const shelterBase = () => 1.6 + 0.3 * player.expC[0];
const toolBase = () => (hasDisc('d8') ? 2 : 1.4);
function popCap() {
  if (inExp(0)) return 50;
  let c = 10 * Math.pow(shelterBase(), player.b.shelter);
  if (hasU('u5')) c *= 2; if (hasU('u8')) c *= 2; if (hasU('u9')) c *= 8;
  if (hasDisc('d2')) c *= 10;
  c *= Math.pow(10, player.kb.gran);
  if (sU('gold', 'w1')) c *= 1e3;
  if (hasSU('s6')) c *= 1e6;
  if (sU('energy', 'p1')) c *= 1e3;
  return Math.min(c, 1e300);
}
function growthRate() { let g = 0.12; if (hasU('u3')) g *= 2.5; if (hasU('u8')) g *= 2; if (sU('gold', 'w1')) g *= 10; if (hasSU('s6')) g *= 10; return g; }
const maxShare = () => (inExp(5) ? 0.3 : 1);
const share = () => Math.min(player.share, maxShare());
// with the Wheel, foragers also think at half a thinker's strength
const thinkers = () => share() * player.pop + (hasDisc('d2') ? 0.5 * (1 - share()) * player.pop : 0);
function buyShelter(max) { return buyGeneric('T', Math.log10(15), shelterInc(), () => player.b.shelter, v => player.b.shelter = v, max, undefined, TQ); }
function buyTools(max) { return buyGeneric('T', 1, toolInc(), () => player.b.tools, v => player.b.tools = v, max, undefined, TQ); }
const prevOwned = (list, id, has) => { const i = list.findIndex(x => x.id === id); return i <= 0 || has(list[i - 1].id); };
function buyTribe(id) { const u = TU[id]; if (!u || hasU(id) || !prevOwned(TRIBE_UPGS, id, hasU) || player.T.lt(u.cost)) return false; player.T = player.T.sub(u.cost); player.u[id] = true; return true; }
function think() { player.T = player.T.add(1); bumpPeak(); return true; }
function bumpPeak() { const cg = cognition(); if (cg.gt(player.peak)) player.peak = cg; }
function autoShare() { return player.pop / popCap() < 0.9 ? 0.15 : maxShare(); }

/* =================================================================
   CHAPTER 2 — THE CANON (Knowledge)  + Treasury (Gold) from Coinage
   ================================================================= */
const DISCS = [
  { id: 'd1', cost: 1, name: tx('Cuneiform',0), desc: tx('Thoughts ×(grows while on a tablet, up to ×100)',0),
    eff: () => Math.min(100, Math.pow(1 + (player.canonT.d1 || 0) / 10, 0.8)), fx: x_ },
  { id: 'd2', cost: 3, name: tx('The Wheel',0), desc: tx('Foragers think at half strength; tribe cap ×10',0) },
  { id: 'd3', cost: 100, name: tx('Bronze',0), desc: tx('Every Shelter level also gives Thoughts ×1.2',0), eff: () => Math.pow(1.2, player.b.shelter), fx: x_ },
  { id: 'd4', cost: 3e3, name: tx('Code of Laws',0), desc: tx('Inscribing counts the most Thoughts reached this run; Knowledge ×√(Inscriptions + 1)',0), eff: () => Math.sqrt(player.insc + 1), fx: x_ },
  { id: 'd5', cost: 1e5, name: tx('Mathematics',0), desc: tx('Thoughts ×Knowledge^0.2',0), eff: () => player.K.add(1).pow(0.2), fx: x_ },
  { id: 'd6', cost: 1e7, name: tx('Astronomy',0), desc: tx('Thoughts ×100; ×10,000 beside Mathematics',0), eff: () => (inCanon('d5') ? 1e4 : 100), fx: x_ },
  { id: 'd7', cost: 1e10, name: tx('Philosophy',0), desc: tx('The Knowledge bonus counts everything earned this Revolution, and its exponent becomes 0.6',0) },
  { id: 'd8', cost: 1e13, name: tx('Iron',0), desc: tx('Shelters scale ×3.2 → ×2.4; Stone Tools ×1.4 → ×2',0) },
  { id: 'd9', cost: 1e17, name: tx('Coinage',0), desc: tx('Opens the Treasury: Knowledge mints Gold',0) },
  { id: 'd10', cost: 1e22, name: tx('Paper',0), desc: tx('Thoughts ×(discoveries owned)^(discoveries owned ÷ 2)',0), eff: () => Math.pow(nDisc(), nDisc() / 2), fx: x_ },
  { id: 'd11', cost: 1e28, name: tx('Zero',0), desc: tx('Knowledge ×3 per tablet',0), eff: () => Math.pow(3, canonSlots()), fx: x_ },
  { id: 'd12', cost: 1e35, name: tx('Printing Press',0), desc: tx('Knowledge ×1000. Discoveries off the tablets still give 10% of their effect',0) },
];
const DU_ = Object.fromEntries(DISCS.map(d => [d.id, d]));
const ownDisc = id => !!player.disc[id];
const inCanon = id => player.canon.includes(id);
const hasDisc = id => inCanon(id) && !inExp(1);
// strength of a numeric discovery: 1 on a tablet, 0.1 off the tablets with the Printing Press (applied as a power)
const discPow = id => (hasDisc(id) ? 1 : (ownDisc(id) && hasDisc('d12') && !inExp(1) ? 0.1 : 0));
const discMul = id => { const w = discPow(id); return w ? D(DU_[id].eff()).pow(w) : D(1); };
const nDisc = () => Object.keys(player.disc).length;
function canonSlots() { return Math.min(14, 2 + player.kb.scr + Math.min(3, player.expC[1]) + (revHas('slot') ? 1 : 0) + (hasDU('du9') ? 2 : 0) + (sU('gold', 'w4') ? 1 : 0)); }
function slot(id) { if (!ownDisc(id) || inCanon(id) || player.canon.length >= canonSlots()) return false; player.canon.push(id); player.canonT[id] = 0; return true; }
function unslot(id) { const i = player.canon.indexOf(id); if (i < 0) return false; player.canon.splice(i, 1); delete player.canonT[id]; return true; }
function buyDisc(id) { const d = DU_[id]; if (!d || ownDisc(id) || player.K.lt(d.cost)) return false; player.K = player.K.sub(d.cost); player.disc[id] = true; slot(id); return true; }
const kExp = () => (hasDisc('d7') ? 0.6 : 0.5);
const kBase = () => (hasDisc('d7') ? player.K.max(player.kRun) : player.K);
function kEffect() { return inExp(3) ? D(1) : softcap(kBase().add(1).pow(kExp()), 10, 0.5); }
function kMult() {
  let m = D(1);
  m = m.mul(discMul('d11')).mul(discMul('d4'));
  if (hasDisc('d12')) m = m.mul(1000);
  const rail = player.sb.rail + (hasSU('s7') ? player.sb.tele : 0);
  m = m.mul(Decimal.pow(2, player.kb.sch)).mul(player.S.add(1).pow(0.3)).mul(Decimal.pow(sU('energy', 'p5') ? 10 : 3, rail)).mul(P10(3 * player.expC[3]));
  if (revHas('k5')) m = m.mul(5);
  if (sOnU('gold', 'w5')) m = m.mul(sR('gold').add(1).pow(0.3));
  if (sysOn('gold')) m = m.mul(sR('gold').add(1).pow(0.02 * sL('gold', 'mi')));
  if (sU('energy', 'p2')) m = m.mul(sR('energy').add(1).pow(0.2));
  if (hasDU('du12')) m = m.mul(player.Dt.add(1).pow(0.5));
  if (sU('users', 'm2')) m = m.mul(sR('users').add(1).pow(0.5));
  return m;
}
const sOnU = (id, u) => sysOn(id) && sU(id, u);
const canInsc = () => lg(player.T) >= REQ.insc;
const inscBasis = () => (hasDisc('d4') ? player.T.max(player.runBest) : player.T);
function inscGain() {
  if (!canInsc() || inExp(3)) return D(0);
  let g = softcap(P10((lg(inscBasis()) - REQ.insc) * GAIN.insc), 4, 0.5).mul(kMult());
  if (hasDU('du2')) g = g.pow(1.1);
  return g.floor();
}
const KB = { scr: [Math.log10(3), Math.log10(8), 6, 0], gran: [Math.log10(2), Math.log10(4), undefined, 0.05], sch: [1, Math.log10(3), undefined, 0.05] };
const kbCost = (k, l) => costLog(KB[k][0], KB[k][1], l, KB[k][3]);
function buyKb(k, max) { return buyGeneric('K', KB[k][0], KB[k][1], () => player.kb[k], v => player.kb[k] = v, max, KB[k][2], KB[k][3]); }
const INSC_MS = [
  { n: 3, id: 't10', d: tx('Thoughts ×10',0) },
  { n: 6, id: 'half', d: tx('Runs start with a half-full tribe',0) },
  { n: 10, id: 'keepU', d: tx('Keep tribal discoveries',0) },
  { n: 12, id: 'split', d: tx('Division of labour: automatic split',0) },
  { n: 15, id: 'aShel', d: tx('Autobuy Shelters',0) },
  { n: 20, id: 'aTool', d: tx('Autobuy Stone Tools',0) },
];
const inscMs = i => player.insc >= INSC_MS[i].n;
const inscHas = id => player.insc >= INSC_MS.find(m => m.id === id).n;
function resetInsc() {
  player.T = D(0); player.runTime = 0; player.runBest = D(0);
  if (!hasDU('du1')) player.b = { shelter: 0, tools: 0 };
  player.pop = inscHas('half') ? Math.max(5, popCap() * 0.5) : 5;
  if (!inscHas('keepU')) player.u = {};
  resetSys(1);
}
function addK(g) { player.K = player.K.add(g); player.totalK = player.totalK.add(g); player.kRun = player.kRun.add(g); }
function doInscribe() {
  if (!canInsc() || inExp(3)) return false;
  addK(inscGain()); player.insc++;
  resetInsc(); return true;
}
defSys({
  id: 'gold', ch: 2, layer: 2, unlock: () => ownDisc('d9'), how: tx('Discover Coinage',0),
  keepU: () => revHas('keepW'), keepB: () => revHas('keepGold'), keepR: () => (revHas('keepGold') ? 0.1 : 0),
  name: tx('Treasury',0), res: tx('Gold',0),
  rate: () => { let r = D(0.2 * Math.pow(lg1(player.K), 2)).mul(Decimal.pow(2, sL('gold', 'mk'))); if (sU('gold', 'w3')) r = r.mul(Math.max(1, player.b.shelter)); return r; },
  effTxt: () => tx(`Gold per second = 0.2 × log(Knowledge)² × Markets`,0),
  buys: [
    { id: 'mk', base: 1, inc: 0.5, q: 0.02, name: tx('Markets',0), desc: tx('Gold ×2',0) },
    { id: 'mi', base: 2, inc: 0.8, q: 0.03, name: tx('Mints',0), desc: tx('Knowledge ×Gold^0.02 per level',0), eff: () => sR('gold').add(1).pow(0.02 * sL('gold', 'mi')), fx: x_ },
  ],
  upgs: [
    { id: 'w1', cost: 2, name: tx('Hanging Gardens',0), desc: tx('Tribe cap ×1000, growth ×10',0) },
    { id: 'w2', cost: 3, name: tx('Great Pyramid',0), desc: tx('Every Shelter level also gives Thoughts ×1.15',0), eff: () => Math.pow(1.15, player.b.shelter), fx: x_ },
    { id: 'w3', cost: 4.5, name: tx('Colossus',0), desc: tx('Gold ×Shelter level',0) },
    { id: 'w4', cost: 6, name: tx('Lighthouse',0), desc: tx('+1 Canon tablet',0) },
    { id: 'w5', cost: 8, name: tx('Great Library',0), desc: tx('Knowledge ×Gold^0.3',0), eff: () => sR('gold').add(1).pow(0.3), fx: x_ },
    { id: 'w6', cost: 10, name: tx('Terracotta Army',0), desc: tx('Thoughts ^1.05',0) },
  ],
});

/* =================================================================
   CHAPTER 3 — EXPERIMENTS (Science)  + Industry (Energy) and Patents
   ================================================================= */
const EXPS = [
  { g0: 80, name: tx('Geocentrism',0), rule: tx('Tribe cap fixed at 50',0), reward: tx('Shelter effect +0.3',0) },
  { g0: 74, name: tx('Alchemy',0), rule: tx('The Canon is silent',0), reward: tx('+1 Canon tablet (up to 3)',0) },
  { g0: 78, name: tx('Miasma',0), rule: tx('Thoughts ^0.75',0), reward: tx('Thoughts exponent +0.04',0) },
  { g0: 70, name: tx('Censorship',0), rule: tx('Knowledge does nothing; no Inscribing',0), reward: tx('Knowledge ×1000',0) },
  { g0: 84, name: tx('Phlogiston',0), rule: tx('Tribe costs scale 50% faster',0), reward: tx('Tribe cost scaling −4%; Energy ×10',0) },
  { g0: 90, name: tx('Luddism',0), rule: tx('At most 30% may think',0), reward: tx('Science ×(completions + 1)²',0) },
];
const EXP_GM = 1.55;
const inExp = i => player.exps.includes(i);
// goals rise ×1.55 (in orders of magnitude) per completion; Electromagnetism lowers them by 15%
const expGoal = i => EXPS[i].g0 * Math.pow(EXP_GM, player.expC[i]) * (hasSU('s9') ? 0.85 : 1);
function runGoal() { if (!player.exps.length) return Infinity; let g = Math.max(...player.exps.map(expGoal)); if (player.exps.length > 1) g *= 1.15; return g; }
const maxExps = () => (hasSU('s1') ? 2 : 1);
function enterExp(i) {
  if (inExp(i) || player.expC[i] >= 5 || player.exps.length >= maxExps() || player.chapter < 3) return false;
  if (!player.exps.length) resetRev(); player.exps.push(i); return true;
}
function leaveExps() { if (!player.exps.length) return; player.exps = []; resetRev(); }
const sExp = () => 1;
const sEffect = () => softcap(player.S.add(1).pow(sExp()), 100, 0.5);
const totalComp = () => player.expC.reduce((a, b) => a + b, 0);
function sMult() {
  let m = Decimal.pow(2, player.sb.tele).mul(Math.pow(1 + player.expC[5], 2));
  if (digHas('s5')) m = m.mul(5);
  if (hasSU('s3')) m = m.mul(player.revs + 1);
  if (hasSU('s5')) m = m.mul(Decimal.pow(2, totalComp()));
  m = m.mul(player.Dt.add(1).pow(0.5));
  if (hasDU('du12')) m = m.mul(player.Dt.add(1).pow(0.5));
  return m;
}
const canRev = () => lg(player.T) >= REQ.rev && player.chapter >= 3;
const revBasis = () => (hasSU('s3') ? player.T.max(player.revBest) : player.T);
function revGain() {
  if (!canRev()) return D(0);
  let g = P10((lg(revBasis()) - REQ.rev) * GAIN.rev).mul(sMult());
  if (sU('code', 'a2')) g = g.pow(1.1);
  return g.floor();
}
const SCI_UPGS = [
  { id: 's1', cost: 1e3, name: tx('Controlled Study',0), desc: tx('Run two experiments at once',0) },
  { id: 's2', cost: 1e4, name: tx('Steam Power',0), desc: tx('Opens Industry: factories make Energy',0) },
  { id: 's3', cost: 3.16e6, name: tx('Calculus',0), desc: tx('Revolutions count the most Thoughts reached this Revolution; Science ×(Revolutions + 1)',0) },
  { id: 's4', cost: 1e10, name: tx('Newtonian Mechanics',0), desc: tx('Thoughts ^1.1',0) },
  { id: 's5', cost: 1e23, name: tx('Scientific Method',0), desc: tx('Science ×2 per experiment completion; completing one also grants a Revolution\'s worth of Science',0), eff: () => Math.pow(2, totalComp()), fx: x_ },
  { id: 's6', cost: 3.16e30, name: tx('Germ Theory',0), desc: tx('Tribe cap ×10⁶, growth ×10, no slowdown near the cap',0) },
  { id: 's7', cost: 3.16e35, name: tx('Electricity',0), desc: tx('Opens Patents (paid with Energy); Telegraph levels also count as Railway levels',0) },
  { id: 's8', cost: 3.16e48, name: tx('Evolution',0), desc: tx('Thoughts ×(completions + 1)^completions',0), eff: () => Decimal.pow(totalComp() + 1, totalComp()), fx: x_ },
  { id: 's9', cost: 3.16e50, name: tx('Electromagnetism',0), desc: tx('Experiment goals 15% lower (in orders of magnitude)',0) },
  { id: 's10', cost: 1e55, name: tx('Thermodynamics',0), desc: tx('Energy effect exponent 0.5 → 0.8',0) },
];
const SU_ = Object.fromEntries(SCI_UPGS.map(u => [u.id, u]));
const hasSU = id => !!player.su[id];
function buySU(id) { const u = SU_[id]; if (!u || hasSU(id) || player.S.lt(u.cost)) return false; player.S = player.S.sub(u.cost); player.su[id] = true; return true; }
const SB = { steam: [0, Math.log10(3)], rail: [Math.log10(2), Math.log10(3)], tele: [Math.log10(5), Math.log10(4)] }, SQ = 0.05;
const sbCost = (k, l) => costLog(SB[k][0], SB[k][1], l, SQ);
function buySb(k, max) { return buyGeneric('S', SB[k][0], SB[k][1], () => player.sb[k], v => player.sb[k] = v, max, undefined, SQ); }
const REV_MS = [
  { n: 2, id: 'keepScr', d: tx('Keep Scriptoria',0) },
  { n: 4, id: 'k5', d: tx('Knowledge gain ×5',0) },
  { n: 5, id: 'keepW', d: tx('Keep Wonders (Treasury upgrades)',0) },
  { n: 7, id: 'passK', d: tx('Gain 10% of Inscribe Knowledge per second',0) },
  { n: 10, id: 'autoInsc', d: tx('Unlock auto-Inscribe',0) },
  { n: 12, id: 'keepGold', d: tx('Keep Markets, Mints and 10% of your Gold',0) },
  { n: 14, id: 'autoKb', d: tx('Autobuy Knowledge buildings',0) },
  { n: 20, id: 'slot', d: tx('+1 Canon tablet',0) },
];
const revMs = i => player.revs >= REV_MS[i].n;
const revHas = id => player.revs >= REV_MS.find(m => m.id === id).n;
function resetRev() {
  const keepK = hasDU('du2') ? player.K.mul(0.1).floor() : D(0);
  resetInsc(); player.K = keepK; player.kRun = keepK; player.revTime = 0; player.revBest = D(0);
  player.kb = { scr: revHas('keepScr') ? player.kb.scr : 0, gran: 0, sch: 0 };
  resetSys(2);
  while (player.canon.length > canonSlots()) unslot(player.canon[player.canon.length - 1]);
}
function addS(g) { player.S = player.S.add(g); player.totalS = player.totalS.add(g); }
function doRevolution() {
  if (!canRev() || player.exps.length) return false;
  addS(revGain()); player.revs++;
  resetRev(); return true;
}
function checkExps() {
  if (!player.exps.length || lg(player.T) < runGoal()) return;
  for (const i of player.exps) player.expC[i] = Math.min(5, player.expC[i] + 1);
  player.exps = []; player.msgs.push({ type: 'exp' });
  if (hasSU('s5') && canRev()) addS(revGain());
}
const energyExp = () => (hasSU('s10') ? 0.8 : 0.5) + 0.05 * sL('energy', 'grid');
defSys({
  id: 'energy', ch: 3, layer: 3, unlock: () => hasSU('s2'), how: tx('Buy Steam Power',0),
  upgReq: tx('Needs Electricity',0),
  keepU: () => digHas('keepPat'), keepB: () => digHas('keepInd'), keepR: () => (digHas('keepInd') ? 0.1 : 0),
  name: tx('Industry',0), res: tx('Energy',0),
  rate: () => {
    let r = Decimal.pow(2, sL('energy', 'coal')).mul(Decimal.pow(3, sL('energy', 'fac'))).mul(Decimal.pow(1.5, player.sb.steam)).mul(Math.pow(10, player.expC[4]));
    if (sU('energy', 'p4')) r = r.mul(lg1(player.S) + 1);
    if (sU('energy', 'p6')) r = r.mul(Decimal.pow(3, totalComp()));
    return r;
  },
  eff: () => sR('energy').add(1).pow(energyExp()),
  effTxt: () => tx(`Thoughts ×Energy^${energyExp().toFixed(2)} = ×${fmt(sysEff('energy'))}. Every Steam Engine also gives Energy ×1.5`,0),
  buys: [
    { id: 'coal', cur: 'S', base: 2, inc: 0.7, q: 0.03, name: tx('Coal Mines',0), desc: tx('Energy ×2 (paid with Science)',0) },
    { id: 'fac', base: 1, inc: () => (sU('energy', 'p3') ? 0.5 : 1), q: 0.05, name: tx('Factories',0), desc: tx('Energy ×3',0) },
    { id: 'grid', base: 4, inc: 2, q: 0.1, max: 10, name: tx('Power Grid',0), desc: tx('Energy effect exponent +0.05',0) },
  ],
  upgs: [
    { id: 'p1', cost: 8, req: () => hasSU('s7'), name: tx('Light Bulb',0), desc: tx('Tribe cap ×1000; Thoughts ×10',0) },
    { id: 'p2', cost: 13, req: () => hasSU('s7'), name: tx('Phonograph',0), desc: tx('Knowledge ×Energy^0.2',0), eff: () => sR('energy').add(1).pow(0.2), fx: x_ },
    { id: 'p3', cost: 19, req: () => hasSU('s7'), name: tx('Assembly Line',0), desc: tx('Factory cost scaling halved',0) },
    { id: 'p4', cost: 26, req: () => hasSU('s7'), name: tx('Dynamo',0), desc: tx('Energy ×(digits of Science)',0), eff: () => lg1(player.S) + 1, fx: x_ },
    { id: 'p5', cost: 34, req: () => hasSU('s7'), name: tx('Internal Combustion',0), desc: tx('Railways ×3 → ×10',0) },
    { id: 'p6', cost: 43, req: () => hasSU('s7'), name: tx('Radioactivity',0), desc: tx('Energy ×3 per experiment completion',0), eff: () => Decimal.pow(3, totalComp()), fx: x_ },
  ],
});

/* =================================================================
   CHAPTER 4 — THE NETWORK (Data)  + Software (Code) and Users
   ================================================================= */
const DATA_UPGS = [
  { id: 'du1', cost: 10, name: tx('Telephone',0), desc: tx('Inscribing no longer resets Shelters and Stone Tools; Thoughts ×10²⁰',0) },
  { id: 'du2', cost: 300, name: tx('Radio',0), desc: tx('Revolutions keep 10% of your Knowledge; Knowledge gain ^1.1',0) },
  { id: 'du3', cost: 4.90e8, name: tx('ENIAC',0), desc: tx('Thoughts ×(nodes + 1)^(nodes + 1); opens Software',0), eff: () => Decimal.pow(player.net + 1, player.net + 1), fx: x_ },
  { id: 'du4', cost: 2.95e19, name: tx('Transistor',0), desc: tx("Start Moore's law: transistors double over time up to the process-node limit. Thoughts ×Transistors^0.15",0) },
  { id: 'du5', cost: 9.77e20, name: tx('Integrated Circuit',0), desc: tx('Doubling twice as fast; each process node allows 10¹⁵ instead of 10¹⁰ more',0) },
  { id: 'du6', cost: 6.46e21, name: tx('ARPANET',0), desc: tx('Node cost scaling ×1.6 → ×1.4; every node raises the Thoughts exponent by 0.1% (up to ^1.25); opens Users',0), eff: () => Math.min(1.25, 1 + 0.001 * player.net), fx: e_ },
  { id: 'du7', cost: 1.10e39, name: tx('Personal Computer',0), desc: tx('Digitizing counts the most Thoughts reached this Digitization; Code ×10',0) },
  { id: 'du8', cost: 1.62e40, name: tx('World Wide Web',0), desc: tx('User cap ×100; network effect ^2 → ^2.5',0) },
  { id: 'du9', cost: 5.37e41, name: tx('Search Engine',0), desc: tx('+2 Canon tablets; Data ×tablets²',0), eff: () => Math.pow(canonSlots(), 2), fx: x_ },
  { id: 'du10', cost: 1.02e45, name: tx('Smartphone',0), desc: tx('User cap ×100; Thoughts ^(1 + log(transistors) ÷ 600), up to ^1.15',0), eff: () => Math.min(1.15, 1 + lg1(player.trans) / 600), fx: e_ },
  { id: 'du11', cost: 1.82e56, name: tx('Cloud',0), desc: tx('Transistors are kept when you Scale up; Code ×Users^0.1',0) },
  { id: 'du12', cost: 9.12e58, name: tx('Big Data',0), desc: tx('Knowledge and Science ×Data^0.5; Thoughts ^1.1',0) },
];
const DD_ = Object.fromEntries(DATA_UPGS.map(u => [u.id, u]));
const hasDU = id => !!player.du[id];
function buyDU(id) { const u = DD_[id]; if (!u || hasDU(id) || !prevOwned(DATA_UPGS, id, hasDU) || player.Dt.lt(u.cost)) return false; player.Dt = player.Dt.sub(u.cost); player.du[id] = true; return true; }
const PROC_NAMES = ['10 µm', '3 µm', '1 µm', '800 nm', '350 nm', '130 nm', '65 nm', '32 nm', '14 nm', '7 nm', '3 nm', '2 nm', '1 nm'];
const PROC_MAX = PROC_NAMES.length - 1;
const netInc = () => Math.log10(hasDU('du6') ? 1.4 : 1.6) * (sU('code', 'a1') ? 0.8 : 1);
const NQ = 0.004;
const netCost = n => costLog(Math.log10(2), netInc(), n, NQ);
const procCost = l => costLog(1, 0.9, l);
function buyNet(max) { return buyGeneric('Dt', Math.log10(2), netInc(), () => player.net, v => player.net = v, max, undefined, NQ); }
function buyProc(max) { if (!hasDU('du4')) return false; return buyGeneric('Dt', 1, 0.9, () => player.proc, v => player.proc = v, max, PROC_MAX); }
const netValue = () => 1 + player.net * (player.net - 1) / 2;
const netExp = () => (hasDU('du8') ? 2.5 : 2);
const mooreDbl = () => (hasDU('du5') ? 3 : 6) / (sU('code', 'a5') ? 2 : 1);
const transCapLog = () => 8 + (hasDU('du5') ? 15 : 10) * player.proc;
const transExp = () => 0.15;
const dEffect = () => softcap(player.Dt.add(1).pow(1.5), 30, 0.5);
function dMult() {
  let m = D(1);
  if (hasDU('du9')) m = m.mul(DD_.du9.eff());
  const c = sysEff('code'); if (c) m = m.mul(c);
  if (sysOn('users')) m = m.mul(sR('users').add(1).pow(0.2));
  return m;
}
const canDig = () => lg(player.T) >= REQ.dig && player.chapter >= 4;
const digBasis = () => (hasDU('du7') ? player.T.max(player.digBest) : player.T);
// Data grows with (log Thoughts − requirement)^0.6, so late-chapter inflation does not flood it
function digGain() { if (!canDig()) return D(0); return P10(Math.pow(Math.max(0, lg(digBasis()) - REQ.dig), 0.6) * GAIN.dig).mul(dMult()).floor(); }
const DIG_MS = [
  { n: 2, id: 'keepSU', d: tx('Keep Science upgrades',0) },
  { n: 4, id: 's5', d: tx('Science gain ×5',0) },
  { n: 6, id: 'keepSB', d: tx('Keep Science buildings and 10% of your Science',0) },
  { n: 9, id: 'passS', d: tx('Gain 10% of Revolution Science per second',0) },
  { n: 12, id: 'autoRev', d: tx('Unlock auto-Revolution',0) },
  { n: 12, id: 'keepPat', d: tx('Keep Patents (Industry upgrades)',0) },
  { n: 16, id: 'autoSb', d: tx('Autobuy Science buildings',0) },
  { n: 20, id: 'keepInd', d: tx('Keep Coal Mines, Factories, Power Grid and 10% of your Energy',0) },
];
const digMs = i => player.digs >= DIG_MS[i].n;
const digHas = id => player.digs >= DIG_MS.find(m => m.id === id).n;
function resetDig() {
  player.exps = []; resetRev(); player.digTime = 0; player.digBest = D(0);
  player.S = digHas('keepSB') ? player.S.mul(0.1).floor() : D(0);
  if (!digHas('keepSU')) player.su = {};
  if (!digHas('keepSB')) player.sb = { steam: 0, rail: 0, tele: 0 };
  resetSys(3);
}
function doDigitize() {
  if (!canDig()) return false;
  const g = digGain(); player.Dt = player.Dt.add(g); player.totalD = player.totalD.add(g); player.digs++;
  resetDig(); return true;
}
const codeExp = () => (sU('code', 'a6') ? Math.min(1.1, 1 + lg1(sR('code')) / 800) : 1);
defSys({
  id: 'code', ch: 4, layer: 4, unlock: () => hasDU('du3'), how: tx('Buy ENIAC',0),
  keepU: () => scaleHas('keepApps'), keepB: () => scaleHas('keepNetSys'), keepR: () => (scaleHas('keepNetSys') ? 0.1 : 0),
  name: tx('Software',0), res: tx('Code',0),
  rate: () => {
    let r = Decimal.pow(2, sL('code', 'prog')).mul(Decimal.pow(3, sL('code', 'comp')));
    if (hasDU('du11') && sysOn('users')) r = r.mul(sR('users').add(1).pow(0.1));
    if (sU('code', 'a4')) r = r.mul(player.net + 1);
    if (hasDU('du7')) r = r.mul(10);
    return r;
  },
  eff: () => sR('code').add(1).pow(0.1),
  effTxt: () => tx(`Data ×Code^0.1 = ×${fmt(sysEff('code'))}`,0),
  buys: [
    { id: 'prog', cur: 'Dt', base: 4, inc: 0.6, q: 0.03, name: tx('Programmers',0), desc: tx('Code ×2 (paid with Data)',0) },
    { id: 'comp', base: 1, inc: 1, q: 0.05, name: tx('Compilers',0), desc: tx('Code ×3',0) },
  ],
  upgs: [
    { id: 'a1', cost: 4, name: tx('Operating System',0), desc: tx('Node cost scaling −20%',0) },
    { id: 'a2', cost: 7, name: tx('Spreadsheet',0), desc: tx('Science gain ^1.1',0) },
    { id: 'a3', cost: 10, name: tx('PageRank',0), desc: tx('Thoughts ^1.05',0) },
    { id: 'a4', cost: 14, name: tx('Open Source',0), desc: tx('Code ×(nodes + 1)',0) },
    { id: 'a5', cost: 18, name: tx('Optimizing Compiler',0), desc: tx("Moore's law doubles twice as fast",0) },
    { id: 'a6', cost: 22, name: tx('Machine Learning',0), desc: tx('Thoughts ^(1 + log(Code) ÷ 800), up to ^1.1',0), eff: () => codeExp(), fx: e_ },
  ],
});
const userCap = () => D(1e3).mul(Math.pow(player.net + 1, 2)).mul(P10(sL('users', 'srv'))).mul(hasDU('du8') ? 100 : 1).mul(hasDU('du10') ? 100 : 1).mul(sU('users', 'm3') ? 1e4 : 1);
const userExp = () => 1 + Math.min(0.5, lg1(sR('users')) / 100);
defSys({
  id: 'users', ch: 4, layer: 4, unlock: () => hasDU('du6'), how: tx('Buy ARPANET',0),
  keepU: () => scaleHas('keepApps'), keepB: () => scaleHas('keepNetSys'), keepR: () => (scaleHas('keepNetSys') ? 0.1 : 0),
  name: tx('Users',0), res: tx('Users',0),
  // logistic growth toward the cap: people join because their friends are already there
  rate: () => { const U = sR('users'), cap = userCap(); const g = 0.02 * Math.pow(1.3, sL('users', 'viral')) * (sU('users', 'm1') ? 3 : 1); return U.mul(g).mul(Decimal.max(0, D(1).sub(U.div(cap)))).add(1); },
  cap: () => userCap(),
  eff: () => userExp(),
  effTxt: () => tx(`Thoughts ^${userExp().toFixed(3)} (1 + log(Users) ÷ 100, up to ^1.5) · Data ×Users^0.2 · cap ${fmt(userCap())}`,0),
  buys: [
    { id: 'viral', cur: 'Dt', base: 5, inc: 1, q: 0.06, name: tx('Viral Loops',0), desc: tx('User growth ×1.3',0) },
    { id: 'srv', cur: 'Dt', base: 6, inc: 2, q: 0.1, name: tx('Servers',0), desc: tx('User cap ×10',0) },
  ],
  upgs: [
    { id: 'm1', cur: 'Dt', cost: 10, name: tx('Social Media',0), desc: tx('User growth ×3',0) },
    { id: 'm2', cur: 'Dt', cost: 14, name: tx('Wikipedia',0), desc: tx('Knowledge ×Users^0.5',0) },
    { id: 'm3', cur: 'Dt', cost: 19, name: tx('Mobile Internet',0), desc: tx('User cap ×10,000',0) },
  ],
});

/* =================================================================
   CHAPTER 5 — TRAINING (Compute)  + Research Lab, Datasets, Chip Fabs
   ================================================================= */
const BREAKS = [
  { id: 'b1', cost: 1.32e20, name: tx('AlexNet',0), desc: tx('Compute ×3',0) },
  { id: 'b2', cost: 3.98e31, name: tx('Attention',0), desc: tx('A ×0.7; opens the Research Lab',0) },
  { id: 'b3', cost: 3.24e40, name: tx('Transformer',0), desc: tx('E −0.15, A ×0.5',0) },
  { id: 'b4', cost: 2.14e41, name: tx('Scaling Laws',0), desc: tx('Reveals the optimal split; Compute ×5; opens Datasets',0) },
  { id: 'b5', cost: 1.82e44, name: tx('RLHF',0), desc: tx('E −0.1',0) },
  { id: 'b6', cost: 7.08e44, name: tx('Mixture of Experts',0), desc: tx('α +0.04; opens Chip Fabs',0) },
  { id: 'b7', cost: 1.10e57, name: tx('Synthetic Data',0), desc: tx('β +0.04, B ×0.5',0) },
  { id: 'b8', cost: 1.23e58, name: tx('Reasoning',0), desc: tx('E −0.15',0) },
  { id: 'b9', cost: 3.63e58, name: tx('Agents',0), desc: tx('E −0.1; auto-train; training no longer spends Compute',0) },
  { id: 'b10', cost: 2.51e68, name: tx('Humanoid Robots',0), desc: tx('Score effect ×1.5',0) },
  { id: 'b11', cost: 3.63e71, name: tx('Automated Research',0), desc: tx('E −0.08',0) },
];
const BU_ = Object.fromEntries(BREAKS.map(u => [u.id, u]));
const hasBU = id => !!player.bu[id];
function buyBU(id) { const u = BU_[id]; if (!u || hasBU(id) || !prevOwned(BREAKS, id, hasBU) || player.C.lt(u.cost)) return false; player.C = player.C.sub(u.cost); player.bu[id] = true; return true; }
function lossParams() {
  let E = 1.69, A = 406, B = 411, a = 0.34, b = 0.28;
  if (hasBU('b2')) A *= 0.7; if (hasBU('b3')) { E -= 0.15; A *= 0.5; } if (hasBU('b5')) E -= 0.1;
  if (hasBU('b6')) a += 0.04; if (hasBU('b7')) { b += 0.04; B *= 0.5; } if (hasBU('b8')) E -= 0.15;
  if (hasBU('b9')) E -= 0.1; if (hasBU('b11')) E -= 0.08;
  if (sU('lab', 'r1')) A *= 0.8; if (sU('lab', 'r3')) B *= 0.8; if (sU('lab', 'r6')) E -= 0.03;
  if (sysOn('tokens')) B /= tokenDiv();
  if (sU('tokens', 't2')) b += 0.02; if (sU('tokens', 't3')) a += 0.02; if (sU('tokens', 't4')) E -= 0.05;
  return { E, A, B, a, b };
}
function lossAt(logC, f) { const p = lossParams(); return p.E + p.A * Math.pow(10, -p.a * f * logC) + p.B * Math.pow(10, -p.b * (1 - f) * logC); }
const score = L => Math.max(0, 300 * (1 / L - 0.25));
function optimalSplit(logC) { let bf = 0.5, bl = Infinity; for (let f = 0.02; f < 0.99; f += 0.01) { const l = lossAt(logC, f); if (l < bl) { bl = l; bf = f; } } return Math.round(bf * 100) / 100; }
// the best model raises the Thoughts exponent: ^(1 + score ÷ 2000), more with Humanoid Robots and Distillation
const qExpo = () => 1 + player.best.Q / 2000 * (hasBU('b10') ? 1.5 : 1) * (sU('lab', 'r5') ? 1.2 : 1);
const qEffectLog = () => 0;
const trainFree = () => hasBU('b9');
function doTrain(auto) {
  if (player.C.lte(1)) return false;
  const logC = lg(player.C), L = lossAt(logC, player.split), Q = score(L);
  player.trains++; player.lastTrainC = logC;
  if (!trainFree()) player.C = D(0);
  if (Q > player.best.Q) player.best = { Q, L, logC, f: player.split };
  if (!auto) player.msgs.push({ type: 'train', Q, L });
  return true;
}
function cMult() {
  const gpuB = 2 + (sysOn('wafers') ? lg1(sR('wafers')) / 10 : 0);
  let m = Decimal.pow(gpuB, player.cb.gpu).mul(Decimal.pow(5, player.cb.dc)).mul(1 + player.best.Q);
  if (hasBU('b1')) m = m.mul(3); if (hasBU('b4')) m = m.mul(5);
  const lab = sysEff('lab'); if (lab) m = m.mul(lab);
  if (sU('lab', 'r2')) m = m.mul(10);
  if (sU('lab', 'r4')) m = m.mul(sR('lab').add(1).pow(0.1));
  if (sU('wafers', 'f2')) m = m.mul(100);
  if (sU('nano', 'n6')) m = m.mul(1e10);
  return m;
}
const canScale = () => lg(player.T) >= REQ.scale && player.chapter >= 5;
function scaleGain() { if (!canScale()) return D(0); return P10(18 + GAIN.scale * Math.log10(lg(player.T) / REQ.scale)).mul(cMult()); }
const CB = { gpu: [18, 1], dc: [20, 2], q: 0.02 };
const cbInc = k => CB[k][1] * (k === 'gpu' && sU('wafers', 'f3') ? 0.5 : 1);
const cbCost = (k, l) => costLog(CB[k][0], cbInc(k), l, CB.q);
function buyCb(k, max) { return buyGeneric('C', CB[k][0], cbInc(k), () => player.cb[k], v => player.cb[k] = v, max, undefined, CB.q); }
const SCALE_MS = [
  { n: 1, id: 'keepDU', d: tx('Keep Data upgrades',0) },
  { n: 2, id: 'autoDig', d: tx('Unlock auto-Digitize',0) },
  { n: 3, id: 'keepNet', d: tx('Keep nodes and process node',0) },
  { n: 5, id: 'passD', d: tx('Passive Data (10%/s)',0) },
  { n: 25, id: 'autoScale', d: tx('Unlock auto-Scale up',0) },
  { n: 40, id: 'keepApps', d: tx('Keep Software and Users upgrades',0) },
  { n: 80, id: 'keepNetSys', d: tx('Keep Programmers, Compilers, Viral Loops, Servers and 10% of Code and Users',0) },
];
const scaleMs = i => player.scales >= SCALE_MS[i].n;
const scaleHas = id => player.scales >= SCALE_MS.find(m => m.id === id).n;
function resetScale() {
  resetDig(); player.Dt = D(0); if (!hasDU('du11')) player.trans = D(1); player.scaleTime = 0;
  if (!scaleHas('keepDU')) player.du = {};
  if (!scaleHas('keepNet')) { player.net = 0; player.proc = 0; }
  resetSys(4);
}
function doScale() {
  if (!canScale()) return false;
  const g = scaleGain(); player.C = player.C.add(g); player.totalC = player.totalC.add(g); player.scales++;
  resetScale(); return true;
}
defSys({
  id: 'lab', ch: 5, layer: 9, unlock: () => hasBU('b2'), how: tx('Buy Attention',0),
  name: tx('Research Lab',0), res: tx('Papers',0),
  rate: () => Decimal.pow(2, sL('lab', 'res')).mul(Decimal.pow(3, sL('lab', 'conf'))).mul(0.1),
  eff: () => sR('lab').add(1).pow(0.2),
  effTxt: () => tx(`Compute ×Papers^0.2 = ×${fmt(sysEff('lab'))}`,0),
  buys: [
    { id: 'res', cur: 'C', base: 19, inc: 0.6, q: 0.03, name: tx('Researchers',0), desc: tx('Papers ×2 (paid with Compute)',0) },
    { id: 'conf', base: 1, inc: 1, q: 0.05, name: tx('Conferences',0), desc: tx('Papers ×3',0) },
  ],
  upgs: [
    { id: 'r1', cost: 2, name: tx('Dropout',0), desc: tx('A ×0.8',0) },
    { id: 'r2', cost: 4, name: tx('Adam Optimizer',0), desc: tx('Compute ×10',0) },
    { id: 'r3', cost: 6, name: tx('Chinchilla',0), desc: tx('B ×0.8',0) },
    { id: 'r4', cost: 8, name: tx('FlashAttention',0), desc: tx('Compute ×Papers^0.1',0) },
    { id: 'r5', cost: 11, name: tx('Distillation',0), desc: tx('Score effect ×1.2',0) },
    { id: 'r6', cost: 14, name: tx('Constitutional AI',0), desc: tx('E −0.03',0) },
  ],
});
const tokenDiv = () => 1 + lg1(sR('tokens')) / 10;
defSys({
  id: 'tokens', ch: 5, layer: 9, unlock: () => hasBU('b4'), how: tx('Buy Scaling Laws',0),
  name: tx('Datasets',0), res: tx('Tokens',0),
  // crawlers read what users have written (Chapter 4)
  rate: () => sR('users').add(1).pow(0.1).mul(Decimal.pow(2, sL('tokens', 'crawl'))).mul(sU('tokens', 't1') ? 10 : 1),
  effTxt: () => tx(`B ÷${tokenDiv().toFixed(2)} (1 + log(Tokens) ÷ 10): lower loss from data. Tokens per second grow with Users^0.1`,0),
  buys: [
    { id: 'crawl', cur: 'C', base: 21, inc: 0.8, q: 0.03, name: tx('Web Crawlers',0), desc: tx('Tokens ×2 (paid with Compute)',0) },
  ],
  upgs: [
    { id: 't1', cost: 5, name: tx('Common Crawl',0), desc: tx('Tokens ×10',0) },
    { id: 't2', cost: 9, name: tx('Books Corpus',0), desc: tx('β +0.02',0) },
    { id: 't3', cost: 13, name: tx('Code Corpus',0), desc: tx('α +0.02',0) },
    { id: 't4', cost: 17.30103, name: tx('Multimodal Data',0), desc: tx('E −0.05',0) },
  ],
});
defSys({
  id: 'wafers', ch: 5, layer: 9, unlock: () => hasBU('b6'), how: tx('Buy Mixture of Experts',0),
  name: tx('Chip Fabs',0), res: tx('Wafers',0),
  rate: () => D(lg1(player.trans) + 1).mul(Decimal.pow(2, sL('wafers', 'fab'))),
  effTxt: () => tx(`GPU Clusters ×${(2 + lg1(sR('wafers')) / 10).toFixed(2)} each (2 + log(Wafers) ÷ 10). Wafers per second follow log(transistors)`,0),
  buys: [
    { id: 'fab', cur: 'C', base: 31, inc: 0.7, q: 0.03, name: tx('Fabs',0), desc: tx('Wafers ×2 (paid with Compute)',0) },
  ],
  upgs: [
    { id: 'f1', cost: 4, name: tx('EUV Lithography',0), desc: tx('Wafers ×100',0) },
    { id: 'f2', cost: 8, name: tx('HBM Memory',0), desc: tx('Compute ×100',0) },
    { id: 'f3', cost: 12, name: tx('TPU',0), desc: tx('GPU Cluster cost scaling halved',0) },
  ],
});

/* ---------------- Thought production ---------------- */
function gainMult() {
  let m = Decimal.pow(toolBase(), player.b.tools);
  if (hasU('u1')) m = m.mul(2); if (hasU('u2')) m = m.mul(TU.u2.eff()); if (hasU('u4')) m = m.mul(TU.u4.eff());
  if (hasU('u6')) m = m.mul(1 + TU.u6.eff()); if (hasU('u7')) m = m.mul(3); if (hasU('u10')) m = m.mul(5); if (hasU('u11')) m = m.mul(2);
  if (inscHas('t10')) m = m.mul(10);
  m = m.mul(kEffect());
  for (const id of ['d1', 'd3', 'd5', 'd6', 'd10']) m = m.mul(discMul(id));
  if (sOnU('gold', 'w2')) m = m.mul(Decimal.pow(1.15, player.b.shelter));
  m = m.mul(sEffect()).mul(Decimal.pow(3, player.sb.steam));
  const en = sysEff('energy'); if (en) m = m.mul(en);
  if (sU('energy', 'p1')) m = m.mul(10);
  if (hasSU('s8')) m = m.mul(SU_.s8.eff());
  m = m.mul(dEffect()).mul(Decimal.pow(netValue(), netExp()));
  if (hasDU('du1')) m = m.mul(1e20);
  if (hasDU('du3')) m = m.mul(DD_.du3.eff());
  if (hasDU('du4')) m = m.mul(player.trans.pow(transExp()));
  return m;
}
// exponent boosts multiply together and apply to the whole Thought production
function gainExpo() {
  let e = 1 + 0.04 * player.expC[2];
  if (inExp(2)) e *= 0.75;
  if (sOnU('gold', 'w6')) e *= 1.05;
  if (hasSU('s4')) e *= 1.1;
  if (hasDU('du6')) e *= DD_.du6.eff();
  if (hasDU('du10')) e *= DD_.du10.eff();
  if (hasDU('du12')) e *= 1.1;
  if (sOnU('code', 'a3')) e *= 1.05;
  if (sOnU('code', 'a6')) e *= codeExp();
  if (sysOn('users')) e *= userExp();
  e *= qExpo();
  if (sysOn('uploads')) e *= uploadExp();
  if (sU('sims', 'x1')) e *= 1.2;
  return e;
}
function thoughtGain() {
  const th = thinkers(); if (th <= 0) return D(0);
  let g = D(0.042 * th).mul(gainMult());
  const e = gainExpo(); if (e !== 1 && g.gt(1)) g = g.pow(e);
  // past 10^20000 per second, production grows at half speed (in orders of magnitude)
  return softcap(g, TSC, 0.5);
}

/* =================================================================
   CHAPTER 6 — MIND (Intelligence + Alignment)  + Nanotech, Uploads, Simulations
   ================================================================= */
const AUGS = [
  { base: 1, inc: 0.6, q: 0.1, name: tx('Recursive Self-Improvement',0), desc: tx('α +0.04',0) },
  { base: 0.5, inc: 0.5, q: 0.2, name: tx('Nanobot Swarms',0), desc: tx('r ×1.6 (×2.2 with Utility Fog)',0) },
  { base: 2, inc: 0.8, q: 0.15, name: tx('Neocortex Cloud Link',0), desc: tx('Cognition exponent +0.04',0) },
  { base: 1, inc: 0.5, q: 0.08, name: tx('Alignment Research',0), desc: tx('Alignment repair ×1.6',0) },
];
const INTEL_MS = [
  { at: 1, d: tx('Nanobots in the bloodstream: r ×2',0) },
  { at: 3, d: tx('Full-immersion VR: α +0.05',0) },
  { at: 5, d: tx('Brain–cloud interface: r ×3',0) },
  { at: 7, d: tx('Uploaded minds: α +0.05',0) },
];
const intelUnlocked = () => player.chapter >= 6;
const intelMs = k => lg(player.intel) >= INTEL_MS[k].at;
function intelAlpha() { let a = 0.5 + 0.04 * player.aug[0]; if (intelMs(1)) a += 0.05; if (intelMs(3)) a += 0.05; if (sU('nano', 'n1')) a += 0.03; if (sU('sims', 'x2')) a += 0.03; return Math.min(a, ALPHA_MAX); }
const ALPHA_MAX = 0.75;
function intelRateParts() {
  return {
    base: INTEL_R,
    nano: Math.pow(sU('nano', 'n3') ? 2.2 : 1.6, Math.min(player.aug[1], 600)),
    ms: (intelMs(0) ? 2 : 1) * (intelMs(2) ? 3 : 1),
    thought: 1 + Math.min(2, Math.log10(Math.max(1, lg(player.T))) / 2),
    model: 1 + player.best.Q / 100,
    sys: (sysOn('nano') ? sR('nano').add(1).pow(0.02).toNumber() : 1) * (sysOn('uploads') ? 1 + lg1(sR('uploads')) / 4 : 1),
    align: player.align,
  };
}
function intelRate() { const q = intelRateParts(); return q.base * q.nano * q.ms * q.thought * q.model * q.sys * q.align; }
const alignDrift = () => 0.004 * Math.max(0, intelAlpha() - 0.5) * (sU('nano', 'n2') ? 0.5 : 1) * (sU('sims', 'x3') ? 0.5 : 1);
const alignRepair = () => 0.002 * Math.pow(1.6, player.aug[3]) * (sysOn('sims') ? 1 + lg1(sR('sims')) : 1);
const alignTarget = () => alignRepair() / (alignRepair() + alignDrift());
const intelExp = () => Math.min(1.2, 0.5 + 0.04 * player.aug[2] + (sU('nano', 'n5') ? 0.05 : 0));
function intelCap() { return player.chapter <= 6 ? 1e300 : Math.pow(10, INTEL_GOAL + (cosUnlocked() ? (massLog() - 24.78) * 0.1 : 0)); }
function intelEffect() { return intelUnlocked() ? Math.pow(Math.max(1, Math.min(1e12, player.intel.toNumber())), intelExp()) : 1; }
// Merged Minds makes the Neocortex Cloud Link 25% cheaper in orders of magnitude
const augCost = (i, l) => (AUGS[i].base + AUGS[i].inc * l + AUGS[i].q * l * l) * (i === 2 && sU('uploads', 'v3') ? 0.75 : 1);
function buyAug(i) {
  if (!intelUnlocked()) return false;
  const c = P10(augCost(i, player.aug[i]));
  if (player.intel.lt(c.add(1))) return false;
  player.intel = player.intel.sub(c).max(1); player.aug[i]++; return true;
}
defSys({
  id: 'nano', ch: 6, layer: 9, unlock: () => lg(player.intel) >= 1, how: tx('Reach 10 Intelligence',0),
  name: tx('Nanotechnology',0), res: tx('Nanites',0),
  rate: () => { let r = D(lg1(player.intel) + 1).mul(Decimal.pow(2, sL('nano', 'asm'))).mul(Decimal.pow(4, sL('nano', 'rep'))); if (sU('uploads', 'v2')) r = r.mul(sR('uploads').add(1).pow(0.2)); return r; },
  eff: () => sR('nano').add(1).pow(0.02),
  effTxt: () => tx(`r ×Nanites^0.02 = ×${fmt(sysEff('nano'))}`,0),
  buys: [
    { id: 'asm', base: 1, inc: () => (sU('nano', 'n4') ? 0.3 : 0.6), q: 0.03, name: tx('Assemblers',0), desc: tx('Nanites ×2',0) },
    { id: 'rep', cur: 'intel', base: 2, inc: 0.7, q: 0.06, name: tx('Replicators',0), desc: tx('Nanites ×4 (paid with Intelligence)',0) },
  ],
  upgs: [
    { id: 'n1', cost: 3, name: tx('Smart Dust',0), desc: tx('α +0.03',0) },
    { id: 'n2', cost: 6, name: tx('Medical Nanobots',0), desc: tx('Alignment drift ×0.5',0) },
    { id: 'n3', cost: 9, name: tx('Utility Fog',0), desc: tx('Nanobot Swarms r ×1.6 → ×2.2',0) },
    { id: 'n4', cost: 12, name: tx('Molecular Manufacturing',0), desc: tx('Assembler cost scaling halved',0) },
    { id: 'n5', cost: 16, name: tx('Neural Lace',0), desc: tx('Cognition exponent +0.05',0) },
    { id: 'n6', cost: 17.5, name: tx('Nanofabbed Chips',0), desc: tx('Compute ×10¹⁰',0) },
  ],
});
const uploadExp = () => 1 + lg1(sR('uploads')) / 30;
defSys({
  id: 'uploads', ch: 6, layer: 9, unlock: () => lg(player.intel) >= 3, how: tx('Reach 1,000 Intelligence',0),
  name: tx('Mind Uploads',0), res: tx('Uploads',0),
  rate: () => Decimal.pow(2, sL('uploads', 'scan')).mul(Decimal.pow(3, sL('uploads', 'farm'))).mul(sU('uploads', 'v1') ? sR('uploads').add(10).log10() : 1).mul(0.1),
  eff: () => uploadExp(),
  effTxt: () => tx(`Thoughts ^${uploadExp().toFixed(3)} (1 + log(Uploads) ÷ 30) · r ×${(1 + lg1(sR('uploads')) / 4).toFixed(2)} (1 + log(Uploads) ÷ 4)`,0),
  buys: [
    { id: 'scan', cur: 'intel', base: 4, inc: 0.6, q: 0.05, name: tx('Brain Scanners',0), desc: tx('Uploads ×2 (paid with Intelligence)',0) },
    { id: 'farm', cur: 'nano', base: 5, inc: 1, q: 0.05, name: tx('Server Farms',0), desc: tx('Uploads ×3 (paid with Nanites)',0) },
  ],
  upgs: [
    { id: 'v1', cost: 3, name: tx('Forking',0), desc: tx('Uploads ×log(Uploads)',0) },
    { id: 'v2', cost: 7, name: tx('Time Dilation',0), desc: tx('Nanites ×Uploads^0.2',0) },
    { id: 'v3', cost: 8, name: tx('Merged Minds',0), desc: tx('Neocortex Cloud Link is 25% cheaper (in orders of magnitude)',0) },
  ],
});
defSys({
  id: 'sims', ch: 6, layer: 9, unlock: () => lg(player.intel) >= 5, how: tx('Reach 100,000 Intelligence',0),
  name: tx('Simulations',0), res: tx('Insight',0),
  rate: () => D(lg1(sR('uploads')) + 1).mul(Decimal.pow(2, sL('sims', 'cl'))),
  effTxt: () => tx(`Alignment repair ×${(1 + lg1(sR('sims'))).toFixed(2)} (1 + log(Insight)). Insight per second follows log(Uploads)`,0),
  buys: [
    { id: 'cl', cur: 'uploads', base: 3, inc: 0.8, q: 0.05, name: tx('Simulation Clusters',0), desc: tx('Insight ×2 (paid with Uploads)',0) },
  ],
  upgs: [
    { id: 'x1', cost: 3, name: tx('Ancestor Simulation',0), desc: tx('Thoughts ^1.2',0) },
    { id: 'x2', cost: 6, name: tx('Simulated Science',0), desc: tx('α +0.03',0) },
    { id: 'x3', cost: 6.5, name: tx('Value Learning',0), desc: tx('Alignment drift ×0.5',0) },
  ],
});

/* =================================================================
   CHAPTER 7 — COSMOS  + Colonies and Contact
   ================================================================= */
const COS_B = [
  { base: 1, inc: 0.5, q: 0.04, name: tx('Probe Foundries',0), desc: tx('Probe production ×2',0) },
  { base: 1.5, inc: 0.6, q: 0.04, name: tx('Fusion Drives',0), desc: tx('Probe speed ×1.5',0) },
  { base: 1.5, inc: 0.9, q: 0.04, name: tx('Dyson Swarms',0), desc: tx('Computronium ×3',0) },
  { base: 3, inc: 2.2, q: 0.04, name: tx('Matter Compilers',0), desc: tx('Matter exponent +0.01',0) },
  { base: 6, inc: 2, q: 0.05, max: 10, name: tx('Relay Stations',0), desc: tx('Distance slowdown exponent −0.03',0) },
];
const COS_U = [
  { id: 'c3', cost: 3e3, name: tx('Self-Replication',0), desc: tx('Probe production ×log(probes)',0) },
  { id: 'c1', cost: 4e5, name: tx('Stellar Lifting',0), desc: tx('Computronium ×log(Matter)',0) },
  { id: 'c4', cost: 8e7, name: tx('Computronium Thrusters',0), desc: tx('Probe speed ×log(Computronium)²',0) },
  { id: 'c2', cost: 1.5e10, name: tx('Interstellar Probes',0), desc: tx('Cross the heliopause (1 ly); opens Colonies',0) },
  { id: 'c5', cost: 4e13, name: tx('Gravitational Slingshots',0), desc: tx('Probe speed ×(1 + log of the radius in km)',0) },
  { id: 'c6', cost: 8e16, name: tx('Black-Hole Computers',0), desc: tx('Computronium ×1000',0) },
  { id: 'c7', cost: 2e20, name: tx('Laser Sails',0), desc: tx('Distance slowdown starts at 1,000 ly instead of 1 ly',0) },
  { id: 'c8', cost: 6e24, name: tx('Traversable Wormholes',0), desc: tx('Cross the galactic rim (100,000 ly); probe speed ×10',0) },
  { id: 'c9', cost: 1e27, name: tx('Galactic Relay Web',0), desc: tx('Computronium ×probes^0.2',0) },
  { id: 'c10', cost: 2e30, name: tx('Spacetime Engineering',0), desc: tx('Cross the supercluster wall (10⁸ ly)',0) },
  { id: 'c11', cost: 5e31, name: tx('Riding Cosmic Inflation',0), desc: tx('Probe speed ×radius^0.25 (radius in ly)',0) },
];
const COS_BARRIERS = [1, 1e5, 1e8];
const CU_ = Object.fromEntries(COS_U.map(u => [u.id, u]));
const MASS_PTS = [
  [-9.15, 24.78, tx('Earth',0)], [-7.4, 24.8, tx('Earth–Moon',0)], [-4.8, 30.3, tx('Solar System',0)],
  [0.62, 30.6, tx('Alpha Centauri',0)], [3, 33.5, tx('Local stars',0)], [5, 42.2, tx('Milky Way',0)],
  [6.5, 42.6, tx('Local Group',0)], [8, 45.5, tx('Virgo Supercluster',0)], [8.7, 47, tx('Laniakea',0)],
  [10.64, 53.2, tx('Observable Universe',0)],
];
const cosUnlocked = () => player.chapter >= 7;
const hasC = id => !!player.cosU[id];
function massLogAt(r) {
  const P = MASS_PTS; if (r <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++) if (r <= P[i][0]) { const f = (r - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + f * (P[i][1] - P[i - 1][1]); }
  return P[P.length - 1][1];
}
const massLog = () => massLogAt(lg(player.radius));
function region() { const r = lg(player.radius); let n = MASS_PTS[0][2]; for (const p of MASS_PTS) if (r >= p[0] - 1e-9) n = p[2]; return n; }
const PROBE_RATE = 0.05, PROBE_V = 4e-10, LY_KM = 9.4607e12;
function probeRate() {
  let r = D(PROBE_RATE).mul(Decimal.pow(2, player.cosB[0]));
  if (hasC('c3')) r = r.mul(lg(player.probes.add(10)));
  if (sU('colony', 'k1')) r = r.mul(sR('colony').add(1).pow(0.05));
  return r;
}
function probeSpeed() { // light-years per second, per probe
  let v = D(PROBE_V).mul(Decimal.pow(sU('colony', 'k3') ? 1.75 : 1.5, player.cosB[1])).mul(1 + Math.min(3, Math.log10(Math.max(1, lg(player.intel)))));
  if (hasC('c4')) v = v.mul(Math.pow(lg(player.comp.add(10)), 2));
  if (hasC('c5')) v = v.mul(1 + Math.max(0, lg(player.radius.mul(LY_KM))));
  if (hasC('c8')) v = v.mul(10);
  if (hasC('c11')) v = v.mul(player.radius.max(1).pow(0.25));
  if (sU('signal', 'g2')) v = v.mul(10);
  return v;
}
const slowStart = () => (hasC('c7') ? 1000 : 1);
const slowExp = () => Math.max(0.15, 0.5 - 0.03 * player.cosB[4] - (sU('signal', 'g4') ? 0.05 : 0));
const cosSlow = () => player.radius.div(slowStart()).max(1).pow(slowExp());
function cosSpeed() { return player.probes.mul(probeSpeed()).div(cosSlow()); }
function cosLimit() { const ids = ['c2', 'c8', 'c10']; for (let i = 0; i < 3; i++) if (!hasC(ids[i])) return COS_BARRIERS[i]; return Infinity; }
const cosExp = () => 0.3 + 0.01 * player.cosB[3] + (sU('signal', 'g1') ? 0.05 : 0);
const matterEffect = () => (cosUnlocked() ? Math.pow(10, (massLog() - 24.78) * cosExp()) : 1);
function compRate() {
  let r = P10((massLog() - 24.78) * 0.5).mul(Decimal.pow(3, player.cosB[2]));
  if (hasC('c1')) r = r.mul(massLog()); if (hasC('c6')) r = r.mul(1000);
  if (hasC('c9')) r = r.mul(player.probes.add(1).pow(0.2));
  if (sysOn('colony')) r = r.mul(sR('colony').add(1).pow(0.1));
  if (sU('signal', 'g3')) r = r.mul(1e6);
  return r;
}
const cosCost = (i, l) => COS_B[i].base + COS_B[i].inc * l + COS_B[i].q * l * l;
const cosMaxed = i => COS_B[i].max !== undefined && player.cosB[i] >= COS_B[i].max;
function buyCosB(i) { if (!cosUnlocked() || cosMaxed(i)) return false; const c = P10(cosCost(i, player.cosB[i])); if (player.comp.lt(c)) return false; player.comp = player.comp.sub(c); player.cosB[i]++; return true; }
function buyCosU(id) { const u = CU_[id]; if (!u || hasC(id) || !cosUnlocked() || player.comp.lt(u.cost)) return false; player.comp = player.comp.sub(u.cost); player.cosU[id] = true; return true; }
// stars inside the sphere (about 0.004 per cubic light-year near the Sun)
const starsIn = () => Decimal.max(0, player.radius.pow(3).mul(0.004));
defSys({
  id: 'colony', ch: 7, layer: 9, unlock: () => hasC('c2'), how: tx('Build Interstellar Probes',0),
  name: tx('Colonies',0), res: tx('Colonists',0),
  rate: () => starsIn().add(1).pow(0.25).mul(Decimal.pow(2, sL('colony', 'ship'))).mul(sU('colony', 'k2') ? 10 : 1),
  effTxt: () => tx(`${fmt(starsIn())} stars inside the sphere. Computronium ×Colonists^0.1 = ×${fmt(sR('colony').add(1).pow(0.1))}. Colonists per second follow stars^0.25`,0),
  buys: [
    { id: 'ship', cur: 'comp', base: 6, inc: 0.8, q: 0.03, name: tx('Seed Ships',0), desc: tx('Colonists ×2 (paid with Computronium)',0) },
  ],
  upgs: [
    { id: 'k1', cost: 5, name: tx('Probe Factories in Every System',0), desc: tx('Probe production ×Colonists^0.05',0) },
    { id: 'k2', cost: 9, name: tx('Terraforming',0), desc: tx('Colonists ×10',0) },
    { id: 'k3', cost: 14, name: tx('Stellar Engines',0), desc: tx('Fusion Drives ×1.5 → ×1.75',0) },
  ],
});
defSys({
  id: 'signal', ch: 7, layer: 9, unlock: () => player.radius.gte(1000), how: tx('Reach 1,000 light-years',0),
  name: tx('Contact',0), res: tx('Signals',0),
  rate: () => player.radius.max(1).pow(0.5).mul(Decimal.pow(2, sL('signal', 'dish'))),
  effTxt: () => tx(`Signals per second grow with √radius. Other minds have been waiting.`,0),
  buys: [
    { id: 'dish', cur: 'comp', base: 10, inc: 1, q: 0.04, name: tx('Listening Arrays',0), desc: tx('Signals ×2 (paid with Computronium)',0) },
  ],
  upgs: [
    { id: 'g1', cost: 5, name: tx('Xenolinguistics',0), desc: tx('Matter exponent +0.05',0) },
    { id: 'g2', cost: 9, name: tx('Borrowed Probes',0), desc: tx('Probe speed ×10',0) },
    { id: 'g3', cost: 11.5, name: tx('Galactic Library',0), desc: tx('Computronium ×10⁶',0) },
    { id: 'g4', cost: 10.5, name: tx('Shared Mind',0), desc: tx('Distance slowdown exponent −0.05',0) },
  ],
});

/* ---------------- Cognition ---------------- */
const cogExp = () => intelEffect() * matterEffect();
function cognition() {
  const E = cogExp(); if (E === 1) return player.T;
  return P10(player.T.max(1).log10().mul(E));
}

/* =================================================================
   Chapters & year
   ================================================================= */
const CHAPTERS = [null,
  { title: tx('The Spark of Mind',0),
    intro: tx('Foragers grow the tribe. Thinkers make Thoughts. Use the slider to decide who does what.',0) },
  { title: tx('Civilization',0), goal: tx('Discover the Printing Press',0),
    intro: tx('Inscribe to turn Thoughts into Knowledge. Discoveries are permanent, but only the ones in the Canon take effect. Coinage will open a Treasury of its own.',0) },
  { title: tx('Enlightenment & Industry',0),
    intro: tx('A Revolution turns Thoughts into Science. Experiments restart your run under a rule; reach the goal to complete one. Steam Power opens Industry, and Electricity opens Patents.',0) },
  { title: tx('The Information Age',0),
    intro: tx("Digitize for Data. Network value grows with the square of the node count. Moore's law, Software and Users open as you invent.",0) },
  { title: tx('The Rise of AI',0),
    intro: tx('Scale up for Compute, then spend it on a training run split between model size and data. Your best model raises the Thoughts exponent. Breakthroughs open a Research Lab, Datasets and Chip Fabs.',0) },
  { title: tx('The Singularity',0),
    intro: tx('Intelligence grows by its own power: I′ = r·Iᵅ, and upgrades are paid in Intelligence. Raising α erodes Alignment. Nanotechnology, Mind Uploads and Simulations open as Intelligence grows.',0) },
  { title: tx('The Universe Wakes Up',0),
    intro: tx('Probe foundries build probes at a steady rate, and every probe pushes the frontier outward. Beyond one light-year each step is slower. Colonies and Contact open along the way.',0) },
];
const LAST_CHAPTER = 7;
function chapterGoal(ch) {
  const n = x => fmt(x);
  switch (ch) {
    case 1: return tx(`Reach ${n(P10(REQ.insc))} Thoughts`,0);
    case 3: return tx(`Reach ${n(P10(REQ.dig))} Thoughts`,0);
    case 4: return tx(`Reach ${n(P10(REQ.scale))} Thoughts`,0);
    case 5: return tx(`Train a model that scores ${AGI_Q} (AGI)`,0);
    case 6: return tx(`Reach ${n(P10(INTEL_GOAL))} Intelligence`,0);
    case 7: return tx(`Reach ${n(R_GOAL)} light-years (the observable universe)`,0);
  }
  return CHAPTERS[ch].goal;
}
function chapterProgress(ch) {
  switch (ch) {
    case 1: return Math.max(0, lg(player.T)) / REQ.insc;
    case 2: return Math.log10(player.totalK.toNumber() + 1) / Math.log10(DU_.d12.cost + 1);
    case 3: return Math.log(Math.max(1, lg(player.T)) / REQ.rev) / Math.log(REQ.dig / REQ.rev);
    case 4: return Math.log(Math.max(1, lg(player.T)) / REQ.dig) / Math.log(REQ.scale / REQ.dig);
    case 5: return player.best.Q / AGI_Q;
    case 6: return lg(player.intel) / INTEL_GOAL;
    case 7: return (lg(player.radius) - Math.log10(R_START)) / (Math.log10(R_GOAL) - Math.log10(R_START));
  }
  return 0;
}
function chapterDone(ch) {
  switch (ch) {
    case 1: return lg(player.T) >= REQ.insc;
    case 2: return ownDisc('d12');
    case 3: return lg(player.T) >= REQ.dig;
    case 4: return lg(player.T) >= REQ.scale;
    case 5: return player.best.Q >= AGI_Q;
    case 6: return lg(player.intel) >= INTEL_GOAL;
    case 7: return player.radius.gte(R_GOAL);
  }
  return false;
}
/* ---------------- year: from peak Cognition, capped by technology ---------------- */
const TL = () => root.TIMELINE || [];
const sysUpg = id => { for (const s of SYS) if (s.Uu[id]) return s; return null; };
function reqLive(r) {
  if (!r) return true;
  if (typeof r === 'string') { const s = sysUpg(r); if (s) return sU(s.id, r); return hasU(r) || ownDisc(r) || hasSU(r) || hasDU(r) || hasBU(r) || hasC(r); }
  if (r.tools) return player.b.tools >= r.tools;
  if (r.insc) return player.insc >= r.insc;
  if (r.exp !== undefined) return player.expC[r.exp] >= 1;
  if (r.steam) return player.sb.steam >= r.steam;
  if (r.proc) return player.proc >= r.proc;
  if (r.Q) return player.best.Q >= (r.Q === 'agi' ? AGI_Q : r.Q);
  if (r.intel) return lg(player.intel) >= r.intel;
  if (r.cosB) return player.cosB[2] >= r.cosB;
  if (r.radius) return player.radius.gte(R_GOAL);
  return true;
}
function reqName(r) {
  if (typeof r === 'string') { const s = sysUpg(r); if (s) return s.Uu[r].name; for (const l of [TRIBE_UPGS, DISCS, SCI_UPGS, DATA_UPGS, BREAKS, COS_U]) { const u = l.find(x => x.id === r); if (u) return u.name; } }
  if (r.tools) return tx('Stone Tools',0);
  if (r.insc) return tx('First Inscription',0);
  if (r.exp !== undefined) return tx(`Complete ${EXPS[r.exp].name.en}`);
  if (r.steam) return tx('Steam Engines',0);
  if (r.proc) return tx(`${PROC_NAMES[r.proc]} process node`,0);
  if (r.Q) { const q = r.Q === 'agi' ? AGI_Q : r.Q; return tx(`A model scoring ${q}`,0); }
  if (r.intel) return tx(`${fmt(P10(r.intel))} Intelligence`,0);
  if (r.cosB) return COS_B[2].name;
  if (r.radius) return tx('The observable universe',0);
  return tx('?',0);
}
function updateReqs() { const ev = TL(); for (let i = 0; i < ev.length; i++) if (ev[i].req && !player.reqDone[i] && reqLive(ev[i].req)) player.reqDone[i] = true; }
const reqMet = i => i <= player.story || !TL()[i].req || !!player.reqDone[i];
// peak → year. Anchors [slog10(peak), year], calibrated with dev/opt.js so the year trails technology.
const ANCHORS = [[-1,-300000],[1.52426,-280000],[1.6613,-200000],[1.79636,-164000],[1.83961,-75000],[1.87751,-60000],[1.91005,-45500],[1.93528,-40000],[1.95958,-11500],[1.98367,-10000],[2.04787,-3200],[2.18596,-1754],[2.20297,-300],[2.25927,-150],[2.38565,105],[2.4033,628],[2.41116,1088],[2.41902,1440],[2.43315,1543],[2.45552,1687],[2.47583,1769],[2.49613,1843],[2.54876,1859],[2.57025,1879],[2.59173,1936],[2.60927,1947],[2.61298,1965],[2.61668,1969],[2.65221,1991],[2.65442,1997],[2.69516,2012],[2.70424,2016],[2.70458,2017],[2.70549,2020],[2.70549,2022],[2.70577,2024],[2.70624,2025],[2.70763,2026],[2.70819,2027],[2.70889,2029],[2.75249,2031],[2.90661,2037],[3.01257,2041],[3.06587,2045],[3.08315,2100],[3.11783,2140],[3.18652,2180],[3.21969,2300]];
const yearZ = y => (y < 2045 ? -Math.log10(2046 - y) : Math.log10(y - 2044));
const zYear = z => (z < 0 ? 2046 - Math.pow(10, -z) : 2044 + Math.pow(10, z));
function peakScalar() { return player.peak.lte(0) ? -1 : player.peak.slog(10).toNumber(); }
function rawYear() {
  const m = peakScalar(), A = ANCHORS;
  if (m <= A[0][0]) return A[0][1];
  for (let i = 1; i < A.length; i++) if (m <= A[i][0]) { const f = (m - A[i - 1][0]) / Math.max(1e-12, A[i][0] - A[i - 1][0]); return zYear(yearZ(A[i - 1][1]) + f * (yearZ(A[i][1]) - yearZ(A[i - 1][1]))); }
  return A[A.length - 1][1];
}
function peakForYear(y) {
  const A = ANCHORS, z = yearZ(y);
  if (z <= yearZ(A[0][1])) return D(0);
  for (let i = 1; i < A.length; i++) {
    const z0 = yearZ(A[i - 1][1]), z1 = yearZ(A[i][1]);
    if (z <= z1) { const m = A[i - 1][0] + (z - z0) / (z1 - z0) * (A[i][0] - A[i - 1][0]); return Decimal.tetrate(10, m); }
  }
  return null;
}
function yearGate() { const ev = TL(); for (let i = 0; i < ev.length; i++) if (!reqMet(i)) return { i, y: ev[i].y, req: ev[i].req }; return null; }
function currentYear() { const raw = rawYear(), g = yearGate(); return g ? Math.min(raw, g.y) : raw; }
function yearBlocked() { const g = yearGate(); return g && rawYear() > g.y ? g : null; }
function checkChapter() {
  const ch = player.chapter;
  if (player.ended || ch > LAST_CHAPTER) return;
  if (chapterDone(ch)) {
    player.chapterTimes[ch] = player.time;
    player.msgs.push({ type: 'chapter', ch });
    if (ch === LAST_CHAPTER) { player.ended = true; return; }
    player.chapter = ch + 1;
    if (ch + 1 === 6) player.intel = D(1);
  }
}

/* ---------------- automation ---------------- */
const enough = (gain, cur, x) => gain.gte(cur.mul(x).max(1));
function automate() {
  const a = player.auto;
  if (inscHas('split') && a.share) player.share = autoShare();
  if (inscHas('aShel') && a.tribe) buyShelter(true);
  if (inscHas('aTool') && a.tribe) buyTools(true);
  if (revHas('autoInsc') && a.insc && canInsc() && !inExp(3) && enough(inscGain(), player.K, a.inscX)) doInscribe();
  if (revHas('autoKb') && a.kb) { buyKb('scr', true); buyKb('gran', true); buyKb('sch', true); }
  if (digHas('autoRev') && a.rev && canRev() && !player.exps.length && enough(revGain(), player.S, a.revX)) doRevolution();
  if (digHas('autoSb') && a.sb) { buySb('steam', true); buySb('rail', true); buySb('tele', true); }
  if (scaleHas('autoDig') && a.dig && canDig() && enough(digGain(), player.Dt, a.digX)) doDigitize();
  if (scaleHas('keepNet') && a.net) { buyNet(true); buyProc(true); }
  if ((scaleHas('autoScale') || intelUnlocked()) && a.scale && canScale() && enough(scaleGain(), player.C, a.scaleX)) doScale();
  if (hasBU('b9') && a.train && player.C.gt(1) && lg(player.C) >= Math.max(player.best.logC, player.lastTrainC) + 0.3) { player.split = optimalSplit(lg(player.C)); doTrain(true); }
  if (intelUnlocked() && a.cb) { buyCb('gpu', true); buyCb('dc', true); }
}

/* ---------------- tick ---------------- */
function tick(dt) {
  player.time += dt; player.runTime += dt; player.revTime += dt; player.digTime += dt; player.scaleTime += dt;
  for (const id of player.canon) player.canonT[id] = (player.canonT[id] || 0) + dt;
  const cap = popCap(), fo = (1 - share()) * player.pop;
  const room = hasSU('s6') ? 1 : Math.max(0, 1 - player.pop / cap);
  player.pop = Math.min(cap, player.pop + growthRate() * fo * room * dt + 0.02 * (1 - share()) * dt);
  player.T = player.T.add(thoughtGain().mul(dt));
  if (player.T.gt(player.runBest)) player.runBest = player.T;
  if (player.T.gt(player.revBest)) player.revBest = player.T;
  if (player.T.gt(player.digBest)) player.digBest = player.T;
  bumpPeak();
  checkExps();
  if (revHas('passK') && canInsc() && !inExp(3)) addK(inscGain().mul(0.1 * dt));
  if (digHas('passS') && canRev()) addS(revGain().mul(0.1 * dt));
  if (scaleHas('passD') && canDig()) { const g = digGain().mul(0.1 * dt); player.Dt = player.Dt.add(g); player.totalD = player.totalD.add(g); }
  if (hasDU('du4')) { const capL = transCapLog(); if (lg(player.trans) < capL) player.trans = player.trans.mul(Math.pow(2, dt / mooreDbl())).min(P10(capL)); }
  sysTick(dt);
  if (intelUnlocked()) {
    const at = alignTarget(), k = alignRepair() + alignDrift();
    player.align = at + (player.align - at) * Math.exp(-k * dt);
    if (player.intel.lt(intelCap())) player.intel = player.intel.add(player.intel.pow(intelAlpha()).mul(intelRate() * dt)).min(intelCap());
  }
  if (cosUnlocked() && player.radius.lt(R_GOAL * 10)) {
    player.probes = player.probes.add(probeRate().mul(dt));
    player.radius = player.radius.add(cosSpeed().mul(dt)).min(cosLimit());
    player.comp = player.comp.add(compRate().mul(dt));
  }
  automate();
  checkChapter();
  bumpPeak();
  updateReqs();
}

const Game = {
  D, P10, lg, tx, get player() { return player; }, set player(p) { player = p; },
  freshPlayer, serialize: () => JSON.stringify(player), deserialize: s => migrate(merge(freshPlayer(), JSON.parse(s))), tick,
  softcap, TSC, REQ, GAIN, AGI_Q, INTEL_GOAL, R_GOAL, CHAPTERS, LAST_CHAPTER,
  SYS, SY, sysOn, sysSt, sR, sL, sU, sysCost, sysMaxed, buySys, buySysU, sysUReq, sysEff,
  TRIBE_UPGS, TU, hasU, nTribe, shelterCost, toolCost, shelterBase, toolBase, popCap, growthRate, maxShare, share, thinkers, buyShelter, buyTools, buyTribe, autoShare, think,
  discPow, kBase, inscBasis, inscHas, revHas, digHas, revBasis, digBasis,
  probeRate, probeSpeed, slowStart, slowExp, cosSpeed, cosMaxed, LY_KM, starsIn,
  DISCS, DU_, ownDisc, inCanon, hasDisc, nDisc, canonSlots, buyDisc, slot, unslot, kEffect, kExp, kMult, canInsc, inscGain, doInscribe, kbCost, buyKb, INSC_MS, inscMs,
  EXPS, inExp, expGoal, runGoal, maxExps, enterExp, leaveExps, sEffect, sExp, sMult, canRev, revGain, doRevolution, SCI_UPGS, SU_, hasSU, buySU, sbCost, buySb, REV_MS, revMs, totalComp,
  DATA_UPGS, DD_, hasDU, buyDU, PROC_NAMES, PROC_MAX, netCost, procCost, buyNet, buyProc, netValue, netExp, mooreDbl, transCapLog, transExp, dEffect, dMult, canDig, digGain, doDigitize, DIG_MS, digMs,
  BREAKS, BU_, CB, hasBU, buyBU, lossParams, lossAt, score, optimalSplit, qEffectLog, qExpo, trainFree, doTrain, cMult, canScale, scaleGain, cbCost, buyCb, SCALE_MS, scaleMs, scaleHas, doScale,
  gainMult, gainExpo, thoughtGain,
  AUGS, INTEL_MS, intelUnlocked, intelMs, intelAlpha, intelRate, intelRateParts, alignTarget, alignDrift, alignRepair, intelExp, intelEffect, intelCap, augCost, buyAug,
  COS_B, COS_U, CU_, MASS_PTS, cosUnlocked, hasC, massLog, region, cosLimit, cosExp, matterEffect, compRate, cosCost, buyCosB, buyCosU,
  cogExp, cognition, chapterGoal, chapterProgress, currentYear, rawYear, peakForYear, yearGate, yearBlocked, reqMet, reqLive, reqName, peakScalar, ANCHORS, checkChapter, prevOwned,
};
root.Game = Game;
if (typeof module !== 'undefined') module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);
