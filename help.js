/* Help: how each chapter's systems work. Only chapters the player has reached are shown.
   Each section's body is a function (G, f) => HTML, so thresholds follow the chosen notation.
   Sub-systems are listed from the game data itself, so the text cannot drift from the numbers. */
(function (root) {
const s = x => `<sup>${x}</sup>`;
const ms = list => '<ul>' + list.map(m => `<li>${m.n}×: ${m.d.en}</li>`).join('') + '</ul>';
const LAYER = ['', 'Inscribe', 'Revolution', 'Digitize', 'Scale up'];
function sysList(G, ch) {
  return G.SYS.filter(x => x.ch === ch).map(x => {
    const items = [...x.buys.map(b => `${b.name.en}: ${b.desc.en}${b.max ? ` (max ${b.max})` : ''}`), ...x.upgs.map(u => `${u.name.en}: ${u.desc.en}`)];
    const reset = x.layer < 9 ? `Cleared by ${LAYER[x.layer]}.` : 'Never cleared.';
    return `<li><b>${x.name.en}</b> (opens: ${x.how.en}). Resource: ${x.res.en}. ${reset}<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></li>`;
  }).join('');
}
const sysBlock = (G, ch) => { const l = sysList(G, ch); return l ? `<li><b>Sub-systems</b> (they open partway through the chapter):<ul>${l}</ul></li>` : ''; };
// Basics only mention layers, currencies and caps the player has already reached (no spoilers)
function basics(G) {
  const ch = G.player.chapter;
  const and = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const layers = LAYER.slice(1, ch), curs = ['Knowledge', 'Science', 'Data'].slice(0, ch - 1);
  const caps = [[2, `the Knowledge bonus beyond ×10${s(10)}`], [3, `the Science bonus beyond ×10${s(100)}`], [4, `the Data bonus beyond ×10${s(30)}`],
    [5, `Thought production beyond 10${s(G.TSC)} per second`]].filter(c => ch >= c[0]).map(c => c[1]);
  const li = [];
  li.push(ch < 2 ? '<b>Thoughts</b> are the main resource. Thoughts per second = 0.042 × thinkers × every multiplier.'
    : `<b>Thoughts</b> are the main resource. Thoughts per second = (0.042 × thinkers × every multiplier)${s('exponent')}. The exponent starts at 1; upgrades that raise it multiply together.`);
  li.push('<b>Tip:</b> click a button once, then hold Enter to press it rapidly.');
  if (ch >= 2) {
    li.push(`<b>Prestige</b> (${and(layers)}) resets the progress below it for a new currency. Milestones let you keep more over time.`);
    li.push(`<b>Unspent currency counts.</b> ${and(curs)} multipl${curs.length > 1 ? 'y' : 'ies'} Thoughts based on how much you hold.`);
    li.push('<b>Sub-systems:</b> from Chapter 2 on, each chapter has extra systems that open partway through it, each with its own resource, repeatable buyables and one-time upgrades. Before a system opens, its panel shows what opens it.');
    li.push(`<b>Softcaps:</b> ${and(caps)} grow${caps.length > 1 ? '' : 's'} at half speed (in orders of magnitude).`);
  }
  li.push('The game keeps running while closed and catches up when you return. It saves every 10 seconds.');
  return '<ul>' + li.map(x => `<li>${x}</li>`).join('') + '</ul>';
}
root.HELP = [
  { ch: 0, title: { en: 'Basics' }, en: G => basics(G) },
  { ch: 1, title: { en: 'Chapter 1 · Tribe' },
    en: (G, f) => `<ul>
      <li><b>Population</b> grows only through foragers: growth per second = 0.12 × foragers × (1 − population ÷ cap).</li>
      <li><b>Thinkers</b> = population × the slider's share. Only thinkers make Thoughts.</li>
      <li>Good opening: forage until the tribe is nearly full, then think.</li>
      <li><b>Tribe cap</b> = 10 × 1.6${s('Shelters')} × other bonuses. <b>Stone Tools</b>: Thoughts ×1.4 per level (×2 with Iron).</li>
      <li><b>Discoveries</b> are bought in order. The next one stays hidden until you reach it.</li></ul>` },

  { ch: 2, title: { en: 'Chapter 2 · Canon (Knowledge)' },
    en: (G, f) => `<ul>
      <li><b>Inscribe</b> needs ${f(G.P10(G.REQ.insc))} Thoughts. Knowledge gained = (Thoughts ÷ 10${s(G.REQ.insc)})${s('0.3')} × multipliers, at half speed beyond 10${s(4)}. It resets Thoughts, population, Shelters, Stone Tools and tribal discoveries.</li>
      <li><b>Knowledge</b> you hold multiplies Thoughts by (Knowledge + 1)${s('0.5')} (${s('0.6')} with Philosophy).</li>
      <li><b>Canon:</b> discoveries are permanent but only work while on a tablet. Tablets = 2 + Scriptoria (up to 6) + other bonuses. You can swap them freely; each card shows its current effect.</li>
      <li><b>Buildings:</b> Scriptorium +1 tablet, Granary tribe cap ×10, School Knowledge ×2.</li>
      ${sysBlock(G, 2)}
      <li><b>Milestones</b> (Inscriptions):${ms(G.INSC_MS)}</li></ul>` },

  { ch: 3, title: { en: 'Chapter 3 · Experiments (Science)' },
    en: (G, f) => `<ul>
      <li><b>Revolution</b> needs ${f(G.P10(G.REQ.rev))} Thoughts. Science = 10${s(`(log Thoughts − ${G.REQ.rev}) × ${G.GAIN.rev}`)} × multipliers, so the first Revolutions give only a little. It resets Knowledge, Knowledge buildings, the Treasury and everything an Inscription resets.</li>
      <li><b>Science</b> you hold multiplies Thoughts by (Science + 1) and Knowledge gain by (Science + 1)${s('0.3')}.</li>
      <li><b>Experiments:</b> starting one performs a Revolution reset without giving Science and applies its rule. When Thoughts reach the goal it completes on the spot. Each can be completed 5 times; every completion multiplies its goal by 1.55 in orders of magnitude. Two at once (Controlled Study) need the higher goal ×1.15.</li>
      <li><b>Buildings:</b> Steam Engines Thoughts ×3, Railways Knowledge ×3, Telegraph Science ×2.</li>
      ${sysBlock(G, 3)}
      <li><b>Milestones</b> (Revolutions):${ms(G.REV_MS)}</li></ul>` },

  { ch: 4, title: { en: 'Chapter 4 · Network (Data)' },
    en: (G, f) => `<ul>
      <li><b>Digitize</b> needs ${f(G.P10(G.REQ.dig))} Thoughts. Data = 10${s(`${G.GAIN.dig} × (log Thoughts − ${G.REQ.dig})^0.6`)} × multipliers. It resets Science, Industry and everything below.</li>
      <li><b>Data</b> you hold multiplies Thoughts by (Data + 1)${s('1.5')} and Science gain by (Data + 1)${s('0.5')}.</li>
      <li><b>Network:</b> value = 1 + n(n − 1) ÷ 2. Thoughts ×value${s(2)} (${s('2.5')} with the World Wide Web).</li>
      <li><b>Moore's law</b> (after Transistor): transistors double every 6 s up to the process node's limit. Thoughts ×Transistors${s('0.15')}.</li>
      <li><b>Inventions</b> are bought in order. Several raise the Thoughts exponent, each up to the cap shown on its card.</li>
      ${sysBlock(G, 4)}
      <li><b>Milestones</b> (Digitizations):${ms(G.DIG_MS)}</li></ul>` },

  { ch: 5, title: { en: 'Chapter 5 · Training (Compute)' },
    en: (G, f) => `<ul>
      <li><b>Scale up</b> needs ${f(G.P10(G.REQ.scale))} Thoughts. Compute = 10${s(`18 + ${G.GAIN.scale} × log(log Thoughts ÷ ${G.REQ.scale})`)} × multipliers (GPU Clusters, Datacenters, breakthroughs, Research Lab, ×(1 + best score)). It resets Data, nodes and transistors (milestones keep some).</li>
      <li><b>Training</b> splits Compute between model size N = Compute${s('f')} and data D = Compute${s('1 − f')}. Loss L = E + A ÷ N${s('α')} + B ÷ D${s('β')}. Score = 300 × (1 ÷ L − 0.25).</li>
      <li>Only your <b>best model</b> counts. It raises the Thoughts exponent ×(1 + score ÷ 2000) and multiplies Compute gain by (1 + score).</li>
      <li>E sets the score ceiling. AGI (score ${G.AGI_Q}) needs almost every reduction of E: the breakthroughs, Constitutional AI from the Research Lab and Multimodal Data from Datasets.</li>
      <li>Before Agents a training run spends all Compute; with Agents it is free and automatic.</li>
      ${sysBlock(G, 5)}
      <li><b>Milestones</b> (Scale-ups):${ms(G.SCALE_MS)}</li></ul>` },

  { ch: 6, title: { en: 'Chapter 6 · Mind (Intelligence)' },
    en: (G, f) => `<ul>
      <li>Intelligence per second = r × Intelligence${s('α')}. α = 0.5 + 0.04 per Recursive Self-Improvement + bonuses (max 0.75). The Mind tab lists every factor of r.</li>
      <li><b>Augmentations are paid with Intelligence</b>, so buying one sets growth back now for faster growth later.</li>
      <li><b>Alignment:</b> raising α above 0.5 pulls it down; Alignment Research and Simulations pull it back up. It multiplies r directly.</li>
      <li><b>Cognition</b> = Thoughts${s('Intelligence^e')}, e = 0.5 + 0.04 per Neocortex Cloud Link (+0.05 with Neural Lace). Only Intelligence up to 10${s(12)} counts. From AGI on, the year follows Cognition.</li>
      ${sysBlock(G, 6)}</ul>` },

  { ch: 7, title: { en: 'Chapter 7 · Cosmos' },
    en: (G, f) => `<ul>
      <li><b>Probes</b> are built at a steady rate (0.05 × 2${s('Probe Foundries')} per second, more with upgrades), so their number grows in a straight line and the radius grows with the square of time.</li>
      <li><b>Distance slowdown</b> starts at 1 light-year (1,000 with Laser Sails): speed ÷ (radius ÷ start)${s('e')}, e = 0.5 − 0.03 per Relay Station.</li>
      <li><b>Barriers</b> at 1, 100,000 and 10${s(8)} light-years stop the frontier until you build Interstellar Probes, Traversable Wormholes and Spacetime Engineering.</li>
      <li><b>Matter</b> follows real landmarks and multiplies the Cognition exponent. <b>Computronium</b> grows with Matter and pays for everything in this chapter.</li>
      ${sysBlock(G, 7)}
      <li>Reaching the edge of the observable universe ends the game.</li></ul>` },
];
})(typeof window !== 'undefined' ? window : globalThis);
