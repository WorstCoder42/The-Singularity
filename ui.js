/* The Singularity (특이점은 온다) — interface */
(function () {
'use strict';
const G = window.Game, F = window.Fmt, D = G.D;
const fmt = (x, e) => F.fmt(x, e), fmtTime = s => F.fmtTime(s);
const SAVE_KEY = 'ascentOfMind_v2';
const p = () => G.player;
const $ = id => document.getElementById(id);
const L = o => (o ? (o[p().opt.lang] || o.en) : '');
const lg = G.lg, P10 = G.P10;

/* ------------------------------------------------------------ strings */
const STR = {
  en: {
    gameName: 'The Singularity', tribe: 'Tribe', canon: 'Canon', science: 'Experiments', network: 'Network', training: 'Training', mind: 'Mind', cosmos: 'Cosmos', omega: 'Omega',
    timeline: 'Timeline', settings: 'Settings',
    thoughts: 'Thoughts', knowledge: 'Knowledge', sciencePts: 'Science', data: 'Data', compute: 'Compute', intel: 'Intelligence', comp: 'Computronium', omegaPts: 'Omega', cognition: 'Cognition', perSec: '/s',
    chapter: 'Chapter {0}', goal: 'Goal: {0}', cost: 'Cost {0}', lv: 'Lv {0}', now: 'now {0}',
    people: 'people', of: 'of', forage: 'Forage', think: 'Think', auto: 'auto',
    tribeRates: 'Growth +{0}/s · Thinkers {1}', thinkBtn: 'Think', thinkD: '+1 Thought', shelter: 'Shelters', shelterD: 'Tribe cap ×{0}', tools: 'Stone Tools', toolsD: 'Thoughts ×{0}',
    discoveries: 'Discoveries', unknown: 'An idea not yet imagined…',
    inscribe: 'Inscribe', inscribeD: '+{0} Knowledge', inscribeNeed: 'Need {0} Thoughts',
    canonKey: 'Only discoveries on the tablets take effect. Click a tablet to take it down.', library: 'Library', emptySlot: 'empty',
    inCanon: 'on a tablet', slotIt: 'Place on a tablet', buyIt: 'Discover · {0}',
    kHave: '{0} Knowledge', kEff: 'Thoughts ×{0}', buildings: 'Buildings',
    scr: 'Scriptorium', scrD: '+1 Canon slot', gran: 'Granary', granD: 'Tribe cap ×10', sch: 'School', schD: 'Knowledge ×2',
    milestones: 'Milestones', count: '{0}×',
    autoWhen: 'Auto when gain ≥', autoX: '× current',
    revolution: 'Revolution', revD: '+{0} Science', sHave: '{0} Science', sEff: 'Thoughts ×{0}',
    expKey: 'An experiment restarts the run under its rule. Reach the goal to complete it (5 times each).', goalT: 'Goal {0}',
    start: 'Begin', abandon: 'Abandon', running: 'running', finished: 'finished',
    steam: 'Steam Engines', steamD: 'Thoughts ×3', rail: 'Railways', railD: 'Knowledge ×{0}', tele: 'Telegraph', teleD: 'Science ×2',
    upgrades: 'Upgrades',
    digitize: 'Digitize', digD: '+{0} Data', dHave: '{0} Data', dEff: 'Thoughts ×{0}',
    nodes: 'Nodes', nodeBuy: 'Add a node', netValue: 'Network value {0} → Thoughts ×{1}',
    moore: "Moore's law", procNode: 'Process node', transistors: '{0} transistors (limit {1}), doubling every {2}s', procBuy: 'Shrink to {0}', procMax: 'Atomic limit',
    scale: 'Scale up', scaleD: '+{0} FLOP', cHave: '{0} FLOP available',
    trainKey: 'Training spends all Compute. Left: bigger model. Right: more data.', trainKeyFree: 'Agents run training for free: it no longer spends Compute. Left: bigger model. Right: more data.', split: 'Model size ← → Data',
    trainBtn: 'Train', trainPrev: 'loss {0} · score {1}', bestModel: 'Best model', score: 'score {0}', bestEff: 'Thoughts ×{0}', optimum: 'optimum',
    breakthroughs: 'Breakthroughs', gpu: 'GPU Cluster', gpuD: 'Compute ×2', dc: 'Datacenter', dcD: 'Compute ×5', noModel: 'No model yet',
    iRate: 'I′ = r·Iᵅ   r {0}   α {1}',
    iExplain1: 'Intelligence per second = r × (current Intelligence)<sup>α</sup> = {0} × {1}<sup>{2}</sup> = +{3}/s',
    iExplain2: 'r = base {0} × Nanobots ×{1} × milestones ×{2} × Thoughts ×{3} × best model ×{4} × Nanites and Uploads ×{6} × Alignment ×{5}',
    iExplain3: 'The closer α is to 1, the more growth speeds up as Intelligence rises, almost like compound interest. With a low α, extra Intelligence adds little speed.', alignment: 'Alignment', alignNote: 'Target {0}. Low alignment slows growth.', iEff: 'Cognition = Thoughts^{0}',
    augs: 'Augmentations',
    sysOpen: 'Opens when: {0}', sysNew: 'New: {0}', rebuilt: 'The game was rebuilt with a new economy, so progress starts over (your settings are kept).', thoughtExp: 'Thoughts ^{0}',
    help: 'Help', lyUnit: ' ly', probes: 'Probes {0} (+{1}/s)', frontier: 'Frontier moving {0}/s', slowed: 'slowed ÷{0} by distance (exponent {1})', theEnd: 'The End', radius: 'Radius {0}', region: 'Frontier', mass: 'Matter {0} kg', growthE: 'radius ×e every {0}', barrier: 'held at {0}', mEff: 'Cognition exponent ×{0}',
    expansion: 'Expansion', mega: 'Megastructures',
    storey: 'Storey {0}', ascent: '+{0} storeys/s', halted: 'halted by the barrier at {0}', hyper: 'Hyperstructure', hyperD: 'Barrier → {0}',
    nextYear: 'Next year at {0} {1}', transEff: 'Thoughts ×{0} (Transistors^{1}) · Data ×{2} (Transistors^0.02)', replay: 'replay', next: 'Next milestone', reachYear: 'Reach {0}', needTech: 'Requires {0}', held: 'Time waits for: {0}', after: 'after {0}', language: 'Language', notation: 'Number notation', notEn: 'English (K, M, B…)', notKo: 'Korean (만, 억, 조…)', notSci: 'Scientific',
    storyPop: 'Show story dialogues', save: 'Save', export: 'Export', import: 'Import', reset: 'Hard reset', resetQ: 'Erase all progress?', resetQ2: 'This cannot be undone.',
    played: 'Time played: {0}', saved: 'Saved', imported: 'Imported', badSave: 'Invalid save', skip: 'skip', cont: 'Continue',
    chDone: 'Chapter {0} complete', newCh: 'Chapter {0} — {1}', away: 'While you were away ({0})', awayT: '{0} {1} → {2}', end: 'Every atom within the cosmic horizon now thinks. The universe is awake. Thank you for playing.',
    expDone: 'Experiment complete', trained: 'Model trained: score {0}', era1: 'Paleolithic', era2: 'Neolithic', era3: 'Antiquity', era4: 'Middle Ages', era5: 'Renaissance', era6: 'Industrial Age', era7: 'Information Age', era8: 'Age of AI', era9: 'Toward the Singularity', era10: 'The Universe Wakes Up', era11: 'Beyond Time',
  },
  ko: {
    gameName: '특이점은 온다', tribe: '부족', canon: '정전', science: '실험', network: '네트워크', training: '학습', mind: '정신', cosmos: '우주', omega: '오메가',
    timeline: '연대기', settings: '설정',
    thoughts: '생각', knowledge: '지식', sciencePts: '과학', data: '데이터', compute: '연산', intel: '지능', comp: '컴퓨트로늄', omegaPts: '오메가', cognition: '인지', perSec: '/초',
    chapter: '{0}장', goal: '목표: {0}', cost: '비용 {0}', lv: 'Lv {0}', now: '현재 {0}',
    people: '명', of: '/', forage: '채집', think: '사색', auto: '자동',
    tribeRates: '증가 +{0}/초 · 사색가 {1}', thinkBtn: '생각하기', thinkD: '생각 +1', shelter: '거처', shelterD: '인구 한도 ×{0}', tools: '석기', toolsD: '생각 ×{0}',
    discoveries: '발견', unknown: '아직 떠올리지 못한 생각…',
    inscribe: '기록하기', inscribeD: '지식 +{0}', inscribeNeed: '생각 {0} 필요',
    canonKey: '석판에 올린 발견만 효과가 있다. 석판을 누르면 내린다.', library: '서고', emptySlot: '빈 칸',
    inCanon: '석판 위', slotIt: '석판에 올리기', buyIt: '발견 · {0}',
    kHave: '지식 {0}', kEff: '생각 ×{0}', buildings: '건물',
    scr: '필사실', scrD: '정전 칸 +1', gran: '곡물 창고', granD: '인구 한도 ×10', sch: '학교', schD: '지식 ×2',
    milestones: '이정표', count: '{0}회',
    autoWhen: '획득량이 현재의', autoX: '배 이상이면 자동',
    revolution: '혁명', revD: '과학 +{0}', sHave: '과학 {0}', sEff: '생각 ×{0}',
    expKey: '실험은 규칙을 걸고 다시 시작한다. 목표에 닿으면 완료 (실험마다 5회).', goalT: '목표 {0}',
    start: '시작', abandon: '포기', running: '진행 중', finished: '완료',
    steam: '증기기관', steamD: '생각 ×3', rail: '철도', railD: '지식 ×{0}', tele: '전신', teleD: '과학 ×2',
    upgrades: '업그레이드',
    digitize: '디지털화', digD: '데이터 +{0}', dHave: '데이터 {0}', dEff: '생각 ×{0}',
    nodes: '노드', nodeBuy: '노드 추가', netValue: '네트워크 가치 {0} → 생각 ×{1}',
    moore: '무어의 법칙', procNode: '공정', transistors: '트랜지스터 {0} (한도 {1}), {2}초마다 두 배', procBuy: '{0}로 미세화', procMax: '원자 한계',
    scale: '규모 확장', scaleD: 'FLOP +{0}', cHave: '사용 가능 {0} FLOP',
    trainKey: '학습은 모든 연산을 쓴다. 왼쪽: 큰 모델. 오른쪽: 많은 데이터.', trainKeyFree: '에이전트가 학습을 대신해 연산이 소모되지 않는다. 왼쪽: 큰 모델. 오른쪽: 많은 데이터.', split: '모델 크기 ← → 데이터',
    trainBtn: '학습 실행', trainPrev: '손실 {0} · 점수 {1}', bestModel: '최고 모델', score: '점수 {0}', bestEff: '생각 ×{0}', optimum: '최적',
    breakthroughs: '돌파구', gpu: 'GPU 클러스터', gpuD: '연산 ×2', dc: '데이터센터', dcD: '연산 ×5', noModel: '아직 모델 없음',
    iRate: 'I′ = r·Iᵅ   r {0}   α {1}',
    iExplain1: '초당 지능 증가 = r × (현재 지능)<sup>α</sup> = {0} × {1}<sup>{2}</sup> = +{3}/초',
    iExplain2: 'r = 기본 {0} × 나노봇 ×{1} × 이정표 ×{2} × 생각 ×{3} × 최고 모델 ×{4} × 나나이트·업로드 ×{6} × 정렬도 ×{5}',
    iExplain3: 'α가 1에 가까울수록 지능이 늘수록 성장도 거의 같은 비율로 빨라진다(복리와 비슷하다). α가 낮으면 지능이 늘어도 성장은 조금만 빨라진다.', alignment: '정렬도', alignNote: '목표치 {0}. 정렬도가 낮으면 성장이 느려진다.', iEff: '인지 = 생각^{0}',
    augs: '증강',
    sysOpen: '열리는 조건: {0}', sysNew: '새로 열림: {0}', rebuilt: '게임의 경제가 새로 만들어져 진행이 처음부터 다시 시작됩니다 (설정은 유지).', thoughtExp: '생각 ^{0}',
    help: '도움말', lyUnit: '광년', probes: '탐사선 {0} (+{1}/초)', frontier: '경계가 초당 {0} 전진', slowed: '거리 때문에 ÷{0} 감속 (지수 {1})', theEnd: '끝', radius: '반경 {0}', region: '최전선', mass: '물질 {0}kg', growthE: '{0}마다 반경 ×e', barrier: '{0}에서 정지', mEff: '인지 지수 ×{0}',
    expansion: '확장', mega: '거대 구조물',
    storey: '{0}층', ascent: '초당 +{0}층', halted: '{0}층 장벽에서 멈춤', hyper: '초구조물', hyperD: '장벽 → {0}층',
    nextYear: '{0} {1}에서 다음 년도', transEff: '생각 ×{0} (트랜지스터^{1}) · 데이터 ×{2} (트랜지스터^0.02)', replay: '다시 보기', next: '다음 이정표', reachYear: '{0} 도달', needTech: '{0} 필요', held: '시간이 멈춤 — 필요: {0}', after: '{0} 이후', language: '언어', notation: '숫자 표기', notEn: '영어식 (K, M, B…)', notKo: '한국식 (만, 억, 조…)', notSci: '과학적 표기',
    storyPop: '이야기 대화 표시', save: '저장', export: '내보내기', import: '불러오기', reset: '초기화', resetQ: '모든 진행을 지울까요?', resetQ2: '되돌릴 수 없습니다.',
    played: '플레이 시간: {0}', saved: '저장됨', imported: '불러옴', badSave: '잘못된 저장 데이터', skip: '건너뛰기', cont: '계속',
    chDone: '{0}장 완료', newCh: '{0}장 — {1}', away: '자리를 비운 동안 ({0})', awayT: '{0} {1} → {2}', end: '우주의 지평선 안 모든 원자가 이제 생각한다. 우주가 깨어났다. 플레이해 주셔서 감사합니다.',
    expDone: '실험 완료', trained: '모델 학습 완료: 점수 {0}', era1: '구석기 시대', era2: '신석기 시대', era3: '고대', era4: '중세', era5: '르네상스', era6: '산업 시대', era7: '정보화 시대', era8: 'AI 시대', era9: '특이점을 향해', era10: '우주가 깨어나다', era11: '시간 너머',
  },
};
function t(k, ...a) { let s = (STR[p().opt.lang] || STR.en)[k]; if (s === undefined) s = STR.en[k] || k; a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); }); return s; }

/* ------------------------------------------------------------ save */
function applyOpts() { F.opts.lang = p().opt.lang; F.opts.notation = p().opt.notation; document.documentElement.lang = p().opt.lang; document.title = t('gameName'); $('gameName').textContent = t('gameName'); }
function load() { try { const s = localStorage.getItem(SAVE_KEY); if (s) { G.player = G.deserialize(s); return true; } } catch (e) { console.error(e); } G.player = G.freshPlayer(); if ((navigator.language || '').startsWith('ko')) { p().opt.lang = 'ko'; p().opt.notation = 'ko'; } return false; }
// lastTick = the moment the game has been simulated up to (not 'now': a hidden tab is paused)
function save() { try { p().lastTick = typeof last === 'number' ? last : Date.now(); localStorage.setItem(SAVE_KEY, G.serialize()); } catch (e) { console.error(e); } }
const b64e = s => btoa(unescape(encodeURIComponent(s)));
const b64d = s => decodeURIComponent(escape(atob(s.trim())));

/* ------------------------------------------------------------ binding */
const U = {}, C = {}, S = {}, A = {};
let binds = [];
function bindAll(root) {
  binds = [];
  root.querySelectorAll('[data-u]').forEach(el => { const f = U[el.dataset.u], i = el.dataset.i; if (!f) return console.warn('U?', el.dataset.u); binds.push(() => { const v = f(i); if (el._v !== v) { el._v = v; el.innerHTML = v; } }); });
  root.querySelectorAll('[data-c]').forEach(el => { const f = C[el.dataset.c], i = el.dataset.i; if (!f) return console.warn('C?', el.dataset.c); binds.push(() => { const s = f(i); el.classList.toggle('can', s === true); el.classList.toggle('got', s === 'got'); el.classList.toggle('lock', s === 'lock'); }); });
  root.querySelectorAll('[data-show]').forEach(el => { const f = S[el.dataset.show], i = el.dataset.i; if (!f) return console.warn('S?', el.dataset.show); binds.push(() => { const v = f(i) ? '' : 'none'; if (el.style.display !== v) el.style.display = v; }); });
  root.querySelectorAll('[data-set]').forEach(el => { const v = getPath(el.dataset.set); if (el.type === 'checkbox') el.checked = !!v; else el.value = v; });
  root.querySelectorAll('[data-range]').forEach(el => binds.push(() => { const k = el.dataset.range; if (document.activeElement !== el) el.value = Math.round(p()[k] * 100); el.disabled = k === 'share' && G.inscHas('split') && p().auto.share; }));
}
const getPath = path => path.split('.').reduce((o, k) => o[k], p());
function setPath(path, v) { const ks = path.split('.'); const last = ks.pop(); ks.reduce((o, k) => o[k], p())[last] = v; }
// Buttons rewrite their text every frame; a click is lost if that happens between press and release.
// So actions fire on press (pointerdown). Keyboard activation still arrives as a click with detail 0.
// On touch screens a press may be the start of a scroll, so a tap fires on release, only if the finger barely moved.
function act(e, hit) {
  const el = hit || e.target.closest('[data-a]'); if (!el) return;
  const f = A[el.dataset.a]; if (f) { f(el.dataset.i, e); render(); }
}
let tap = null;
document.addEventListener('pointerdown', e => { if (e.button !== 0) return; if (e.pointerType === 'mouse') act(e); else tap = { x: e.clientX, y: e.clientY, el: e.target.closest('[data-a]') }; });
document.addEventListener('pointermove', e => { if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) tap = null; });
document.addEventListener('pointercancel', () => { tap = null; });
document.addEventListener('pointerup', e => { if (tap && tap.el) act(e, tap.el); tap = null; });
document.addEventListener('click', e => {
  const tab = e.target.closest('[data-view]'); if (tab) return openView(tab.dataset.view);
  if (e.detail === 0) act(e);
});
document.addEventListener('input', e => { const el = e.target; if (el.dataset && el.dataset.range) p()[el.dataset.range] = el.value / 100; });
document.addEventListener('change', e => {
  const el = e.target; if (!el.dataset || !el.dataset.set) return;
  if (el.type === 'checkbox') setPath(el.dataset.set, el.checked);
  else if (el.tagName === 'SELECT') setPath(el.dataset.set, el.value);
  else { const n = parseFloat(el.value); if (isFinite(n) && n >= 0) setPath(el.dataset.set, n); }
  if (el.dataset.set === 'opt.lang') p().opt.notation = p().opt.lang === 'ko' ? 'ko' : 'en'; // each language starts on its own notation
  if (el.dataset.set.startsWith('opt.')) { applyOpts(); railSig = ''; openView(cur); }
});

/* ------------------------------------------------------------ small builders */
const b = (act, i, uKey, cKey, cls = '') => `<button class="btn ${cls}" data-a="${act}"${i !== undefined ? ` data-i="${i}"` : ''} data-c="${cKey || act}" data-u="${uKey || act}"></button>`;
const two = (title, sub) => `<span class="t">${title}</span><span class="s">${sub}</span>`;
const costOf = l => t('cost', fmt(P10(l)));
function upgCard(list, i, act, have, cur) {
  const u = list[i];
  return `<button class="btn" data-a="${act}" data-i="${u.id}" data-c="${act}" data-u="${act}Txt"></button>`;
}
function upgText(u, owned) { let s = L(u.desc); if (u.eff) s += ` · ${t('now', u.fx(u.eff()))}`; return two(L(u.name), s + (owned ? '' : ` · ${t('cost', fmt(u.cost))}`)); }
function afterTxt(list, id, has) { if (G.prevOwned(list, id, has)) return ''; const i = list.findIndex(x => x.id === id); return `<span class="s">`+ t('after', L(list[i - 1].name)) + '</span>'; }
const msList = (list, test, key) => list.map((m, i) => `<div class="ms" data-u="${key}" data-i="${i}"></div>`).join('');
function msText(m, on, unit) { return `<span class="ms ${on ? 'on' : ''}">${on ? '✓' : '○'} ${t('count', m.n)} — ${L(m.d)}</span>`; }
const autoRow = (show, flag, x) => `<div class="auto" data-show="${show}"><label><input type="checkbox" data-set="auto.${flag}"> ${t('auto')}</label><label>${t('autoWhen')} <input type="number" step="0.1" data-set="auto.${x}"> ${t('autoX')}</label></div>`;
function toast(s) { const el = $('toast'); el.textContent = s; el.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('show'), 2200); }

/* ================================================================ SUB-SYSTEMS (shared by every chapter) */
const sk = k => { const [id, x] = String(k).split(':'); return [G.SY[id], id, x]; };
const curName = cur => ({ T: t('thoughts'), K: t('knowledge'), S: t('sciencePts'), Dt: t('data'), C: t('compute'), intel: t('intel'), comp: t('comp') }[cur] || (G.SY[cur] ? L(G.SY[cur].res) : ''));
const curHave = (s, cur) => (cur ? (G.SY[cur] ? G.sR(cur) : p()[cur]) : G.sR(s.id));
S.sysOn = id => G.sysOn(id); S.sysOff = id => !G.sysOn(id);
U.sysHave = id => { const s = G.SY[id]; return `${fmt(G.sR(id))} <small>${L(s.res)} · +${fmt(s.rate())}${t('perSec')}</small>`; };
U.sysEff = id => { const s = G.SY[id]; return s.effTxt ? L(s.effTxt()) : ''; };
U.sysB = k => {
  const [s, id, bid] = sk(k), b = s.B[bid], lv = G.sL(id, bid), maxed = G.sysMaxed(id, bid);
  const cost = maxed ? 'MAX' : t('cost', fmt(P10(G.sysCost(id, bid))) + (b.cur ? ' ' + curName(b.cur) : ''));
  return two(`${L(b.name)} · ${t('lv', lv)}${b.max ? '/' + b.max : ''}`, `${L(b.desc)}${b.eff ? ' · ' + t('now', b.fx(b.eff())) : ''} · ${cost}`);
};
C.sysB = k => { const [s, id, bid] = sk(k), b = s.B[bid]; return G.sysMaxed(id, bid) ? 'got' : lg(curHave(s, b.cur)) >= G.sysCost(id, bid); };
A.sysB = k => { const [, id, bid] = sk(k); return G.buySys(id, bid, false); };
U.sysU = k => {
  const [s, id, uid] = sk(k), u = s.Uu[uid], own = G.sU(id, uid);
  let sub = L(u.desc) + (u.eff ? ' · ' + t('now', u.fx(u.eff())) : '');
  if (!own) sub += !G.sysUReq(id, uid) && s.upgReq ? ` · ${L(s.upgReq)}` : ` · ${t('cost', fmt(P10(u.cost)) + (u.cur ? ' ' + curName(u.cur) : ''))}`;
  return two(L(u.name), sub);
};
C.sysU = k => { const [s, id, uid] = sk(k), u = s.Uu[uid]; return G.sU(id, uid) ? 'got' : (!G.sysUReq(id, uid) ? 'lock' : lg(curHave(s, u.cur)) >= u.cost); };
A.sysU = k => { const [, id, uid] = sk(k); return G.buySysU(id, uid); };
function sysPanel(id) {
  const s = G.SY[id];
  return `<section class="panel sys" data-show="sysOn" data-i="${id}"><h2>${L(s.name)}</h2><p class="bignum" style="font-size:22px" data-u="sysHave" data-i="${id}"></p><p class="minor" data-u="sysEff" data-i="${id}"></p>
    ${s.buys.length ? `<div class="row">${s.buys.map(b => `<button class="btn" data-a="sysB" data-i="${id}:${b.id}" data-c="sysB" data-u="sysB"></button>`).join('')}</div>` : ''}
    ${s.upgs.length ? `<div class="shelf" style="margin-top:10px">${s.upgs.map(u => `<button class="btn" data-a="sysU" data-i="${id}:${u.id}" data-c="sysU" data-u="sysU"></button>`).join('')}</div>` : ''}</section>
  <section class="panel sys locked" data-show="sysOff" data-i="${id}"><h2>???</h2><p class="minor">${t('sysOpen', L(s.how))}</p></section>`;
}
const sysPanels = ch => G.SYS.filter(s => s.ch === ch).map(s => sysPanel(s.id)).join('');

/* ================================================================ TRIBE */
U.pop = () => `${fmt(Math.floor(p().pop))}<small>${t('of')} ${fmt(Math.floor(G.popCap()))} ${t('people')}</small>`;
U.dots = () => { const n = 40, th = Math.round(G.share() * n); let h = ''; for (let i = 0; i < n; i++) h += `<i class="${i < th ? 'th' : ''}"></i>`; return h; };
U.tribeRates = () => { const P = p(), cap = G.popCap(), g = G.growthRate() * (1 - G.share()) * P.pop * Math.max(0, 1 - P.pop / cap); return t('tribeRates', fmt(g), fmt(Math.floor(G.thinkers()))); };
U.shelter = () => two(`${t('shelter')} · ${t('lv', p().b.shelter)}`, `${t('shelterD', G.shelterBase().toFixed(2).replace(/0$/, ''))} · ${costOf(G.shelterCost(p().b.shelter))}`);
U.tools = () => two(`${t('tools')} · ${t('lv', p().b.tools)}`, `${t('toolsD', G.toolBase().toFixed(2).replace(/0$/, ''))} · ${costOf(G.toolCost(p().b.tools))}`);
C.shelter = () => lg(p().T) >= G.shelterCost(p().b.shelter);
C.tools = () => lg(p().T) >= G.toolCost(p().b.tools);
A.shelter = () => G.buyShelter(false); A.tools = () => G.buyTools(false);

S.tu = i => +i <= G.nTribe() + 1 || G.hasU(G.TRIBE_UPGS[i].id);
U.tuTxt = id => { const u = G.TU[id]; const i = G.TRIBE_UPGS.indexOf(u); if (!G.hasU(id) && i > G.nTribe()) return two('???', t('unknown')); return upgText(u, G.hasU(id)); };
C.tu = id => G.hasU(id) ? 'got' : (!G.prevOwned(G.TRIBE_UPGS, id, G.hasU) ? 'lock' : p().T.gte(G.TU[id].cost));
A.tu = id => G.buyTribe(id);
S.inscShow = () => p().chapter >= 2 || G.canInsc();
U.insc = () => two(t('inscribe'), G.canInsc() ? t('inscribeD', fmt(G.inscGain())) : t('inscribeNeed', fmt(P10(G.REQ.insc))));
C.insc = () => G.canInsc() && !G.inExp(3);
A.insc = () => G.doInscribe();
function viewTribe() {
  return `<div class="cols">
  <section class="panel">
    <h2>${t('tribe')}</h2>
    <div class="bignum" data-u="pop"></div>
    <div class="people" data-u="dots"></div>
    <div class="split"><span>${t('forage')}</span><input type="range" min="0" max="100" data-range="share"><span>${t('think')}</span></div>
    <p class="minor" data-u="tribeRates"></p>
    <div class="row">${b('shelter')}${b('tools')}</div>
    <div class="row" style="margin-top:14px" data-show="inscShow">${b('insc', undefined, 'insc', 'insc', 'big pres')}</div>
  </section>
  <section class="panel">
    <h2>${t('discoveries')}</h2>
    <ol class="trail">${G.TRIBE_UPGS.map((u, i) => `<li data-show="tu" data-i="${i}"><button class="btn" data-a="tu" data-i="${u.id}" data-c="tu" data-u="tuTxt"></button></li>`).join('')}</ol>
  </section></div>`;
}

/* ================================================================ CANON */
U.kHave = () => `${t('kHave', fmt(p().K))} <span class="minor">· ${t('kEff', fmt(G.kEffect()))}</span>`;
U.discEff = id => { const d = G.DU_[id]; return d.eff ? d.fx(d.eff()) : L(d.desc); };
A.unslot = id => G.unslot(id); A.slot = id => G.slot(id); A.buyDisc = id => G.buyDisc(id);
U.discBtn = id => { const d = G.DU_[id]; if (G.ownDisc(id)) return two(L(d.name), `${L(d.desc)}${d.eff ? ' · ' + t('now', d.fx(d.eff())) : ''}`); return two(L(d.name), `${L(d.desc)} · ${t('cost', fmt(d.cost))}`); };
C.disc = id => G.ownDisc(id) ? (p().canon.length < G.canonSlots() ? true : 'got') : p().K.gte(G.DU_[id].cost);
A.disc = id => (G.ownDisc(id) ? G.slot(id) : G.buyDisc(id));
const KB = [['scr', 'scrD'], ['gran', 'granD'], ['sch', 'schD']];
U.kb = k => { const def = KB.find(x => x[0] === k); const max = k === 'scr' && p().kb.scr >= 6; return two(`${t(k)} · ${t('lv', p().kb[k])}`, `${t(def[1])} · ${max ? 'MAX' : costOf(G.kbCost(k, p().kb[k]))}`); };
C.kb = k => !(k === 'scr' && p().kb.scr >= 6) && lg(p().K) >= G.kbCost(k, p().kb[k]);
A.kb = k => G.buyKb(k, false);
U.inscMs = i => msText(G.INSC_MS[i], G.inscMs(+i));
S.autoInsc = () => G.revHas('autoInsc');
function canonSig() { return p().canon.join(',') + '|' + G.nDisc() + '|' + G.canonSlots(); }
function viewCanon() {
  const P = p(), slots = G.canonSlots();
  let tab = '';
  for (let i = 0; i < slots; i++) {
    const id = P.canon[i];
    tab += id ? `<div class="tablet" data-a="unslot" data-i="${id}"><b>${L(G.DU_[id].name)}</b><span data-u="discEff" data-i="${id}"></span></div>` : `<div class="tablet empty">${t('emptySlot')}</div>`;
  }
  const shelf = G.DISCS.filter(d => !G.inCanon(d.id)).map(d => `<button class="btn" data-a="disc" data-i="${d.id}" data-c="disc" data-u="discBtn"></button>`).join('');
  return `<div class="cols">
  <div>
    <section class="panel"><h2>${t('canon')}</h2><p class="key">${t('canonKey')}</p><div class="tablets">${tab}</div></section>
    <section class="panel"><h2>${t('library')}</h2><div class="shelf">${shelf}</div></section>
  </div>
  <div>
    <section class="panel"><h2>${t('knowledge')}</h2><p class="bignum" style="font-size:24px" data-u="kHave"></p>
      <div class="row">${b('insc', undefined, 'insc', 'insc', 'big pres')}</div>${autoRow('autoInsc', 'insc', 'inscX')}</section>
    <section class="panel"><h2>${t('buildings')}</h2><div class="row">${KB.map(k => b('kb', k[0], 'kb', 'kb')).join('')}</div></section>
    <section class="panel"><h2>${t('milestones')}</h2>${msList(G.INSC_MS, 0, 'inscMs')}</section>
  </div></div>${sysPanels(2)}`;
}

/* ================================================================ EXPERIMENTS */
U.sHave = () => `${t('sHave', fmt(p().S))} <span class="minor">· ${t('sEff', fmt(G.sEffect()))}</span>`;
U.rev = () => two(t('revolution'), G.canRev() ? t('revD', fmt(G.revGain())) : t('inscribeNeed', fmt(P10(G.REQ.rev))));
C.rev = () => G.canRev() && !p().exps.length;
A.rev = () => G.doRevolution();
U.exp = i => { const P = p(), c = P.expC[i]; const pips = '●'.repeat(c) + '○'.repeat(5 - c); const run = G.inExp(+i); return `<div class="pips">${pips}</div><div class="minor">${c >= 5 ? t('finished') : t('goalT', fmt(P10(G.expGoal(+i) * (run && P.exps.length > 1 ? 1.15 : 1))))}${run ? ' · ' + t('running') : ''}</div>`; };
U.expBtn = i => (G.inExp(+i) ? t('abandon') : t('start'));
C.expBtn = i => (p().expC[i] >= 5 ? 'lock' : (G.inExp(+i) || p().exps.length < G.maxExps()));
A.expBtn = i => (G.inExp(+i) ? G.leaveExps() : G.enterExp(+i));
const SBK = [['steam', 'steamD'], ['rail', 'railD'], ['tele', 'teleD']];
U.sb = k => { const def = SBK.find(x => x[0] === k); return two(`${t(k)} · ${t('lv', p().sb[k])}`, `${t(def[1], G.sU('energy', 'p5') ? 10 : 3)} · ${costOf(G.sbCost(k, p().sb[k]))}`); };
C.sb = k => lg(p().S) >= G.sbCost(k, p().sb[k]);
A.sb = k => G.buySb(k, false);
U.suTxt = id => upgText(G.SU_[id], G.hasSU(id));
C.su = id => G.hasSU(id) ? 'got' : p().S.gte(G.SU_[id].cost);
A.su = id => G.buySU(id);
U.revMs = i => msText(G.REV_MS[i], G.revMs(+i));
S.autoRev = () => G.digHas('autoRev');
S.expRow = i => true;
U.expCls = i => '';
function viewScience() {
  const notes = G.EXPS.map((e, i) => `<div class="note"><div data-u="noteWrap" data-i="${i}"></div><button class="small-btn" data-a="expBtn" data-i="${i}" data-c="expBtn" data-u="expBtn"></button></div>`).join('');
  return `<div class="cols">
  <section class="panel"><h2>${t('sciencePts')}</h2><p class="bignum" style="font-size:24px" data-u="sHave"></p>
    <div class="row">${b('rev', undefined, 'rev', 'rev', 'big pres')}</div>${autoRow('autoRev', 'rev', 'revX')}</section>
  <section class="panel"><h2>${t('buildings')}</h2><div class="row">${SBK.map(k => b('sb', k[0], 'sb', 'sb')).join('')}</div></section></div>
  <section class="panel"><h2>${t('science')}</h2><p class="key">${t('expKey')}</p><div class="cols3">${notes}</div></section>
  <section class="panel"><h2>${t('upgrades')}</h2><div class="row">${G.SCI_UPGS.map(u => `<button class="btn" data-a="su" data-i="${u.id}" data-c="su" data-u="suTxt"></button>`).join('')}</div></section>
  ${sysPanels(3)}
  <section class="panel"><h2>${t('milestones')}</h2>${msList(G.REV_MS, 0, 'revMs')}</section>`;
}
U.noteWrap = i => { const e = G.EXPS[i]; return `<h3>${L(e.name)}</h3><div class="rule">${L(e.rule)}</div><div class="rew">${L(e.reward)}</div>${U.exp(i)}`; };

/* ================================================================ NETWORK */
U.dHave = () => `${t('dHave', fmt(p().Dt))} <span class="minor">· ${t('dEff', fmt(G.dEffect()))}</span>`;
U.dig = () => two(t('digitize'), G.canDig() ? t('digD', fmt(G.digGain())) : t('inscribeNeed', fmt(P10(G.REQ.dig))));
C.dig = () => G.canDig(); A.dig = () => G.doDigitize();
U.netSvg = () => {
  const n = p().net, show = Math.min(n, 22), cx = 120, cy = 110, r = 88; const pts = [];
  for (let i = 0; i < show; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, show); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  let h = `<svg class="chart" viewBox="0 0 240 225">`;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) h += `<line x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${pts[j][0].toFixed(1)}" y2="${pts[j][1].toFixed(1)}" stroke="var(--acc)" stroke-opacity="${(0.5 / Math.sqrt(show + 1)).toFixed(2)}"/>`;
  for (const q of pts) h += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.5" fill="var(--panel)" stroke="var(--acc)" stroke-width="1.6"/>`;
  if (n > show) h += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" class="lbl">+${n - show}</text>`;
  return h + `</svg>`;
};
U.netInfo = () => t('netValue', fmt(G.netValue()), fmt(Decimal.pow(G.netValue(), G.netExp())));
U.net = () => two(`${t('nodeBuy')} · ${p().net}`, costOf(G.netCost(p().net)));
C.net = () => lg(p().Dt) >= G.netCost(p().net); A.net = () => G.buyNet(false);
S.moore = () => G.hasDU('du4');
U.ladder = () => G.PROC_NAMES.map((n, i) => `<span class="${i <= p().proc ? 'on' : ''}">${n}</span>`).join('');
U.trans = () => t('transistors', fmt(p().trans), fmt(P10(G.transCapLog())), G.mooreDbl()) + '<br>' + t('transEff', fmt(p().trans.pow(G.transExp())), G.transExp(), fmt(p().trans.pow(0.02)));
U.proc = () => (p().proc >= G.PROC_MAX ? two(t('procNode'), t('procMax')) : two(t('procBuy', G.PROC_NAMES[p().proc + 1]), costOf(G.procCost(p().proc))));
C.proc = () => p().proc < G.PROC_MAX && lg(p().Dt) >= G.procCost(p().proc); A.proc = () => G.buyProc(false);
U.duTxt = id => upgText(G.DD_[id], G.hasDU(id)) + afterTxt(G.DATA_UPGS, id, G.hasDU);
C.du = id => G.hasDU(id) ? 'got' : (!G.prevOwned(G.DATA_UPGS, id, G.hasDU) ? 'lock' : p().Dt.gte(G.DD_[id].cost));
A.du = id => G.buyDU(id);
U.digMs = i => msText(G.DIG_MS[i], G.digMs(+i));
S.autoDig = () => G.scaleHas('autoDig');
function viewNetwork() {
  return `<div class="cols">
  <section class="panel"><h2>${t('network')}</h2><div data-u="netSvg" style="max-width:300px"></div><p class="minor" data-u="netInfo"></p><div class="row">${b('net')}</div></section>
  <div>
    <section class="panel"><h2>${t('data')}</h2><p class="bignum" style="font-size:24px" data-u="dHave"></p><div class="row">${b('dig', undefined, 'dig', 'dig', 'big pres')}</div>${autoRow('autoDig', 'dig', 'digX')}</section>
    <section class="panel" data-show="moore"><h2>${t('moore')}</h2><div class="ladder" data-u="ladder"></div><p class="minor" data-u="trans"></p><div class="row">${b('proc')}</div></section>
  </div></div>
  <section class="panel"><h2>${t('upgrades')}</h2><div class="shelf">${G.DATA_UPGS.map(u => `<button class="btn" data-a="du" data-i="${u.id}" data-c="du" data-u="duTxt"></button>`).join('')}</div></section>
  ${sysPanels(4)}
  <section class="panel"><h2>${t('milestones')}</h2>${msList(G.DIG_MS, 0, 'digMs')}</section>`;
}

/* ================================================================ TRAINING */
const curLogC = () => (p().C.gt(1) ? lg(p().C) : Math.max(18, p().best.logC));
U.cHave = () => t('cHave', fmt(p().C));
U.lossSvg = () => {
  const P = p(), logC = curLogC(), lp = G.lossParams(), W = 420, H = 190, pad = 28;
  const ys = []; for (let i = 0; i <= 60; i++) { const f = 0.02 + i * 0.96 / 60; ys.push([f, G.lossAt(logC, f)]); }
  const lo = lp.E, hi = Math.min(Math.max(...ys.map(q => q[1])), lp.E + 4);
  const X = f => pad + (f - 0.02) / 0.96 * (W - 2 * pad), Y = l => pad + (1 - (Math.min(l, hi) - lo) / Math.max(1e-6, hi - lo)) * (H - 2 * pad);
  let h = `<svg class="chart" viewBox="0 0 ${W} ${H}"><line class="ax" x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}"/><line class="ax" x1="${pad}" y1="${pad}" x2="${pad}" y2="${H - pad}"/>`;
  h += `<path d="${ys.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2"/>`;
  h += `<line x1="${pad}" x2="${W - pad}" y1="${Y(lp.E)}" y2="${Y(lp.E)}" stroke="var(--faint)" stroke-dasharray="3 4"/><text class="lbl" x="${W - pad}" y="${Y(lp.E) - 4}" text-anchor="end">E ${lp.E.toFixed(2)}</text>`;
  if (G.hasBU('b4')) { const of = G.optimalSplit(logC); h += `<line x1="${X(of)}" x2="${X(of)}" y1="${pad}" y2="${H - pad}" stroke="var(--good)" stroke-dasharray="2 3"/><text class="lbl" x="${X(of) + 4}" y="${pad + 10}">${t('optimum')}</text>`; }
  const sl = G.lossAt(logC, P.split); h += `<circle cx="${X(P.split)}" cy="${Y(sl)}" r="5" fill="var(--text)"/>`;
  h += `<text class="lbl" x="${pad}" y="${H - 8}">N</text><text class="lbl" x="${W - pad}" y="${H - 8}" text-anchor="end">D</text>`;
  return h + `</svg>`;
};
U.train = () => { const logC = curLogC(), l = G.lossAt(logC, p().split); return two(t('trainBtn'), t('trainPrev', l.toFixed(2), Math.floor(G.score(l)))); };
C.train = () => p().C.gt(1); A.train = () => G.doTrain(false);
U.trainKey = () => (G.trainFree() ? t('trainKeyFree') : t('trainKey'));
U.best = () => { const B = p().best; return B.Q > 0 ? `<div class="bignum" style="font-size:28px">${Math.floor(B.Q)}<small>/ ${G.AGI_Q}</small></div><div class="minor">${t('thoughtExp', G.qExpo().toFixed(3))} · L ${B.L.toFixed(3)}</div>` : `<div class="minor">${t('noModel')}</div>`; };
U.scale = () => two(t('scale'), G.canScale() ? t('scaleD', fmt(G.scaleGain())) : t('inscribeNeed', fmt(P10(G.REQ.scale))));
C.scale = () => G.canScale(); A.scale = () => G.doScale();
U.buTxt = id => upgText(G.BU_[id], G.hasBU(id)) + afterTxt(G.BREAKS, id, G.hasBU);
C.bu = id => G.hasBU(id) ? 'got' : (!G.prevOwned(G.BREAKS, id, G.hasBU) ? 'lock' : p().C.gte(G.BU_[id].cost));
A.bu = id => G.buyBU(id);
U.cb = k => two(`${t(k)} · ${t('lv', p().cb[k])}`, `${t(k + 'D')} · ${costOf(G.cbCost(k, p().cb[k]))}`);
C.cb = k => lg(p().C) >= G.cbCost(k, p().cb[k]); A.cb = k => G.buyCb(k, false);
U.scaleMs = i => msText(G.SCALE_MS[i], G.scaleMs(+i));
S.autoScale = () => G.scaleHas('autoScale') || G.intelUnlocked();
function viewTraining() {
  return `<div class="cols">
  <section class="panel"><h2>${t('training')}</h2><p class="key" data-u="trainKey"></p><div data-u="lossSvg"></div>
    <div class="split" style="max-width:none;margin:8px 0"><span>N</span><input type="range" min="2" max="98" data-range="split"><span>D</span></div>
    <p class="minor" data-u="cHave"></p><div class="row">${b('train', undefined, 'train', 'train', 'big pres')}</div></section>
  <div>
    <section class="panel"><h2>${t('bestModel')}</h2><div data-u="best"></div></section>
    <section class="panel"><h2>${t('compute')}</h2><div class="row">${b('scale', undefined, 'scale', 'scale', 'big pres')}</div>${autoRow('autoScale', 'scale', 'scaleX')}
      <div class="row" style="margin-top:10px">${b('cb', 'gpu', 'cb', 'cb')}${b('cb', 'dc', 'cb', 'cb')}</div></section>
  </div></div>
  <section class="panel"><h2>${t('breakthroughs')}</h2><div class="shelf">${G.BREAKS.map(u => `<button class="btn" data-a="bu" data-i="${u.id}" data-c="bu" data-u="buTxt"></button>`).join('')}</div></section>
  ${sysPanels(5)}
  <section class="panel"><h2>${t('milestones')}</h2>${msList(G.SCALE_MS, 0, 'scaleMs')}</section>`;
}

/* ================================================================ MIND */
const ihist = [];
U.intel = () => `${fmt(p().intel)}<small>+${fmt(p().intel.pow(G.intelAlpha()).mul(G.intelRate()))}${t('perSec')}</small>`;
// small positive numbers (r is often below 0.001): show as m×10^-n
function sm(x) { if (!(x > 0)) return '0'; if (x >= 0.001) return fmt(x); const e = Math.floor(Math.log10(x)); return (Math.floor(x / Math.pow(10, e) * 10) / 10).toFixed(1).replace(/\.0$/, '') + '×10<sup>' + e + '</sup>'; }
U.iRate = () => t('iRate', sm(G.intelRate()), G.intelAlpha().toFixed(2));
U.iExplain = () => {
  const P = p(), q = G.intelRateParts(), a = G.intelAlpha();
  return t('iExplain1', sm(G.intelRate()), fmt(P.intel), a.toFixed(2), fmt(P.intel.pow(a).mul(G.intelRate()))) + '<br>' +
    t('iExplain2', sm(q.base), fmt(q.nano), fmt(q.ms), fmt(q.thought), fmt(q.model), q.align.toFixed(2), fmt(q.sys)) + '<br>' + t('iExplain3');
};
U.iEff = () => t('iEff', fmt(G.intelEffect()));
U.spark = () => {
  const W = 420, H = 120, pts = ihist.slice(-160); if (pts.length < 2) return `<svg class="chart" viewBox="0 0 ${W} ${H}"></svg>`;
  const mx = Math.max(G.INTEL_GOAL, ...pts), X = i => 8 + i * (W - 16) / (pts.length - 1), Y = v => H - 8 - v / mx * (H - 16);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}"><line class="ax" x1="8" x2="${W - 8}" y1="${Y(G.INTEL_GOAL)}" y2="${Y(G.INTEL_GOAL)}" stroke-dasharray="3 4"/><path d="${pts.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2"/></svg>`;
};
U.align = () => `<div class="gauge"><i style="width:${(p().align * 100).toFixed(1)}%;background:${p().align < 0.6 ? 'var(--bad)' : 'var(--good)'}"></i></div><span class="minor">${Math.round(p().align * 100)}% · ${t('alignNote', Math.round(G.alignTarget() * 100) + '%')}</span>`;
U.aug = i => { const a = G.AUGS[i]; return two(`${L(a.name)} · ${t('lv', p().aug[i])}`, `${L(a.desc)} · ${costOf(G.augCost(+i, p().aug[i]))}`); };
C.aug = i => p().intel.gt(P10(G.augCost(+i, p().aug[i])).add(1)); A.aug = i => G.buyAug(+i);
U.iMs = i => { const m = G.INTEL_MS[i]; const on = G.intelMs(+i); return `<span class="ms ${on ? 'on' : ''}">${on ? '✓' : '○'} ${fmt(P10(m.at))} — ${L(m.d)}</span>`; };
function viewMind() {
  return `<div class="cols">
  <section class="panel"><h2>${t('intel')}</h2><div class="bignum" data-u="intel"></div><p class="minor" data-u="iRate"></p><p class="minor" data-u="iExplain" style="font-size:12.5px"></p><div data-u="spark"></div><p class="minor" data-u="iEff"></p></section>
  <div><section class="panel"><h2>${t('alignment')}</h2><div data-u="align"></div></section>
  <section class="panel"><h2>${t('augs')}</h2><div class="row">${[0, 1, 2, 3].map(i => b('aug', i, 'aug', 'aug')).join('')}</div></section>
  <section class="panel"><h2>${t('milestones')}</h2>${G.INTEL_MS.map((m, i) => `<div data-u="iMs" data-i="${i}"></div>`).join('')}</section></div></div>${sysPanels(6)}`;
}

/* ================================================================ COSMOS */
U.rings = () => {
  const W = 330, c = W / 2, R = l => 8 + (l + 10) / 21 * (c - 12);
  let h = `<svg class="chart" viewBox="0 0 ${W} ${W}">`;
  const rl = lg(p().radius); h += `<circle cx="${c}" cy="${c}" r="${R(rl).toFixed(1)}" fill="var(--acc)" fill-opacity=".18" stroke="var(--acc)"/>`;
  G.MASS_PTS.forEach((m, i) => { if (i % 2 === 0 || i === G.MASS_PTS.length - 1) { h += `<circle cx="${c}" cy="${c}" r="${R(m[0]).toFixed(1)}" fill="none" stroke="var(--line)"/><text class="lbl" x="${c}" y="${(c - R(m[0]) + 11).toFixed(1)}" text-anchor="middle">${L(m[2])}</text>`; } });
  const lim = G.cosLimit(); if (isFinite(lim)) h += `<circle cx="${c}" cy="${c}" r="${R(Math.log10(lim)).toFixed(1)}" fill="none" stroke="var(--bad)" stroke-dasharray="4 4"/>`;
  return h + `</svg>`;
};
// distances: kilometres below one light-year
const LY_KM = 9.4607e12;
function dist(ly) { ly = D(ly); return ly.lt(1) ? fmt(ly.mul(LY_KM)) + ' km' : fmt(ly) + t('lyUnit'); }
U.cosInfo = () => {
  const P = p(), lim = G.cosLimit(), held = P.radius.gte(lim);
  const slow = P.radius.gt(G.slowStart()) ? ' · ' + t('slowed', fmt(P.radius.div(G.slowStart()).pow(G.slowExp())), G.slowExp().toFixed(2)) : '';
  return `${t('radius', dist(P.radius))} · <b>${L(G.region())}</b><br>` +
    `${t('probes', fmt(P.probes), fmt(G.probeRate()))}<br>` +
    (held ? `<span style="color:var(--bad)">${t('barrier', dist(lim))}</span>` : t('frontier', dist(G.cosSpeed())) + slow) + '<br>' +
    `${t('mass', fmt(P10(G.massLog())))} · ${t('mEff', fmt(G.matterEffect()))}`;
};
U.compHave = () => `${fmt(p().comp)} <small>+${fmt(G.compRate())}${t('perSec')}</small>`;
U.cosB = i => { const x = G.COS_B[i]; return two(`${L(x.name)} · ${t('lv', p().cosB[i])}${x.max ? '/' + x.max : ''}`, `${L(x.desc)} · ${G.cosMaxed(+i) ? 'MAX' : costOf(G.cosCost(+i, p().cosB[i]))}`); };
C.cosB = i => (G.cosMaxed(+i) ? 'got' : lg(p().comp) >= G.cosCost(+i, p().cosB[i])); A.cosB = i => G.buyCosB(+i);
U.cuTxt = id => upgText(G.CU_[id], G.hasC(id));
C.cu = id => G.hasC(id) ? 'got' : p().comp.gte(G.CU_[id].cost); A.cu = id => G.buyCosU(id);
function viewCosmos() {
  return `<div class="cols">
  <section class="panel"><h2>${t('cosmos')}</h2><div data-u="rings" style="max-width:360px"></div><p class="minor" data-u="cosInfo"></p></section>
  <div><section class="panel"><h2>${t('comp')}</h2><div class="bignum" style="font-size:24px" data-u="compHave"></div></section>
  <section class="panel"><h2>${t('expansion')}</h2><div class="row">${G.COS_B.map((x, i) => b('cosB', i, 'cosB', 'cosB')).join('')}</div></section>
  <section class="panel"><h2>${t('mega')}</h2><div class="shelf">${G.COS_U.map(u => `<button class="btn" data-a="cu" data-i="${u.id}" data-c="cu" data-u="cuTxt"></button>`).join('')}</div></section></div></div>${sysPanels(7)}`;
}

/* ================================================================ TIMELINE / SETTINGS */
U.timeline = () => {
  const ev = window.TIMELINE, idx = p().story; let h = '';
  if (idx + 1 < ev.length) {
    const nx = ev[idx + 1], yOk = G.currentYear() >= nx.y, rOk = G.reqMet(idx + 1);
    const cond = `<span class="ms ${yOk ? 'on' : ''}">${yOk ? '✓' : '○'} ${t('reachYear', F.fmtYear(nx.y))}</span>` + (nx.req ? `<br><span class="ms ${rOk ? 'on' : ''}">${rOk ? '✓' : '○'} ${t('needTech', L(G.reqName(nx.req)))}</span>` : '');
    h += `<div class="tl fut"><span class="y">${t('next')}</span><span>${cond}</span><span></span></div>`;
  }
  for (let i = idx; i >= 0; i--) h += `<div class="tl"><span class="y">${F.fmtYear(ev[i].y)}</span><span>${L(ev[i])}</span><button class="small-btn" data-a="replay" data-i="${i}">${t('replay')}</button></div>`;
  return h;
};
A.replay = i => { talkQ.unshift(+i); if (talkCur === null) nextTalk(); };
// Help: one section per chapter reached (no spoilers for later chapters)
function viewHelp() {
  const ko = p().opt.lang === 'ko', ch = Math.min(G.LAST_CHAPTER, p().chapter);
  return window.HELP.filter(h => h.ch <= ch).map(h => `<section class="panel help"><h2>${L(h.title)}</h2>${(ko ? h.ko : h.en)(G, x => fmt(x))}</section>`).join('');
}
function viewTimeline() { return `<section class="panel"><h2>${t('timeline')}</h2><div data-u="timeline"></div></section>`; }
U.played = () => t('played', fmtTime(p().time)) + '<br>' + Object.entries(p().chapterTimes).map(([c, s]) => `${t('chapter', c)} · ${fmtTime(s)}`).join('<br>');
A.save = () => { save(); toast(t('saved')); };
A.exportSave = () => { $('expArea').value = b64e(G.serialize()); $('expArea').select(); };
A.importSave = () => { try { G.player = G.deserialize(b64d($('expArea').value)); save(); location.reload(); } catch (e) { toast(t('badSave')); } };
A.hardReset = () => { if (confirm(t('resetQ')) && confirm(t('resetQ2'))) { const opt = p().opt; localStorage.removeItem(SAVE_KEY); G.player = G.freshPlayer(); p().opt = opt; save(); location.reload(); } };
function viewSettings() {
  const ko = p().opt.lang === 'ko';
  const nots = ko ? [['ko', t('notKo')], ['en', t('notEn')], ['sci', t('notSci')]] : [['en', t('notEn')], ['sci', t('notSci')]];
  return `<div class="cols"><section class="panel"><h2>${t('settings')}</h2>
    <p><label>${t('language')} <select data-set="opt.lang"><option value="en">English</option><option value="ko">한국어</option></select></label></p>
    <p><label>${t('notation')} <select data-set="opt.notation">${nots.map(n => `<option value="${n[0]}">${n[1]}</option>`).join('')}</select></label></p>
    <p><label><input type="checkbox" data-set="opt.story"> ${t('storyPop')}</label></p>
    <div class="row"><button class="small-btn" data-a="save">${t('save')}</button><button class="small-btn" data-a="exportSave">${t('export')}</button><button class="small-btn" data-a="importSave">${t('import')}</button><button class="small-btn" data-a="hardReset" style="color:var(--bad)">${t('reset')}</button></div>
    <p><textarea id="expArea"></textarea></p></section>
    <section class="panel"><p class="minor" data-u="played"></p></section></div>`;
}

/* ================================================================ views & rail */
const VIEWS = [
  { id: 'tribe', ch: 1, build: viewTribe }, { id: 'canon', ch: 2, build: viewCanon, sig: canonSig }, { id: 'science', ch: 3, build: viewScience },
  { id: 'network', ch: 4, build: viewNetwork }, { id: 'training', ch: 5, build: viewTraining }, { id: 'mind', ch: 6, build: viewMind },
  { id: 'cosmos', ch: 7, build: viewCosmos },
];
const FOOT = [{ id: 'help', build: viewHelp, sig: () => p().chapter + p().opt.lang + p().opt.notation }, { id: 'timeline', build: viewTimeline }, { id: 'settings', build: viewSettings }];
let cur = 'tribe', curSig = '', railSig = '';
const seen = new Set(['tribe']);
function renderRail() {
  const ch = p().chapter, sig = ch + p().opt.lang + cur + [...seen].join();
  if (sig === railSig) return; railSig = sig;
  $('layers').innerHTML = VIEWS.filter(v => v.ch <= ch).map(v => `<button class="lay ${v.id === cur ? 'on' : ''} ${seen.has(v.id) ? '' : 'fresh'}" data-view="${v.id}">${t(v.id)}</button>`).join(''); // chapters not reached yet stay hidden
  $('railFoot').innerHTML = FOOT.map(v => `<button class="lay ${v.id === cur ? 'on' : ''}" data-view="${v.id}">${t(v.id)}</button>`).join('');
}
function openView(id) {
  const v = VIEWS.find(x => x.id === id) || FOOT.find(x => x.id === id); if (!v) return;
  cur = id; seen.add(id); railSig = '';
  curSig = v.sig ? v.sig() : '';
  $('view').innerHTML = v.build(); bindAll($('view'));
  if (v.ch) document.body.dataset.era = v.ch; else document.body.dataset.era = Math.min(G.LAST_CHAPTER, p().chapter);
  render();
}
function eraName(y) {
  const cut = [[-10000, 1], [-3200, 2], [500, 3], [1440, 4], [1760, 5], [1880, 6], [2012, 7], [2029, 8], [2045, 9], [2300, 10]];
  for (const [yy, i] of cut) if (y < yy) return t('era' + i); return t('era11');
}
function renderTop() {
  const P = p(), y = G.currentYear();
  $('year').innerHTML = F.fmtYear(y);
  const tb = $('thinkBtn'), tl = t('thinkBtn') + ' · ' + t('thinkD'); if (tb.textContent !== tl) tb.textContent = tl;
  $('era').textContent = eraName(y);
  // from 2022: how many Thoughts (Cognition from chapter 6) the next year needs — exponent only
  let ny = '';
  if (y >= 2022 && !P.ended) {
    const need = G.peakForYear(Math.floor(y) + 1);
    if (need && need.gt(0)) {
      const e = need.log10(), ex = e.lt(1e9) ? Math.ceil(e.toNumber()).toLocaleString('en-US') : fmt(e, true);
      ny = t('nextYear', '10<sup>' + ex + '</sup>', t(P.chapter >= 6 ? 'cognition' : 'thoughts'));
    }
  }
  if ($('nextYr')._v !== ny) { $('nextYr')._v = ny; $('nextYr').innerHTML = ny; }
  // from AGI (chapter 6) Cognition drives the year and the goals, so it takes the main spot
  const cogMain = P.chapter >= 6, thoughtsChip = [t('thoughts'), fmt(P.T), '+' + fmt(G.thoughtGain()) + t('perSec'), !cogMain];
  const chips = [cogMain ? [t('cognition'), fmt(G.cognition()), '', true] : thoughtsChip];
  if (P.chapter >= 2) chips.push([t('knowledge'), fmt(P.K)]);
  if (P.chapter >= 3) chips.push([t('sciencePts'), fmt(P.S)]);
  if (P.chapter >= 4) chips.push([t('data'), fmt(P.Dt)]);
  if (P.chapter >= 5) chips.push([t('compute'), fmt(P.C)]);
  if (P.chapter >= 6) chips.push([t('intel'), fmt(P.intel)], thoughtsChip);
  if (P.chapter >= 7) chips.push([t('comp'), fmt(P.comp)]);
  const html = chips.map(c => `<div class="chip ${c[3] ? 'main' : ''}"><span>${c[0]}</span><b>${c[1]}</b>${c[2] ? `<i>${c[2]}</i>` : ''}</div>`).join('');
  if ($('res')._v !== html) { $('res')._v = html; $('res').innerHTML = html; }
  const ch = Math.min(G.LAST_CHAPTER, P.chapter), c = G.CHAPTERS[ch];
  $('chapLabel').textContent = P.ended ? t('theEnd') : `${t('chapter', ch)} · ${L(c.title)}`;
  $('goal').innerHTML = P.ended ? t('end') : t('goal', L(G.chapterGoal(ch)));
  $('goalBar').style.width = (P.ended ? 100 : Math.max(0, Math.min(1, G.chapterProgress(ch) || 0)) * 100).toFixed(1) + '%';
}
function render() {
  const v = VIEWS.find(x => x.id === cur) || FOOT.find(x => x.id === cur);
  if (v && v.sig && v.sig() !== curSig) { openView(cur); return; }
  renderTop(); renderRail();
  for (const f of binds) f();
}

/* ================================================================ story & messages */
const talkQ = []; let talkCur = null, talkIdx = 0;
function renderTalk() {
  const ev = window.TIMELINE[talkCur], line = ev.talk[talkIdx], sp = window.SPEAKERS[line[0]];
  $('talkYear').innerHTML = F.fmtYear(ev.y); $('talkTitle').textContent = L(ev);
  $('talkWho').textContent = L(sp); $('talkWho').style.color = sp.c;
  $('talkLine').textContent = p().opt.lang === 'ko' ? line[2] : line[1];
  $('talkSkip').textContent = t('skip');
  $('talk').classList.remove('hidden');
}
function nextTalk() {
  if (talkCur !== null && talkIdx + 1 < window.TIMELINE[talkCur].talk.length) { talkIdx++; return renderTalk(); }
  if (talkQ.length) { talkCur = talkQ.shift(); talkIdx = 0; return renderTalk(); }
  talkCur = null; $('talk').classList.add('hidden');
}
$('talkNext').onclick = nextTalk;
$('thinkBtn').addEventListener('pointerdown', e => { if (e.button === 0 && e.pointerType === 'mouse') { G.think(); render(); } });
$('thinkBtn').addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { G.think(); render(); } }); // a scroll that starts here ends in pointercancel, not pointerup
$('thinkBtn').addEventListener('click', e => { if (e.detail === 0) { G.think(); render(); } });
$('talkSkip').onclick = () => { talkQ.length = 0; talkCur = null; $('talk').classList.add('hidden'); };
function checkStory(quiet) {
  const ev = window.TIMELINE, y = G.currentYear(), old = p().story; let n = old;
  while (n + 1 < ev.length && ev[n + 1].y <= y && G.reqMet(n + 1)) n++;
  if (n === old) return;
  p().story = n;
  if (quiet || !p().opt.story) return;
  for (let i = Math.max(old + 1, n - 1); i <= n; i++) talkQ.push(i);
  if (talkCur === null) nextTalk();
}
const modalQ = [];
function showModal(html) { modalQ.push(html); if (modalQ.length === 1) { $('mbody').innerHTML = html; $('mclose').textContent = t('cont'); $('modal').classList.remove('hidden'); } }
$('mclose').onclick = () => { modalQ.shift(); if (modalQ.length) $('mbody').innerHTML = modalQ[0]; else $('modal').classList.add('hidden'); };
function chapterIntro(n) { const c = G.CHAPTERS[n]; return `<h2>${t('newCh', n, L(c.title))}</h2><p>${L(c.intro)}</p><p class="minor">${t('goal', L(G.chapterGoal(n)))}</p>`; }
function handleMsgs() {
  const P = p();
  while (P.msgs.length) {
    const m = P.msgs.shift();
    if (m.type === 'chapter') {
      if (m.ch < G.LAST_CHAPTER) { showModal(`<h4>${t('chDone', m.ch)}</h4>` + chapterIntro(m.ch + 1)); railSig = ''; }
      else showModal(`<h4>${t('chDone', m.ch)}</h4><h2>${t('theEnd')}</h2><p>${t('end')}</p><p class="minor">${t('played', fmtTime(P.time))}</p>`);
    } else if (m.type === 'exp') toast(t('expDone'));
    else if (m.type === 'sys') { toast(t('sysNew', L(G.SY[m.id].name))); railSig = ''; }
    else if (m.type === 'rebuilt') showModal(`<p>${t('rebuilt')}</p>`);
    else if (m.type === 'train') toast(t('trained', Math.floor(m.Q)));
  }
}

/* ================================================================ loop */
let last = Date.now(), frame = 0, lastHist = 0;
function simulate(sec) { const n = Math.min(3000, Math.max(1, Math.ceil(sec / 0.1))), dt = sec / n; for (let i = 0; i < n; i++) G.tick(dt); }
function offline(sec) {
  const T0 = p().T, C0 = G.cognition(); simulate(sec);
  checkStory(true); p().msgs = p().msgs.filter(m => m.type === 'chapter');
  // from AGI (chapter 6) Cognition is the headline number, so report it instead of Thoughts
  const cog = p().chapter >= 6;
  const line = cog ? t('awayT', t('cognition'), fmt(C0), fmt(G.cognition())) : t('awayT', t('thoughts'), fmt(T0), fmt(p().T));
  showModal(`<h2>${t('away', fmtTime(sec))}</h2><p>${line}</p>`);
}
function loop() {
  // browsers throttle hidden tabs to about one timer per minute: pause, then catch up once on return
  if (document.hidden) return;
  const now = Date.now(); let dt = (now - last) / 1000; last = now;
  if (dt > 30) offline(dt);
  else while (dt > 0) { const s = Math.min(dt, 0.5); G.tick(s); dt -= s; }
  if (G.intelUnlocked() && now - lastHist > 3000) { lastHist = now; ihist.push(Math.max(0, lg(p().intel))); if (ihist.length > 400) ihist.shift(); }
  handleMsgs(); checkStory(false);
  if (++frame % 2 === 0) render();
}

/* ================================================================ boot */
const had = load(); applyOpts();
openView(VIEWS.filter(v => v.ch <= p().chapter).pop().id);
if (!had) { showModal(chapterIntro(1)); }
else { const away = (Date.now() - p().lastTick) / 1000; if (away > 30) offline(away); }
checkStory(!had ? false : true);
last = Date.now();
setInterval(loop, 50);
setInterval(save, 10000);
window.addEventListener('beforeunload', save);
document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
window.UI = { save, openView, render };
})();
