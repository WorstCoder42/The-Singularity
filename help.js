/* Help: how each chapter's systems work. Only chapters the player has reached are shown.
   Each section's body is a function (G, f) => HTML, so thresholds follow the chosen notation.
   Sub-systems are listed from the game data itself, so the text cannot drift from the numbers. */
(function (root) {
const s = x => `<sup>${x}</sup>`;
const ms = (list, lang) => '<ul>' + list.map(m => `<li>${m.n}${lang === 'ko' ? '회' : '×'}: ${m.d[lang]}</li>`).join('') + '</ul>';
const LAYER = { en: ['', 'Inscribe', 'Revolution', 'Digitize', 'Scale up'], ko: ['', '기록', '혁명', '디지털화', '규모 확장'] };
function sysList(G, ch, lang) {
  const ko = lang === 'ko';
  return G.SYS.filter(x => x.ch === ch).map(x => {
    const items = [...x.buys.map(b => `${b.name[lang]}: ${b.desc[lang]}${b.max ? (ko ? ` (최대 ${b.max})` : ` (max ${b.max})`) : ''}`), ...x.upgs.map(u => `${u.name[lang]}: ${u.desc[lang]}`)];
    const reset = x.layer < 9 ? (ko ? `${LAYER.ko[x.layer]}하면 초기화된다.` : `Cleared by ${LAYER.en[x.layer]}.`) : (ko ? '초기화되지 않는다.' : 'Never cleared.');
    return `<li><b>${x.name[lang]}</b> (${ko ? '열리는 조건' : 'opens'}: ${x.how[lang]}). ${ko ? '자원' : 'Resource'}: ${x.res[lang]}. ${reset}<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></li>`;
  }).join('');
}
const sysBlock = (G, ch, lang) => { const l = sysList(G, ch, lang); return l ? `<li>${lang === 'ko' ? '<b>하위 시스템</b> (장 중간에 구매나 조건으로 열린다):' : '<b>Sub-systems</b> (they open partway through the chapter):'}<ul>${l}</ul></li>` : ''; };
// Basics only mention layers, currencies and caps the player has already reached (no spoilers)
function basics(G, lang) {
  const ko = lang === 'ko', ch = G.player.chapter;
  const and = a => (ko ? a.join(', ') : a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const layers = LAYER[lang].slice(1, ch), curs = (ko ? ['지식', '과학', '데이터'] : ['Knowledge', 'Science', 'Data']).slice(0, ch - 1);
  const caps = [[2, ko ? `지식 보너스는 ×10${s(10)}` : `the Knowledge bonus beyond ×10${s(10)}`], [3, ko ? `과학 보너스는 ×10${s(100)}` : `the Science bonus beyond ×10${s(100)}`],
    [4, ko ? `데이터 보너스는 ×10${s(30)}` : `the Data bonus beyond ×10${s(30)}`], [5, ko ? `초당 생각은 10${s(G.TSC)}` : `Thought production beyond 10${s(G.TSC)} per second`]].filter(c => ch >= c[0]).map(c => c[1]);
  const li = [];
  li.push(ch < 2 ? (ko ? '<b>생각</b>이 기본 자원이다. 초당 생각 = 0.042 × 사색가 수 × 모든 배율.' : '<b>Thoughts</b> are the main resource. Thoughts per second = 0.042 × thinkers × every multiplier.')
    : ko ? `<b>생각</b>이 기본 자원이다. 초당 생각 = (0.042 × 사색가 수 × 모든 배율)${s('지수')}. 지수는 1에서 시작하고, 지수를 올리는 업그레이드들의 효과는 서로 곱해진다.`
      : `<b>Thoughts</b> are the main resource. Thoughts per second = (0.042 × thinkers × every multiplier)${s('exponent')}. The exponent starts at 1; upgrades that raise it multiply together.`);
  li.push(ko ? '<b>팁:</b> 버튼을 한 번 누른 뒤 엔터 키를 누르고 있으면 그 버튼이 빠르게 연속으로 눌린다.' : '<b>Tip:</b> click a button once, then hold Enter to press it rapidly.');
  if (ch >= 2) {
    li.push(ko ? `<b>프레스티지</b>(${and(layers)})는 아래 단계를 초기화하고 새 화폐를 준다. 이정표를 달성하면 점점 더 많은 것을 유지한다.`
      : `<b>Prestige</b> (${and(layers)}) resets the progress below it for a new currency. Milestones let you keep more over time.`);
    li.push(ko ? `<b>쓰지 않은 화폐가 중요하다.</b> ${and(curs)}${curs[curs.length - 1] === '데이터' ? '는' : '은'} 보유량에 따라 생각을 곱한다.` : `<b>Unspent currency counts.</b> ${and(curs)} multipl${curs.length > 1 ? 'y' : 'ies'} Thoughts based on how much you hold.`);
    li.push(ko ? '<b>하위 시스템:</b> 2장부터 각 장에는 장 중간에 열리는 추가 시스템이 있다. 각자 자원, 반복 구매, 1회성 업그레이드를 가진다. 열리기 전에는 패널에 열리는 조건이 표시된다.'
      : '<b>Sub-systems:</b> from Chapter 2 on, each chapter has extra systems that open partway through it, each with its own resource, repeatable buyables and one-time upgrades. Before a system opens, its panel shows what opens it.');
    li.push(ko ? `<b>소프트캡:</b> ${and(caps)}을 넘으면 (자릿수 기준) 절반 속도로 커진다.` : `<b>Softcaps:</b> ${and(caps)} grow${caps.length > 1 ? '' : 's'} at half speed (in orders of magnitude).`);
  }
  li.push(ko ? '게임을 닫아도 진행되고 돌아오면 한 번에 계산된다. 10초마다 저장된다.' : 'The game keeps running while closed and catches up when you return. It saves every 10 seconds.');
  return '<ul>' + li.map(x => `<li>${x}</li>`).join('') + '</ul>';
}
root.HELP = [
  { ch: 0, title: { en: 'Basics', ko: '기본' }, en: G => basics(G, 'en'), ko: G => basics(G, 'ko') },
  { ch: 1, title: { en: 'Chapter 1 · Tribe', ko: '1장 · 부족' },
    en: (G, f) => `<ul>
      <li><b>Population</b> grows only through foragers: growth per second = 0.12 × foragers × (1 − population ÷ cap).</li>
      <li><b>Thinkers</b> = population × the slider's share. Only thinkers make Thoughts.</li>
      <li>Good opening: forage until the tribe is nearly full, then think.</li>
      <li><b>Tribe cap</b> = 10 × 1.6${s('Shelters')} × other bonuses. <b>Stone Tools</b>: Thoughts ×1.4 per level (×2 with Iron).</li>
      <li><b>Discoveries</b> are bought in order. The next one stays hidden until you reach it.</li></ul>`,
    ko: (G, f) => `<ul>
      <li><b>인구</b>는 채집자만 늘린다: 초당 증가 = 0.12 × 채집자 × (1 − 인구 ÷ 한도).</li>
      <li><b>사색가</b> = 인구 × 슬라이더 비율. 생각은 사색가만 만든다.</li>
      <li>좋은 시작: 부족이 거의 찰 때까지 채집하고 그다음 사색한다.</li>
      <li><b>인구 한도</b> = 10 × 1.6${s('거처 레벨')} × 기타 보너스. <b>석기</b>: 레벨마다 생각 ×1.4 (철기가 있으면 ×2).</li>
      <li><b>발견</b>은 순서대로만 살 수 있다. 다음 발견은 차례가 오기 전까지 가려져 있다.</li></ul>` },

  { ch: 2, title: { en: 'Chapter 2 · Canon (Knowledge)', ko: '2장 · 정전 (지식)' },
    en: (G, f) => `<ul>
      <li><b>Inscribe</b> needs ${f(G.P10(G.REQ.insc))} Thoughts. Knowledge gained = (Thoughts ÷ 10${s(G.REQ.insc)})${s('0.3')} × multipliers, at half speed beyond 10${s(4)}. It resets Thoughts, population, Shelters, Stone Tools and tribal discoveries.</li>
      <li><b>Knowledge</b> you hold multiplies Thoughts by (Knowledge + 1)${s('0.5')} (${s('0.6')} with Philosophy).</li>
      <li><b>Canon:</b> discoveries are permanent but only work while on a tablet. Tablets = 2 + Scriptoria (up to 6) + other bonuses. You can swap them freely; each card shows its current effect.</li>
      <li><b>Buildings:</b> Scriptorium +1 tablet, Granary tribe cap ×10, School Knowledge ×2.</li>
      ${sysBlock(G, 2, 'en')}
      <li><b>Milestones</b> (Inscriptions):${ms(G.INSC_MS, 'en')}</li></ul>`,
    ko: (G, f) => `<ul>
      <li><b>기록</b>에는 생각 ${f(G.P10(G.REQ.insc))}이 필요하다. 얻는 지식 = (생각 ÷ 10${s(G.REQ.insc)})${s('0.3')} × 배율이며, 10${s(4)}을 넘으면 절반 속도로 커진다. 생각, 인구, 거처, 석기, 부족의 발견이 초기화된다.</li>
      <li><b>보유한 지식</b>은 생각을 (지식 + 1)${s('0.5')}배 한다 (철학이 있으면 ${s('0.6')}).</li>
      <li><b>정전:</b> 발견은 영구적이지만 석판에 올린 동안만 효과가 있다. 석판 수 = 2 + 필사실(최대 6) + 기타 보너스. 자유롭게 바꿀 수 있고, 카드마다 현재 효과가 표시된다.</li>
      <li><b>건물:</b> 필사실 석판 +1, 곡물 창고 인구 한도 ×10, 학교 지식 ×2.</li>
      ${sysBlock(G, 2, 'ko')}
      <li><b>이정표</b> (기록 횟수):${ms(G.INSC_MS, 'ko')}</li></ul>` },

  { ch: 3, title: { en: 'Chapter 3 · Experiments (Science)', ko: '3장 · 실험 (과학)' },
    en: (G, f) => `<ul>
      <li><b>Revolution</b> needs ${f(G.P10(G.REQ.rev))} Thoughts. Science = 10${s(`(log Thoughts − ${G.REQ.rev}) × ${G.GAIN.rev}`)} × multipliers, so the first Revolutions give only a little. It resets Knowledge, Knowledge buildings, the Treasury and everything an Inscription resets.</li>
      <li><b>Science</b> you hold multiplies Thoughts by (Science + 1) and Knowledge gain by (Science + 1)${s('0.3')}.</li>
      <li><b>Experiments:</b> starting one performs a Revolution reset without giving Science and applies its rule. When Thoughts reach the goal it completes on the spot. Each can be completed 5 times; every completion multiplies its goal by 1.55 in orders of magnitude. Two at once (Controlled Study) need the higher goal ×1.15.</li>
      <li><b>Buildings:</b> Steam Engines Thoughts ×3, Railways Knowledge ×3, Telegraph Science ×2.</li>
      ${sysBlock(G, 3, 'en')}
      <li><b>Milestones</b> (Revolutions):${ms(G.REV_MS, 'en')}</li></ul>`,
    ko: (G, f) => `<ul>
      <li><b>혁명</b>에는 생각 ${f(G.P10(G.REQ.rev))}이 필요하다. 과학 = 10${s(`(log 생각 − ${G.REQ.rev}) × ${G.GAIN.rev}`)} × 배율이라 처음 혁명들은 조금만 준다. 지식, 지식 건물, 국고, 기록이 초기화하는 모든 것이 초기화된다.</li>
      <li><b>보유한 과학</b>은 생각을 (과학 + 1)배, 지식 획득을 (과학 + 1)${s('0.3')}배 한다.</li>
      <li><b>실험:</b> 시작하면 과학을 주지 않고 혁명 초기화를 한 뒤 규칙을 건다. 생각이 목표에 닿으면 그 자리에서 완료된다. 실험마다 5번까지 완료할 수 있고, 완료할 때마다 목표가 (자릿수 기준) 1.55배가 된다. 두 개를 동시에 하면(대조 실험) 높은 쪽 목표의 1.15배가 필요하다.</li>
      <li><b>건물:</b> 증기기관 생각 ×3, 철도 지식 ×3, 전신 과학 ×2.</li>
      ${sysBlock(G, 3, 'ko')}
      <li><b>이정표</b> (혁명 횟수):${ms(G.REV_MS, 'ko')}</li></ul>` },

  { ch: 4, title: { en: 'Chapter 4 · Network (Data)', ko: '4장 · 네트워크 (데이터)' },
    en: (G, f) => `<ul>
      <li><b>Digitize</b> needs ${f(G.P10(G.REQ.dig))} Thoughts. Data = 10${s(`${G.GAIN.dig} × (log Thoughts − ${G.REQ.dig})^0.6`)} × multipliers. It resets Science, Industry and everything below.</li>
      <li><b>Data</b> you hold multiplies Thoughts by (Data + 1)${s('1.5')} and Science gain by (Data + 1)${s('0.5')}.</li>
      <li><b>Network:</b> value = 1 + n(n − 1) ÷ 2. Thoughts ×value${s(2)} (${s('2.5')} with the World Wide Web).</li>
      <li><b>Moore's law</b> (after Transistor): transistors double every 6 s up to the process node's limit. Thoughts ×Transistors${s('0.15')}.</li>
      <li><b>Inventions</b> are bought in order. Several raise the Thoughts exponent, each up to the cap shown on its card.</li>
      ${sysBlock(G, 4, 'en')}
      <li><b>Milestones</b> (Digitizations):${ms(G.DIG_MS, 'en')}</li></ul>`,
    ko: (G, f) => `<ul>
      <li><b>디지털화</b>에는 생각 ${f(G.P10(G.REQ.dig))}이 필요하다. 데이터 = 10${s(`${G.GAIN.dig} × (log 생각 − ${G.REQ.dig})^0.6`)} × 배율. 과학, 산업과 그 아래가 초기화된다.</li>
      <li><b>보유한 데이터</b>는 생각을 (데이터 + 1)${s('1.5')}배, 과학 획득을 (데이터 + 1)${s('0.5')}배 한다.</li>
      <li><b>네트워크:</b> 가치 = 1 + n(n − 1) ÷ 2. 생각 ×가치${s(2)} (월드 와이드 웹이 있으면 ${s('2.5')}).</li>
      <li><b>무어의 법칙</b>(트랜지스터 이후): 트랜지스터가 6초마다 공정 한계까지 두 배가 된다. 생각 ×트랜지스터${s('0.15')}.</li>
      <li><b>발명</b>은 순서대로 산다. 여러 발명이 생각 지수를 올리며, 각각의 상한은 카드에 표시된다.</li>
      ${sysBlock(G, 4, 'ko')}
      <li><b>이정표</b> (디지털화 횟수):${ms(G.DIG_MS, 'ko')}</li></ul>` },

  { ch: 5, title: { en: 'Chapter 5 · Training (Compute)', ko: '5장 · 학습 (연산)' },
    en: (G, f) => `<ul>
      <li><b>Scale up</b> needs ${f(G.P10(G.REQ.scale))} Thoughts. Compute = 10${s(`18 + ${G.GAIN.scale} × log(log Thoughts ÷ ${G.REQ.scale})`)} × multipliers (GPU Clusters, Datacenters, breakthroughs, Research Lab, ×(1 + best score)). It resets Data, nodes and transistors (milestones keep some).</li>
      <li><b>Training</b> splits Compute between model size N = Compute${s('f')} and data D = Compute${s('1 − f')}. Loss L = E + A ÷ N${s('α')} + B ÷ D${s('β')}. Score = 300 × (1 ÷ L − 0.25).</li>
      <li>Only your <b>best model</b> counts. It raises the Thoughts exponent ×(1 + score ÷ 2000) and multiplies Compute gain by (1 + score).</li>
      <li>E sets the score ceiling. AGI (score ${G.AGI_Q}) needs almost every reduction of E: the breakthroughs, Constitutional AI from the Research Lab and Multimodal Data from Datasets.</li>
      <li>Before Agents a training run spends all Compute; with Agents it is free and automatic.</li>
      ${sysBlock(G, 5, 'en')}
      <li><b>Milestones</b> (Scale-ups):${ms(G.SCALE_MS, 'en')}</li></ul>`,
    ko: (G, f) => `<ul>
      <li><b>규모 확장</b>에는 생각 ${f(G.P10(G.REQ.scale))}이 필요하다. 연산 = 10${s(`18 + ${G.GAIN.scale} × log(log 생각 ÷ ${G.REQ.scale})`)} × 배율 (GPU 클러스터, 데이터센터, 돌파구, 연구소, ×(1 + 최고 점수)). 데이터, 노드, 트랜지스터가 초기화된다 (일부는 이정표로 유지).</li>
      <li><b>학습</b>은 연산을 모델 크기 N = 연산${s('f')}과 데이터 D = 연산${s('1 − f')}로 나눈다. 손실 L = E + A ÷ N${s('α')} + B ÷ D${s('β')}. 점수 = 300 × (1 ÷ L − 0.25).</li>
      <li><b>최고 모델</b>만 효과가 있다. 생각 지수를 ×(1 + 점수 ÷ 2000) 올리고, 연산 획득을 (1 + 점수)배 한다.</li>
      <li>E가 점수의 상한을 정한다. AGI(점수 ${G.AGI_Q})에는 E를 낮추는 거의 모든 것이 필요하다: 돌파구, 연구소의 헌법적 AI, 데이터셋의 멀티모달 데이터.</li>
      <li>에이전트 전에는 학습할 때 연산을 모두 쓰고, 에이전트 이후에는 공짜로 자동 학습한다.</li>
      ${sysBlock(G, 5, 'ko')}
      <li><b>이정표</b> (규모 확장 횟수):${ms(G.SCALE_MS, 'ko')}</li></ul>` },

  { ch: 6, title: { en: 'Chapter 6 · Mind (Intelligence)', ko: '6장 · 정신 (지능)' },
    en: (G, f) => `<ul>
      <li>Intelligence per second = r × Intelligence${s('α')}. α = 0.5 + 0.04 per Recursive Self-Improvement + bonuses (max 0.75). The Mind tab lists every factor of r.</li>
      <li><b>Augmentations are paid with Intelligence</b>, so buying one sets growth back now for faster growth later.</li>
      <li><b>Alignment:</b> raising α above 0.5 pulls it down; Alignment Research and Simulations pull it back up. It multiplies r directly.</li>
      <li><b>Cognition</b> = Thoughts${s('Intelligence^e')}, e = 0.5 + 0.04 per Neocortex Cloud Link (+0.05 with Neural Lace). Only Intelligence up to 10${s(12)} counts. From AGI on, the year follows Cognition.</li>
      ${sysBlock(G, 6, 'en')}</ul>`,
    ko: (G, f) => `<ul>
      <li>초당 지능 증가 = r × 지능${s('α')}. α = 0.5 + 재귀적 자기 개선 레벨마다 0.04 + 보너스 (최대 0.75). 정신 탭에 r의 모든 요소가 표시된다.</li>
      <li><b>증강은 지능으로 산다.</b> 사면 지금은 성장이 뒤로 밀리지만 이후 더 빨리 자란다.</li>
      <li><b>정렬도:</b> α가 0.5를 넘으면 떨어지고, 정렬 연구와 시뮬레이션이 다시 끌어올린다. r에 그대로 곱해진다.</li>
      <li><b>인지</b> = 생각${s('지능^e')}, e = 0.5 + 신피질 클라우드 연결 레벨마다 0.04 (뉴럴 레이스가 있으면 +0.05). 지능은 10${s(12)}까지만 반영된다. AGI 이후 연도는 인지를 따른다.</li>
      ${sysBlock(G, 6, 'ko')}</ul>` },

  { ch: 7, title: { en: 'Chapter 7 · Cosmos', ko: '7장 · 우주' },
    en: (G, f) => `<ul>
      <li><b>Probes</b> are built at a steady rate (0.05 × 2${s('Probe Foundries')} per second, more with upgrades), so their number grows in a straight line and the radius grows with the square of time.</li>
      <li><b>Distance slowdown</b> starts at 1 light-year (1,000 with Laser Sails): speed ÷ (radius ÷ start)${s('e')}, e = 0.5 − 0.03 per Relay Station.</li>
      <li><b>Barriers</b> at 1, 100,000 and 10${s(8)} light-years stop the frontier until you build Interstellar Probes, Traversable Wormholes and Spacetime Engineering.</li>
      <li><b>Matter</b> follows real landmarks and multiplies the Cognition exponent. <b>Computronium</b> grows with Matter and pays for everything in this chapter.</li>
      ${sysBlock(G, 7, 'en')}
      <li>Reaching the edge of the observable universe ends the game.</li></ul>`,
    ko: (G, f) => `<ul>
      <li><b>탐사선</b>은 일정한 속도로 만들어진다 (초당 0.05 × 2${s('탐사선 공장')}, 업그레이드로 증가). 수가 직선으로 늘어 반경은 시간의 제곱으로 커진다.</li>
      <li><b>거리 감속</b>은 1광년부터(레이저 돛이 있으면 1,000광년부터) 시작된다: 속도 ÷ (반경 ÷ 시작 거리)${s('e')}, e = 0.5 − 중계 기지 레벨마다 0.03.</li>
      <li><b>장벽</b>(1광년, 10만 광년, 10${s(8)}광년)에서는 성간 탐사선, 통과 가능한 웜홀, 시공간 공학을 지을 때까지 경계가 멈춘다.</li>
      <li><b>물질</b>은 실제 천체를 따르며 인지 지수를 곱한다. <b>컴퓨트로늄</b>은 물질에 비례해 생기며 이 장의 모든 구매에 쓰인다.</li>
      ${sysBlock(G, 7, 'ko')}
      <li>관측 가능한 우주의 끝에 닿으면 게임이 끝난다.</li></ul>` },
];
})(typeof window !== 'undefined' ? window : globalThis);
