/* ═══ SEROJA — Glosarium Awam: keterangan simbol, satuan & istilah ═══ */
(() => {
  const E = [
    { k: 'sigma', sym: 'σ', cat: 'sym', n: ['Sigma — simpangan baku', 'Sigma — standard deviation'], d: ['Ukuran seberapa bervariasi data di sekitar rata-ratanya. Dipakai sebagai satuan anomali: Z = −10,8σ berarti nilainya 10,8 kali simpangan baku di bawah normal — penyimpangan yang sangat ekstrem.', 'A measure of how spread out data is around its mean. Used as the unit of anomalies: Z = −10.8σ means the value lies 10.8 standard deviations below normal — an extreme departure.'], e: ['KPI hero −10.8σ = anomali tekanan terdalam Seroja.', 'Hero KPI −10.8σ = Seroja’s deepest pressure anomaly.'] },
    { k: 'zscore', sym: 'Z', cat: 'sym', n: ['Z-score — anomali terstandar', 'Z-score — standardised anomaly'], d: ['Menyatakan berapa simpangan baku suatu nilai dari rata-rata klimatologinya. Z = 0 berarti persis normal; Z = −3 berarti jauh di bawah normal; Z = +3 jauh di atas normal.', 'Expresses how many standard deviations a value sits from its climatological mean. Z = 0 is exactly normal; Z = −3 far below normal; Z = +3 far above.'], e: ['Grafik anomali: garis nol = klimatologi.', 'Anomaly chart: the zero line = climatology.'] },
    { k: 'thr2', sym: '±2σ', cat: 'sym', n: ['Ambang ±2σ — batas "tidak wajar"', '±2σ threshold — the "unusual" limit'], d: ['Sekitar 95% nilai normal berada di antara −2σ dan +2σ. Nilai di luar rentang itu dianggap anomali ekstrem dan layak dicurigai sebagai kejadian luar biasa.', 'About 95% of normal values fall between −2σ and +2σ. Values outside that band count as extreme anomalies worth flagging as exceptional events.'], e: ['Sakelar "Tampilkan ambang ±2σ" di section 03.', 'The "Show ±2σ threshold" switch in section 03.'] },
    { k: 'mu', sym: 'μ', cat: 'sym', n: ['Mu — rata-rata klimatologi', 'Mu — climatological mean'], d: ['Nilai "normal" harian: rata-rata 30 tahun (1991–2020) pada tanggal yang sama, dihaluskan dengan jendela bergerak 7-hari.', 'The daily "normal": the 30-year (1991–2020) average for the same calendar day, smoothed with a 7-day moving window.'], e: ['Garis titik-titik pada grafik data mentah.', 'The dotted line on the raw-data chart.'] },
    { k: 'xbar', sym: 'X̄', cat: 'sym', n: ['X-bar — rata-rata wilayah', 'X-bar — area mean'], d: ['Rata-rata nilai parameter di seluruh titik grid dalam kotak kajian, bukan satu titik saja — mewakili kondisi wilayah secara keseluruhan.', 'The average of a parameter over every grid point inside the study box, not a single point — representing the area as a whole.'], e: ['Deret waktu mode Fixed Box NTT.', 'Time series in Fixed NTT Box mode.'] },
    { k: 'phi', sym: 'φ', cat: 'sym', n: ['Phi — lintang geografis', 'Phi — geographic latitude'], d: ['Sudut lintang dalam derajat (°LS / °S). Dipakai pada bobot cos(φ) dan pada gaya Coriolis f = 2Ω sin φ.', 'Latitude in degrees (°S). Used in the cos(φ) area weights and in the Coriolis parameter f = 2Ω sin φ.'], e: ['Rumus rata-rata tertimbang luas di tab 3.', 'The area-weighted mean formula in tab 3.'] },
    { k: 'omega', sym: 'Ω', cat: 'sym', n: ['Omega — laju rotasi Bumi', 'Omega — Earth’s rotation rate'], d: ['Kecepatan sudut rotasi Bumi (≈ 7,29×10⁻⁵ rad/s). Bersama sin φ menentukan kekuatan gaya Coriolis yang memungkinkan pusaran berputar.', 'Earth’s angular rotation speed (≈ 7.29×10⁻⁵ rad/s). Together with sin φ it sets the strength of the Coriolis force that lets a vortex spin.'], e: ['f = 2Ω sin φ pada tab 1.', 'f = 2Ω sin φ in tab 1.'] },
    { k: 'zeta', sym: 'ζ₈₅₀', cat: 'sym', n: ['Zeta — vortisitas relatif 850 hPa', 'Zeta — 850 hPa relative vorticity'], d: ['Ukuran "putaran" udara pada lapisan ±1,5 km (850 hPa). Di Belahan Bumi Selatan putaran siklon (searah jarum jam) bernilai negatif; makin negatif, makin kuat putaran siklonnya.', 'A measure of air "spin" at about 1.5 km altitude (850 hPa). In the Southern Hemisphere cyclonic (clockwise) spin is negative; the more negative, the stronger the cyclonic rotation.'], e: ['Inti Seroja −7,3 ×10⁻⁵ s⁻¹ pada 04 Apr.', 'Seroja’s core −7.3 ×10⁻⁵ s⁻¹ on 04 Apr.'] },
    { k: 'hpa', sym: 'hPa', cat: 'sym', n: ['Hektopascal — satuan tekanan', 'Hectopascal — pressure unit'], d: ['Satuan tekanan udara. Tekanan permukaan laut normal ≈ 1013 hPa; siklon kuat membuat tekanan jauh lebih rendah — Seroja mencapai 967 hPa.', 'Unit of air pressure. Normal sea-level pressure is ≈ 1013 hPa; strong cyclones push it far lower — Seroja reached 967 hPa.'], e: ['KPI 967 hPa & pill MSLP.', 'The 967 hPa KPI & the MSLP pill.'] },
    { k: 'ms', sym: 'm/s', cat: 'sym', n: ['Meter per detik — kecepatan angin', 'Metres per second — wind speed'], d: ['Satuan kecepatan angin. Kalikan 3,6 untuk mendapat km/jam: 33,4 m/s ≈ 120 km/jam, setara angin kencang perusak.', 'Wind-speed unit. Multiply by 3.6 for km/h: 33.4 m/s ≈ 120 km/h, a damaging gale.'], e: ['KPI angin puncak 33.4 m/s.', 'Peak-wind KPI 33.4 m/s.'] },
    { k: 'vunit', sym: '10⁻⁵ s⁻¹', cat: 'sym', n: ['Satuan vortisitas', 'Vorticity unit'], d: ['"Per detik" dibagi 100.000. Angka vortisitas mentah sangat kecil, sehingga ditulis dalam kelipatan 10⁻⁵ agar mudah dibaca dan dibandingkan.', '"Per second" divided by 100,000. Raw vorticity numbers are tiny, so they are written in multiples of 10⁻⁵ to stay readable.'], e: ['ζ₈₅₀ inti −7,3 pada 04 Apr.', 'Core ζ₈₅₀ of −7.3 on 04 Apr.'] },
    { k: 'pct', sym: '%', cat: 'sym', n: ['Persen — kelembapan relatif', 'Percent — relative humidity'], d: ['Seberapa jenuh udara oleh uap air dibanding maksimum yang dapat ditampungnya pada suhu itu. 100% = jenuh; awan dan hujan mudah terbentuk.', 'How saturated the air is with water vapour relative to the maximum it can hold at that temperature. 100% = saturated; clouds and rain form readily.'], e: ['RH₇₀₀ inti 94,8% saat puncak dampak.', 'Core RH₇₀₀ of 94.8% at peak impact.'] },
    { k: 'degc', sym: '°C', cat: 'sym', n: ['Derajat Celsius — suhu', 'Degrees Celsius — temperature'], d: ['Satuan suhu. Untuk suhu permukaan laut, air ≥ 26,5 °C dianggap cukup hangat menjadi "bensin" siklon tropis.', 'Temperature unit. For sea surface temperature, water ≥ 26.5 °C is considered warm enough to fuel a tropical cyclone.'], e: ['SST wilayah NTT ≥ 29,6 °C.', 'NTT-area SST ≥ 29.6 °C.'] },
    { k: 'latlon', sym: '°LS / °BT', cat: 'sym', n: ['Lintang Selatan / Bujur Timur', 'Degrees South / East'], d: ['Koordinat geografis: °LS (°S) = sudut di selatan khatulistiwa; °BT (°E) = sudut di timur meridian Greenwich. NTT terletak sekitar 8–13°LS, 118–126°BT.', 'Geographic coordinates: °S = angle south of the equator; °E = angle east of the Greenwich meridian. NTT lies around 8–13°S, 118–126°E.'], e: ['Telemetri koordinat pusat & sumbu peta.', 'Center-coordinate telemetry & map axes.'] },
    { k: 'cos', sym: 'cos(φ)', cat: 'sym', n: ['Kosinus lintang — bobot luas', 'Cosine of latitude — area weight'], d: ['Sel grid 0,5° menyusut mendekati kutub. cos(φ) mengecilkan bobot sel di lintang tinggi agar rata-rata wilayah mewakili luas sebenarnya, bukan jumlah sel.', 'A 0.5° grid cell shrinks toward the poles. cos(φ) down-weights higher-latitude cells so the area mean represents true area, not cell count.'], e: ['Rumus X̄_NTT pada tab 3.', 'The X̄_NTT formula in tab 3.'] },
    { k: 'rad', sym: 'R = 0,5°', cat: 'sym', n: ['Radius sampling storm-following', 'Storm-following sampling radius'], d: ['Lingkaran ±0,5° (≈ 55 km) di sekitar pusat siklon yang ikut bergerak tiap hari; parameter dirata-ratakan di dalamnya agar pengukuran mengikuti badai.', 'A ±0.5° (≈ 55 km) circle around the cyclone centre that moves each day; parameters are averaged inside it so measurements follow the storm.'], e: ['Segmen "Storm-Following (R = 0,5°)".', 'The "Storm-Following (R = 0.5°)" segment.'] },
    { k: 'sst', sym: 'SST', cat: 'term', n: ['SST — suhu permukaan laut', 'SST — sea surface temperature'], d: ['Suhu air laut di permukaan. Laut yang hangat adalah sumber energi (uap air) siklon tropis — ibarat bensin bagi badai.', 'The temperature of the ocean surface. Warm seas are the energy (water-vapour) source of tropical cyclones — the storm’s fuel.'], e: ['Peta & panel pertama grafik deret waktu.', 'The map & first panel of the time-series chart.'] },
    { k: 'mslp', sym: 'MSLP', cat: 'term', n: ['MSLP — tekanan permukaan laut', 'MSLP — mean sea level pressure'], d: ['Tekanan udara yang diseragamkan ke tinggi muka laut agar dapat dibandingkan antar tempat. Makin rendah tekanan inti siklon, makin kuat badainya.', 'Air pressure reduced to sea level so places can be compared. The lower a cyclone’s core pressure, the stronger the storm.'], e: ['Pill MSLP & KPI 967 hPa.', 'The MSLP pill & 967 hPa KPI.'] },
    { k: 'shear', sym: 'VWS', cat: 'term', n: ['VWS — geser angin vertikal', 'VWS — vertical wind shear'], d: ['Perbedaan kecepatan/arah angin antara lapisan atas (200 hPa, ±12 km) dan bawah (850 hPa, ±1,5 km). Geser kuat "merobek" struktur siklon; geser lemah membiarkannya tegak dan menguat.', 'The difference in wind speed/direction between the upper (200 hPa, ≈12 km) and lower (850 hPa, ≈1.5 km) atmosphere. Strong shear tears a cyclone apart; weak shear lets it stand upright and intensify.'], e: ['62,5 m/s saat peluruhan akhir.', '62.5 m/s during final decay.'] },
    { k: 'rh', sym: 'RH₇₀₀', cat: 'term', n: ['RH₇₀₀ — kelembapan ±3 km', 'RH₇₀₀ — humidity at ≈3 km'], d: ['Kelembapan relatif di troposfer tengah (lapisan 700 hPa, ±3 km). Udara lembap menjaga awan badai tetap hidup; udara kering mematikannya.', 'Relative humidity in the mid-troposphere (700 hPa, ≈3 km). Moist air keeps storm clouds alive; dry air kills them.'], e: ['Anjlok 97,8% → 8,7% saat disipasi.', 'Collapsing 97.8% → 8.7% during dissipation.'] },
    { k: 'clim', sym: 'Klimatologi', cat: 'term', n: ['Klimatologi — "normal" 30 tahun', 'Climatology — the 30-year "normal"'], d: ['Rata-rata kondisi atmosfer/laut selama 30 tahun (1991–2020) pada tanggal yang sama. Menjadi patokan untuk menilai apakah suatu hari "tidak normal".', 'The 30-year (1991–2020) average of atmospheric/ocean conditions for the same calendar day. The yardstick for judging whether a day is "abnormal".'], e: ['Garis titik-titik & lapisan Klimatologi pada peta.', 'The dotted line & the Climatology map layer.'] },
    { k: 'anom', sym: 'Anomali', cat: 'term', n: ['Anomali — selisih dari normal', 'Anomaly — departure from normal'], d: ['Selisih nilai suatu hari terhadap rata-rata klimatologinya. Positif = di atas normal; negatif = di bawah normal.', 'The difference between a day’s value and its climatological mean. Positive = above normal; negative = below normal.'], e: ['Lapisan Z-Score pada peta.', 'The Z-Score map layer.'] },
    { k: 'window', sym: '7-hari', cat: 'term', n: ['Jendela bergerak 7-hari', '7-day moving window'], d: ['Rata-rata klimatologi dihitung dari ±3 hari di sekitar tanggal target (7 hari total) agar kurva "normal" mulus dan tidak melompat antar tanggal.', 'The climatological mean uses ±3 days around the target date (7 days total) so the "normal" curve is smooth instead of jumping between calendar days.'], e: ['Catatan baseline di section 03.', 'The baseline note in section 03.'] },
    { k: 'coriolis', sym: 'Coriolis', cat: 'term', n: ['Gaya Coriolis', 'Coriolis force'], d: ['Efek rotasi Bumi yang membelokkan angin sehingga pusaran dapat berputar. Sangat lemah di dekat khatulistiwa — alasan siklon jarang lahir di lintang < 10°.', 'The effect of Earth’s rotation that deflects winds so a vortex can spin. Very weak near the equator — why cyclones rarely form below 10° latitude.'], e: ['Tab 1: mengapa Seroja langka.', 'Tab 1: why Seroja was rare.'] },
    { k: 'cyclogen', sym: 'Siklogenesis', cat: 'term', n: ['Siklogenesis — kelahiran siklon', 'Cyclogenesis — cyclone birth'], d: ['Proses bibit tekanan rendah berkembang menjadi siklon tropis yang terorganisasi dengan inti hangat.', 'The process by which a low-pressure seedling develops into an organised, warm-core tropical cyclone.'], e: ['Fase 1: pra-pembentukan & bibit siklon.', 'Phase 1: pre-genesis & seedling.'] },
    { k: 'quasi', sym: 'Kuasi-stasioner', cat: 'term', n: ['Kuasi-stasioner — hampir diam', 'Quasi-stationary — nearly parked'], d: ['Sistem bergerak sangat lambat sehingga bertahan lama di wilayah yang sama; dampak hujan dan angin menumpuk di sana.', 'The system moves so slowly that it lingers over one region; rain and wind impacts pile up there.'], e: ['Fase 2: puncak dampak di NTT.', 'Phase 2: peak impact over NTT.'] },
    { k: 'wake', sym: 'Cold wake', cat: 'term', n: ['Cold wake — jejak dingin laut', 'Cold wake — the storm’s cold trail'], d: ['Pendinginan permukaan laut di belakang jalur siklon: angin kuat mengaduk laut dan mengangkat air dingin dari bawah, meninggalkan "jejak dingin" yang dapat bertahan berhari-hari.', 'Sea-surface cooling behind a cyclone’s path: strong winds mix the ocean and bring cold water up, leaving a cold trail that can persist for days.'], e: ['SST wilayah NTT turun 0,86 °C.', 'NTT-area SST dropped 0.86 °C.'] },
    { k: 'upwell', sym: 'Upwelling', cat: 'term', n: ['Upwelling — naiknya air dingin', 'Upwelling — cold water rising'], d: ['Massa air dingin dari lapisan dalam naik ke permukaan, biasanya didorong angin siklon; menurunkan suhu laut dan memangkas sumber energi badai.', 'Cold deep water rises to the surface, usually driven by cyclonic winds; it cools the sea surface and cuts the storm’s energy supply.'], e: ['Bullet fase 2 tentang cold wake.', 'The phase-2 bullet on the cold wake.'] },
    { k: 'eye', sym: 'Mata siklon', cat: 'term', n: ['Mata siklon (eye)', 'The eye'], d: ['Wilayah relatif tenang di pusat siklon yang dikelilingi dinding angin terkuat; tampak sebagai lubang jernih pada citra satelit.', 'The relatively calm centre of a cyclone, ringed by its strongest winds; appears as a clear hole on satellite imagery.'], e: ['Pijar pusat pada animasi hero.', 'The centre glow in the hero animation.'] },
    { k: 'landfall', sym: 'Landfall', cat: 'term', n: ['Landfall — mendarat', 'Landfall — crossing the coast'], d: ['Saat pusat siklon melintasi pantai ke daratan; suplai uap air laut terputus dan gesekan daratan melemahkan badai.', 'When the cyclone centre crosses from sea onto land; the ocean vapour supply is cut off and land friction weakens the storm.'], e: ['Fase 4: Australia Barat, 11 Apr.', 'Phase 4: Western Australia, 11 Apr.'] },
    { k: 'era5', sym: 'ERA5', cat: 'data', n: ['ERA5 — reanalisis ECMWF', 'ERA5 — ECMWF reanalysis'], d: ['Dataset "rekaman ulang" atmosfer global dari model cuaca ECMWF yang digabung dengan observasi; sumber semua parameter kecuali lintasan siklon.', 'A global atmospheric "replay" dataset from the ECMWF weather model merged with observations; the source of every parameter except the cyclone track.'], e: ['Tabel sumber data di tab 2.', 'The data-source table in tab 2.'] },
    { k: 'bom', sym: 'BoM', cat: 'data', n: ['BoM — Bureau of Meteorology', 'BoM — Bureau of Meteorology'], d: ['Badan meteorologi Australia; menerbitkan best track — lintasan dan intensitas resmi siklon di regionnya, termasuk Seroja.', 'Australia’s weather agency; publishes the best track — official cyclone positions and intensities for its region, including Seroja.'], e: ['Titik lintasan pada peta & telemetri.', 'Track dots on the map & telemetry.'] },
    { k: 'besttrack', sym: 'Best track', cat: 'data', n: ['Best track — lintasan resmi', 'Best track — the official track'], d: ['Rekonstruksi posisi dan intensitas pusat siklon tiap 6 jam setelah kejadian, memakai seluruh data yang tersedia; lebih akurat daripada peringatan real-time.', 'A post-event reconstruction of the cyclone centre’s position and intensity every 6 hours using all available data; more accurate than real-time warnings.'], e: ['40 titik lintasan progresif pada peta.', 'The 40 progressive track dots on the map.'] },
    { k: 'enso', sym: 'ENSO', cat: 'data', n: ['ENSO — El Niño / La Niña', 'ENSO — El Niño / La Niña'], d: ['Mode iklim tahunan Pasifik yang menggeser suhu laut dan pola hujan global. Filter ENSO (opsional, non-aktif di sini) membuang tahun-tahun itu agar baseline netral.', 'A yearly Pacific climate mode that shifts sea temperatures and global rainfall. The ENSO filter (optional, inactive here) drops those years so the baseline stays neutral.'], e: ['Strip "FILTER ENSO NON-AKTIF".', 'The "ENSO FILTER INACTIVE" strip.'] },
    { k: 'sf', sym: 'Storm-following', cat: 'data', n: ['Storm-following — mengikuti badai', 'Storm-following — riding with the storm'], d: ['Rata-rata parameter dihitung dalam lingkaran yang bergerak bersama pusat siklon tiap hari — mengukur kondisi "di dalam badai".', 'Parameters are averaged inside a circle that moves with the cyclone centre each day — measuring conditions "inside the storm".'], e: ['Segmen mode sampling di peta & deret waktu.', 'The sampling-mode segment on map & series.'] },
    { k: 'nttbox', sym: 'Fixed NTT', cat: 'data', n: ['Fixed box NTT — kotak tetap', 'Fixed NTT box — a fixed window'], d: ['Rata-rata parameter dalam kotak tetap 118–126°BT, 8–13°LS (wilayah NTT) — mengukur "dampak di wilayah", terlepas dari posisi badai.', 'Parameters averaged over the fixed box 118–126°E, 8–13°S (the NTT region) — measuring "impact on the region", regardless of where the storm is.'], e: ['Segmen mode sampling di peta & deret waktu.', 'The sampling-mode segment on map & series.'] },
    { k: 'ntt', sym: 'NTT', cat: 'data', n: ['NTT — Nusa Tenggara Timur', 'NTT — East Nusa Tenggara'], d: ['Provinsi Indonesia (Flores, Sumba, Timor bagian barat, Rote, Sabu) yang terdampak paling berat oleh Seroja pada awal April 2021.', 'The Indonesian province (Flores, Sumba, western Timor, Rote, Sabu) hardest hit by Seroja in early April 2021.'], e: ['Kotak kajian 8°×5° di tab 1.', 'The 8°×5° study box in tab 1.'] },
    { k: 'utc', sym: '00 UTC', cat: 'data', n: ['00:00 UTC — waktu acuan', '00:00 UTC — reference time'], d: ['Semua nilai harian diambil pada jam 00:00 UTC (≈ 07:00 WIB / 08:00 WITA) agar konsisten antar sumber data.', 'All daily values are taken at 00:00 UTC (≈ 07:00 WIB / 08:00 WITA) so sources stay consistent.'], e: ['Kolom resolusi temporal di tab 2.', 'The temporal-resolution column in tab 2.'] }
  ];
  const byK = {}; E.forEach(e => { byK[e.k] = e; });
  let cat = 'all', q = '', isOpen = false, lastFocus = null;

  const root = document.createElement('div');
  root.id = 'gloss-root';
  root.innerHTML =
    '<div class="gloss-scrim" id="gloss-scrim"></div>' +
    '<aside class="gloss-drawer" role="dialog" aria-modal="true" aria-labelledby="gloss-title">' +
    '<header class="gloss-head"><div><h2 id="gloss-title" data-i18n="gloss.title">Glosarium Awam</h2>' +
    '<p class="gloss-sub" data-i18n="gloss.sub"></p></div>' +
    '<button class="btn-close" id="gloss-close" data-i18n-title="gloss.close" aria-label="Tutup">×</button></header>' +
    '<div class="gloss-tools"><input id="gloss-q" type="search" data-i18n-ph="gloss.ph" placeholder="Cari simbol / istilah…"/>' +
    '<div class="gloss-cats" id="gloss-cats">' +
    '<button class="active" data-cat="all" data-i18n="gloss.all">Semua</button>' +
    '<button data-cat="sym" data-i18n="gloss.sym">Simbol &amp; Satuan</button>' +
    '<button data-cat="term" data-i18n="gloss.term">Istilah</button>' +
    '<button data-cat="data" data-i18n="gloss.data">Data &amp; Metode</button></div></div>' +
    '<div class="gloss-list" id="gloss-list"></div>' +
    '<footer class="gloss-foot" data-i18n="gloss.foot"></footer></aside>';
  document.body.appendChild(root);
  const list = root.querySelector('#gloss-list'), qInput = root.querySelector('#gloss-q');

  const L = () => (I18N.lang === 'en' ? 1 : 0);
  function render() {
    const l = L(), qq = q.trim().toLowerCase();
    const items = E.filter(e => (cat === 'all' || e.cat === cat) &&
      (!qq || (e.sym + ' ' + e.n[l] + ' ' + e.d[l]).toLowerCase().includes(qq)));
    list.innerHTML = items.length ? items.map(e =>
      '<article class="gloss-item" id="gi-' + e.k + '">' +
      '<span class="gi-sym mono cat-' + e.cat + '">' + e.sym + '</span>' +
      '<div class="gi-body"><h3>' + e.n[l] + '</h3><p>' + e.d[l] + '</p>' +
      (e.e ? '<p class="gi-eg"><b>' + I18N.t('gloss.eg') + '</b> ' + e.e[l] + '</p>' : '') +
      '</div></article>').join('')
      : '<p class="gloss-empty">' + I18N.t('gloss.empty') + '</p>';
  }
  function syncCats() { root.querySelectorAll('#gloss-cats button').forEach(b => b.classList.toggle('active', b.dataset.cat === cat)); }
  function titles() {
    const l = L();
    document.querySelectorAll('[data-gloss]').forEach(el => {
      const e = byK[el.getAttribute('data-gloss')];
      if (e) el.title = e.n[l] + ' — ' + e.d[l];
    });
  }
  function openG(key) {
    if (!isOpen) { lastFocus = document.activeElement; isOpen = true; }
    root.classList.add('open'); document.body.classList.add('gloss-lock');
    if (key && byK[key]) {
      q = ''; qInput.value = ''; cat = 'all'; syncCats(); render();
      const it = root.querySelector('#gi-' + key);
      if (it) {
        it.classList.add('flash');
        it.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setTimeout(() => it.classList.remove('flash'), 1900);
      }
    } else render();
    setTimeout(() => qInput.focus(), 260);
  }
  function closeG() {
    isOpen = false;
    root.classList.remove('open'); document.body.classList.remove('gloss-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  root.querySelector('#gloss-scrim').addEventListener('click', closeG);
  root.querySelector('#gloss-close').addEventListener('click', closeG);
  qInput.addEventListener('input', () => { q = qInput.value; render(); });
  root.querySelector('#gloss-cats').addEventListener('click', e => {
    const b = e.target.closest('button[data-cat]'); if (!b) return;
    cat = b.dataset.cat; syncCats(); render();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen && !document.querySelector('#export-modal').classList.contains('open')) closeG(); });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-gloss]');
    if (g) { e.preventDefault(); e.stopPropagation(); openG(g.getAttribute('data-gloss')); }
  }, true);
  document.addEventListener('pointerover', e => {
    const g = e.target.closest('[data-gloss]');
    if (g && !g.title) { const en = byK[g.getAttribute('data-gloss')]; if (en) g.title = en.n[L()] + ' — ' + en.d[L()]; }
  });
  document.addEventListener('langchange', () => { render(); setTimeout(titles, 0); });
  ['#btn-gloss', '#btn-gloss-hint'].forEach(sel => {
    const b = document.querySelector(sel);
    if (b) b.addEventListener('click', () => openG());
  });

  render(); titles();
  window.Glossary = { open: openG, close: closeG };
})();