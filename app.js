/* ═══ SEROJA 2021 — logika dashboard ═══ */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const VARS = {
  sst:     { title: 'Sea Surface Temperature', id: 'SUHU PERMUKAAN LAUT (SST)', legend: 'Suhu Permukaan Laut', short: 'SST', unit: '°C', color: '#fb923c', cmap: 'Spectral_r', zrev: false },
  mslp:    { title: 'Mean Sea Level Pressure', id: 'TEKANAN PERMUKAAN LAUT (MSLP)', legend: 'Tekanan Permukaan Laut', short: 'MSLP', unit: 'hPa', color: '#38bdf8', cmap: 'Viridis_r', zrev: true },
  vort850: { title: 'Relative Vorticity 850 hPa', id: 'VORTISITAS RELATIF 850 HPA', legend: 'Vortisitas Relatif 850 hPa', short: 'Vort850', unit: '10⁻⁵ s⁻¹', color: '#ec4899', cmap: 'PuOr_r', zrev: true },
  shear:   { title: 'Vertical Wind Shear (200–850 hPa)', id: 'GESER ANGIN VERTIKAL (200-850 HPA)', legend: 'Geser Angin Vertikal', short: 'Shear', unit: 'm/s', color: '#f59e0b', cmap: 'YlOrRd', zrev: false },
  rh700:   { title: 'Relative Humidity 700 hPa', id: 'KELEMBAPAN RELATIF 700 HPA', legend: 'Kelembapan Relatif 700 hPa', short: 'RH700', unit: '%', color: '#34d399', cmap: 'YlGnBu', zrev: false }
};
const PHASES4 = [
  { t: 'Pra-Pembentukan & Bibit Siklon (Tropical Low)', s: 'Bibit / Tropical Low', c: '#38bdf8', i0: 0, i1: 6 },
  { t: 'Penguatan Awal & Puncak Dampak di Wilayah NTT', s: 'Puncak Dampak NTT', c: '#2dd4bf', i0: 7, i1: 11 },
  { t: 'Pergerakan ke Barat Daya di Samudra Hindia', s: 'Samudra Hindia', c: '#f43f5e', i0: 12, i1: 16 },
  { t: 'Puncak Intensitas Lepas Pantai & Peluruhan Akhir', s: 'Landfall & Disipasi', c: '#fb923c', i0: 17, i1: 19 }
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
const dt = i => D.days[i] ? D.days[i].short : '—';
const M = (mode, v, a, b) => winStats(mode, v, a, b);

let D = null, COAST = [], logo = null, logoOk = false;
const S = { day: 0, var: 'sst', layer: 'aktual', render: 'smooth', ts: 'storm_following', playing: false, timer: null, climSmooth: true, climThr: 1.0, climWin: 7 };
let mapInit = false, topInit = false, botInit = false;

/* ─── boot ─── */
async function boot() {
  bindUI();
  try {
    const [dr, cr] = await Promise.all([
      fetch('./data_seroja_asli.json'),
      fetch('./coastlines_era5.json').catch(() => null)
    ]);
    if (!dr.ok) throw new Error('HTTP ' + dr.status);
    D = await dr.json();
    if (cr && cr.ok) COAST = (await cr.json()).map(seg => chaikin(seg, 2));
    buildMask();
    Intro.setTrack(D.track_40); Intro.setCoast(COAST);
    loadLogo();
    buildTicks(); buildPhases(); buildStats(); buildEnso(); buildKesimpulan();
    $('#input-kelompok').value = localStorage.getItem('seroja_export_kelompok') || '';
    $('#input-matkul').value = localStorage.getItem('seroja_export_matkul') || '';
    updateAll();
    initTrackLayer();
    $('#map-loading').classList.add('hidden');
  } catch (e) {
    $('#map-loading').innerHTML = 'Gagal memuat dataset (' + e.message + ').<br>Jalankan lewat server lokal, mis. <span class="mono">python -m http.server</span>.';
  }
}

function loadLogo() {
  logo = new Image();
  logo.onload = () => { logoOk = true; if ($('#export-modal').classList.contains('open')) drawExport(); };
  logo.src = './Logo IPB University.png';
}

/* ─── UI bindings ─── */
function bindUI() {
  // navbar
  const nav = $('#navbar'), links = $('#nav-links'), burger = $('#nav-burger');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });
  burger.addEventListener('click', () => { links.classList.toggle('open'); burger.classList.toggle('open'); });
  $$('.nav-link').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); burger.classList.remove('open'); }));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  ['beranda', 'peta', 'deret-waktu', 'fase', 'metode'].forEach(id => spy.observe(document.getElementById(id)));

  // reveal
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
  }), { threshold: 0.1 });
  $$('.reveal').forEach(el => ro.observe(el));

  // grafik menyempit di layar kecil → render ulang agar tick tanggal tidak bertumpuk
  let rzTimer;
  addEventListener('resize', () => { clearTimeout(rzTimer); rzTimer = setTimeout(() => { if (D) renderCharts(); }, 250); });

  // klimatologi halus: ambang σ + jendela live
  const cs = $('#chk-climsmooth'), thr = $('#clim-thr'), win = $('#clim-win'), thrVal = $('#clim-thr-val');
  const applyClim = () => {
    S.climSmooth = cs.checked; S.climThr = parseFloat(thr.value); S.climWin = parseInt(win.value, 10);
    thrVal.textContent = S.climThr.toFixed(1) + 'σ';
    thr.disabled = win.disabled = !cs.checked;
    $('#clim-bar').classList.toggle('off', !cs.checked);
    if (D) { renderCharts(); updateTelemetry(); }
  };
  cs.addEventListener('change', applyClim);
  thr.addEventListener('input', applyClim);
  win.addEventListener('change', applyClim);
  $('#btn-clim-reset').addEventListener('click', () => { cs.checked = true; thr.value = '1.0'; win.value = '7'; applyClim(); });
  applyClim();

  // segmented controls
  $$('.seg').forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    seg.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
    S[seg.dataset.seg] = b.dataset.val;
    if (seg.dataset.seg === 'ts') { renderCharts(); updateTelemetry(); }
    else { renderMap(); updateTelemetry(); if (modalOpen()) drawExport(); }
  }));

  $('#var-select').addEventListener('change', e => { S.var = e.target.value; updateAll(); });
  $('#chk-track').addEventListener('change', () => { renderMap(); if (modalOpen()) drawExport(); });
  $('#chk-area').addEventListener('change', () => { renderMap(); if (modalOpen()) drawExport(); });

  // timeline
  $('#timeline-slider').addEventListener('input', e => setDay(+e.target.value));
  $('#btn-prev').addEventListener('click', () => setDay(S.day - 1));
  $('#btn-next').addEventListener('click', () => setDay(S.day + 1));
  $('#btn-play').addEventListener('click', togglePlay);
  $('#speed-select').addEventListener('change', () => { if (S.playing) { togglePlay(); togglePlay(); } });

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

/* ─── state & views ─── */
function setDay(i) {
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
function togglePlay() {
  S.playing = !S.playing;
  $('#btn-play').classList.toggle('playing', S.playing);
  $('#play-icon').textContent = S.playing ? '⏸' : '▶';
  $('#play-text').textContent = S.playing ? 'Jeda' : 'Putar';
  clearInterval(S.timer);
  if (S.playing) S.timer = setInterval(() => setDay((S.day + 1) % D.days.length), +$('#speed-select').value);
}

function buildTicks() {
  const box = $('#ticks'); box.innerHTML = '';
  D.days.forEach((d, i) => {
    const el = document.createElement('span');
    el.className = 'tick'; el.textContent = d.short; el.title = d.label + ' — Fase ' + (phaseIdx(i) + 1) + ': ' + PHASES4[phaseIdx(i)].s;
    el.addEventListener('click', () => setDay(i));
    box.appendChild(el);
  });
}

function buildStats() {
  const trk = D.track_40;
  $('#stat-pres').textContent = Math.min(...trk.map(p => p.pres));
  $('#stat-wind').textContent = Math.max(...trk.map(p => p.wind)).toFixed(1);
  $('#stat-days').textContent = D.days.length;
  let zmax = 0;
  D.timeseries.storm_following.mslp.zscore.forEach(z => { if (z !== null && Math.abs(z) > Math.abs(zmax)) zmax = z; });
  $('#stat-z').textContent = (zmax > 0 ? '+' : '') + zmax.toFixed(1) + 'σ';
}

function buildEnso() {
  const el = $('#enso-panel'), m = D.meta;
  if (!el) return;
  if (!m.neutral_years || !m.neutral_years.length) { el.remove(); return; }
  const active = !!m.enso_neutral_filter;
  const neu = new Set(m.neutral_years), all = [];
  for (let y = 1991; y <= 2020; y++) all.push(y);
  const drop = all.filter(y => !neu.has(y));
  const modeTxt = (m.climatology_mode || 'ENSO-Neutral Composite').replace('degC', '°C');
  el.innerHTML =
    '<div class="enso-head"><span class="enso-badge' + (active ? '' : ' off') + '">' + (active ? 'FILTER ENSO AKTIF' : 'FILTER ENSO NON-AKTIF') + '</span>' +
    '<b>' + modeTxt + '</b>' +
    '<span class="enso-count mono">' + m.neutral_years_count + ' tahun dipakai · ' + drop.length + ' tahun dibuang</span></div>' +
    '<div class="enso-years">' + all.map(y => '<span class="yr ' + (active ? (neu.has(y) ? 'keep' : 'drop') : 'all') + '" title="' + (active ? (neu.has(y) ? 'Netral — dipakai dalam komposit klimatologi' : 'ENSO aktif — dibuang dari komposit') : 'Masuk komposit klimatologi 1991–2020') + '">' + y + '</span>').join('') + '</div>' +
    (active
      ? '<p class="enso-note"><i class="lg keep"></i>Netral (|ONI| &lt; 0,5 °C): masuk komposit klimatologi &nbsp;·&nbsp; <i class="lg drop"></i>El Niño / La Niña: dibuang agar baseline harian tidak bias ENSO.</p>'
      : '<p class="enso-note"><i class="lg all"></i>Pipeline terkini memakai komposit seluruh tahun 1991–2020. Spike antar-tahun berbasis ENSO (El Niño / La Niña) tetap dapat dibuang secara interaktif lewat kontrol "Klimatologi halus" di atas.</p>');
}

function phaseBullets(n) {
  const F = 'fixed_ntt', C = 'storm_following';
  if (n === 0) {
    const sst = M(F, 'sst', 0, 6), zs = winZ(F, 'sst', 0, 6), sh = M(F, 'shear', 0, 6), rh = M(F, 'rh700', 0, 6), vo = M(F, 'vort850', 0, 6);
    return [
      `Perairan Laut Timor, Arafura, dan Sawu sangat hangat: rata-rata wilayah NTT <b class="mono">${fx(sst.min)}–${fx(sst.max)} °C</b> (anomali <b class="mono">${fx(zs.min, 1)}σ s.d. +${fx(zs.max, 1)}σ</b>) — cadangan energi termal melimpah bagi konveksi dalam.`,
      `Geser angin vertikal di selatan Kepulauan Nusa Tenggara relatif rendah pada akhir Maret (minimum <b class="mono">${fx(sh.min)} m/s</b>, ${dt(sh.minI)}), prasyarat struktur inti hangat yang tegak.`,
      `Kelembapan troposfer tengah menanjak bertahap: RH700 wilayah hingga <b class="mono">${fx(rh.max)}%</b> (${dt(rh.maxI)}).`,
      `Palung tekanan rendah dengan vortisitas siklonik lemah terbentuk di sekitar Laut Timor (ζ850 wilayah hingga <b class="mono">${fx(vo.min)} ×10⁻⁵ s⁻¹</b>).`
    ];
  }
  if (n === 1) {
    const mpC = M(C, 'mslp', 7, 11), mpF = M(F, 'mslp', 7, 11), zmF = winZ(F, 'mslp', 7, 11);
    const voF = M(F, 'vort850', 7, 11), voC = M(C, 'vort850', 7, 11);
    const shC = M(C, 'shear', 7, 11), rhC = M(C, 'rh700', 7, 11), rhF = M(F, 'rh700', 7, 11), sstF = M(F, 'sst', 7, 11);
    return [
      `Bibit siklon bergerak lambat memasuki Laut Sawu (Rote–Sabu–Timor) dan resmi menjadi Siklon Tropis Seroja. MSLP inti anjlok dari <b class="mono">${fx(mpC.first)} hPa</b> (01 Apr) ke <b class="mono">${fx(mpC.min)} hPa</b> (${dt(mpC.minI)}); rata-rata wilayah NTT minimum <b class="mono">${fx(mpF.min)} hPa</b> (${dt(mpF.minI)}, Z <b class="mono">${fx(zmF.min, 1)}σ</b>).`,
      `Rotasi siklonik lapisan bawah memuncak ${dt(voF.minI)}: ζ850 wilayah <b class="mono">${fx(voF.min)} ×10⁻⁵ s⁻¹</b> (inti <b class="mono">${fx(voC.min)}</b>), Z &lt; −3σ.`,
      `Geser angin di inti terkendali (minimum <b class="mono">${fx(shC.min)} m/s</b>, ${dt(shC.minI)}) sehingga struktur inti hangat tetap simetris.`,
      `RH700 inti melonjak ke <b class="mono">${fx(rhC.max)}%</b> (${dt(rhC.maxI)}); wilayah NTT <b class="mono">${fx(rhF.max)}%</b> — kolom tengah jenuh oleh konveksi masif.`,
      `<i>Cold wake</i>: angin siklonik & tutupan awan memicu pencampuran vertikal dan upwelling — SST wilayah NTT turun <b class="mono">${fx(sstF.first)} → ${fx(sstF.last)} °C</b> (Δ <b class="mono">${fx(sstF.last - sstF.first, 2)} °C</b>).`
    ];
  }
  if (n === 2) {
    const mpC = M(C, 'mslp', 12, 16), mpF = M(F, 'mslp', 12, 16), voF = M(F, 'vort850', 12, 16), rhF = M(F, 'rh700', 12, 16), sstF = M(F, 'sst', 12, 16);
    return [
      `Mulai 06 April Seroja menjauhi NTT ke barat daya; di atas perairan hangat Samudra Hindia inti siklon tetap kuat (MSLP inti minimum <b class="mono">${fx(mpC.min)} hPa</b>, ${dt(mpC.minI)}).`,
      `MSLP wilayah NTT berangsur pulih ke <b class="mono">${fx(mpF.last)} hPa</b> (10 Apr), mendekati normal klimatologis.`,
      `Vortisitas siklonik wilayah melemah ke <b class="mono">${fx(voF.last)} ×10⁻⁵ s⁻¹</b>; RH700 wilayah <b class="mono">${fx(rhF.min)}–${fx(rhF.max)}%</b>.`,
      `SST NTT sempat menyentuh <b class="mono">${fx(sstF.min)} °C</b> (${dt(sstF.minI)}, sisa cold wake) lalu menghangat kembali ke <b class="mono">${fx(sstF.last)} °C</b>.`
    ];
  }
  const rhC = M(C, 'rh700', 17, 19), shC = M(C, 'shear', 17, 19);
  return [
    `11 April: Seroja berbelok tenggara dan mendarat di pesisir Australia Barat (± Kalbarri); gesekan daratan memutus suplai uap air.`,
    `Intrusi udara kering lintang menengah: RH700 inti anjlok <b class="mono">${fx(rhC.first)}% → ${fx(rhC.last)}%</b>.`,
    `Geser angin vertikal inti melonjak ke <b class="mono">${fx(shC.max)} m/s</b> (${dt(shC.maxI)}) dan merusak struktur vertikal; sistem menjadi <i>ex-TC Seroja</i> lalu berakhir sepenuhnya <b>13 April 2021</b>.`
  ];
}

function buildPhases() {
  const box = $('#phase-track'); box.innerHTML = '';
  PHASES4.forEach((p, n) => {
    const card = document.createElement('div');
    card.className = 'phase-card reveal'; card.style.setProperty('--pc', p.c);
    card.innerHTML = `<span class="phase-num">FASE 0${n + 1}</span><h3>${p.t}</h3>
      <span class="phase-dates">${D.days[p.i0].short} – ${D.days[p.i1].short} 2021</span>
      <ul class="phase-ul">${phaseBullets(n).map(b => '<li>' + b + '</li>').join('')}</ul>
      <span class="phase-cta">Buka di peta →</span>`;
    card.addEventListener('click', () => { setDay(p.i0); document.getElementById('peta').scrollIntoView({ behavior: 'smooth' }); });
    box.appendChild(card);
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { card.classList.add('in'); o.disconnect(); } }), { threshold: 0.1 }).observe(card);
  });
}

function buildKesimpulan() {
  const F = 'fixed_ntt', C = 'storm_following';
  const sstI = M(F, 'sst', 0, 6), shII = M(C, 'shear', 7, 11), rhII = M(C, 'rh700', 7, 11);
  const mpC = M(C, 'mslp', 7, 11), voF = M(F, 'vort850', 7, 11);
  const sstWake = M(F, 'sst', 7, 16), shIV = M(C, 'shear', 17, 19), rhIV = M(C, 'rh700', 17, 19);
  const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  set('k-sst', '≥ ' + fx(sstI.min) + ' °C');
  set('k-shear', fx(shII.min) + ' m/s (' + dt(shII.minI) + ')');
  set('k-rh', fx(rhII.max) + '% (' + dt(rhII.maxI) + ')');
  set('k-mslp', fx(mpC.min) + ' hPa (' + dt(mpC.minI) + ')');
  set('k-vort', fx(voF.min) + ' ×10⁻⁵ s⁻¹ (' + dt(voF.minI) + ')');
  set('k-wake', fx(sstWake.first - sstWake.min, 2) + ' °C');
  set('k-shear4', fx(shIV.max) + ' m/s');
  set('k-rh4', fx(rhIV.first) + '% → ' + fx(rhIV.last) + '%');
}

/* ─── telemetry ─── */
function updateTelemetry() {
  const d = D.days[S.day], v = VARS[S.var], p = PHASES4[phaseIdx(S.day)];
  $('#t-date').textContent = d.label;
  $('#date-tag').textContent = d.short;
  const badge = $('#t-phase');
  badge.textContent = 'Fase ' + (phaseIdx(S.day) + 1) + ' · ' + p.s;
  badge.style.cssText = `color:${p.c};border-color:${p.c}55;background:${p.c}1f`;
  $('#t-pos').textContent = `${Math.abs(d.lat_c).toFixed(2)}°LS, ${d.lon_c.toFixed(2)}°BT`;
  $('#t-sea').textContent = `Laut ${(d.sea_fraction * 100).toFixed(0)}%`;
  $('#t-bom').textContent = (d.wind !== null && d.pres !== null) ? `${d.wind.toFixed(1)} m/s · ${d.pres} hPa` : '—';
  const ts = effTS(S.ts, S.var), a = ts.actual[S.day], c = ts.clim[S.day], z = ts.zscore[S.day];
  $('#t-param-k').textContent = v.short;
  if (a === null || a === undefined) {
    $('#t-param-v').textContent = 'Daratan (masked)';
    $('#t-param-sub').textContent = 'pusat di atas daratan';
  } else {
    $('#t-param-v').textContent = `${a.toFixed(2)} ${v.unit}`;
    const zc = z >= 2 ? '#f43f5e' : z <= -2 ? '#38bdf8' : '#2dd4bf';
    $('#t-param-sub').innerHTML = `Klim ${c.toFixed(2)} · <b style="color:${zc}">${z > 0 ? '+' : ''}${z.toFixed(2)}σ</b>`;
  }
}

/* ─── interpolasi bilinear 4× + masker daratan mulus ─── */
const UP = 4, UN = 241;
const LON_UP = Array.from({ length: UN }, (_, i) => 105 + i * 0.5 / UP);
const LAT_UP = Array.from({ length: UN }, (_, i) => -5 - i * 0.5 / UP);
const LAND = 'rgba(12,29,48,';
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

/* ─── klimatologi robust: buang spike > ambang σ lalu ratakan ─── */
const climCache = new Map();
function movAvg(a, w) {
  const h = (w - 1) / 2;
  return a.map((_, i) => {
    let s = 0, k = 0;
    for (let j = Math.max(0, i - h); j <= Math.min(a.length - 1, i + h); j++) { const v = a[j]; if (v !== null && v !== undefined) { s += v; k++; } }
    return k ? s / k : null;
  });
}
function effTS(mode, varK) {
  const ts = D.timeseries[mode][varK];
  if (!S.climSmooth) return ts;
  const key = mode + '|' + varK + '|' + S.climThr + '|' + S.climWin;
  if (climCache.has(key)) return climCache.get(key);
  let base = ts.clim.slice();
  for (let p = 0; p < 2; p++) {
    const ma = movAvg(base, 5);
    base = base.map((v, i) => v === null ? null : (ma[i] !== null && Math.abs(v - ma[i]) > S.climThr * (ts.sd[i] || 1) ? ma[i] : v));
  }
  const clim = movAvg(base, S.climWin);
  const zscore = ts.actual.map((a, i) => (a === null || clim[i] === null || !ts.sd[i]) ? null : (a - clim[i]) / ts.sd[i]);
  const out = { actual: ts.actual, clim, sd: ts.sd, zscore };
  if (climCache.size > 24) climCache.delete(climCache.keys().next().value);
  climCache.set(key, out);
  return out;
}

/* ─── peta Plotly ─── */
const AXIS_FONT = { color: '#5f7fa3', size: 9.5, family: 'JetBrains Mono' };
const GRID = 'rgba(125,190,255,0.07)';
function renderMap() {
  if (!D) return;
  const v = VARS[S.var], d = D.days[S.day];
  const grid = D.grids[S.var][S.layer][S.day];
  const isZ = S.layer === 'zscore';
  const cscale = isZ ? 'RdBu' : v.cmap;
  const zmin = isZ ? -3.5 : D.meta.limits[S.var][0], zmax = isZ ? 3.5 : D.meta.limits[S.var][1];
  const unit = isZ ? 'σ' : v.unit;
  const hover = 'Lat %{y:.2f}° · Lon %{x:.2f}°<br>Nilai: %{z:.2f} ' + unit + '<extra></extra>';
  const colorbar = {
    title: { text: unit, side: 'top', font: { color: '#9db8d6', size: 10, family: 'JetBrains Mono' } },
    tickfont: AXIS_FONT, bgcolor: 'rgba(10,28,51,0.85)', bordercolor: 'rgba(125,190,255,0.15)',
    thickness: 12, len: 0.88, x: 1.01, y: 0.5
  };
  const hiRes = S.render !== 'grid';
  const up = hiRes ? getUp(S.var, S.layer, S.day) : null;
  const xs = hiRes ? LON_UP : D.meta.lon, ys = hiRes ? LAT_UP : D.meta.lat;
  const base = { x: xs, y: ys, z: hiRes ? up.rows : grid, colorscale: cscale, reversescale: isZ && v.zrev, zmin, zmax, connectgaps: false, hoverongaps: false, hovertemplate: hover, colorbar };
  const traces = [S.render === 'contour'
    ? { ...base, type: 'contour', ncontours: 22, contours: { coloring: 'heatmap', showlines: true, line: { color: 'rgba(255,255,255,0.18)', width: 0.5, smoothing: 1 } } }
    : { ...base, type: 'heatmap', zsmooth: S.render === 'smooth' ? 'best' : false }];
  // masker daratan: mengisi pulau dengan warna netral & tepi pantai mulus
  traces.push({
    type: 'heatmap', x: xs, y: ys, z: hiRes ? MASK_UP_ROWS : MASK_SRC_ROWS, zmin: 0, zmax: 1,
    colorscale: hiRes
      ? [[0, LAND + '1)'], [0.40, LAND + '1)'], [0.60, LAND + '0)'], [1, LAND + '0)']]
      : [[0, LAND + '1)'], [0.499, LAND + '1)'], [0.5, LAND + '0)'], [1, LAND + '0)']],
    zsmooth: S.render === 'smooth' ? 'best' : false,
    showscale: false, hoverinfo: 'skip', showlegend: false
  });
  const note = $('#render-note');
  if (note) note.textContent = S.render === 'smooth' ? 'INTERPOLASI BILINEAR 4× · PANTAI MULUS' : S.render === 'contour' ? 'KONTUR 22 LEVEL · INTERPOLASI 4×' : 'GRID ASLI 0,5° (PIKSEL)';

  const line = (x, y, opt) => traces.push({ type: 'scatter', mode: 'lines', x, y, hoverinfo: 'skip', showlegend: false, ...opt });

  COAST.forEach(seg => line(seg.map(p => p[0]), seg.map(p => p[1]), { line: { color: 'rgba(230,244,255,0.35)', width: 1 } }));

  const layout = {
    paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: '#0a1e38',
    margin: { l: 52, r: 14, t: 10, b: 36 },
    xaxis: { range: [104.6, 135.4], tickvals: [105, 110, 115, 120, 125, 130, 135], ticktext: ['105°BT', '110°BT', '115°BT', '120°BT', '125°BT', '130°BT', '135°BT'], tickfont: AXIS_FONT, gridcolor: GRID, zeroline: false },
    yaxis: { range: [-35.4, -4.6], tickvals: [-5, -10, -15, -20, -25, -30, -35], ticktext: ['5°LS', '10°LS', '15°LS', '20°LS', '25°LS', '30°LS', '35°LS'], tickfont: AXIS_FONT, gridcolor: GRID, zeroline: false },
    dragmode: 'pan'
  };
  const cfg = { responsive: true, displayModeBar: true, modeBarButtonsToRemove: ['select2d', 'lasso2d'], displaylogo: false };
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
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (!vis || document.hidden || !D) return;
    const k = 1 - Math.exp(-dt * 7);
    TL.front += (TL.tFront - TL.front) * k;
    TL.cx += (TL.tcx - TL.cx) * k; TL.cy += (TL.tcy - TL.cy) * k;
    if (Math.abs(TL.tFront - TL.front) < 0.002) TL.front = TL.tFront;
    const g = geom();
    ctx.clearRect(0, 0, W, H);
    if (!g) return;
    const { s, x, y } = g, trk = D.track_40, f = TL.front;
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
      // rute mendatang: bayangan tipis tanpa titik
      ctx.strokeStyle = 'rgba(234,244,255,0.12)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); trk.forEach((p, i) => i ? ctx.lineTo(x(p.lon), y(p.lat)) : ctx.moveTo(x(p.lon), y(p.lat)));
      ctx.stroke(); ctx.setLineDash([]);
      // jejak terlampaui: gradien intensitas + pijar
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
      // titik best track: pop-in saat frontier melewatinya
      const n = Math.floor(f + 1e-6);
      for (let i = 0; i <= n && i < trk.length; i++) {
        const p = trk[i];
        const sc = Math.max(0, Math.min(1, f - i + 1)), e = sc * sc * (3 - 2 * sc);
        const r = (2.5 + p.wind / 8) * e; if (r < 0.3) continue;
        const px = x(p.lon), py = y(p.lat);
        ctx.fillStyle = windCol(p.wind); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(7,21,39,0.9)'; ctx.lineWidth = 1; ctx.stroke();
        if (i === TL.hover) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, r + 3, 0, 7); ctx.stroke(); }
      }
      // kepala komet di ujung frontier
      if (f >= 0) {
        const hp = posAt(f), hx = x(hp.lon), hy = y(hp.lat);
        const gl = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14);
        gl.addColorStop(0, 'rgba(255,255,255,0.9)'); gl.addColorStop(0.3, 'rgba(251,191,36,0.55)'); gl.addColorStop(1, 'rgba(251,191,36,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(hx, hy, 14, 0, 7); ctx.fill();
      }
      // simbol pusat siklon + denyut, meluncur halus antar tanggal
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

  // hover tooltip + klik titik → lompat tanggal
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
      tip.innerHTML = `<b>${p.tm} UTC</b><br>${p.wind} m/s · ${p.pres} hPa<br><span>klik → lompat ke tanggal</span>`;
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

/* ─── deret waktu Plotly: semua variabel, 25 Mar–13 Apr ─── */
const SERIES = [
  { k: 'sst', name: 'SST', label: 'SST — Suhu Permukaan Laut', unit: '°C', c: '#fb923c' },
  { k: 'mslp', name: 'MSLP', label: 'MSLP — Tekanan Permukaan Laut', unit: 'hPa', c: '#60a5fa' },
  { k: 'vort850', name: 'Vort850', label: 'Vortisitas Relatif 850 hPa', unit: '10⁻⁵ s⁻¹', c: '#ec4899' },
  { k: 'shear', name: 'Shear', label: 'Geser Angin Vertikal 200–850 hPa', unit: 'm/s', c: '#a3e635' },
  { k: 'rh700', name: 'RH700', label: 'Kelembapan Relatif 700 hPa', unit: '%', c: '#2dd4bf' }
];
function renderCharts() {
  if (!D) return;
  const dates = D.days.map(d => d.short);
  const modeTxt = S.ts === 'storm_following' ? 'Storm-Following (R=' + String(D.meta.radius_deg != null ? D.meta.radius_deg : 1).replace('.', ',') + '°)' : 'Fixed Box NTT';
  const narrow = innerWidth < 640;
  const shapes = [];
  D.days.forEach((d, i) => {
    if (i > 0 && phaseIdx(i) !== phaseIdx(i - 1)) shapes.push({ type: 'line', xref: 'x', yref: 'paper', x0: dates[i], x1: dates[i], y0: 0, y1: 1, line: { color: 'rgba(125,190,255,0.14)', width: 1, dash: 'dot' } });
  });
  const active = { type: 'line', xref: 'x', yref: 'paper', x0: dates[S.day], x1: dates[S.day], y0: 0, y1: 1, line: { color: '#fbbf24', width: 1.5, dash: 'dash' } };
  const tag = { x: dates[S.day], y: 0, xref: 'x', yref: 'paper', text: dates[S.day], showarrow: false, yanchor: 'top', yshift: -26, font: { color: '#fbbf24', size: 9, family: 'JetBrains Mono' }, bgcolor: 'rgba(7,21,39,0.9)', bordercolor: '#fbbf24', borderwidth: 1, borderpad: 2 };
  const tickIdx = narrow ? [0, 5, 10, 15, 19] : innerWidth < 820 ? [0, 4, 8, 12, 16, 19] : null;
  const xax = { range: [-0.5, 19.5], tickfont: AXIS_FONT, gridcolor: GRID, zeroline: false, tickangle: 0, tickvals: tickIdx ? tickIdx.map(i => dates[i]) : dates };
  const hover = { hovermode: 'x unified', hoverlabel: { bgcolor: '#123054', font: { color: '#eaf4ff', size: 10.5 } } };
  const title = t => ({ text: t, font: { color: '#5f7fa3', size: 10, family: 'JetBrains Mono' }, x: 0.005, xanchor: 'left' });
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
    const ts = effTS(S.ts, s.k);
    const yref = i ? 'y' + (i + 1) : 'y';
    rawTraces.push(
      { type: 'scatter', mode: 'lines', x: dates, y: ts.clim, yaxis: yref, name: s.name + ' klim', line: { color: 'rgba(157,184,214,0.5)', width: 1.2, dash: 'dot' }, connectgaps: false, hoverinfo: 'skip', showlegend: false },
      { type: 'scatter', mode: 'lines+markers', x: dates, y: ts.actual, yaxis: yref, name: s.name, line: { color: s.c, width: 2 }, marker: { size: 3.5, color: s.c }, connectgaps: false, hovertemplate: '%{y:.2f} ' + s.unit + '<extra>' + s.name + '</extra>' }
    );
    rawLayout['yaxis' + (i ? i + 1 : '')] = {
      domain: domains[i], anchor: 'x', nticks: 4, tickfont: AXIS_FONT, gridcolor: GRID, zeroline: false,
      title: { text: s.unit, font: { color: s.c, size: 9 } }
    };
    const lbl = { text: s.label, showarrow: false, xanchor: 'left', font: { color: s.c, size: 10, family: 'Plus Jakarta Sans' }, bgcolor: 'rgba(7,21,39,0.72)', borderpad: 1 };
    if (i === 0) rawAnnotations.push({ ...lbl, x: 0.006, y: 0.05, xref: 'paper', yref: 'y domain', yanchor: 'bottom' });
    else rawAnnotations.push({ ...lbl, x: 0.006, y: 1, xref: 'paper', yref: yref + ' domain', yanchor: 'bottom', yshift: 4 });
  });

  /* Figur 2 — anomali Z-score: lima garis dalam satu sumbu σ, tanpa ambang */
  const anoTraces = SERIES.map(s => ({
    type: 'scatter', mode: 'lines+markers', x: dates, y: effTS(S.ts, s.k).zscore, name: s.name,
    line: { color: s.c, width: 2 }, marker: { size: 3.5, color: s.c }, connectgaps: false,
    hovertemplate: '%{y:.2f} σ<extra>' + s.name + '</extra>'
  }));
  const ends = SERIES.map(s => {
    const z = effTS(S.ts, s.k).zscore;
    let i = z.length - 1; while (i >= 0 && z[i] === null) i--;
    return { s, i, v: i >= 0 ? z[i] : null };
  }).filter(e => e.v !== null).sort((a, b) => a.v - b.v);
  const allZ = SERIES.flatMap(s => effTS(S.ts, s.k).zscore).filter(v => v !== null);
  let lo = Math.min(...allZ), hi = Math.max(...allZ);
  const plotH = Math.max(160, $('#chart-bottom').clientHeight - (narrow ? 84 : 50) - 56);
  const gap = 18 * (hi - lo + 2.4) / plotH;
  let prev = -Infinity;
  const endLabels = ends.map(e => {
    const ly = Math.max(e.v, prev + gap); prev = ly;
    lo = Math.min(lo, ly); hi = Math.max(hi, ly);
    return { x: dates[e.i], y: ly, xref: 'x', yref: 'y', text: e.s.name, showarrow: false, xanchor: 'left', xshift: 7, cliponaxis: false, font: { color: e.s.c, size: 9.5, family: 'JetBrains Mono' }, bgcolor: 'rgba(7,21,39,0.85)', borderpad: 1 };
  });
  const anoLayout = {
    paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
    margin: { l: 58, r: 66, t: narrow ? 84 : 50, b: 56 },
    xaxis: { ...xax, range: [-0.5, 20.6] },
    yaxis: { range: [lo - 1.2, hi + 1.2], title: { text: 'Z (σ)', font: { color: '#9db8d6', size: 10 } }, tickfont: AXIS_FONT, gridcolor: GRID, zeroline: false },
    title: { ...title(`MODE: ${modeTxt} · 25 MAR – 13 APR 2021`), y: 1, yref: 'paper', yanchor: 'bottom', yshift: narrow ? 64 : 26 },
    legend: { x: 0.005, y: 1.02, yanchor: 'bottom', orientation: 'h', font: { color: '#9db8d6', size: 10 } },
    ...hover,
    shapes: [...shapes, active, { type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 0, y1: 0, line: { color: 'rgba(234,244,255,0.2)', width: 1 } }],
    annotations: [tag, ...endLabels]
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

/* ─── colormap utk export (identik dgn Plotly) ─── */
const CMAPS = {
  Spectral_r: ['#5e4fa2', '#3288bd', '#66c2a5', '#abdda4', '#e6f598', '#ffffbf', '#fee08b', '#fdae61', '#f46d43', '#d53e4f', '#9e0142'],
  Viridis_r: ['#fde725', '#b5de2b', '#6ece58', '#35b779', '#1f9e89', '#26828e', '#31688e', '#3e4989', '#482878', '#440154'],
  PuOr_r: ['#2d004b', '#542788', '#8073ac', '#b2abd2', '#d8daeb', '#f7f7f7', '#fee0b6', '#fdb863', '#e08214', '#b35806', '#7f3b08'],
  YlOrRd: ['#ffffcc', '#ffeda0', '#fed976', '#feb24c', '#fd8d3c', '#fc4e2a', '#e31a1c', '#bd0026', '#800026'],
  YlGnBu: ['#ffffd9', '#edf8b1', '#c7e9b4', '#7fcdbb', '#41b6c4', '#1d91c0', '#225ea8', '#253494', '#081d58'],
  RdBu: ['#67001f', '#b2182b', '#d6604d', '#f4a582', '#fddbc7', '#f7f7f7', '#d1e5f0', '#92c5de', '#4393c3', '#2166ac', '#053061']
};
function cmapRGB(norm, name, rev) {
  let stops = CMAPS[name]; if (rev) stops = stops.slice().reverse();
  const t = Math.max(0, Math.min(1, norm)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t)), f = t - i;
  const h = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const a = h(stops[i]), b = h(stops[i + 1]);
  return a.map((x, j) => Math.round(x + f * (b[j] - x)));
}
const cmapColor = (norm, name, rev) => `rgb(${cmapRGB(norm, name, rev).join(',')})`;
const lutCache = new Map();
function getLUT(varK, layer) {
  const key = varK + '|' + layer;
  if (lutCache.has(key)) return lutCache.get(key);
  const lut = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const c = layer === 'zscore' ? cmapRGB(i / 255, 'RdBu', VARS[varK].zrev) : cmapRGB(i / 255, VARS[varK].cmap, false);
    lut[i * 3] = c[0]; lut[i * 3 + 1] = c[1]; lut[i * 3 + 2] = c[2];
  }
  lutCache.set(key, lut);
  return lut;
}
const mapColor = (norm, vr, layer) => layer === 'zscore' ? cmapColor(norm, 'RdBu', VARS[vr].zrev) : cmapColor(norm, VARS[vr].cmap, false);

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

  // bingkai ganda + grid data
  x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeRect(35, 35, 1060, 1060);
  x.lineWidth = 1.5; x.strokeRect(inX, inY, inW, inH);
  x.fillStyle = '#f8fafc'; x.fillRect(inX, inY, inW, inH);
  const upE = getUp(S.var, S.layer, S.day), lut = getLUT(S.var, S.layer);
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
  // garis pantai
  x.strokeStyle = '#111827'; x.lineWidth = 1.2;
  COAST.forEach(seg => { x.beginPath(); seg.forEach((p, i) => i ? x.lineTo(lonPx(p[0]), latPx(p[1])) : x.moveTo(lonPx(p[0]), latPx(p[1]))); x.stroke(); });
  // best track: hanya titik yang sudah terlampaui per tanggal terpilih
  const trk = D.track_40.filter(p => p.date <= d.date);
  x.strokeStyle = '#000'; x.lineWidth = 1.6; x.setLineDash([3, 3]); x.beginPath();
  trk.forEach((p, i) => i ? x.lineTo(lonPx(p.lon), latPx(p.lat)) : x.moveTo(lonPx(p.lon), latPx(p.lat)));
  x.stroke(); x.setLineDash([]);
  trk.forEach(p => {
    x.fillStyle = p.wind <= 15 ? '#60a5fa' : p.wind <= 25 ? '#facc15' : p.wind <= 32 ? '#fb923c' : '#ef4444';
    x.beginPath(); x.arc(lonPx(p.lon), latPx(p.lat), 3.5, 0, 7); x.fill();
    x.strokeStyle = '#000'; x.lineWidth = 0.8; x.stroke();
  });
  // kotak sampling + simbol pusat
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
  // koordinat 4 sisi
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

  // sidebar 7 kotak
  const sbX = 1115, sbW = 450, cX = 1340;
  x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeRect(sbX, 35, sbW, 1060);
  const div = y => L(sbX, y, sbX + sbW, y, 2);
  div(175); div(275); div(525); div(685); div(755); div(815);
  // 1 judul
  const layerTxt = S.layer === 'aktual' ? 'NILAI AKTUAL' : S.layer === 'klim' ? 'KLIMATOLOGI 1991-2020' : 'ANOMALI Z-SCORE';
  T('PETA ' + v.id, cX, 75, 'bold 20px ' + TNR);
  T(layerTxt + ' — SIKLON TROPIS SEROJA', cX, 110, 'bold 14px ' + TNR);
  T(d.label.toUpperCase(), cX, 142, 'bold 14px ' + TNR);
  // 2 panah utara + skala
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
  // 3 legenda
  T('Legenda', cX, 298, 'bold 14px ' + TNR);
  const cbW = 350, cbX = cX - cbW / 2, cbY = 332;
  T(isZ ? 'Anomali Z-Score (σ)' : `${v.legend} (${v.unit})`, cX, cbY - 7, '12px ' + TNR);
  for (let px = 0; px < cbW; px++) { x.fillStyle = mapColor(px / cbW, S.var, S.layer); x.fillRect(cbX + px, cbY, 1.5, 18); }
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
  // 4 peta indeks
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
  // 5 sumber
  T('Sumber Data', cX, 712, 'bold 14px ' + TNR);
  T('ECMWF ERA5 Reanalysis (1991–2020), BoM Best Track', cX, 733, '12px ' + TNR);
  T(D.meta.enso_neutral_filter
    ? 'Klimatologi: komposit ENSO-netral ' + (D.meta.neutral_years_count || 13) + ' thn (|ONI| < 0,5°C)'
    : 'Klimatologi: komposit 1991-2020 (' + (D.meta.neutral_years_count || 30) + ' thn), jendela 7-hari', cX, 749, '11px ' + TNR);
  // 6 kelompok
  T(kel, cX, 790, 'bold 14px ' + TNR);
  // 7 matkul + logo + institusi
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