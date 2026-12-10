/* School Streets: one page a swipe, a scroll gesture, an arrow key, space or a dot. N shows the speaker notes.
   The words go at once and the next ones rise in; the chart fades where it is. Built on the Jetmori deck.
   Every number comes from data.js, exported from the dev2 branch by analysis/export_dev2.R. */
(function () {
  'use strict';
  const D = window.D, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const COLOR = { lime: '#D8F04A', paper: '#F4F4EF', ink: '#111314', hot: '#FF5A36', black: '#08090A' };
  const C = { forecast: '#3744D1', both: '#E8553A', history: '#9A9EA5', ink: '#111314', dim: '#6B6F75', line: '#E2E2DD', grey: '#C6C9CD', hot: '#FF5A36', land: '#EFEFEA', dot: '#C9CCD0' };
  const NAME = { forecast: 'Forecast', history: 'Five-year count', both: 'Both high' };
  const KEY = { forecast: 'forecast', history: 'history', both: 'both_high' };
  const TEAM = ['Oscar Luo', 'Chenyan Zhao', 'Xuanyu Zhou', 'Terry Xu'];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tc = (s) => String(s).toLowerCase().replace(/(^|[\s\/\-(@.,])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/(?!^)\b(Of|The|And|At)\b/g, (w) => w.toLowerCase()).replace(/^\(Unnamed\) /, 'Private school, ');
  const pc = (v, d = 0) => (v * 100).toFixed(d) + '%';
  if (!D) { document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:40px;font-size:24px">data.js is missing: keep it next to index.html.</p>'); return; }

  /* ── the numbers, all from data.js ── */
  const RK = Object.fromEntries(D.ranking.map((r) => [r.method, r]));
  const RS = (period, m, k) => D.replay.summary.find((r) => r.period === period && r.method === KEY[m] && r.sites_per_year === k).points;
  const gain = (k, period = 'both') => Math.round((RS(period, 'forecast', k) / RS(period, 'history', k) - 1) * 100);
  const EQ = (m, d, g) => D.eq.find((r) => r.method === KEY[m] && r.dimension === d && r.group === g);
  const SP = Object.fromEntries(D.sparsity.map((r) => [r.outcome, r]));
  const tried = (p, o) => (D.tried.find((r) => r.model.startsWith(p) && r.outcome === o) || {}).AUC;
  const allegheny = D.unit.units.find((u) => /ALLEGHENY/.test(u.name)), unitCrashes = D.unit.crashes.length / 2;
  const lo = (m) => EQ(m, 'income', 'Low income'), hi = (m) => EQ(m, 'income', 'High income'), k8 = (m) => EQ(m, 'school type', 'District K-8');
  const U = D.U, idx = Object.fromEntries(U.id.map((u, i) => [u, i]));
  const skip5 = D.lists.skip.slice(0, 5), pilots5 = skip5.filter((r) => r.pilot).length;
  const cvAUC = ['ped', 'spd', 'ksi'].map((o) => D.cv.find((r) => r.setting === 'spatial_cv' && r.outcome === o).AUC);
  const topDec = D.cal[D.cal.length - 1];
  const moves = Object.fromEntries(D.moves.map((r) => [r.change, r]));
  const fmt = (n) => n.toLocaleString('en-US');

  /* ── the slides ── */
  const SLIDES = [
    { id: 'title', t: 'lime', h: 'School\nstreets', cover: 1, team: 1, p: 'Forecasting next year\'s school-hour crashes to place Philadelphia\'s school-zone speed cameras.',
      say: 'Good afternoon. We are Oscar, Chenyan, Xuanyu and Terry. Philadelphia can run speed cameras in only five school zones at a time. We built a forecast that ranks every street fronting a K-12 school, so the city can act on next year\'s danger instead of last year\'s.' },
    { id: 'background', t: 'ink', h: 'Background', p: 'State law now allows speed cameras in five school zones at a time. In 2025 the city chose its first seven.', s: [['5', 'School zones with cameras at a time'], [fmt(U.id.length), 'School streets to choose from']],
      say: 'In December 2023 Pennsylvania renewed Philadelphia\'s speed-camera program and allowed a pilot in school zones, five at a time. In March 2025 the city\'s transportation office picked the first seven, on these streets. The cameras are meant to move once the first sites are evaluated, so the city will have to choose again.' },
    { id: 'today', t: 'paper', h: 'Today', p: 'The city ranks school zones by counting the last five years of school-hour crashes.', s: [['5·3·1', 'Points: KSI, pedestrian, speeding'], ['2019–23', 'The five years it counted']],
      say: 'Today the choice is a count. For each school, the city adds up five years of crashes on weekdays between 7 and 4, within 800 feet: five points for a death or serious injury, three for a pedestrian crash, one for speeding. The final list was also edited by hand.' },
    { id: 'rare', t: 'ink', h: 'Rare', p: 'Serious school-hour crashes are so rare that a five-year count is mostly noise.', s: [[String(Math.round(SP.s_ksish.crashes_per_year_all_streets)), `School-hour KSI crashes a year, all ${fmt(U.id.length)} streets`], [pc(SP.s_ksish.share_zero, 1), 'Street-years with none']],
      say: 'The problem is that these crashes are rare. Across all 1,826 school streets there are about 42 serious school-hour crashes a year, and 97.7 percent of street-years have none. A five-year count of something that rare is mostly noise below the very top.' },
    { id: 'street', t: 'paper', h: 'One street', p: 'We rank each street that fronts a school, about one legal zone long, not the whole school.', s: [[String(D.unit.units.length), 'Streets at Stetson Middle School'], [`${allegheny.n} of ${unitCrashes}`, 'School-hour crashes on E Allegheny Ave']],
      say: 'We rank streets, not schools. One row is one street that fronts one campus, about the 1,600-foot legal zone. Stetson Middle School, one of the pilot zones, becomes five rows, and fourteen of its nineteen school-hour crashes are on East Allegheny Avenue. The camera goes on a street, so we name the street.' },
    { id: 'forecast', t: 'ink', h: 'Forecast', p: 'Three Poisson counts per street for next year. The city\'s 5·3·1 weights come in only to rank.', s: [['3', 'Poisson models, one per crash type'], ['2016–22', 'Trained; tested on 2023–25']],
      say: 'For each street we fit three Poisson regressions, one per crash type, because the outcomes are counts. We train on 2016 to 2022 and test on 2023 to 2025. The city\'s weights only combine the three forecasts at the end.' },
    { id: 'context', t: 'paper', h: 'Context', p: 'A street\'s own past is not enough. Nearby crashes and road type carry the forecast.', s: [[tried('D.', 'ksi').toFixed(2), 'KSI AUC, own history only'], [tried('A.', 'ksi').toFixed(2), 'With context and road']],
      say: 'What carries the forecast? Keep only a street\'s own past and the AUC for serious crashes falls from 0.80 to 0.55. Nearby crashes and the type of road do the work. Neighbourhood effects, school type and a five-year history term did not help, so we kept the simpler model.' },
    { id: 'ranking', t: 'ink', h: 'Ranking', p: 'The forecast separates next year\'s crash streets better than the five-year count.', s: [[RK.forecast.ev.toFixed(3), 'AUC, forecast'], [RK.history.ev.toFixed(3), 'AUC, five-year count']],
      say: 'On the test years the forecast separates the streets that go on to have a school-hour pedestrian or serious crash with an AUC of 0.805. The city\'s five-year count gets 0.722. The gap holds for each crash type and is widest for serious crashes.' },
    { id: 'reach', t: 'lime', h: 'Reach', p: 'Over six years, the longer the review list, the more the forecast catches.', s: [[`+${gain(18)}%`, 'Crash points caught, top 18 a year'], [`+${gain(91)}%`, 'Top 91 a year, against the five-year count']],
      say: 'Now the decision itself. We replayed six years, 2020 to 2025, picking sites each year under the same rules, with every forecast trained only on earlier years. The longer the list, the more the forecast wins: ten percent more crash points in the top 18 streets a year, twenty percent more in the top 91.' },
    { id: 'five', t: 'hot', h: 'Five', p: 'At five sites a year, no method wins every year. Ranking high on both lists is the safe rule.', s: [[String(RS('both', 'both', 5)), 'Points at five sites, both high, 2020–25'], [`${RS('both', 'history', 5)} · ${RS('both', 'forecast', 5)}`, 'Five-year count · forecast']],
      say: 'At exactly five sites, no method wins every year. Over six years the count caught 143 points, the forecast 128, and a rule that needs a street to rank high on both lists caught 130. Single years swing by twenty points, so for the cameras we recommend the rule that needs both.' },
    { id: 'change', t: 'lime', h: 'Change', p: 'A public list every January, a wider review, and cameras where both lists agree.', s: [['18', 'School streets reviewed a year'], ['5', 'Cameras, high on both lists']],
      say: 'So here is what changes. Every January the city refits the model and publishes the list and the code. It field-checks the top 18 school streets, not five. And the five cameras go to streets that rank high on both the forecast and the five-year count.' },
    { id: 'y2026', t: 'paper', h: '2026', p: 'Five camera candidates, high on both lists, after skipping streets that already have corridor cameras.', s: [[String(D.lists.review.length), 'Streets on the 2026 review list'], [`${pilots5} of 5`, 'Already city pilot zones']],
      say: 'For 2026, after skipping streets that already have corridor cameras, the five candidates start with Freire Charter on Market Street and a school at 5612 Greene Street on West Chelten Avenue. Two are already pilot zones, and six of the city\'s seven pilot zones rank in our top 50.' },
    { id: 'gains', t: 'ink', h: 'Who gains', p: 'Flags move toward low-income streets, because next year\'s crashes are there.', s: [[pc(lo('forecast').share_of_flags), 'Of forecast flags in low-income tracts'], [pc(lo('forecast').share_of_streets), 'Of all school streets']],
      say: 'Who gains? Low-income tracts hold 43 percent of school streets and get 52 percent of the forecast\'s flags, because that is where next year\'s crashes happen. The streets that join the list when we switch from the count have twice the crash rate of the streets that leave it.' },
    { id: 'errors', t: 'paper', h: 'Errors', p: 'When it is wrong, low-income streets get false alarms and K-8 schools get missed.', s: [[`${(lo('forecast').false_alarm_rate / hi('forecast').false_alarm_rate).toFixed(1)}×`, 'False alarms, low vs high income'], [pc(k8('forecast').caught_rate), 'K-8 crash streets caught']],
      say: 'Who is hurt when it is wrong? A crash-free low-income street is flagged 2.9 times as often as a high-income one, against 2.0 times for the count, so fines without benefit fall there. And district K-8 schools are missed: only one in ten of their crash streets is flagged.' },
    { id: 'safe', t: 'ink', h: 'Safeguards', p: 'Publish it, show the count beside it, label what is already there, warn before fining.', s: [['1', 'Public list a year, refitted'], ['60', 'Day warning before fines']],
      say: 'So we recommend safeguards. Refit and publish every year. Show the five-year count beside the forecast. Label existing cameras and record when they start. Keep the 60-day warning and put fines into permanent traffic calming. And report the income mix every year, with review slots for K-8 schools.' },
    { id: 'thanks', t: 'lime', h: 'Thank you', team: 1, p: 'A forecast that ranks the whole city better, and says where it does not yet.',
      say: 'A forecast that ranks the whole city better, and tells you where it does not yet. Thank you. We are happy to take questions.' },
    { id: 'checks', t: 'paper', h: 'Checks', back: 1, p: 'Backup. Out of time, out of district, residuals and year by year.', s: [[Math.min(...cvAUC).toFixed(2) + '+', 'AUC with a district held out'], [String(D.moran.filter((r) => r.p_value < 0.05).length), 'Significant residual clusters']],
      say: 'Backup. Every check the brief asks for: out-of-time testing, leave-one-council-district-out, Moran\'s I on residuals with neighbours whose zones do not overlap, confusion matrices and year-by-year results. MAPE is undefined because most counts are zero.' },
    { id: 'calibration', t: 'ink', h: 'Calibration', back: 1, p: 'Backup. Forecast and observed points agree across deciles, including the top one.', s: [[topDec.predicted.toFixed(2), 'Top decile, forecast points a street'], [topDec.observed.toFixed(2), 'Top decile, observed']],
      say: 'Backup. By decile of the forecast, predicted and observed school-hour points line up. In the top decile the forecast was 1.80 points a street-year and the observed 1.74.' },
    { id: 'branches', t: 'paper', h: 'Branches', back: 1, p: 'Backup. dev2 keeps dev\'s school-hour model and adds main\'s questions and a six-year replay.', s: [['6', 'Years replayed, 2020–25'], ['3', 'List sizes: 5, 18 and 91']],
      say: 'Backup. Our two earlier branches shared their inputs. main forecast all-hours crashes and told the fairness story; dev forecast school hours and validated each crash type. dev2 keeps dev\'s model, replays 5, 18 and 91 sites over six years, adds the both-lists camera rule and asks main\'s equity questions on one list.' },
  ];
  const N = SLIDES.length;

  /* ── drawing helpers ── */
  const svg = (w, h, inner, par = 'xMidYMid meet') => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${par}" aria-hidden="true">${inner}</svg>`;
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 26}" fill="${o.fill || C.ink}" text-anchor="${o.a || 'start'}"${o.w ? ` font-weight="${o.w}"` : ''}${o.t ? ` data-t="${esc(o.t)}"` : ''}>${esc(s)}</text>`;
  const legend = (x, y, keys, size = 24) => { let g = '', at = x; keys.forEach((k) => { g += `<circle cx="${at + 9}" cy="${y - 8}" r="9" fill="${C[k]}"/>` + tx(at + 26, y, NAME[k], { size, fill: C.dim }); at += 50 + NAME[k].length * size * .56; }); return g; };
  const card = (inner, cls = 'pad', style = '') => `<div class="card ${cls}"${style ? ` style="${style}"` : ''}>${inner}</div>`;

  /* the city: one silhouette, and a dot for every school street */
  let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
  D.city.flat().forEach((r) => { for (let i = 0; i < r.length; i += 2) { X0 = Math.min(X0, r[i]); X1 = Math.max(X1, r[i]); Y0 = Math.min(Y0, r[i + 1]); Y1 = Math.max(Y1, r[i + 1]); } });
  const fitMap = (W, H, pad, b = [X0, X1, Y0, Y1]) => {
    const [a0, a1, c0, c1] = b, k = Math.min((W - 2 * pad) / (a1 - a0), (H - 2 * pad) / (c1 - c0)), ox = (W - (a1 - a0) * k) / 2, oy = (H - (c1 - c0) * k) / 2;
    const P = (x, y) => [ox + (x - a0) * k, oy + (c1 - y) * k];
    const path = (r, close) => { let s = ''; for (let i = 0; i < r.length; i += 2) { const [a, b] = P(r[i], r[i + 1]); s += (i ? 'L' : 'M') + a.toFixed(1) + ',' + b.toFixed(1); } return s + (close ? 'Z' : ''); };
    const land = (fill) => `<path d="${D.city.map((p) => p.map((r) => path(r, true)).join('')).join('')}" fill="${fill}" fill-rule="evenodd"/>`;
    const at = (i) => P(U.x[i], U.y[i]);
    const dots = (r, fill) => `<g fill="${fill}">${U.id.map((_, i) => { const [x, y] = at(i); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`; }).join('')}</g>`;
    return { P, path, land, at, dots, k };
  };
  /* markers that would sit on top of each other are pushed apart, with a short leader back to the street */
  const spread = (pts, d0) => {
    pts.forEach((p) => { p.lx = p.x; p.ly = p.y; });
    for (let t = 0; t < 80; t++) for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j]; let dx = b.lx - a.lx, dy = b.ly - a.ly, d = Math.hypot(dx, dy);
      if (d < d0) { if (d < .01) { dx = 0; dy = 1; d = 1; } const m = (d0 - d) / 2; a.lx -= dx / d * m; a.ly -= dy / d * m; b.lx += dx / d * m; b.ly += dy / d * m; }
    }
    return pts;
  };
  const markers = (pts, r, fill, ink, stroke) => pts.map((p) => {
    const moved = Math.hypot(p.lx - p.x, p.ly - p.y) > 3;
    return (moved ? `<line x1="${p.x}" y1="${p.y}" x2="${p.lx}" y2="${p.ly}" stroke="${C.ink}" stroke-width="2.5"/><circle cx="${p.x}" cy="${p.y}" r="5" fill="${C.ink}"/>` : '') +
      `<circle cx="${p.lx}" cy="${p.ly}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"${p.t ? ` data-t="${esc(p.t)}"` : ''}/>` + tx(p.lx, p.ly + r * .42, p.n, { size: Math.round(r * 1.15), fill: ink, a: 'middle' });
  }).join('');

  /* ── the charts, one a slide ── */
  const ART = {};
  ART.title = () => {
    const m = fitMap(1040, 952, 8), mx = Math.max(...U.score), ord = U.id.map((_, i) => i).sort((a, b) => U.score[a] - U.score[b]);
    let g = m.land(C.ink);
    ord.forEach((i) => { const [x, y] = m.at(i), q = Math.sqrt(U.score[i] / mx); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.8 + 8.5 * q).toFixed(1)}" fill="${COLOR.lime}" fill-opacity="${(.4 + .6 * q).toFixed(2)}"/>`; });
    return svg(1040, 952, g) + `<div class="maptag">Every school street, sized by its 2026 forecast</div>`;
  };
  ART.background = () => {
    const P7 = [[1312, 'Visitation B.V.M.', 'E Lehigh Ave'], [1325, 'Stetson Middle', 'E Allegheny Ave'], [905, 'KIPP North Philadelphia', 'N 16th St'], [1076, 'Widener Memorial', 'W Olney Ave'], [1562, 'Northeast High', 'Cottman Ave'], [370, 'High School of the Future', 'W Girard Ave'], [109, 'Sayre High', 'Walnut St']];
    const MW = 540, MH = 690, m = fitMap(MW, MH, 6);
    const pts = spread(P7.map(([u, s, st], j) => { const [x, y] = m.at(idx[u]); return { x, y, n: j + 1, t: `${s}, ${st}` }; }), 40);
    const map = svg(MW, MH, m.land(C.land) + m.dots(2.1, C.dot) + markers(pts, 21, C.ink, '#fff', '#fff'));
    return `<div class="mapcard rise"><div class="hd tl" style="--i:0"><div><i></i><b>Dec 2023</b><span>State law: cameras in up to five school zones at a time</span></div><div><i></i><b>Mar 2025</b><span>The city picks seven pilot zones from 2019–23 crashes</span></div><div><i class="now"></i><b>Next</b><span>Cameras move on. Which streets, on what evidence?</span></div></div>
      <div class="map" style="--i:1">${map}</div><ol style="--i:2">${P7.map(([u, s, st], j) => `<li><i>${j + 1}</i><div><b>${esc(s)}</b><span>${esc(st)}</span></div></li>`).join('')}</ol></div>`;
  };
  ART.today = () => `<div class="cards rise">
    <div class="card wide ink" style="--i:0"><header><span>Points per crash</span><span>OTIS memo, March 2025</span></header><b>5 · 3 · 1</b><small>KSI, pedestrian, speeding-related</small></div>
    <div class="card" style="--i:1"><header><span>Years</span></header><b>2019–23</b><small>Five years back</small></div>
    <div class="card" style="--i:2"><header><span>Hours</span></header><b class="s">7:00–15:59</b><small>Weekdays only</small></div>
    <div class="card" style="--i:3"><header><span>Reach</span></header><b>800 ft</b><small>Streets around each school</small></div>
    <div class="card" style="--i:4"><header><span>Crash to street</span></header><b>50 ft</b><small>Counting distance</small></div>
    <div class="card wide hot" style="--i:5"><header><span>Philadelphia Code §12-3403</span><span>Hand-edited</span></header><b class="s">7 named, 5 at once</b><small>The list cannot be rebuilt from public data</small></div></div>`;
  ART.rare = () => {
    const n = U.id.length, cols = 50, gap = 19.2, lit = Math.round(n * (1 - SP.s_ksish.share_zero));
    let s = 7; const pick = new Set(); while (pick.size < lit) { s = s * 16807 % 2147483647; pick.add(s % n); }
    let g = '';
    for (let i = 0; i < n; i++) { const x = 26 + (i % cols) * gap, y = 30 + Math.floor(i / cols) * gap; g += pick.has(i) ? `<circle cx="${x}" cy="${y}" r="8.5" fill="${C.hot}"/>` : `<circle cx="${x}" cy="${y}" r="4.6" fill="${C.dot}"/>`; }
    return card(svg(968, 884, g + tx(0, 790, 'Each dot is a school street.', { size: 26, fill: C.dim }) + tx(0, 828, `Orange: a school-hour KSI crash in a typical year, ${lit} of ${fmt(n)}.`, { size: 26, fill: C.dim })));
  };
  ART.street = () => {
    const UN = D.unit, W = 968, H = 884, padX = 220, padY = 60, [bx0, by0, bx1, by1] = UN.bbox, k = Math.min((W - 2 * padX) / (bx1 - bx0), (H - 2 * padY) / (by1 - by0));
    const ox = (W - (bx1 - bx0) * k) / 2, oy = (H - (by1 - by0) * k) / 2 - 20, Xp = (x) => ox + (x - bx0) * k, Yp = (y) => oy + (by1 - y) * k;
    const pth = (r) => { let s = ''; for (let i = 0; i < r.length; i += 2) s += (i ? 'L' : 'M') + Xp(r[i]).toFixed(1) + ',' + Yp(r[i + 1]).toFixed(1); return s; };
    const mx = Math.max(...UN.units.map((u) => u.n)), top = (u) => u.n === mx;
    let g = UN.streets.map((r) => `<path d="${pth(r)}" fill="none" stroke="#ECECE7" stroke-width="4" stroke-linecap="round"/>`).join('');
    g += UN.buf.map((r) => `<path d="${pth(r)}" fill="none" stroke="${C.grey}" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>`).join('');
    UN.units.forEach((u) => u.g.forEach((r) => { const c = top(u) ? C.ink : C.history; g += `<path d="${pth(r)}" fill="none" stroke="${c}" stroke-opacity=".12" stroke-width="${(100 * k).toFixed(1)}" stroke-linecap="round"/><path d="${pth(r)}" fill="none" stroke="${c}" stroke-width="${top(u) ? 9 : 6}" stroke-linecap="round"/>`; }));
    g += UN.parcel.map((r) => `<path d="${pth(r)}Z" fill="${COLOR.lime}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`).join('');
    for (let i = 0; i < UN.crashes.length; i += 2) g += `<circle cx="${Xp(UN.crashes[i])}" cy="${Yp(UN.crashes[i + 1])}" r="8.5" fill="${C.hot}" stroke="#fff" stroke-width="2.5"/>`;
    const pc0 = UN.parcel[0]; let cx = 0, cy = 0; for (let i = 0; i < pc0.length; i += 2) { cx += pc0[i]; cy += pc0[i + 1]; } cx /= pc0.length / 2; cy /= pc0.length / 2;
    UN.units.forEach((u) => {
      const r = u.g[0], a = [r[0], r[1]], b = [r[r.length - 2], r[r.length - 1]], e = Math.hypot(a[0] - cx, a[1] - cy) > Math.hypot(b[0] - cx, b[1] - cy) ? a : b;
      const dx = e[0] - cx, dy = e[1] - cy, L = Math.hypot(dx, dy) || 1, horiz = Math.abs(dx) > Math.abs(dy), name = tc(u.name), w = name.length * 14.6 + 76, h = 46, dark = top(u);
      let px = Xp(e[0]) + dx / L * 20, py = Yp(e[1]) - dy / L * 20;
      if (horiz) px = dx > 0 ? px : px - w; else { px -= w / 2; py += dy > 0 ? -h / 2 - 8 : h / 2 + 8; }
      px = Math.max(2, Math.min(W - w - 2, px));
      g += `<rect x="${px}" y="${py - h / 2}" width="${w}" height="${h}" rx="23" fill="${dark ? C.ink : '#fff'}" stroke="${dark ? C.ink : '#D5D7DA'}" stroke-width="2"/>` +
        tx(px + 20, py + 9, name, { size: 25, fill: dark ? '#fff' : C.ink }) + tx(px + w - 20, py + 9, u.n, { size: 25, fill: dark ? COLOR.lime : C.dim, a: 'end' });
    });
    g += `<circle cx="10" cy="${H - 18}" r="8.5" fill="${C.hot}"/>` + tx(28, H - 9, 'School-hour crash, 2021–25', { size: 23, fill: C.dim }) +
      `<rect x="370" y="${H - 30}" width="24" height="24" rx="4" fill="${COLOR.lime}" stroke="${C.ink}" stroke-width="2.5"/>` + tx(406, H - 9, 'School', { size: 23, fill: C.dim }) +
      `<line x1="520" x2="566" y1="${H - 18}" y2="${H - 18}" stroke="${C.grey}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` + tx(578, H - 9, '800 ft from the school', { size: 23, fill: C.dim });
    return card(svg(W, H, g));
  };
  ART.forecast = () => `<div class="cards rise" style="grid-template-rows:repeat(3,minmax(0,1fr)) minmax(0,.8fr)">
    <div class="card" style="--i:0"><header><span>History</span></header><b class="s">Own crashes</b><small>Last year and last three, same type</small></div>
    <div class="card" style="--i:1"><header><span>Context</span></header><b class="s">Nearby crashes</b><small>The campus's other streets, the 800–1,600 ft ring</small></div>
    <div class="card" style="--i:2"><header><span>Road</span></header><b class="s">Street type</b><small>Class, 30 mph limit, signals, bus riders, length</small></div>
    <div class="card" style="--i:3;grid-column:2;grid-row:1/4;background:#fff"><header><span>Three Poisson counts</span><span>next year</span></header>
      <div><b>×3</b><small>Pedestrian</small></div><div><b>×1</b><small>Speeding-related</small></div><div><b>×5</b><small>KSI</small></div></div>
    <div class="card wide" style="--i:4;background:#fff"><header><span>Then</span></header><b class="s">Score, rank, one street per school</b></div></div>`;
  ART.context = () => {
    const rows = [['Final model', 'A.'], ['No year effects', 'B.'], ['Drop 2020–21', 'C.'], ['Own history only', 'D.'], ['No bus riders', 'E.'], ['+ Neighbourhood effects', 'F.'], ['Two-part model', 'G.'], ['All-hours target', 'H.'], ['+ School type', 'J.'], ['+ Five-year history', 'K.']];
    const x0 = 370, x1 = 880, v0 = 0.5, v1 = 0.85, X = (v) => x0 + (v - v0) / (v1 - v0) * (x1 - x0), rh = 76, top = 66;
    let g = tx(0, 30, 'KSI AUC on 2023–25, school hours, by model variant', { size: 26, fill: C.dim });
    [0.5, 0.6, 0.7, 0.8].forEach((v) => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 6}" y2="${top + rows.length * rh}" stroke="${C.line}" stroke-width="2"/>` + tx(X(v), top + rows.length * rh + 34, v.toFixed(1), { size: 24, fill: C.dim, a: 'middle' }); });
    rows.forEach(([n, p], i) => {
      const v = tried(p, 'ksi'), y = top + i * rh + rh / 2, fill = p === 'A.' ? C.forecast : p === 'D.' || p === 'F.' ? C.hot : C.grey;
      g += tx(0, y + 10, n, { size: 30 }) + `<rect x="${x0}" y="${y - 16}" width="${Math.max(4, X(v) - x0)}" height="32" rx="5" fill="${fill}"/>` + tx(X(v) + 14, y + 10, v.toFixed(3), { size: 27, w: 700 });
    });
    return card(svg(968, 884, g));
  };
  ART.ranking = () => {
    const rows = [['Pedestrian', 'ped'], ['Speeding', 'spd'], ['KSI', 'ksi'], ['Pedestrian or KSI', 'ev']];
    const x0 = 320, x1 = 880, X = (v) => x0 + (v - 0.65) / 0.2 * (x1 - x0), rh = 172, top = 120;
    let g = legend(0, 34, ['forecast', 'history']) + tx(0, 78, 'AUC on 2023–25: will this street have a school-hour crash?', { size: 24, fill: C.dim });
    [0.65, 0.7, 0.75, 0.8, 0.85].forEach((v) => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${top + rows.length * rh}" stroke="${C.line}" stroke-width="2"/>` + tx(X(v), top + rows.length * rh + 34, v.toFixed(2), { size: 24, fill: C.dim, a: 'middle' }); });
    rows.forEach(([n, k], i) => {
      const y = top + i * rh + rh / 2, f = RK.forecast[k], h = RK.history[k];
      g += tx(0, y + 10, n, { size: 30, w: k === 'ev' ? 700 : 700 }) + `<line x1="${X(h)}" x2="${X(f)}" y1="${y}" y2="${y}" stroke="${C.grey}" stroke-width="6" stroke-linecap="round"/>`;
      g += `<circle cx="${X(h)}" cy="${y}" r="15" fill="${C.history}" stroke="#fff" stroke-width="3"/>` + tx(X(h), y - 28, h.toFixed(3), { size: 24, fill: C.dim, a: 'middle' });
      g += `<circle cx="${X(f)}" cy="${y}" r="15" fill="${C.forecast}" stroke="#fff" stroke-width="3"/>` + tx(X(f), y - 28, f.toFixed(3), { size: 26, a: 'middle' });
    });
    return card(svg(968, 884, g));
  };
  ART.reach = () => {
    const W = 968, H = 884, m = { l: 70, r: 285, t: 150, b: 70 }, K = D.replay.curve.forecast.length, iw = W - m.l - m.r, ih = H - m.t - m.b, ks = ['history', 'both', 'forecast'];
    const lx = (k) => m.l + Math.log(k) / Math.log(K) * iw, v0 = 0.2, v1 = 0.55, y = (v) => m.t + (v1 - v) / (v1 - v0) * ih;
    let g = tx(0, 30, 'Crash points caught, as a share of the best possible list, 2020–25', { size: 25, fill: C.dim }) + legend(0, 74, ['forecast', 'both', 'history']);
    [0.2, 0.3, 0.4, 0.5].forEach((v) => { g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${C.line}" stroke-width="2"/>` + tx(m.l - 12, y(v) + 8, Math.round(v * 100) + '%', { size: 23, fill: C.dim, a: 'end' }); });
    [1, 2, 5, 10, 20, 50, 100, 183].forEach((k) => { g += tx(lx(k), H - m.b + 36, k, { size: 23, fill: C.dim, a: 'middle' }); });
    g += tx(m.l + iw / 2, H - 2, 'Streets picked per year (log scale)', { size: 23, fill: C.dim, a: 'middle' });
    [[5, 'Cameras 5'], [18, 'Review 18'], [91, 'Top 5%']].forEach(([k, t]) => { g += `<line x1="${lx(k)}" x2="${lx(k)}" y1="${m.t - 4}" y2="${H - m.b}" stroke="${C.ink}" stroke-opacity=".3" stroke-width="2"/>` + tx(lx(k), m.t - 16, t, { size: 23, a: 'middle' }); });
    const key = { history: 'history', both: 'both_high', forecast: 'forecast' };
    ks.forEach((k) => { const c = D.replay.curve[key[k]]; g += `<path d="${c.map((v, i) => (i ? 'L' : 'M') + lx(i + 1).toFixed(1) + ',' + y(v).toFixed(1)).join('')}" fill="none" stroke="${C[k]}" stroke-width="${k === 'forecast' ? 5.5 : 4}" stroke-linejoin="round" stroke-linecap="round"/>`; });
    ks.forEach((k) => [5, 18, 91].forEach((n) => { const v = D.replay.curve[key[k]][n - 1]; g += `<circle cx="${lx(n)}" cy="${y(v)}" r="8" fill="${C[k]}" stroke="#fff" stroke-width="2.5" data-t="${esc(`${NAME[k]}, ${n} a year: ${RS('both', k, n)} points, ${pc(v)} of the best list`)}"/>`; }));
    const labs = ks.map((k) => ({ k, v: D.replay.curve[key[k]][K - 1], y: y(D.replay.curve[key[k]][K - 1]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < 34) labs[i].y = labs[i - 1].y + 34;
    labs.forEach((l) => { g += tx(W - m.r + 14, l.y + 9, `${NAME[l.k]} ${pc(l.v)}`, { size: 25, fill: l.k === 'history' ? C.dim : C.ink }); });
    return card(svg(W, H, g));
  };
  ART.five = () => {
    const W = 968, H = 884, ks = ['history', 'both', 'forecast'], yrs = [2020, 2021, 2022, 2023, 2024, 2025];
    const val = (k, yr) => D.replay.year.find((r) => r.year === yr && r.method === KEY[k] && r.sites_per_year === 5).points;
    const mxv = Math.ceil(Math.max(...ks.flatMap((k) => yrs.map((yr) => val(k, yr)))) / 10) * 10;
    const m = { l: 60, r: 290, t: 130, b: 80 }, iw = W - m.l - m.r, ih = H - m.t - m.b, X = (i) => m.l + 30 + i * (iw - 60) / 5, Y = (v) => m.t + (1 - v / mxv) * ih;
    let g = tx(0, 30, 'School-hour points at the five sites picked each year', { size: 25, fill: C.dim }) + legend(0, 74, ['history', 'both', 'forecast']);
    for (let v = 0; v <= mxv; v += 10) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.line}" stroke-width="2"/>` + tx(m.l - 12, Y(v) + 8, v, { size: 23, fill: C.dim, a: 'end' });
    const xm = (X(2) + X(3)) / 2;
    g += `<line x1="${xm}" x2="${xm}" y1="${m.t - 10}" y2="${H - m.b}" stroke="${C.ink}" stroke-opacity=".3" stroke-width="2" stroke-dasharray="6 7"/>` + tx(xm - 14, m.t - 18, 'Refit each year', { size: 22, fill: C.dim, a: 'end' }) + tx(xm + 14, m.t - 18, 'Hold-out', { size: 22, fill: C.dim });
    yrs.forEach((yr, i) => { g += tx(X(i), H - m.b + 36, yr, { size: 23, fill: C.dim, a: 'middle' }); });
    ks.forEach((k) => { g += `<path d="${yrs.map((yr, i) => (i ? 'L' : 'M') + X(i) + ',' + Y(val(k, yr))).join('')}" fill="none" stroke="${C[k]}" stroke-width="${k === 'forecast' ? 5 : 4}" stroke-linejoin="round" stroke-linecap="round"/>`; });
    ks.forEach((k) => yrs.forEach((yr, i) => {
      const L = D.replay.picks5.filter((r) => r.year === yr && r.method === KEY[k]).sort((a, b) => a.position - b.position);
      const t = `${NAME[k]}, ${yr}: ${val(k, yr)} points. ` + L.map((r) => `${tc(r.school)}, ${tc(r.street)} ${r.points}`).join('; ');
      g += `<circle cx="${X(i)}" cy="${Y(val(k, yr))}" r="9" fill="${C[k]}" stroke="#fff" stroke-width="3" data-t="${esc(t)}"/>`;
    }));
    const x2 = W - m.r + 60; g += tx(x2, m.t + 10, 'Six years', { size: 24, fill: C.dim });
    ['history', 'both', 'forecast'].forEach((k, j) => { const y0 = m.t + 110 + j * 190; g += `<line x1="${x2}" x2="${W}" y1="${y0 - 76}" y2="${y0 - 76}" stroke="${C[k]}" stroke-width="5"/>` + tx(x2, y0 + 10, RS('both', k, 5), { size: 84 }) + tx(x2, y0 + 50, NAME[k], { size: 24, fill: C.dim }); });
    return card(svg(W, H, g));
  };
  ART.change = () => `<ol class="steps rise"><li style="--i:0"><i></i><b>January</b><span>Refit on last year's crashes. Publish the list and the code.</span></li>
    <li style="--i:1"><i></i><b>Review 18</b><span>Field-check the top 1% of school streets: speeds, crossings, bell times.</span></li>
    <li style="--i:2"><i></i><b>Cameras 5</b><span>Where the forecast and the five-year count are both high.</span></li></ol>`;
  ART.y2026 = () => {
    const MW = 560, MH = 720, m = fitMap(MW, MH, 6), rev = D.lists.review.map((u) => idx[u]);
    let g = m.land(C.land) + m.dots(2.1, C.dot);
    rev.forEach((i) => { const [x, y] = m.at(i), t = `Review #${D.lists.review.indexOf(U.id[i]) + 1}: ${tc(U.school[i])}, ${tc(U.street[i])}${U.cam[i] ? ', corridor cameras' : ''}`;
      g += U.cam[i] ? `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="${C.ink}" stroke-width="3.5" data-t="${esc(t)}"/>` : `<circle cx="${x}" cy="${y}" r="7.5" fill="${C.ink}" stroke="#fff" stroke-width="2" data-t="${esc(t)}"/>`; });
    const pts = spread(skip5.map((r) => { const [x, y] = m.at(idx[r.unit_id]); return { x, y, n: r.position, t: `${tc(r.school)}, ${tc(r.street)}` }; }), 44);
    g += markers(pts, 20, COLOR.lime, C.ink, C.ink);
    const list = skip5.map((r) => `<li><i class="pick">${r.position}</i><div><b>${esc(tc(r.school))}</b><span>${esc(tc(r.street))} · review #${r.review_rank} · count #${r.history_rank}${r.pilot ? ' · <em>pilot zone</em>' : ''}</span></div></li>`).join('');
    return `<div class="mapcard wide rise"><div class="hd lg" style="--i:0"><span><i class="d"></i>Review list, top ${rev.length}</span><span><i class="r"></i>Has corridor cameras</span><span><i class="p">1</i>Camera candidate</span></div>
      <div class="map" style="--i:1">${svg(MW, MH, g)}</div><ol class="big" style="--i:2">${list}</ol></div>`;
  };
  ART.gains = () => {
    const groups = [['Low income', 'Low'], ['Middle income', 'Middle'], ['High income', 'High']], keys = [['all', 'All streets', '#E4E4DF'], ['history', NAME.history, C.history], ['forecast', NAME.forecast, C.forecast], ['both', NAME.both, C.both]];
    const x0 = 230, x1 = 860, X = (v) => x0 + v / 0.6 * (x1 - x0), gh = 250, top = 120;
    let g = tx(0, 30, 'Share of the citywide top 5% a year, by tract income, 2023–25', { size: 25, fill: C.dim });
    let lx = 0; keys.forEach(([k, n, c]) => { g += `<rect x="${lx}" y="56" width="22" height="22" rx="5" fill="${c}"/>` + tx(lx + 32, 75, n, { size: 24, fill: C.dim }); lx += 62 + n.length * 13.5; });
    [0, 0.2, 0.4, 0.6].forEach((v) => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 6}" y2="${top + 3 * gh - 30}" stroke="${C.line}" stroke-width="2"/>` + tx(X(v), top + 3 * gh + 4, Math.round(v * 100) + '%', { size: 24, fill: C.dim, a: 'middle' }); });
    groups.forEach(([gname, short], gi) => {
      const y0 = top + gi * gh; g += tx(0, y0 + 112, short, { size: 34 });
      keys.forEach(([k, n, c], j) => {
        const v = k === 'all' ? EQ('forecast', 'income', gname).share_of_streets : EQ(k, 'income', gname).share_of_flags, y = y0 + j * 52;
        g += `<rect x="${x0}" y="${y}" width="${X(v) - x0}" height="38" rx="5" fill="${c}" data-t="${esc(`${n}: ${pc(v, 1)}`)}"/>` + tx(X(v) + 12, y + 29, pc(v), { size: 26, w: 700 });
      });
    });
    return card(svg(968, 884, g));
  };
  ART.errors = () => {
    const M3 = ['history', 'forecast', 'both'];
    const strip = (y, label, vals, max) => {
      const x0 = 300, x1 = 900, X = (v) => x0 + v / max * (x1 - x0);
      let s = tx(0, y + 10, label, { size: 30 }) + `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${C.line}" stroke-width="2"/>`;
      vals.forEach(([k, v], j) => { const dy = (j - 1) * 28; s += `<circle cx="${X(v)}" cy="${y + dy}" r="12" fill="${C[k]}" stroke="#fff" stroke-width="3" data-t="${esc(`${NAME[k]}: ${pc(v, 1)}`)}"/>`; if (k === 'forecast') s += tx(X(v) + 22, y + dy + 9, pc(v, 1), { size: 24, w: 700 }); });
      return s;
    };
    const axis = (y, max, step) => { let s = ''; for (let v = 0; v <= max + 1e-9; v += step) s += tx(300 + v / max * 600, y, pc(v), { size: 22, fill: C.dim, a: 'middle' }); return s; };
    let g = legend(0, 34, ['history', 'forecast', 'both']) + tx(0, 104, 'Crash-free streets that were flagged (false alarms)', { size: 28, fill: C.dim });
    [['Low income', 'Low income'], ['High income', 'High income']].forEach(([gname, l], i) => { g += strip(180 + i * 110, l, M3.map((k) => [k, EQ(k, 'income', gname).false_alarm_rate]), 0.06); });
    g += axis(400, 0.06, 0.02);
    g += tx(0, 494, 'Crash streets that were flagged (caught)', { size: 28, fill: C.dim });
    [['District K-8', 'District K-8'], ['District high', 'District high'], ['Charter', 'Charter'], ['Private / parochial', 'Private']].forEach(([gname, l], i) => { g += strip(566 + i * 82, l, M3.map((k) => [k, EQ(k, 'school type', gname).caught_rate]), 0.4); });
    g += axis(884, 0.4, 0.1);
    return card(svg(968, 884, g));
  };
  ART.safe = () => `<dl class="rows rise"><div style="--i:0"><dt>Refit, publish</dt><dd>Every year: list, code, inputs</dd></div><div style="--i:1"><dt>Count beside it</dt><dd>Disagreements go to field review</dd></div><div style="--i:2"><dt>Label cameras</dt><dd>Record when each one starts</dd></div><div style="--i:3"><dt>Warn first</dt><dd>Fines pay for permanent traffic calming</dd></div><div style="--i:4"><dt>Report who</dt><dd>Income mix each year; K-8 review slots</dd></div></dl>`;
  ART.thanks = () => `<dl class="rows sm rise"><div style="--i:0"><dt>Crashes</dt><dd>OpenDataPhilly and OTIS, 2013–2025, 106,698 records</dd></div><div style="--i:1"><dt>Places</dt><dd>School parcels, street centerlines, speed limits, signals</dd></div><div style="--i:2"><dt>People</dt><dd>SEPTA bus ridership 2019; ACS 2019–23 by tract</dd></div><div style="--i:3"><dt>Methods</dt><dd>Poisson, year fixed effects, temporal lags, spatial CV, Moran's I</dd></div><div style="--i:4"><dt>Code and report</dt><dd>github.com/DOGZzl1xy/ppa_final, branch dev2</dd></div><div style="--i:5"><dt>Rule</dt><dd>OTIS school-zone memo, March 2025</dd></div></dl>`;
  ART.checks = () => {
    const A = Object.fromEntries(D.acc.map((r) => [r.outcome, r])), yr = (o) => [2023, 2024, 2025].map((y) => D.annual.find((r) => r.fit === 'fixed' && r.year === y && r.outcome === o).AUC.toFixed(2)).join(' → ');
    const conf = D.conf.filter((r) => r.share_flagged === 0.05), O = ['ped', 'spd', 'ksi'];
    const r = [['Out of time', `AUC ${O.map((o) => A[o].AUC.toFixed(2)).join(', ')}`, `MAE ${Math.min(...O.map((o) => A[o].MAE)).toFixed(2)}–${Math.max(...O.map((o) => A[o].MAE)).toFixed(2)} crashes a street-year`],
      ['District held out', `AUC ${cvAUC.map((v) => v.toFixed(2)).join(', ')}`, 'Ten council districts, one at a time'],
      ["Moran's I", `p ${D.moran.map((x) => x.p_value.toFixed(2)).join(', ')}`, 'No clustering in the errors'],
      ['Year by year', `Speeding AUC ${yr('spd')}`, 'One reason to refit every year'],
      ['Top 5% screen', `Caught ${O.map((o) => pc(conf.find((x) => x.outcome === o).sensitivity)).join(', ')}`, 'A narrow list misses most crash streets'],
      ['Calibration', `Top decile ${topDec.predicted.toFixed(2)} vs ${topDec.observed.toFixed(2)}`, 'Forecast against observed points']];
    return `<div class="grid6 rise"><div class="top" style="grid-template-columns:1fr 1.25fr 1.25fr"><span>Check</span><span>Result, ped · spd · KSI</span><span>Reading</span></div>` + r.map(([a, b, c], i) => `<div style="--i:${i};grid-template-columns:1fr 1.25fr 1.25fr"><b style="font-size:34px">${a}</b><span>${esc(b)}</span><span style="color:var(--dim)">${esc(c)}</span></div>`).join('') + '</div>';
  };
  ART.calibration = () => {
    const W = 968, H = 884, m = { l: 110, r: 40, t: 90, b: 100 }, lo = 0.03, hi = 2.5, L = (v) => Math.log(v / lo) / Math.log(hi / lo);
    const X = (v) => m.l + L(v) * (W - m.l - m.r), Y = (v) => H - m.b - L(v) * (H - m.t - m.b);
    let g = tx(0, 30, 'School-hour points a street-year, by forecast decile, 2023–25', { size: 25, fill: C.dim });
    [0.05, 0.1, 0.2, 0.5, 1, 2].forEach((v) => { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H - m.b}" stroke="${C.line}" stroke-width="2"/><line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.line}" stroke-width="2"/>` + tx(X(v), H - m.b + 34, v, { size: 23, fill: C.dim, a: 'middle' }) + tx(m.l - 14, Y(v) + 8, v, { size: 23, fill: C.dim, a: 'end' }); });
    g += `<line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(hi)}" y2="${Y(hi)}" stroke="${C.ink}" stroke-opacity=".35" stroke-width="2.5" stroke-dasharray="7 8"/>`;
    g += tx(m.l + (W - m.l - m.r) / 2, H - 20, 'Forecast (log scale)', { size: 24, fill: C.dim, a: 'middle' }) + `<text transform="translate(26 ${(m.t + H - m.b) / 2}) rotate(-90)" font-size="24" fill="${C.dim}" text-anchor="middle">Observed</text>`;
    D.cal.forEach((r) => { g += `<circle cx="${X(r.predicted)}" cy="${Y(r.observed)}" r="13" fill="${C.forecast}" stroke="#fff" stroke-width="3" data-t="${esc(`Decile ${r.decile}: forecast ${r.predicted.toFixed(2)}, observed ${r.observed.toFixed(2)}`)}"/>`; });
    g += tx(X(topDec.predicted) - 24, Y(topDec.observed) + 9, 'Top 10%', { size: 25, a: 'end' });
    return card(svg(W, H, g));
  };
  ART.branches = () => `<div class="tbl rise" style="grid-template-columns:repeat(3,1fr)">
    <div class="card" style="--i:0"><h3><i style="background:${C.history}"></i>main</h3><dl><dt>Target</dt><dd>All-hours crashes, one 5·3·1 score</dd><dt>Kept in dev2</dt><dd>Who moves, who pays, calibration</dd><dt>Dropped</dt><dd>Testing on an all-hours line</dd></dl></div>
    <div class="card" style="--i:1"><h3><i style="background:${C.both}"></i>dev</h3><dl><dt>Target</dt><dd>School-hour crashes, weights only to rank</dd><dt>Kept in dev2</dt><dd>The model, per-type checks, self-checks</dd><dt>Dropped</dt><dd>Nothing; it is the base</dd></dl></div>
    <div class="card" style="--i:2;background:${COLOR.lime}"><h3><i style="background:${C.ink}"></i>dev2</h3><dl><dt>Adds</dt><dd>Six-year replay at 5, 18 and 91 sites</dd><dt>Rule</dt><dd>Cameras where both lists rank high</dd><dt>Write-up</dt><dd>Quarto report on GitHub Pages</dd></dl></div></div>`;

  /* ── build ── */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const layer = (t) => { const l = el('i'); l.style.background = COLOR[t]; $('wash').append(l); return l; };
  layer(SLIDES[0].t).style.opacity = 1;
  SLIDES.forEach((S, i) => {
    S.wash = i ? layer(S.t) : null;
    const s = (S.el = el('section', 'slide' + (S.cover ? ' cover' : ''))), h = el('h1'), title = S.h.replace('\n', ' ');
    s.setAttribute('aria-label', title); s.setAttribute('aria-roledescription', 'slide');
    let k = 0; [...S.h].forEach((c) => { if (c === '\n') { h.append(el('br')); return; } const o = el('span', 'ch'), q = el('span', '', c === ' ' ? '\u00a0' : c); q.style.animationDelay = `${k++ * 32}ms`; o.append(q); h.append(o); });
    const p = el('p', '', S.p); p.style.setProperty('--n', 1);
    s.append(h, p);
    if (S.s) { const st = el('div', 'stats'); S.s.forEach(([b, t], j) => { const d = el('div'); d.style.setProperty('--n', j + 2); d.append(el('b', '', b), el('span', '', t)); st.append(d); }); s.append(st); }
    if (S.team) { const tm = el('div', 'team'); TEAM.forEach((n, j) => { const d = el('div', '', n); d.style.setProperty('--n', j + 2); tm.append(d); }); const sm = el('small', '', 'MUSA 5080 · Public Policy Analytics · December 2026'); sm.style.setProperty('--n', 6); tm.append(sm); s.append(tm); }
    $('words').append(s);
    S.art = el('div', `art a-${S.id}`); S.art.innerHTML = ART[S.id] ? ART[S.id]() : ''; $('arts').append(S.art);
  });

  /* ── the stage fits the screen: 16:9 across, stacked when tall ── */
  const stage = $('stage'); let SCALE = 1;
  const lineW = (h) => { let best = 0, cur = 0; for (const c of h.children) { if (c.tagName === 'BR') { best = Math.max(best, cur); cur = 0; } else cur += c.offsetWidth; } return Math.max(best, cur); };
  function fit() {
    for (const S of SLIDES) for (const e of S.el.querySelectorAll('h1, .stats b')) {
      e.style.fontSize = ''; const w = e.tagName === 'H1' ? S.el.clientWidth : e.parentElement.clientWidth, sw = e.tagName === 'H1' ? lineW(e) : e.offsetWidth;
      if (w && sw > w) e.style.fontSize = `${parseFloat(getComputedStyle(e).fontSize) * w / sw * 0.985}px`;
    }
  }
  function size() {
    const tall = innerHeight > innerWidth * 1.1; stage.classList.toggle('portrait', tall);
    SCALE = Math.min(innerWidth / (tall ? 1080 : 1920), innerHeight / (tall ? 1920 : 1080)); stage.style.setProperty('--s', SCALE); fit();
  }

  /* ── every digit rolls to its place on its own reel ── */
  function tumble(b, wait) {
    const t = b.firstChild, host = b.parentElement;
    if (calm.matches || b._reels || !t || !/\d/.test(t.data)) return;
    const cs = getComputedStyle(b), at = host.getBoundingClientRect(), r = document.createRange(), over = el('em', 'digits'), going = [];
    over.setAttribute('aria-hidden', 'true'); Object.assign(over.style, { fontSize: cs.fontSize, letterSpacing: cs.letterSpacing });
    let k = 0;
    for (let i = 0; i < t.data.length; i++) {
      const c = t.data[i]; if (c === ' ') continue;
      r.setStart(t, i); r.setEnd(t, i + 1);
      const q = r.getBoundingClientRect(), one = el('u'); if (!q.width) continue;
      const L = (q.left - at.left) / SCALE - host.clientLeft, T = (q.top - at.top) / SCALE - host.clientTop, Wd = q.width / SCALE, Hd = q.height / SCALE;
      Object.assign(one.style, { left: `${L}px`, top: `${T}px`, width: `${Wd + 2}px`, height: `${Hd}px`, lineHeight: `${Hd}px` });
      if (/\d/.test(c)) {
        const reel = el('i'), rows = 10 + +c; reel.textContent = Array.from({ length: rows + 1 }, (_, j) => j % 10).join('\n'); one.append(reel);
        going.push(reel.animate([{ transform: 'none' }, { transform: `translateY(${-rows * Hd}px)` }], { duration: 1000 + k * 110, delay: wait + k * 30, easing: 'cubic-bezier(.22, .75, .18, 1)', fill: 'both' }).finished); k++;
      } else one.textContent = c;
      over.append(one);
    }
    b._reels = over; host.append(over); b.style.webkitTextFillColor = 'transparent';
    Promise.all(going).catch(() => {}).then(() => { over.remove(); b._reels = null; b.style.webkitTextFillColor = ''; });
  }
  const still = (s) => s.querySelectorAll('.stats b').forEach((b) => { if (b._reels) { b._reels.remove(); b._reels = null; b.style.webkitTextFillColor = ''; } });

  /* ── dots, each naming its slide on hover ── */
  const pager = $('pager'), tag = el('div', 'tag');
  const dots = SLIDES.map((S, i) => { const b = el('button'); b.setAttribute('aria-label', `${i + 1}: ${S.h.replace('\n', ' ')}`); if (S.back && !SLIDES[i - 1].back) b.classList.add('gap'); b.addEventListener('click', () => turn(i)); pager.append(b); return b; });
  pager.append(tag);
  let tagAt = -1;
  function showTag(i) {
    const S = SLIDES[i], b = dots[i]; tagAt = i;
    tag.innerHTML = `<em>${String(i + 1).padStart(2, '0')}</em>${esc(S.h.replace('\n', ' '))}${S.back ? '<small>backup</small>' : ''}`;
    tag.classList.toggle('cur', i === at); tag.classList.add('on');
    const c = b.offsetLeft + b.offsetWidth / 2, w = tag.offsetWidth; tag.style.left = `${Math.max(c, w / 2 - 44)}px`; tag.style.setProperty('--c', `${c - Math.max(c, w / 2 - 44)}px`);
  }
  const hideTag = () => { tag.classList.remove('on'); tagAt = -1; };
  dots.forEach((b, i) => { b.addEventListener('pointerenter', () => showTag(i)); b.addEventListener('focus', () => showTag(i)); b.addEventListener('blur', hideTag); });
  pager.addEventListener('pointerleave', hideTag);

  /* ── turning ── */
  let at = -1;
  const notes = $('notes');
  function paint(t) { $('deck').dataset.theme = t; document.querySelector('meta[name=theme-color]').content = COLOR[t]; document.body.style.backgroundColor = COLOR[t]; }
  function turn(i) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === at) return;
    const was = at; at = i; const S = SLIDES[i];
    SLIDES.forEach((q, j) => { q.el.classList.toggle('on', j === i); q.art.classList.toggle('on', j === i); q.el.setAttribute('aria-hidden', String(j !== i)); if (q.wash) q.wash.style.opacity = i >= j ? 1 : 0; dots[j].classList.toggle('on', j === i); dots[j].setAttribute('aria-current', j === i ? 'true' : 'false'); });
    if (was >= 0) still(SLIDES[was].el);
    paint(S.t); hideTip(); if (tagAt >= 0) tag.classList.toggle('cur', tagAt === i);
    notes.innerHTML = `<b>${i + 1} / ${N} · ${esc(S.h.replace('\n', ' '))}</b>${esc(S.say)}`;
    S.el.querySelectorAll('.stats b').forEach((b, k) => tumble(b, 240 + k * 90));
    try { history.replaceState(null, '', `#${S.id}`); } catch (e) {}
  }

  /* ── a page a gesture ── */
  let last = 0, sizeW = 0, held = false, low = 0, upn = 0, turned = 0;
  window.addEventListener('wheel', (e) => {
    e.preventDefault(); if (e.ctrlKey) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, m = Math.abs(d) * (e.deltaMode ? 30 : 1), now = performance.now(), gap = now - last;
    if (gap > 400 || (gap > 140 && m >= sizeW)) held = false;
    last = now; sizeW = m;
    if (held) { if (m < low) { low = m; upn = 0; } else if (m > low * 1.6 + 8) upn++; if (now - turned > 520 && upn >= 2) held = false; else return; }
    if (m < 6 || now - turned < 260) return;
    held = true; low = 1e9; upn = 0; turned = now; turn(at + (d > 0 ? 1 : -1));
  }, { passive: false });
  let f = null;
  window.addEventListener('touchstart', (e) => { const t = e.touches[0]; f = e.touches.length === 1 && !e.target.closest('.pager,.notes') ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (e.target.closest('.notes')) return; if (e.cancelable) e.preventDefault(); if (!f) return;
    const t = e.touches[0], dx = t.clientX - f.x, dy = t.clientY - f.y, d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(d) > 38) { f = null; turn(at + (d < 0 ? 1 : -1)); }
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.repeat) { e.preventDefault(); return; }
    const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, Enter: 1, ' ': e.shiftKey ? -1 : 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Backspace: -1 }[e.key];
    if (d) { e.preventDefault(); turn(at + d); } else if (e.key === 'Home') turn(0); else if (e.key === 'End') turn(N - 1);
    else if (e.key === 'n' || e.key === 'N') notes.hidden = !notes.hidden;
    else if (e.key === 'f' || e.key === 'F') { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (err) {} }
  });

  /* ── a tip for what a chart can't print ── */
  const tip = $('tip');
  function hideTip() { tip.hidden = true; }
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-t]'); if (!t) return;
    tip.textContent = t.dataset.t; tip.hidden = false;
    const r = tip.getBoundingClientRect(); let x = e.clientX + 14, y = e.clientY + 14;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14; if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
    tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px';
  });
  document.addEventListener('pointerout', (e) => { if (e.target.closest('[data-t]')) hideTip(); });

  const fromHash = () => { const h = location.hash.slice(1), i = SLIDES.findIndex((S) => S.id === h); return i >= 0 ? i : (parseInt(h, 10) || 1) - 1; };
  window.addEventListener('hashchange', () => turn(fromHash()));
  window.addEventListener('resize', size);
  size(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  turn(fromHash());
})();
