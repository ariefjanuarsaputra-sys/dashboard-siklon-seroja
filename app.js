/* ═══ SEROJA 2021 — logika dashboard (redesign editorial) ═══ */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const VARS = {
  sst:     { id: 'SUHU PERMUKAAN LAUT (SST)', legend: 'Suhu Permukaan Laut', short: 'SST', unit: '°C', color: '#fb923c', i18n: 'var.sst' },
  mslp:    { id: 'TEKANAN PERMUKAAN LAUT (MSLP)', legend: 'Tekanan Permukaan Laut', short: 'MSLP', unit: 'hPa', color: '#38bdf8', i18n: 'var.mslp' },
  vort850: { id: 'VORTISITAS RELATIF 850 HPA', legend: 'Vortisitas Relatif 850 hPa', short: 'Vort850', unit: '10⁻⁵ s⁻¹', color: '#ec4899', i18n: 'var.vort' },
  shear:   { id: 'GESER ANGIN VERTIKAL (200-850 HPA)', legend: 'Geser Angin Vertikal', short: 'Shear', unit: 'm/s', color: '#a3e635', i18n: 'var.shear' },
  rh700:   { id: 'KELEMBAPAN RELATIF 700 HPA', legend: 'Kelembapan Relatif 700 hPa', short: 'RH700', unit: '%', color: '#2dd4bf', i18n: 'var.rh' }
};
const PHASES4 = [
  { c: '#38bdf8', i0: 0, i1: 6 },
  { c: '#2dd4bf', i0: 7, i1: 11 },
  { c: '#f43f5e', i0: 12, i1: 16 },
  { c: '#fb923c', i0: 17, i1: 19 }
];
const phaseIdx = i => PHASES4.findIndex(p => i >= p.i0 && i <= p.i1);
function winStats(mode, varK, i0, i1) {
  const a = D.timeseries[mode][varK].actual;
  let min = Infinity, max = -Infinity, minI = i0, maxI = i0;
  for (let i = i0; i <= i1; i++) {
    const x = a[i]; if (x === null || x === undefined) continue;
    if (x < min) { min = x; minI = i; } if (x > max) { max = x; maxI = i; }
  }
  return { min, max, minI, maxI, first: a[i0], last: a[i1] };
}
function winZ(mode, varK, i0, i1) {
  const z = D.timeseries[mode][varK].zscore;
  let min = Infinity, max = -Infinity, minI = i0, maxI = i0;
  for (let i = i0; i <= i1; i++) {
    const x = z[i]; if (x === null || x === undefined) continue;
    if (x < min) { min = x; minI = i; } if (x > max) { max = x; maxI = i; }
  }
  return { min, max, minI, maxI };
}
const fx = (x, d = 1) => (x === null || x === undefined || !isFinite(x) ? '—' : x.toFixed(d));
let D = null, SUM = null, COAST = [], logo = null, logoOk = false;
const dt = i => (D && D.days[i] ? D.days[i].short : (SUM && SUM.labels[i] ? SUM.labels[i] : '—'));
const S = { day: 0, var: 'sst', layer: 'aktual', render: 'smooth', ts: 'storm_following', playing: false, timer: null, thr2: false };
let mapInit = false, topInit = false, botInit = false;

/* ─── tema dark / light ─── */
const theme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
function PAL() {
  return theme() === 'light' ? {
    axis: '#64748B', grid: 'rgba(15,23,42,0.08)', plotBg: '#E8F0F8', land: 'rgba(226,232,240,',
    coast: 'rgba(15,23,42,0.45)', hoverBg: '#FFFFFF', hoverFg: '#0F172A', tagBg: 'rgba(255,255,255,0.92)',
    zero: 'rgba(15,23,42,0.25)', phase: 'rgba(15,23,42,0.14)', anno: 'rgba(255,255,255,0.88)',
    dotRing: 'rgba(248,250,252,0.9)', future: 'rgba(15,23,42,0.18)', clim: 'rgba(71,85,105,0.55)'
  } : {
    axis: '#5F7FA3', grid: 'rgba(125,190,255,0.07)', plotBg: '#0A1E38', land: 'rgba(12,29,48,',
    coast: 'rgba(230,244,255,0.35)', hoverBg: '#123054', hoverFg: '#EAF4FF', tagBg: 'rgba(7,21,39,0.9)',
    zero: 'rgba(234,244,255,0.2)', phase: 'rgba(125,190,255,0.14)', anno: 'rgba(7,21,39,0.8)',
    dotRing: 'rgba(7,21,39,0.9)', future: 'rgba(234,244,255,0.12)', clim: 'rgba(157,184,214,0.5)'
  };
}
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('seroja_theme', t); } catch (e) {}
  if (D) { renderMap(); renderCharts(); }
}

/* ─── boot: summary instan → dataset penuh dengan progres ─── */
async function boot() {
  bindUI();
  I18N.apply();
  syncLangButtons();
  try {
    const r = await fetch('./summary.json');
    if (r.ok) { SUM = await r.json(); renderSummary(SUM); buildTicks(SUM.labels); }
  } catch (e) {}
  loadData();
}

async function loadData() {
  setLoadState('loading', 0);
  try {
    const crP = fetch('./coastlines_era5.json').catch(() => null);
    const dr = await fetch('./data_seroja_asli.json');
    if (!dr.ok) throw new Error('HTTP ' + dr.status);
    const total = +dr.headers.get('Content-Length') || 0;
    let buf;
    if (dr.body && total) {
      const reader = dr.body.getReader(), chunks = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value); got += value.length;
        setLoadState('loading', Math.min(99, Math.round(got / total * 100)));
      }
      const all = new Uint8Array(got);
      let off = 0;
      chunks.forEach(c => { all.set(c, off); off += c.length; });
      buf = all.buffer;
    } else {
      buf = await dr.arrayBuffer();
    }
    setLoadState('loading', 100);
    D = JSON.parse(new TextDecoder().decode(buf));
    const cr = await crP;
    if (cr && cr.ok) COAST = (await cr.json()).map(seg => chaikin(seg, 2));
    buildMask();
    Intro.setTrack(D.track_40); Intro.setCoast(COAST);
    loadLogo();
    SUM = computeSummary();
    renderSummary(SUM);
    buildTicks(D.days.map(d => d.short));
    buildEnso();
    $('#input-kelompok').value = localStorage.getItem('seroja_export_kelompok') || '';
    $('#input-matkul').value = localStorage.getItem('seroja_export_matkul') || '';
    updateAll();
    initTrackLayer();
    setLoadState('done');
  } catch (e) {
    setLoadState('error', e.message);
  }
}

function setLoadState(state, val) {
  $$('.load-box').forEach(box => {
    const spin = box.querySelector('.spinner'), lbl = box.querySelector('.load-lbl'),
      prog = box.querySelector('.load-prog'), pct = box.querySelector('.load-pct'), retry = box.querySelector('.btn-retry');
    if (state === 'done') { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    if (state === 'loading') {
      if (spin) spin.style.display = '';
      if (retry) retry.hidden = true;
      if (prog) { prog.style.display = ''; prog.firstElementChild.style.width = (val || 0) + '%'; }
      if (pct) { pct.style.display = ''; pct.textContent = (val || 0) + '%'; }
      if (lbl) lbl.textContent = I18N.t(box.id === 'map-loading' ? 'load.map' : 'load.charts');
    } else {
      if (spin) spin.style.display = 'none';
      if (prog) prog.style.display = 'none';
      if (pct) pct.style.display = 'none';
      if (retry) retry.hidden = false;
      if (lbl) lbl.innerHTML = '<span class="load-err">' + I18N.t('load.fail') + ' (' + val + ').<br>' + I18N.t('load.hint') + '</span>';
    }
  });
}

function loadLogo() {
  logo = new Image();
  logo.onload = () => { logoOk = true; if ($('#export-modal').classList.contains('open')) drawExport(); };
  logo.src = './Logo IPB University.png';
}

/* ─── summary: angka instan & konsisten dengan dataset ─── */
function computeSummary() {
  const F = 'fixed_ntt', C = 'storm_following', trk = D.track_40;
  let zmax = 0;
  D.timeseries.storm_following.mslp.zscore.forEach(z => { if (z !== null && Math.abs(z) > Math.abs(zmax)) zmax = z; });
  const sstWake = winStats(F, 'sst', 7, 16);
  return {
    labels: D.days.map(d => d.short),
    kpi: { pres: Math.min(...trk.map(p => p.pres)), wind: +Math.max(...trk.map(p => p.wind)).toFixed(1), days: D.days.length, z: +zmax.toFixed(1) },
    phases: [
      { sst: winStats(F, 'sst', 0, 6), zs: winZ(F, 'sst', 0, 6), sh: winStats(F, 'shear', 0, 6), rh: winStats(F, 'rh700', 0, 6), vo: winStats(F, 'vort850', 0, 6) },
      { mpC: winStats(C, 'mslp', 7, 11), mpF: winStats(F, 'mslp', 7, 11), zmF: winZ(F, 'mslp', 7, 11), voF: winStats(F, 'vort850', 7, 11), voC: winStats(C, 'vort850', 7, 11), shC: winStats(C, 'shear', 7, 11), rhC: winStats(C, 'rh700', 7, 11), rhF: winStats(F, 'rh700', 7, 11), sstF: winStats(F, 'sst', 7, 11) },
      { mpC: winStats(C, 'mslp', 12, 16), mpF: winStats(F, 'mslp', 12, 16), voF: winStats(F, 'vort850', 12, 16), rhF: winStats(F, 'rh700', 12, 16), sstF: winStats(F, 'sst', 12, 16) },
      { rhC: winStats(C, 'rh700', 17, 19), shC: winStats(C, 'shear', 17, 19) }
    ],
    concl: {
      sstI: winStats(F, 'sst', 0, 6), shII: winStats(C, 'shear', 7, 11), rhII: winStats(C, 'rh700', 7, 11),
      mpC: winStats(C, 'mslp', 7, 11), voF: winStats(F, 'vort850', 7, 11),
      wake: +(sstWake.first - sstWake.min).toFixed(2),
      shIV: winStats(C, 'shear', 17, 19), rhIV: winStats(C, 'rh700', 17, 19)
    }
  };
}

function renderSummary(sum) {
  $('#stat-pres').textContent = sum.kpi.pres;
  $('#stat-wind').textContent = sum.kpi.wind.toFixed(1);
  $('#stat-days').textContent = sum.kpi.days;
  $('#stat-z').textContent = (sum.kpi.z > 0 ? '+' : '−') + Math.abs(sum.kpi.z).toFixed(1) + 'σ';
  buildPhases(sum);
  buildKesimpulan(sum);
}

function buildPhases(sum) {
  const box = $('#phase-track'); box.innerHTML = '';
  const H = { fx, dt };
  PHASES4.forEach((p, n) => {
    const card = document.createElement('div');
    card.className = 'phase-card reveal in'; card.style.setProperty('--pc', p.c);
    card.tabIndex = 0;
    const bullets = NARR[I18N.lang].phase(n, sum.phases[n], H);
    card.innerHTML = `<span class="phase-num">${I18N.t('phase.num')} 0${n + 1}</span><h3>${I18N.t('phase.' + n + '.t')}</h3>
      <span class="phase-dates">${sum.labels[p.i0]} – ${sum.labels[p.i1]} 2021</span>
      <ul class="phase-ul">${bullets.map(b => '<li>' + b + '</li>').join('')}</ul>
      <span class="phase-cta">${I18N.t('phase.cta')}</span>`;
    const open = () => { if (D) setDay(p.i0); document.getElementById('peta').scrollIntoView({ behavior: 'smooth' }); };
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    box.appendChild(card);
  });
}

function buildKesimpulan(sum) {
  const c = sum.concl;
  const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  set('k-sst', '≥ ' + fx(c.sstI.min) + ' °C');
  set('k-shear', fx(c.shII.min) + ' m/s (' + dt(c.shII.minI) + ')');
  set('k-rh', fx(c.rhII.max) + '% (' + dt(c.rhII.maxI) + ')');
  set('k-mslp', fx(c.mpC.min) + ' hPa (' + dt(c.mpC.minI) + ')');
  set('k-vort', fx(c.voF.min) + ' ×10⁻⁵ s⁻¹ (' + dt(c.voF.minI) + ')');
  set('k-wake', fx(c.wake, 2) + ' °C');
  set('k-shear4', fx(c.shIV.max) + ' m/s');
  set('k-rh4', fx(c.rhIV.first) + '% → ' + fx(c.rhIV.last) + '%');
}

function buildEnso() {
  const el = $('#enso-panel'), m = D.meta;
  if (!el) return;
  const active = !!m.enso_neutral_filter;
  const count = m.neutral_years_count || (m.neutral_years ? m.neutral_years.length : 30);
  const drop = active ? 30 - count : 0;
  const modeTxt = (m.climatology_mode || '1991–2020').replace('degC', '°C');
  el.innerHTML =
    '<span class="enso-badge' + (active ? '' : ' off') + '">' + I18N.t(active ? 'enso.on' : 'enso.off') + '</span>' +
    '<b>' + modeTxt + '</b>' +
    '<span class="enso-count mono">' + count + ' ' + I18N.t('enso.used') + (active ? ' · ' + drop + ' ' + I18N.t('enso.drop') : '') + '</span>' +
    '<p class="enso-note">' + I18N.t(active ? 'enso.note.on' : 'enso.note.off') + '</p>';
}

/* ─── UI bindings ─── */
function bindUI() {
  const nav = $('#navbar'), links = $('#nav-links'), burger = $('#nav-burger');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });
  burger.addEventListener('click', () => { links.classList.toggle('open'); burger.classList.toggle('open'); });
  $$('.nav-link').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); burger.classList.remove('open'); }));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  ['beranda', 'metode', 'peta', 'deret-waktu', 'dampak', 'kesimpulan'].forEach(id => spy.observe(document.getElementById(id)));

  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
  }), { threshold: 0.1 });
  $$('.reveal').forEach(el => ro.observe(el));

  let rzTimer;
  addEventListener('resize', () => { clearTimeout(rzTimer); rzTimer = setTimeout(() => { if (D) renderCharts(); }, 250); });

  // bahasa & tema
  $$('.lang-btn').forEach(b => b.addEventListener('click', () => { I18N.set(b.dataset.lang); syncLangButtons(); }));
  document.addEventListener('langchange', refreshLang);
  $('#btn-theme').addEventListener('click', () => setTheme(theme() === 'dark' ? 'light' : 'dark'));

  // tab bento
  $$('.tab-btn').forEach(b => b.addEventListener('click', () => {
    $$('.tab-btn').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
    $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === b.dataset.tab));
  }));

  // tab dampak (lingkup terpisah agar tidak bentrok dengan tab metode)
  $$('.impact-tab-btn').forEach(b => b.addEventListener('click', () => {
    $$('.impact-tab-btn').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
    $$('.impact-tab-panel').forEach(p => p.classList.toggle('active', p.id === b.dataset.tab));
  }));

  // pill parameter
  $$('.var-pill').forEach(b => b.addEventListener('click', () => {
    $$('.var-pill').forEach(x => x.classList.toggle('active', x === b));
    S.var = b.dataset.var;
    updateAll();
  }));

  // segmented controls (dua instansi data-seg="ts" disinkronkan)
  $$('.seg').forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const key = seg.dataset.seg;
    S[key] = b.dataset.val;
    $$(`.seg[data-seg="${key}"]`).forEach(s => s.querySelectorAll('button').forEach(x => x.classList.toggle('active', x.dataset.val === b.dataset.val)));
    if (key === 'ts') { renderCharts(); updateTelemetry(); }
    else { renderMap(); updateTelemetry(); if (modalOpen()) drawExport(); }
  }));

  // accordion opsi tampilan
  $('#btn-viewopts').addEventListener('click', () => {
    const body = $('#viewopts'), open = body.classList.toggle('open');
    $('#btn-viewopts').setAttribute('aria-expanded', open);
  });

  $('#chk-track').addEventListener('change', () => { if (modalOpen()) drawExport(); });
  $('#chk-area').addEventListener('change', () => { if (modalOpen()) drawExport(); });

  // timeline
  $('#timeline-slider').addEventListener('input', e => setDay(+e.target.value));
  $('#btn-prev').addEventListener('click', () => setDay(S.day - 1));
  $('#btn-next').addEventListener('click', () => setDay(S.day + 1));
  $('#btn-play').addEventListener('click', togglePlay);
  $('#speed-select').addEventListener('change', () => { if (S.playing) { togglePlay(); togglePlay(); } });

  // ambang ±2σ + export CSV
  $('#chk-thr2').addEventListener('change', e => { S.thr2 = e.target.checked; updateThrChip(); renderCharts(); });
  $('#btn-csv').addEventListener('click', exportCSV);

  // retry skeleton
  $$('.btn-retry').forEach(b => b.addEventListener('click', loadData));

  // export modal
  $('#btn-open-export').addEventListener('click', () => { $('#export-modal').classList.add('open'); if (D) drawExport(); });
  $('#btn-close-modal').addEventListener('click', closeModal);
  $('#export-modal').addEventListener('click', e => { if (e.target.id === 'export-modal') closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  $('#input-kelompok').addEventListener('input', e => { localStorage.setItem('seroja_export_kelompok', e.target.value); if (D) drawExport(); });
  $('#input-matkul').addEventListener('input', e => { localStorage.setItem('seroja_export_matkul', e.target.value); if (D) drawExport(); });
  $('#btn-download').addEventListener('click', downloadPNG);
}
const modalOpen = () => $('#export-modal').classList.contains('open');
function closeModal() { $('#export-modal').classList.remove('open'); }
function syncLangButtons() { $$('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === I18N.lang)); }
function refreshLang() {
  if (SUM) { buildPhases(SUM); buildKesimpulan(SUM); buildTicks(D ? D.days.map(d => d.short) : SUM.labels); }
  if (D) { buildEnso(); updateAll(); }
  syncPlayText(); updateThrChip();
}
function updateThrChip() {
  const chip = $('#thr-chip');
  chip.textContent = I18N.t(S.thr2 ? 'chart2.chip.on' : 'chart2.chip.off');
}

/* ─── state & views ─── */
function setDay(i) {
  if (!D) return;
  S.day = Math.max(0, Math.min(D.days.length - 1, i));
  $('#timeline-slider').value = S.day;
  updateAll();
}
function updateAll() {
  if (!D) return;
  $$('.tick').forEach((t, i) => t.classList.toggle('active', i === S.day));
  syncTrack();
  renderMap(); renderCharts(); updateTelemetry();
  if (modalOpen()) drawExport();
}
function syncPlayText() {
  $('#play-icon').textContent = S.playing ? '⏸' : '▶';
  $('#play-text').textContent = I18N.t(S.playing ? 'tl.pause' : 'tl.play');
}
function togglePlay() {
  if (!D) return;
  S.playing = !S.playing;
  $('#btn-play').classList.toggle('playing', S.playing);
  syncPlayText();
  clearInterval(S.timer);
  if (S.playing) S.timer = setInterval(() => setDay((S.day + 1) % D.days.length), +$('#speed-select').value);
}

function buildTicks(labels) {
  const box = $('#ticks'); box.innerHTML = '';
  labels.forEach((short, i) => {
    const el = document.createElement('span');
    el.className = 'tick'; el.textContent = short;
    el.title = short + ' — ' + I18N.t('phase.word') + ' ' + (phaseIdx(i) + 1) + ': ' + I18N.t('phase.' + phaseIdx(i) + '.s');
    el.addEventListener('click', () => setDay(i));
    box.appendChild(el);
  });
}

/* ─── telemetry ─── */
function updateTelemetry() {
  const d = D.days[S.day], v = VARS[S.var], pi = phaseIdx(S.day);
  $('#t-date').textContent = d.label;
  $('#date-tag').textContent = d.short;
  const badge = $('#t-phase');
  badge.textContent = I18N.t('phase.word') + ' ' + (pi + 1) + ' · ' + I18N.t('phase.' + pi + '.s');
  badge.style.cssText = `color:${PHASES4[pi].c};border-color:${PHASES4[pi].c}55;background:${PHASES4[pi].c}1f`;
  $('#t-pos').innerHTML = `${Math.abs(d.lat_c).toFixed(2)}°<button class="gt" data-gloss="latlon">${I18N.t('ax.lat')}</button>, ${d.lon_c.toFixed(2)}°<button class="gt" data-gloss="latlon">${I18N.t('ax.lon')}</button>`;
  $('#t-sea').textContent = `${I18N.t('telem.sea')} ${(d.sea_fraction * 100).toFixed(0)}%`;
  $('#t-bom').innerHTML = (d.wind !== null && d.pres !== null) ? `${d.wind.toFixed(1)} <button class="gt" data-gloss="ms">m/s</button> · ${d.pres} <button class="gt" data-gloss="hpa">hPa</button>` : '—';
  const ts = D.timeseries[S.ts][S.var], a = ts.actual[S.day], c = ts.clim[S.day], z = ts.zscore[S.day];
  $('#t-param-k').textContent = v.short;
  if (a === null || a === undefined) {
    $('#t-param-v').textContent = I18N.t('telem.masked');
    $('#t-param-sub').textContent = I18N.t('telem.maskedsub');
  } else {
    $('#t-param-v').textContent = `${a.toFixed(2)} ${v.unit}`;
    const zc = z >= 2 ? 'var(--danger)' : z <= -2 ? 'var(--info)' : 'var(--success)';
    $('#t-param-sub').innerHTML = `${I18N.t('telem.klim')} ${c.toFixed(2)} · <b style="color:${zc}">${z > 0 ? '+' : ''}${z.toFixed(2)}<button class="gt" data-gloss="sigma">σ</button></b>`;
  }
}

/* ─── interpolasi bilinear 4× + masker daratan mulus ─── */
const UP = 4, UN = 241;
const LON_UP = Array.from({ length: UN }, (_, i) => 105 + i * 0.5 / UP);
const LAT_UP = Array.from({ length: UN }, (_, i) => -5 - i * 0.5 / UP);
let MASK_UP = null, MASK_UP_ROWS = null, MASK_SRC_ROWS = null;
const upCache = new Map();
function bilinear(src, n, out, N) {
  for (let r = 0; r < N; r++) {
    const sy = r / UP, r0 = Math.min(n - 1, Math.floor(sy)), r1 = Math.min(n - 1, r0 + 1), fr = sy - r0;
    for (let c = 0; c < N; c++) {
      const sx = c / UP, c0 = Math.min(n - 1, Math.floor(sx)), c1 = Math.min(n - 1, c0 + 1), fc = sx - c0;
      out[r * N + c] = (src[r0 * n + c0] * (1 - fc) + src[r0 * n + c1] * fc) * (1 - fr) + (src[r1 * n + c0] * (1 - fc) + src[r1 * n + c1] * fc) * fr;
    }
  }
}
function blurMask(src, n) {
  const a = Float32Array.from(src), b = new Float32Array(n * n), k = [1, 2, 1];
  for (let p = 0; p < 2; p++) {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      let s = 0, w = 0;
      for (let d = -1; d <= 1; d++) { const cc = c + d; if (cc >= 0 && cc < n) { s += a[r * n + cc] * k[d + 1]; w += k[d + 1]; } }
      b[r * n + c] = s / w;
    }
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      let s = 0, w = 0;
      for (let d = -1; d <= 1; d++) { const rr = r + d; if (rr >= 0 && rr < n) { s += b[rr * n + c] * k[d + 1]; w += k[d + 1]; } }
      a[r * n + c] = s / w;
    }
  }
  return a;
}
function chaikin(pts, it) {
  for (let k = 0; k < it; k++) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      out.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
}
function buildMask() {
  const g = D.grids.sst.aktual[0], n = 61;
  const src = new Float32Array(n * n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) src[r * n + c] = g[r][c] === null ? 0 : 1;
  MASK_SRC_ROWS = rowsOf(src, n);
  const blurUp = new Float32Array(UN * UN), protUp = new Float32Array(UN * UN);
  bilinear(blurMask(src, n), n, blurUp, UN);
  bilinear(src, n, protUp, UN);
  MASK_UP = new Float32Array(UN * UN);
  for (let i = 0; i < UN * UN; i++) MASK_UP[i] = Math.min(blurUp[i], protUp[i]);
  MASK_UP_ROWS = rowsOf(MASK_UP, UN);
}
function filledSource(grid) {
  const n = 61, a = new Float32Array(n * n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const v = grid[r][c]; a[r * n + c] = v === null ? NaN : v; }
  for (let p = 0; p < 40; p++) {
    let done = true;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const i = r * n + c; if (!Number.isNaN(a[i])) continue;
      let s = 0, k = 0;
      if (r > 0 && !Number.isNaN(a[i - n])) { s += a[i - n]; k++; }
      if (r < n - 1 && !Number.isNaN(a[i + n])) { s += a[i + n]; k++; }
      if (c > 0 && !Number.isNaN(a[i - 1])) { s += a[i - 1]; k++; }
      if (c < n - 1 && !Number.isNaN(a[i + 1])) { s += a[i + 1]; k++; }
      if (k) { a[i] = s / k; done = false; }
    }
    if (done) break;
  }
  for (let i = 0; i < a.length; i++) if (Number.isNaN(a[i])) a[i] = 0;
  return a;
}
function getUp(varK, layer, day) {
  const key = varK + '|' + layer + '|' + day;
  if (upCache.has(key)) return upCache.get(key);
  const flat = new Float32Array(UN * UN);
  bilinear(filledSource(D.grids[varK][layer][day]), 61, flat, UN);
  const rows = [];
  for (let r = 0; r < UN; r++) {
    const row = [];
    for (let c = 0; c < UN; c++) { const i = r * UN + c; row.push(MASK_UP[i] < 0.30 ? null : flat[i]); }
    rows.push(row);
  }
  const entry = { flat, rows };
  if (upCache.size > 24) upCache.delete(upCache.keys().next().value);
  upCache.set(key, entry);
  return entry;
}
function rowsOf(flat, N) {
  const rows = [];
  for (let r = 0; r < N; r++) rows.push(Array.from(flat.subarray(r * N, (r + 1) * N)));
  return rows;
}

/* ─── colormap tunggal "Seroja": biru → merah, sama untuk semua variabel & lapisan ─── */
const CMAPS = {
  Seroja: ['#1d4ed8', '#2563eb', '#0ea5e9', '#06b6d4', '#10b981', '#84cc16', '#facc15', '#fb923c', '#ef4444', '#b91c1c']
};
function cmapRGB(norm, name) {
  const stops = CMAPS[name];
  const t = Math.max(0, Math.min(1, norm)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t)), f = t - i;
  const h = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const a = h(stops[i]), b = h(stops[i + 1]);
  return a.map((x, j) => Math.round(x + f * (b[j] - x)));
}
const cmapColor = (norm, name) => `rgb(${cmapRGB(norm, name).join(',')})`;
function plotScale(name) {
  return CMAPS[name].map((c, i) => [i / (CMAPS[name].length - 1), c]);
}
let lutShared = null;
function getLUT() {
  if (lutShared) return lutShared;
  const lut = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const c = cmapRGB(i / 255, 'Seroja');
    lut[i * 3] = c[0]; lut[i * 3 + 1] = c[1]; lut[i * 3 + 2] = c[2];
  }
  lutShared = lut;
  return lut;
}
const mapColor = norm => cmapColor(norm, 'Seroja');

/* ─── peta Plotly + colorbar glass HTML ─── */
function updateColorbar() {
  const v = VARS[S.var], isZ = S.layer === 'zscore';
  const zmin = isZ ? -3.5 : D.meta.limits[S.var][0], zmax = isZ ? 3.5 : D.meta.limits[S.var][1];
  $('#cb-title').textContent = isZ ? 'Z-Score (σ)' : `${v.short} (${v.unit})`;
  const stops = CMAPS.Seroja;
  $('#cb-bar').style.background = `linear-gradient(90deg, ${stops.join(',')})`;
  $('#cb-min').textContent = zmin.toFixed(1);
  $('#cb-mid').textContent = ((zmin + zmax) / 2).toFixed(1);
  $('#cb-max').textContent = zmax.toFixed(1);
}
function renderMap() {
  if (!D) return;
  const P = PAL(), v = VARS[S.var];
  const grid = D.grids[S.var][S.layer][S.day];
  const isZ = S.layer === 'zscore';
  const cscale = plotScale('Seroja');
  const zmin = isZ ? -3.5 : D.meta.limits[S.var][0], zmax = isZ ? 3.5 : D.meta.limits[S.var][1];
  const unit = isZ ? 'σ' : v.unit;
  const hover = 'Lat %{y:.2f}° · Lon %{x:.2f}°<br>Nilai: %{z:.2f} ' + unit + '<extra></extra>';
  const hiRes = S.render !== 'grid';
  const up = hiRes ? getUp(S.var, S.layer, S.day) : null;
  const xs = hiRes ? LON_UP : D.meta.lon, ys = hiRes ? LAT_UP : D.meta.lat;
  const base = { x: xs, y: ys, z: hiRes ? up.rows : grid, colorscale: cscale, zmin, zmax, connectgaps: false, hoverongaps: false, hovertemplate: hover, showscale: false };
  const traces = [S.render === 'contour'
    ? { ...base, type: 'contour', ncontours: 22, contours: { coloring: 'heatmap', showlines: true, line: { color: 'rgba(255,255,255,0.18)', width: 0.5, smoothing: 1 } } }
    : { ...base, type: 'heatmap', zsmooth: S.render === 'smooth' ? 'best' : false }];
  traces.push({
    type: 'heatmap', x: xs, y: ys, z: hiRes ? MASK_UP_ROWS : MASK_SRC_ROWS, zmin: 0, zmax: 1,
    colorscale: hiRes
      ? [[0, P.land + '1)'], [0.40, P.land + '1)'], [0.60, P.land + '0)'], [1, P.land + '0)']]
      : [[0, P.land + '1)'], [0.499, P.land + '1)'], [0.5, P.land + '0)'], [1, P.land + '0)']],
    zsmooth: S.render === 'smooth' ? 'best' : false,
    showscale: false, hoverinfo: 'skip', showlegend: false
  });
  const note = $('#render-note');
  if (note) note.textContent = I18N.t('note.' + S.render);
  updateColorbar();

  const line = (x, y, opt) => traces.push({ type: 'scatter', mode: 'lines', x, y, hoverinfo: 'skip', showlegend: false, ...opt });
  COAST.forEach(seg => line(seg.map(p => p[0]), seg.map(p => p[1]), { line: { color: P.coast, width: 1 } }));

  const lonSuf = '°' + I18N.t('ax.lon'), latSuf = '°' + I18N.t('ax.lat');
  const axisFont = { color: P.axis, size: 9.5, family: 'JetBrains Mono' };
  const layout = {
    paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: P.plotBg,
    margin: { l: 52, r: 14, t: 10, b: 36 },
    xaxis: { range: [104.6, 135.4], tickvals: [105, 110, 115, 120, 125, 130, 135], ticktext: [105, 110, 115, 120, 125, 130, 135].map(l => l + lonSuf), tickfont: axisFont, gridcolor: P.grid, zeroline: false },
    yaxis: { range: [-35.4, -4.6], tickvals: [-5, -10, -15, -20, -25, -30, -35], ticktext: [5, 10, 15, 20, 25, 30, 35].map(l => l + latSuf), tickfont: axisFont, gridcolor: P.grid, zeroline: false },
    dragmode: 'pan',
    modebar: { bgcolor: 'rgba(0,0,0,0)', color: P.axis, activecolor: theme() === 'dark' ? '#38BDF8' : '#0284C7' },
    hoverlabel: { bgcolor: P.hoverBg, font: { color: P.hoverFg, size: 10.5 } }
  };
  const cfg = { responsive: true, modeBarButtonsToRemove: ['select2d', 'lasso2d'], displaylogo: false };
  Plotly[mapInit ? 'react' : 'newPlot']('map-plot', traces, layout, cfg);
  mapInit = true;
}

/* ─── lapisan lintasan animasi: tersingkap mengikuti tanggal ─── */
const TL = { front: -1, cx: 122.15, cy: -11.05, tFront: -1, tcx: 122.15, tcy: -11.05, hover: -1, started: false };
function syncTrack() {
  const d = D.days[S.day];
  let f = -1;
  D.track_40.forEach((p, i) => { if (p.date <= d.date) f = i; });
  TL.tFront = f; TL.tcx = d.lon_c; TL.tcy = d.lat_c;
}
const windCol = w => w <= 15 ? '#93c5fd' : w <= 25 ? '#fde047' : w <= 32 ? '#fb923c' : '#f43f5e';
const trackCol = u => u > 0.62 ? '#f43f5e' : u > 0.32 ? '#fbbf24' : '#38bdf8';

function initTrackLayer() {
  if (TL.started) return; TL.started = true;
  const wrap = $('.map-wrap'), cv = $('#track-canvas'), ctx = cv.getContext('2d'), tip = $('#track-tip');
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  let W = 0, H = 0, vis = true, last = performance.now(), downX = 0, downY = 0;
  const fit = () => {
    const r = wrap.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  new ResizeObserver(fit).observe(wrap); fit();
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { threshold: 0.05 }).observe(wrap);

  const geom = () => {
    const fl = $('#map-plot')._fullLayout; if (!fl || !fl._size) return null;
    const s = fl._size, xr = fl.xaxis.range, yr = fl.yaxis.range;
    return { s, x: lon => s.l + (lon - xr[0]) / (xr[1] - xr[0]) * s.w, y: lat => s.t + (yr[1] - lat) / (yr[1] - yr[0]) * s.h };
  };
  const posAt = f => {
    const t = D.track_40, i = Math.max(0, Math.floor(f)), j = Math.min(t.length - 1, i + 1), k = Math.max(0, Math.min(1, f - i));
    return { lon: t[i].lon + k * (t[j].lon - t[i].lon), lat: t[i].lat + k * (t[j].lat - t[i].lat) };
  };

  function frame(ts) {
    requestAnimationFrame(frame);
    const dtms = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (!vis || document.hidden || !D) return;
    const k = 1 - Math.exp(-dtms * 7);
    TL.front += (TL.tFront - TL.front) * k;
    TL.cx += (TL.tcx - TL.cx) * k; TL.cy += (TL.tcy - TL.cy) * k;
    if (Math.abs(TL.tFront - TL.front) < 0.002) TL.front = TL.tFront;
    const g = geom();
    ctx.clearRect(0, 0, W, H);
    if (!g) return;
    const P = PAL(), { s, x, y } = g, trk = D.track_40, f = TL.front;
    const showTrack = $('#chk-track').checked, showArea = $('#chk-area').checked;
    ctx.save(); ctx.beginPath(); ctx.rect(s.l, s.t, s.w, s.h); ctx.clip();

    if (showArea) {
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = 'rgba(56,189,248,0.9)'; ctx.setLineDash([6, 3, 2, 3]);
      ctx.strokeRect(x(118), y(-8), x(126) - x(118), y(-13) - y(-8));
      ctx.strokeStyle = '#fde047'; ctx.setLineDash([5, 4]);
      ctx.strokeRect(x(TL.cx - 1), y(TL.cy + 1), x(TL.cx + 1) - x(TL.cx - 1), y(TL.cy - 1) - y(TL.cy + 1));
      ctx.setLineDash([]);
    }
    if (showTrack) {
      ctx.strokeStyle = P.future; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); trk.forEach((p, i) => i ? ctx.lineTo(x(p.lon), y(p.lat)) : ctx.moveTo(x(p.lon), y(p.lat)));
      ctx.stroke(); ctx.setLineDash([]);
      if (f > 0) {
        ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(244,63,94,0.5)'; ctx.shadowBlur = 6;
        const n = Math.floor(f), seg = (a, b, u0, u1) => {
          const gr = ctx.createLinearGradient(x(a.lon), y(a.lat), x(b.lon), y(b.lat));
          gr.addColorStop(0, trackCol(u0)); gr.addColorStop(1, trackCol(u1));
          ctx.strokeStyle = gr; ctx.beginPath(); ctx.moveTo(x(a.lon), y(a.lat)); ctx.lineTo(x(b.lon), y(b.lat)); ctx.stroke();
        };
        for (let i = 0; i < n; i++) seg(trk[i], trk[i + 1], i / (trk.length - 1), (i + 1) / (trk.length - 1));
        if (f > n) seg(trk[n], posAt(f), n / (trk.length - 1), f / (trk.length - 1));
        ctx.shadowBlur = 0;
      }
      const n = Math.floor(f + 1e-6);
      for (let i = 0; i <= n && i < trk.length; i++) {
        const p = trk[i];
        const sc = Math.max(0, Math.min(1, f - i + 1)), e = sc * sc * (3 - 2 * sc);
        const r = (2.5 + p.wind / 8) * e; if (r < 0.3) continue;
        const px = x(p.lon), py = y(p.lat);
        ctx.fillStyle = windCol(p.wind); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
        ctx.strokeStyle = P.dotRing; ctx.lineWidth = 1; ctx.stroke();
        if (i === TL.hover) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, r + 3, 0, 7); ctx.stroke(); }
      }
      if (f >= 0) {
        const hp = posAt(f), hx = x(hp.lon), hy = y(hp.lat);
        const gl = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14);
        gl.addColorStop(0, 'rgba(255,255,255,0.9)'); gl.addColorStop(0.3, 'rgba(251,191,36,0.55)'); gl.addColorStop(1, 'rgba(251,191,36,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(hx, hy, 14, 0, 7); ctx.fill();
      }
      const cxp = x(TL.cx), cyp = y(TL.cy), ph = (ts * 0.0006) % 1;
      ctx.strokeStyle = `rgba(251,191,36,${(1 - ph) * 0.55})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cxp, cyp, 14 + ph * 18, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cxp, cyp, 13, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(244,63,94,0.3)'; ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cxp, cyp, 7, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cxp, cyp, 2, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  requestAnimationFrame(frame);

  const hitAt = (mx, my) => {
    const g = geom(); if (!g || !$('#chk-track').checked) return -1;
    const n = Math.floor(TL.front + 1e-6);
    let best = -1, bd = Infinity;
    for (let i = 0; i <= n && i < D.track_40.length; i++) {
      const p = D.track_40[i], dx = g.x(p.lon) - mx, dy = g.y(p.lat) - my, d2 = dx * dx + dy * dy;
      const rr = 2.5 + p.wind / 8 + 5;
      if (d2 < rr * rr && d2 < bd) { bd = d2; best = i; }
    }
    return best;
  };
  wrap.addEventListener('mousedown', e => { downX = e.clientX; downY = e.clientY; });
  wrap.addEventListener('mousemove', e => {
    const r = wrap.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const i = hitAt(mx, my); TL.hover = i;
    cv.style.pointerEvents = i >= 0 ? 'auto' : 'none';
    wrap.style.cursor = i >= 0 ? 'pointer' : '';
    if (i >= 0) {
      const p = D.track_40[i];
      tip.innerHTML = `<b>${p.tm} UTC</b><br>${p.wind} m/s · ${p.pres} hPa<br><span>${I18N.t('tip.jump')}</span>`;
      tip.style.left = Math.max(8, Math.min(W - 175, mx + 14)) + 'px';
      tip.style.top = Math.max(8, Math.min(H - 70, my - 20)) + 'px';
      tip.classList.add('show');
    } else tip.classList.remove('show');
  });
  wrap.addEventListener('mouseleave', () => { TL.hover = -1; tip.classList.remove('show'); cv.style.pointerEvents = 'none'; wrap.style.cursor = ''; });
  wrap.addEventListener('click', e => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
    const r = wrap.getBoundingClientRect();
    const i = hitAt(e.clientX - r.left, e.clientY - r.top);
    if (i >= 0) { const di = D.days.findIndex(d => d.date === D.track_40[i].date); if (di >= 0) setDay(di); }
  });
}

/* ─── deret waktu Plotly: baseline pipeline 1991–2020 jendela 7-hari ─── */
const SERIES = [
  { k: 'sst', name: 'SST', unit: '°C', c: '#fb923c' },
  { k: 'mslp', name: 'MSLP', unit: 'hPa', c: '#60a5fa' },
  { k: 'vort850', name: 'Vort850', unit: '10⁻⁵ s⁻¹', c: '#ec4899' },
  { k: 'shear', name: 'Shear', unit: 'm/s', c: '#a3e635' },
  { k: 'rh700', name: 'RH700', unit: '%', c: '#2dd4bf' }
];
function renderCharts() {
  if (!D) return;
  const P = PAL();
  const AXIS_FONT = { color: P.axis, size: 9.5, family: 'JetBrains Mono' };
  const dates = D.days.map(d => d.short);
  const modeTxt = I18N.t(S.ts === 'storm_following' ? 'seg.sf' : 'seg.ntt');
  const narrow = innerWidth < 640;
  const shapes = [];
  D.days.forEach((d, i) => {
    if (i > 0 && phaseIdx(i) !== phaseIdx(i - 1)) shapes.push({ type: 'line', xref: 'x', yref: 'paper', x0: dates[i], x1: dates[i], y0: 0, y1: 1, line: { color: P.phase, width: 1, dash: 'dot' } });
  });
  const active = { type: 'line', xref: 'x', yref: 'paper', x0: dates[S.day], x1: dates[S.day], y0: 0, y1: 1, line: { color: '#fbbf24', width: 1.5, dash: 'dash' } };
  const tag = { x: dates[S.day], y: 0, xref: 'x', yref: 'paper', text: dates[S.day], showarrow: false, yanchor: 'top', yshift: -26, font: { color: '#fbbf24', size: 9, family: 'JetBrains Mono' }, bgcolor: P.tagBg, bordercolor: '#fbbf24', borderwidth: 1, borderpad: 2 };
  const tickIdx = narrow ? [0, 5, 10, 15, 19] : innerWidth < 820 ? [0, 4, 8, 12, 16, 19] : null;
  const xax = { range: [-0.5, 19.5], tickfont: AXIS_FONT, gridcolor: P.grid, zeroline: false, tickangle: 0, tickvals: tickIdx ? tickIdx.map(i => dates[i]) : dates };
  const hover = { hovermode: 'x unified', hoverlabel: { bgcolor: P.hoverBg, font: { color: P.hoverFg, size: 10.5 } } };
  const title = t => ({ text: t, font: { color: P.axis, size: 10, family: 'JetBrains Mono' }, x: 0.005, xanchor: 'left' });
  const cfg = { responsive: true, displayModeBar: false };

  /* Figur 1 — data mentah: lima panel, satu sumbu-x bersama */
  const domains = [[0.824, 1], [0.618, 0.794], [0.412, 0.588], [0.206, 0.382], [0, 0.176]];
  const rawTraces = [], rawAnnotations = [tag];
  const rawLayout = {
    paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
    margin: { l: 58, r: 16, t: 40, b: 56 },
    xaxis: { ...xax, anchor: 'y5' },
    title: title(`MODE: ${modeTxt} · 25 MAR – 13 APR 2021`),
    showlegend: false, ...hover,
    shapes: [...shapes, active], annotations: rawAnnotations
  };
  SERIES.forEach((s, i) => {
    const ts = D.timeseries[S.ts][s.k];
    const yref = i ? 'y' + (i + 1) : 'y';
    rawTraces.push(
      { type: 'scatter', mode: 'lines', x: dates, y: ts.clim, yaxis: yref, name: s.name + ' klim', line: { color: P.clim, width: 1.2, dash: 'dot' }, connectgaps: false, hoverinfo: 'skip', showlegend: false },
      { type: 'scatter', mode: 'lines+markers', x: dates, y: ts.actual, yaxis: yref, name: s.name, line: { color: s.c, width: 2 }, marker: { size: 3.5, color: s.c }, connectgaps: false, hovertemplate: '%{y:.2f} ' + s.unit + '<extra>' + s.name + '</extra>' }
    );
    rawLayout['yaxis' + (i ? i + 1 : '')] = {
      domain: domains[i], anchor: 'x', nticks: 4, tickfont: AXIS_FONT, gridcolor: P.grid, zeroline: false,
      title: { text: s.unit, font: { color: s.c, size: 9 } }
    };
    const lbl = { text: I18N.t(VARS[s.k].i18n), showarrow: false, xanchor: 'left', font: { color: s.c, size: 10, family: 'Plus Jakarta Sans' }, bgcolor: P.anno, borderpad: 1 };
    rawAnnotations.push({ ...lbl, x: 0.006, y: 0.98, xref: 'paper', yref: yref + ' domain', yanchor: 'top' });
  });

  /* Figur 2 — anomali Z-score: lima garis satu sumbu σ, ambang ±2σ opsional */
  const anoTraces = SERIES.map(s => ({
    type: 'scatter', mode: 'lines+markers', x: dates, y: D.timeseries[S.ts][s.k].zscore, name: s.name,
    line: { color: s.c, width: 2 }, marker: { size: 3.5, color: s.c }, connectgaps: false,
    hovertemplate: '%{y:.2f} σ<extra>' + s.name + '</extra>'
  }));
  const ends = SERIES.map(s => {
    const z = D.timeseries[S.ts][s.k].zscore;
    let i = z.length - 1; while (i >= 0 && z[i] === null) i--;
    return { s, i, v: i >= 0 ? z[i] : null };
  }).filter(e => e.v !== null).sort((a, b) => a.v - b.v);
  const allZ = SERIES.flatMap(s => D.timeseries[S.ts][s.k].zscore).filter(v => v !== null);
  let lo = Math.min(...allZ), hi = Math.max(...allZ);
  if (S.thr2) { lo = Math.min(lo, -2.6); hi = Math.max(hi, 2.6); }
  const plotH = Math.max(160, $('#chart-bottom').clientHeight - (narrow ? 84 : 50) - 56);
  const gap = 18 * (hi - lo + 2.4) / plotH;
  let prev = -Infinity;
  const endLabels = ends.map(e => {
    const ly = Math.max(e.v, prev + gap); prev = ly;
    lo = Math.min(lo, ly); hi = Math.max(hi, ly);
    return { x: dates[e.i], y: ly, xref: 'x', yref: 'y', text: e.s.name, showarrow: false, xanchor: 'left', xshift: 7, cliponaxis: false, font: { color: e.s.c, size: 9.5, family: 'JetBrains Mono' }, bgcolor: P.anno, borderpad: 1 };
  });
  const anoShapes = [...shapes, active, { type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 0, y1: 0, line: { color: P.zero, width: 1 } }];
  const anoAnnotations = [tag, ...endLabels];
  if (S.thr2) {
    [2, -2].forEach(yv => {
      anoShapes.push({ type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: yv, y1: yv, line: { color: 'rgba(244,63,94,0.55)', width: 1.2, dash: 'dash' } });
      anoAnnotations.push({ x: 1, y: yv, xref: 'paper', yref: 'y', text: (yv > 0 ? '+2σ' : '−2σ'), showarrow: false, xanchor: 'right', yanchor: 'bottom', font: { color: '#f43f5e', size: 9, family: 'JetBrains Mono' }, bgcolor: P.tagBg, borderpad: 1 });
    });
  }
  const anoLayout = {
    paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
    margin: { l: 58, r: 66, t: narrow ? 84 : 50, b: 56 },
    xaxis: { ...xax, range: [-0.5, 20.6] },
    yaxis: { range: [lo - 1.2, hi + 1.2], title: { text: 'Z (σ)', font: { color: P.axis, size: 10 } }, tickfont: AXIS_FONT, gridcolor: P.grid, zeroline: false },
    title: { ...title(`MODE: ${modeTxt} · 25 MAR – 13 APR 2021`), y: 1, yref: 'paper', yanchor: 'bottom', yshift: narrow ? 64 : 26 },
    legend: { x: 0.005, y: 1.02, yanchor: 'bottom', orientation: 'h', font: { color: P.axis, size: 10 } },
    ...hover,
    shapes: anoShapes,
    annotations: anoAnnotations
  };

  Plotly[topInit ? 'react' : 'newPlot']('chart-top', rawTraces, rawLayout, cfg);
  Plotly[botInit ? 'react' : 'newPlot']('chart-bottom', anoTraces, anoLayout, cfg);
  if (!topInit) {
    const click = e => { if (e.points && e.points.length) { const i = dates.indexOf(e.points[0].x); if (i >= 0) setDay(i); } };
    $('#chart-top').on('plotly_click', click);
    $('#chart-bottom').on('plotly_click', click);
  }
  topInit = botInit = true;
}

/* ─── export CSV deret waktu (kedua mode sampling) ─── */
function exportCSV() {
  if (!D) return;
  const rows = ['date,mode,variable,unit,actual_2021,climatology_1991_2020,sd,zscore'];
  ['storm_following', 'fixed_ntt'].forEach(mode => {
    Object.keys(VARS).forEach(k => {
      const ts = D.timeseries[mode][k];
      D.days.forEach((d, i) => {
        rows.push([d.date, mode, k, VARS[k].unit, ts.actual[i], ts.clim[i], ts.sd[i], ts.zscore[i]].map(v => v === null || v === undefined ? '' : v).join(','));
      });
    });
  });
  const blob = new Blob(['' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'seroja_timeseries_2021-03-25_2021-04-13.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ─── export layout skripsi IPB 1600×1130 ─── */
function drawExport() {
  const cv = $('#export-canvas'), x = cv.getContext('2d');
  const W = 1600, H = 1130; cv.width = W; cv.height = H;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const TNR = '"Times New Roman",Times,serif';
  const T = (txt, px, py, font, align = 'center') => { x.font = font; x.textAlign = align; x.fillStyle = '#000'; x.fillText(txt, px, py); };
  const L = (x0, y0, x1, y1, w = 1, dash = []) => { x.strokeStyle = '#000'; x.lineWidth = w; x.setLineDash(dash); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.setLineDash([]); };

  let kel = ($('#input-kelompok').value.trim() || '—').toUpperCase();
  if (kel !== '—' && !kel.startsWith('KELOMPOK')) kel = 'KELOMPOK ' + kel;
  const mk = ($('#input-matkul').value.trim() || 'Analisis Spasial Kebumian').toUpperCase();

  const v = VARS[S.var], d = D.days[S.day], isZ = S.layer === 'zscore';
  const zmin = isZ ? -3.5 : D.meta.limits[S.var][0], zmax = isZ ? 3.5 : D.meta.limits[S.var][1];
  const inX = 75, inY = 75, inW = 980, inH = 980;
  const lonPx = lon => inX + (lon - 105) / 30 * inW, latPx = lat => inY + (lat + 5) / -30 * inH;

  x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeRect(35, 35, 1060, 1060);
  x.lineWidth = 1.5; x.strokeRect(inX, inY, inW, inH);
  x.fillStyle = '#f8fafc'; x.fillRect(inX, inY, inW, inH);
  const upE = getUp(S.var, S.layer, S.day), lut = getLUT();
  const tmp = document.createElement('canvas'); tmp.width = UN; tmp.height = UN;
  const tx = tmp.getContext('2d'), img = tx.createImageData(UN, UN), px = img.data;
  for (let i = 0; i < UN * UN; i++) {
    const t = Math.max(0, Math.min(1, (upE.flat[i] - zmin) / (zmax - zmin)));
    const li = ((t * 255) | 0) * 3;
    const a = Math.max(0, Math.min(1, (MASK_UP[i] - 0.40) / 0.20));
    px[i * 4] = Math.round(229 + (lut[li] - 229) * a);
    px[i * 4 + 1] = Math.round(231 + (lut[li + 1] - 231) * a);
    px[i * 4 + 2] = Math.round(235 + (lut[li + 2] - 235) * a);
    px[i * 4 + 3] = 255;
  }
  tx.putImageData(img, 0, 0);
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.drawImage(tmp, inX, inY, inW, inH);
  x.strokeStyle = '#111827'; x.lineWidth = 1.2;
  COAST.forEach(seg => { x.beginPath(); seg.forEach((p, i) => i ? x.lineTo(lonPx(p[0]), latPx(p[1])) : x.moveTo(lonPx(p[0]), latPx(p[1]))); x.stroke(); });
  const trk = D.track_40.filter(p => p.date <= d.date);
  x.strokeStyle = '#000'; x.lineWidth = 1.6; x.setLineDash([3, 3]); x.beginPath();
  trk.forEach((p, i) => i ? x.lineTo(lonPx(p.lon), latPx(p.lat)) : x.moveTo(lonPx(p.lon), latPx(p.lat)));
  x.stroke(); x.setLineDash([]);
  trk.forEach(p => {
    x.fillStyle = p.wind <= 15 ? '#60a5fa' : p.wind <= 25 ? '#facc15' : p.wind <= 32 ? '#fb923c' : '#ef4444';
    x.beginPath(); x.arc(lonPx(p.lon), latPx(p.lat), 3.5, 0, 7); x.fill();
    x.strokeStyle = '#000'; x.lineWidth = 0.8; x.stroke();
  });
  if ($('#chk-area').checked) {
    x.strokeStyle = '#000'; x.lineWidth = 1.5; x.setLineDash([4, 4]);
    x.strokeRect(lonPx(d.lon_c - 1), latPx(d.lat_c + 1), lonPx(d.lon_c + 1) - lonPx(d.lon_c - 1), latPx(d.lat_c - 1) - latPx(d.lat_c + 1));
    x.setLineDash([]);
  }
  if ($('#chk-track').checked) {
    const cX = lonPx(d.lon_c), cY = latPx(d.lat_c);
    x.strokeStyle = '#dc2626'; x.lineWidth = 2.5; x.beginPath(); x.arc(cX, cY, 11, 0, 7); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cX, cY, 4, 0, 7); x.fill();
    x.strokeStyle = '#000'; x.lineWidth = 1; x.stroke();
  }
  x.strokeStyle = '#000'; x.lineWidth = 1.5; x.strokeRect(inX, inY, inW, inH);
  x.lineWidth = 1;
  [105, 110, 115, 120, 125, 130, 135].forEach(lon => {
    const px = lonPx(lon);
    T(lon + '°BT', px, 57, '12px ' + TNR); L(px, inY, px, inY - 6);
    T(lon + '°BT', px, 1077, '12px ' + TNR); L(px, inY + inH, px, inY + inH + 6);
  });
  [-5, -10, -15, -20, -25, -30, -35].forEach(lat => {
    const py = latPx(lat);
    L(inX, py, inX - 6, py); L(inX + inW, py, inX + inW + 6, py);
    x.save(); x.translate(53, py); x.rotate(-Math.PI / 2); T(Math.abs(lat) + '°LS', 0, 4, '12px ' + TNR); x.restore();
    x.save(); x.translate(1077, py); x.rotate(Math.PI / 2); T(Math.abs(lat) + '°LS', 0, 4, '12px ' + TNR); x.restore();
  });

  const sbX = 1115, sbW = 450, cX = 1340;
  x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeRect(sbX, 35, sbW, 1060);
  const div = y => L(sbX, y, sbX + sbW, y, 2);
  div(175); div(275); div(525); div(685); div(755); div(815);
  const layerTxt = S.layer === 'aktual' ? 'NILAI AKTUAL' : S.layer === 'klim' ? 'KLIMATOLOGI 1991-2020' : 'ANOMALI Z-SCORE';
  T('PETA ' + v.id, cX, 75, 'bold 20px ' + TNR);
  T(layerTxt + ' — SIKLON TROPIS SEROJA', cX, 110, 'bold 14px ' + TNR);
  T(d.label.toUpperCase(), cX, 142, 'bold 14px ' + TNR);
  const nX = 1190, nY = 225;
  x.fillStyle = '#000'; x.beginPath(); x.moveTo(nX, nY - 24); x.lineTo(nX - 8, nY + 8); x.lineTo(nX, nY + 2); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(nX, nY - 24); x.lineTo(nX + 8, nY + 8); x.lineTo(nX, nY + 2); x.fill();
  x.strokeStyle = '#000'; x.lineWidth = 1; x.stroke();
  T('N', nX, nY - 28, 'bold 14px ' + TNR);
  const scX = 1270, scY = 224, scW = 240;
  x.fillStyle = '#000'; x.fillRect(scX, scY, scW / 2, 8);
  x.fillStyle = '#fff'; x.fillRect(scX + scW / 2, scY, scW / 2, 8);
  x.strokeRect(scX, scY, scW, 8);
  T('0', scX, scY - 5, '12px ' + TNR); T('500', scX + scW / 2, scY - 5, '12px ' + TNR); T('1.000 KM', scX + scW, scY - 5, '12px ' + TNR);
  T('Resolusi Grid: 0,5° (ERA5)', scX + scW / 2, scY + 22, '12px ' + TNR);
  T('Interpolasi bilinear 4× + masker daratan', scX + scW / 2, scY + 38, '11px ' + TNR);
  T('Legenda', cX, 298, 'bold 14px ' + TNR);
  const cbW = 350, cbX = cX - cbW / 2, cbY = 332;
  T(isZ ? 'Anomali Z-Score (σ)' : `${v.legend} (${v.unit})`, cX, cbY - 7, '12px ' + TNR);
  for (let px = 0; px < cbW; px++) { x.fillStyle = mapColor(px / cbW); x.fillRect(cbX + px, cbY, 1.5, 18); }
  x.strokeStyle = '#000'; x.lineWidth = 1; x.strokeRect(cbX, cbY, cbW, 18);
  T(zmin.toFixed(1), cbX, cbY + 32, '12px ' + TNR, 'left');
  T(((zmin + zmax) / 2).toFixed(1), cX, cbY + 32, '12px ' + TNR);
  T(zmax.toFixed(1), cbX + cbW, cbY + 32, '12px ' + TNR, 'right');
  const syms = [
    ['Pusat Siklon Terpilih', (px, py) => { x.strokeStyle = '#dc2626'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, 6.5, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 2.5, 0, 7); x.fill(); }],
    ['Lintasan Siklon (Best Track BoM)', (px, py) => { L(px - 11, py, px + 11, py, 1.5, [3, 3]); x.fillStyle = '#fb923c'; x.beginPath(); x.arc(px, py, 3.5, 0, 7); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 0.8; x.stroke(); }],
    ['Area Sampling (Storm-Following / NTT)', (px, py) => { x.strokeStyle = '#000'; x.lineWidth = 1.5; x.setLineDash([3, 3]); x.strokeRect(px - 9, py - 5.5, 18, 11); x.setLineDash([]); }],
    ['Garis Pantai', (px, py) => { x.strokeStyle = '#111827'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px - 11, py); x.lineTo(px + 11, py); x.stroke(); }]
  ];
  syms.forEach(([lbl, fn], i) => { const sy = 405 + i * 25; fn(cX - 120, sy); T(lbl, cX - 98, sy + 4, '12px ' + TNR, 'left'); });
  const iX = 1160, iY = 536, iW = 360, iH = 122;
  x.fillStyle = '#f8fafc'; x.fillRect(iX, iY, iW, iH);
  x.strokeStyle = '#000'; x.lineWidth = 1; x.strokeRect(iX, iY, iW, iH);
  const ilon = lon => iX + (lon - 92) / 56 * iW, ilat = lat => iY + (lat - 8) / -50 * iH;
  x.strokeStyle = '#475569'; x.lineWidth = 0.9;
  COAST.forEach(seg => { x.beginPath(); seg.forEach((p, i) => i ? x.lineTo(ilon(p[0]), ilat(p[1])) : x.moveTo(ilon(p[0]), ilat(p[1]))); x.stroke(); });
  x.strokeStyle = '#dc2626'; x.lineWidth = 1.6;
  x.strokeRect(ilon(105), ilat(-5), ilon(135) - ilon(105), ilat(-35) - ilat(-5));
  x.fillStyle = '#dc2626'; x.beginPath(); x.arc(ilon(d.lon_c), ilat(d.lat_c), 3, 0, 7); x.fill();
  T('Peta Indeks Wilayah', cX, 675, '12px ' + TNR);
  T('Sumber Data', cX, 712, 'bold 14px ' + TNR);
  T('ECMWF ERA5 Reanalysis (1991–2020), BoM Best Track', cX, 733, '12px ' + TNR);
  T(D.meta.enso_neutral_filter
    ? 'Klimatologi: komposit ENSO-netral ' + (D.meta.neutral_years_count || 13) + ' thn (|ONI| < 0,5°C)'
    : 'Klimatologi: komposit 1991-2020 (' + (D.meta.neutral_years_count || 30) + ' thn), jendela 7-hari', cX, 749, '11px ' + TNR);
  T(kel, cX, 790, 'bold 14px ' + TNR);
  T('MATA KULIAH', cX, 840, 'bold 14px ' + TNR);
  T(mk, cX, 860, 'bold 14px ' + TNR);
  if (logoOk && logo.naturalHeight > 0) {
    const lh = 76, lw = lh * logo.naturalWidth / logo.naturalHeight;
    x.drawImage(logo, cX - lw / 2, 878, lw, lh);
  } else T('IPB UNIVERSITY', cX, 920, 'bold 16px ' + TNR);
  T('DEPARTEMEN GEOFISIKA DAN METEOROLOGI', cX, 980, 'bold 14px ' + TNR);
  T('FAKULTAS MATEMATIKA DAN ILMU PENGETAHUAN ALAM', cX, 1004, '12px ' + TNR);
  T('INSTITUT PERTANIAN BOGOR', cX, 1028, 'bold 14px ' + TNR);
  T('2026', cX, 1052, 'bold 14px ' + TNR);
}

function downloadPNG() {
  if (!D) return;
  const kel = ($('#input-kelompok').value.trim() || 'Kelompok').replace(/[^a-zA-Z0-9]/g, '_');
  const a = document.createElement('a');
  a.download = `Peta_Skripsi_IPB_Seroja_${S.var}_${S.layer}_${D.days[S.day].date}_${kel}.png`;
  a.href = $('#export-canvas').toDataURL('image/png');
  a.click();
}

boot();