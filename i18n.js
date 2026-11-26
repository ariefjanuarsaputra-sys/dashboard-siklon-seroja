/* ═══ SEROJA — kamus dwibahasa ID / EN + template naratif ═══ */
window.I18N = (() => {
  const dict = {
    id: {
      'nav.summary': 'Ringkasan', 'nav.method': 'Metode', 'nav.map': 'Peta', 'nav.series': 'Deret Waktu', 'nav.concl': 'Kesimpulan',
      'nav.export': 'Export Peta', 'nav.menu': 'Menu',
      'hero.eyebrow': 'Departemen Geofisika dan Meteorologi · IPB University',
      'hero.title.a': 'Siklon Tropis ', 'hero.title.b': 'Seroja',
      'hero.sub': 'Kelahiran, puncak, dan disipasi siklon paling berdampak di NTT — melalui klimatologi ERA5 1991–2020 dan lintasan BoM, 25 Maret – 13 April 2021.',
      'hero.cta': 'Eksplorasi Peta', 'hero.replay': '↻ Putar Ulang Animasi', 'hero.hud': 'SIMULASI LINTASAN BOM', 'hero.wind': 'ANGIN',
      'kpi.pres': 'Tekanan Minimum (hPa)', 'kpi.wind': 'Angin Puncak (m/s)', 'kpi.days': 'Durasi Analisis (hari)', 'kpi.z': 'Anomali MSLP Puncak (σ)',
      's01.tag': '01 · Pendahuluan & Metodologi', 's01.h': 'Konteks Kajian & Kerangka Analisis',
      's01.p': 'Tiga tab ringkas: mengapa Seroja langka, data dan parameter fisis yang dipakai, serta metode statistik dan alur pengolahannya.',
      'tab.1': 'Latar Belakang & Tujuan', 'tab.2': 'Data & Parameter Fisis', 'tab.3': 'Metode Statistik & Alur',
      't1.h1': 'Mengapa Seroja langka',
      't1.p1': 'Siklon Tropis Seroja (akhir Maret – pertengahan April 2021) adalah fenomena langka yang melanda Nusa Tenggara Timur (NTT) dan perairan sekitarnya. Secara klimatologis, siklogenesis di lintang sangat rendah (&lt; 10°LS) jarang terjadi karena gaya Coriolis (<span class="frm">f = 2Ω sin φ</span>) terlalu lemah untuk memicu rotasi awal pusaran. Namun kombinasi laut yang sangat hangat dan dinamika sinoptik awal April 2021 memungkinkan bibit tekanan rendah (<i>Tropical Low</i>) di Laut Timor–Sawu berkembang menjadi siklon tropis aktif.',
      't1.p2': 'Selama fase kuasi-stasioner di perairan NTT, Seroja memicu hujan lebat berkepanjangan, angin kencang, dan gelombang tinggi yang berdampak luas di daratan maupun pesisir. Sistem lalu bergerak ke barat daya menuju Samudra Hindia, menguat, berbelok tenggara melintasi Australia Barat, dan meluruh sepenuhnya pada <b>13 April 2021</b>.',
      't1.h2': 'Tujuan kajian',
      't1.p3': 'Menganalisis evolusi harian atmosfer–laut selama siklus hidup lengkap Seroja, <b>25 Maret – 13 April 2021</b> (00:00 UTC): dari pra-pembentukan, intensifikasi dan dampak puncak di NTT, pergerakan ke Samudra Hindia, hingga peluruhan akhir — terhadap baseline klimatologi 1991–2020.',
      't1.box.h': 'Wilayah Kajian', 't1.box.ntt': 'Kotak NTT', 't1.box.reg': 'Konteks Regional',
      't1.box.params': '5 Parameter Kunci Siklogenesis', 't1.box.base': 'Baseline klimatologi', 't1.box.base.v': '1991–2020 · jendela 7-hari',
      't2.table.h': 'Sumber & spesifikasi data',
      'th.type': 'Jenis Data', 'th.src': 'Sumber', 'th.sres': 'Res. Spasial', 'th.tres': 'Res. Temporal', 'th.cover': 'Cakupan Waktu', 'th.use': 'Kegunaan',
      'r1.type': 'ERA5 — klimatologi', 'r1.src': 'ECMWF / Copernicus CDS', 'r1.sres': '0,25° → grid 0,5°', 'r1.tres': 'Harian 00 UTC', 'r1.cover': 'Mar–Apr, 1991–2020', 'r1.use': 'Normal μ & σ klimatologi (jendela 7-hari)',
      'r2.type': 'ERA5 — kejadian Seroja', 'r2.src': 'ECMWF / Copernicus CDS', 'r2.sres': '0,25° → grid 0,5°', 'r2.tres': 'Harian 00 UTC', 'r2.cover': '25 Mar – 13 Apr 2021', 'r2.use': 'Kondisi sinoptik aktual siklus hidup',
      'r3.type': 'Best track siklon', 'r3.src': 'BoM Australia', 'r3.sres': 'Titik pusat (φ, λ)', 'r3.tres': '6-jaman', 'r3.cover': '25 Mar – 13 Apr 2021', 'r3.use': 'Lintasan progresif & posisi pusat 00 UTC',
      't2.params.h': 'Lima parameter fisis & ambang batasnya',
      'p.sst.h': 'SST — Suhu Permukaan Laut', 'p.sst.b': 'Energi termal penyuplai fluks bahang laten & sensibel. Ambang klasik siklogenesis: <span class="frm">SST ≥ 26,5 °C</span>.',
      'p.mslp.h': 'MSLP — Tekanan Permukaan Laut', 'p.mslp.b': 'Pendalaman tekanan rendah memperkuat gradien tekanan horizontal & konvergensi angin permukaan.',
      'p.shear.h': 'VWS₂₀₀₋₈₅₀ — Geser Angin Vertikal', 'p.shear.b': 'Geser rendah <span class="frm">&lt; 10 m/s</span> menjaga struktur inti hangat tetap tegak.',
      'p.vort.h': 'ζ₈₅₀ — Vortisitas Relatif', 'p.vort.b': 'Di Belahan Bumi Selatan, rotasi siklonik (searah jarum jam) = <span class="frm">ζ₈₅₀ negatif kuat</span>.',
      'p.rh.h': 'RH₇₀₀ — Kelembapan Relatif', 'p.rh.b': 'Kolom troposfer tengah yang lembap mencegah pelemahan akibat intrusi udara kering.',
      't3.steps.h': 'Alur pengolahan data — 5 langkah',
      'st1.h': 'Akuisisi', 'st1.b': 'ERA5 klimatologi & kejadian · Best track BoM (IDCKMSTM0S)',
      'st2.h': 'Pra-pemrosesan', 'st2.b': 'Standardisasi koordinat · clipping RH 0–100% · ekstraksi pusat 00 UTC',
      'st3.h': 'Statistik klimatologi', 'st3.b': 'μ & σ jendela 7-hari · Z-score harian tiap titik grid',
      'st4.h': 'Deret waktu', 'st4.b': 'Subsetting kotak NTT & storm-following · bobot cos(φ)',
      'st5.h': 'Visualisasi', 'st5.b': 'Peta 20 hari × 3 lapisan · deret 5 variabel · export skripsi',
      't3.f.h': 'Rumus inti',
      'f.c.h': 'Klimatologi harian', 'f.c.note': 'Komposit seluruh tahun 1991–2020, jendela bergerak 7-hari berpusat — baseline identik untuk peta, deret waktu, Z-score, dan kesimpulan.',
      'f.z.h': 'Anomali terstandarisasi', 'f.z.note': '<span class="frm">|Z| &gt; 2</span> menandai penyimpangan ekstrem. Ambang ±2σ dapat ditampilkan opsional pada grafik anomali.',
      'f.w.h': 'Rata-rata tertimbang luas', 'f.w.note': 'Bobot kosinus lintang mengoreksi konvergensi meridian pada kotak NTT (118–126°BT, 8–13°LS).',
      's02.tag': '02 · Spasial', 's02.h': 'Peta Dinamika Atmosfer',
      's02.p': 'Lima parameter ERA5 pada tiga lapisan analisis. Titik lintasan BoM tersingkap mengikuti tanggal — klik sebuah titik untuk melompat ke hari tersebut.',
      'ctrl.param': 'Parameter', 'ctrl.layer': 'Lapisan Analisis', 'ctrl.sampling': 'Mode Sampling', 'ctrl.viewopts': 'Opsi Tampilan',
      'layer.aktual': 'Aktual', 'layer.klim': 'Klimatologi', 'layer.z': 'Z-Score',
      'render.smooth': 'Halus', 'render.contour': 'Kontur', 'render.grid': 'Piksel',
      'chk.track': 'Lintasan', 'chk.area': 'Area sampling',
      'seg.sf': 'Storm-Following (R = 0,5°)', 'seg.ntt': 'Fixed Box NTT',
      'tip.sst': 'Suhu permukaan laut — suplai energi siklogenesis (ambang ≥ 26,5 °C).',
      'tip.mslp': 'Tekanan permukaan laut — pendalaman inti tekanan rendah.',
      'tip.vort': 'Vortisitas relatif 850 hPa — rotasi siklonik BBS bernilai negatif.',
      'tip.shear': 'Geser angin vertikal 200–850 hPa — perusak struktur inti hangat.',
      'tip.rh': 'Kelembapan relatif 700 hPa — penjaga kolom konveksi tetap lembap.',
      'telem.h': 'Telemetri Harian', 'telem.date': 'Tanggal', 'telem.pos': 'Koordinat Pusat', 'telem.bom': 'Intensitas BoM', 'telem.param': 'Parameter Aktif',
      'telem.masked': 'Daratan (masked)', 'telem.maskedsub': 'pusat di atas daratan', 'telem.sea': 'Laut', 'telem.klim': 'Klim',
      'tl.play': 'Putar', 'tl.pause': 'Jeda', 'tl.prev': 'Hari sebelumnya', 'tl.next': 'Hari berikutnya', 'tl.speed': 'Kecepatan',
      'load.map': 'Memuat dataset ERA5 & BoM', 'load.charts': 'Menyiapkan grafik deret waktu', 'load.retry': 'Muat Ulang',
      'load.fail': 'Gagal memuat dataset', 'load.hint': 'Jalankan lewat server lokal, mis. python -m http.server.',
      'note.smooth': 'INTERPOLASI BILINEAR 4× · PANTAI MULUS', 'note.contour': 'KONTUR 22 LEVEL · INTERPOLASI 4×', 'note.grid': 'GRID ASLI 0,5° (PIKSEL)',
      'lg.sf': 'Storm-Following ±0,5°', 'lg.ntt': 'Fixed NTT', 'tip.jump': 'klik → lompat ke tanggal',
      's03.tag': '03 · Temporal', 's03.h': 'Deret Waktu & Anomali',
      's03.p': 'Aktual 2021 vs klimatologi 1991–2020 (jendela bergerak 7-hari) dan anomali Z-score kelima variabel, 25 Maret – 13 April. Klik grafik untuk melompat ke tanggal tersebut.',
      'ts.thr': 'Tampilkan ambang ±2σ', 'ts.csv': 'Export CSV',
      'chart1.h': 'Data Mentah — Lima Variabel', 'chart1.p': 'Aktual 2021 (garis penuh) vs klimatologi 1991–2020 (titik-titik). Lima panel bersumbu-x bersama.',
      'chart1.chip': '25 MAR – 13 APR · 20 HARI',
      'chart2.h': 'Anomali Z-Score — Lima Variabel', 'chart2.p': 'Kelima variabel dalam satu sumbu σ dengan label langsung di ujung garis; garis nol = klimatologi.',
      'chart2.chip.off': 'TANPA AMBANG σ', 'chart2.chip.on': 'AMBANG ±2σ AKTIF',
      'var.sst': 'SST — Suhu Permukaan Laut', 'var.mslp': 'MSLP — Tekanan Permukaan Laut', 'var.vort': 'Vortisitas Relatif 850 hPa',
      'var.shear': 'Geser Angin Vertikal 200–850 hPa', 'var.rh': 'Kelembapan Relatif 700 hPa',
      'enso.on': 'FILTER ENSO AKTIF', 'enso.off': 'FILTER ENSO NON-AKTIF', 'enso.used': 'tahun dipakai', 'enso.drop': 'tahun dibuang',
      'enso.note.off': 'Pipeline memakai komposit seluruh tahun 1991–2020 berjendela bergerak 7-hari — baseline identik untuk peta, deret waktu, Z-score, dan kesimpulan.',
      'enso.note.on': 'Komposit ENSO-netral (|ONI| &lt; 0,5 °C): tahun El Niño / La Niña dibuang agar baseline harian tidak bias ENSO.',
      's04.tag': '04 · Kronologi', 's04.h': 'Empat Fase Evolusi Seroja',
      's04.p': 'Berdasarkan lintasan resmi BoM dan dinamika lima parameter. Setiap angka dihitung langsung dari dataset dashboard — klik fase untuk membuka peta pada hari pertamanya.',
      'phase.cta': 'Lihat di Peta →', 'phase.num': 'FASE',
      'phase.0.t': 'Pra-Pembentukan & Bibit Siklon (Tropical Low)', 'phase.0.s': 'Bibit / Tropical Low',
      'phase.1.t': 'Penguatan Awal & Puncak Dampak di Wilayah NTT', 'phase.1.s': 'Puncak Dampak NTT',
      'phase.2.t': 'Pergerakan ke Barat Daya di Samudra Hindia', 'phase.2.s': 'Samudra Hindia',
      'phase.3.t': 'Puncak Intensitas Lepas Pantai & Peluruhan Akhir', 'phase.3.s': 'Landfall & Disipasi',
      's05.tag': '05 · Sintesis', 's05.h': 'Kesimpulan & Referensi',
      's05.p': 'Tiga temuan utama — seluruh angka dihitung langsung dari dataset dashboard agar konsisten dengan grafik interaktif.',
      'c1a': 'Siklon Tropis Seroja (25 Maret – 13 April 2021) berkembang dari bibit tekanan rendah di perairan Laut Timor–Sawu akibat dukungan suhu permukaan laut yang sangat hangat (',
      'c1b': '), melemahnya geser angin vertikal di inti (', 'c1c': '), serta melimpahnya kelembapan troposfer tengah (', 'c1d': ').',
      'c2a': 'Dampak sinoptik paling ekstrem di kotak kajian Wilayah NTT (118–126°BT, 8–13°LS) terjadi pada <b>04–05 April 2021</b>: MSLP inti ',
      'c2b': ' dan vortisitas siklonik lapisan bawah ', 'c2c': ' dengan anomali Z &lt; −3σ, diikuti pendinginan permukaan laut (<i>cold wake</i>) regional hingga ', 'c2d': '.',
      'c3a': 'Setelah bergerak ke barat daya menuju Samudra Hindia (06–10 April) dan mendarat di Australia Barat (11 April), peningkatan tajam geser angin vertikal (',
      'c3b': '), intrusi udara kering (', 'c3c': '), dan gesekan daratan meluruhkan sistem hingga berakhir sepenuhnya pada <b>13 April 2021</b>.',
      'refs.h': 'Referensi',
      'ref.1': 'Bureau of Meteorology (BoM). (2021). <i>Australian Tropical Cyclone Best Track Database (IDCKMSTM0S.csv — Tropical Cyclone Seroja)</i>. Australian Government Bureau of Meteorology. <a href="http://www.bom.gov.au/cyclone/history/tracks/" target="_blank" rel="noopener">bom.gov.au/cyclone/history/tracks ↗</a>',
      'ref.2': 'Hersbach, H., et al. (2020). The ERA5 global reanalysis. <i>Quarterly Journal of the Royal Meteorological Society</i>, 146(730), 1999–2049. <a href="https://doi.org/10.1002/qj.3803" target="_blank" rel="noopener">doi:10.1002/qj.3803 ↗</a>',
      'ref.3': 'Latos, B., et al. (2023). The role of equatorial waves in the genesis of Tropical Cyclone Seroja (2021). <i>Communications Earth &amp; Environment</i>, 4, 214. <a href="https://doi.org/10.1038/s43247-023-00877-2" target="_blank" rel="noopener">doi:10.1038/s43247-023-00877-2 ↗</a>',
      'foot.desc': 'Klimatologi Tropika.<br/>Departemen Geofisika dan Meteorologi, FMIPA — Institut Pertanian Bogor, 2026.',
      'foot.src': 'Sumber data', 'foot.srcbody': 'ECMWF ERA5 Reanalysis (1991–2021)<br/>BoM Australia Best Track (IDCKMSTM0S)<br/>Klimatologi 1991–2020 · jendela bergerak 7-hari',
      'modal.h': 'Export Layout Peta Standar Skripsi IPB', 'modal.kel': 'Kelompok', 'modal.mk': 'Mata Kuliah',
      'modal.kelph': 'Contoh: 13', 'modal.mkph': 'Contoh: Analisis Spasial Kebumian',
      'modal.saved': 'Tersimpan otomatis di perangkat', 'modal.note': 'Kaidah kartografis Departemen Geofisika dan Meteorologi, IPB University',
      'modal.dl': 'Unduh PNG Resolusi Tinggi', 'modal.close': 'Tutup',
      'ax.lon': 'BT', 'ax.lat': 'LS', 'phase.word': 'Fase'
    },
    en: {
      'nav.summary': 'Overview', 'nav.method': 'Methods', 'nav.map': 'Map', 'nav.series': 'Time Series', 'nav.concl': 'Conclusions',
      'nav.export': 'Export Map', 'nav.menu': 'Menu',
      'hero.eyebrow': 'Department of Geophysics and Meteorology · IPB University',
      'hero.title.a': 'Tropical Cyclone ', 'hero.title.b': 'Seroja',
      'hero.sub': 'Birth, peak, and decay of the most impactful cyclone over NTT — through ERA5 1991–2020 climatology and the BoM track, 25 March – 13 April 2021.',
      'hero.cta': 'Explore the Map', 'hero.replay': '↻ Replay Animation', 'hero.hud': 'BOM TRACK SIMULATION', 'hero.wind': 'WIND',
      'kpi.pres': 'Minimum Pressure (hPa)', 'kpi.wind': 'Peak Wind (m/s)', 'kpi.days': 'Analysis Duration (days)', 'kpi.z': 'Peak MSLP Anomaly (σ)',
      's01.tag': '01 · Introduction & Methods', 's01.h': 'Study Context & Analysis Framework',
      's01.p': 'Three compact tabs: why Seroja was rare, the data and physical parameters used, and the statistical methods and processing workflow.',
      'tab.1': 'Background & Objectives', 'tab.2': 'Data & Physical Parameters', 'tab.3': 'Statistical Methods & Workflow',
      't1.h1': 'Why Seroja was rare',
      't1.p1': 'Tropical Cyclone Seroja (late March – mid-April 2021) was a rare event striking East Nusa Tenggara (NTT) and surrounding seas. Climatologically, cyclogenesis at very low latitudes (&lt; 10°S) seldom occurs because the Coriolis force (<span class="frm">f = 2Ω sin φ</span>) is too weak to spin up an initial vortex. Yet warm seas combined with early-April 2021 synoptic dynamics allowed a <i>Tropical Low</i> in the Timor–Savu Sea to develop into an active tropical cyclone.',
      't1.p2': 'During its quasi-stationary phase over NTT waters, Seroja drove prolonged torrential rain, damaging winds, and high waves across land and coast. The system then moved southwest into the Indian Ocean, intensified, recurved southeast across Western Australia, and fully dissipated on <b>13 April 2021</b>.',
      't1.h2': 'Study objective',
      't1.p3': 'To analyse the daily atmosphere–ocean evolution across Seroja’s complete life cycle, <b>25 March – 13 April 2021</b> (00:00 UTC): pre-genesis, intensification and peak impact over NTT, the Indian-Ocean transit, and final decay — against the 1991–2020 climatological baseline.',
      't1.box.h': 'Study Domain', 't1.box.ntt': 'NTT Box', 't1.box.reg': 'Regional Context',
      't1.box.params': '5 Key Cyclogenesis Parameters', 't1.box.base': 'Climatological baseline', 't1.box.base.v': '1991–2020 · 7-day window',
      't2.table.h': 'Data sources & specifications',
      'th.type': 'Data Type', 'th.src': 'Source', 'th.sres': 'Spatial Res.', 'th.tres': 'Temporal Res.', 'th.cover': 'Time Coverage', 'th.use': 'Purpose',
      'r1.type': 'ERA5 — climatology', 'r1.src': 'ECMWF / Copernicus CDS', 'r1.sres': '0.25° → 0.5° grid', 'r1.tres': 'Daily 00 UTC', 'r1.cover': 'Mar–Apr, 1991–2020', 'r1.use': 'Climatological μ & σ normals (7-day window)',
      'r2.type': 'ERA5 — Seroja event', 'r2.src': 'ECMWF / Copernicus CDS', 'r2.sres': '0.25° → 0.5° grid', 'r2.tres': 'Daily 00 UTC', 'r2.cover': '25 Mar – 13 Apr 2021', 'r2.use': 'Actual synoptic conditions along the life cycle',
      'r3.type': 'Cyclone best track', 'r3.src': 'BoM Australia', 'r3.sres': 'Center points (φ, λ)', 'r3.tres': '6-hourly', 'r3.cover': '25 Mar – 13 Apr 2021', 'r3.use': 'Progressive track & 00 UTC center position',
      't2.params.h': 'Five physical parameters & their thresholds',
      'p.sst.h': 'SST — Sea Surface Temperature', 'p.sst.b': 'Thermal energy feeding latent & sensible heat fluxes. Classic cyclogenesis threshold: <span class="frm">SST ≥ 26.5 °C</span>.',
      'p.mslp.h': 'MSLP — Mean Sea Level Pressure', 'p.mslp.b': 'Deepening low pressure strengthens the horizontal pressure gradient & surface wind convergence.',
      'p.shear.h': 'VWS₂₀₀₋₈₅₀ — Vertical Wind Shear', 'p.shear.b': 'Low shear <span class="frm">&lt; 10 m/s</span> keeps the warm-core structure vertically aligned.',
      'p.vort.h': 'ζ₈₅₀ — Relative Vorticity', 'p.vort.b': 'In the Southern Hemisphere, cyclonic (clockwise) rotation = <span class="frm">strongly negative ζ₈₅₀</span>.',
      'p.rh.h': 'RH₇₀₀ — Relative Humidity', 'p.rh.b': 'A moist mid-troposphere prevents weakening by dry-air intrusion.',
      't3.steps.h': 'Data processing workflow — 5 steps',
      'st1.h': 'Acquisition', 'st1.b': 'ERA5 climatology & event · BoM best track (IDCKMSTM0S)',
      'st2.h': 'Pre-processing', 'st2.b': 'Coordinate standardisation · RH clipping 0–100% · 00 UTC center extraction',
      'st3.h': 'Climatology statistics', 'st3.b': '7-day window μ & σ · daily Z-score at every grid point',
      'st4.h': 'Time series', 'st4.b': 'NTT & storm-following box subsetting · cos(φ) weighting',
      'st5.h': 'Visualisation', 'st5.b': '20-day × 3-layer maps · 5-variable series · thesis export',
      't3.f.h': 'Core formulas',
      'f.c.h': 'Daily climatology', 'f.c.note': 'All-years 1991–2020 composite with a centered 7-day moving window — one identical baseline for map, time series, Z-score, and conclusions.',
      'f.z.h': 'Standardised anomaly', 'f.z.note': '<span class="frm">|Z| &gt; 2</span> flags extreme departures. The ±2σ threshold can be toggled on the anomaly chart.',
      'f.w.h': 'Area-weighted mean', 'f.w.note': 'Cosine-of-latitude weights correct meridian convergence over the NTT box (118–126°E, 8–13°S).',
      's02.tag': '02 · Spatial', 's02.h': 'Atmospheric Dynamics Map',
      's02.p': 'Five ERA5 parameters across three analysis layers. BoM track dots reveal progressively with the selected date — click a dot to jump to that day.',
      'ctrl.param': 'Parameter', 'ctrl.layer': 'Analysis Layer', 'ctrl.sampling': 'Sampling Mode', 'ctrl.viewopts': 'Display Options',
      'layer.aktual': 'Actual', 'layer.klim': 'Climatology', 'layer.z': 'Z-Score',
      'render.smooth': 'Smooth', 'render.contour': 'Contour', 'render.grid': 'Pixel',
      'chk.track': 'Track', 'chk.area': 'Sampling area',
      'seg.sf': 'Storm-Following (R = 0.5°)', 'seg.ntt': 'Fixed NTT Box',
      'tip.sst': 'Sea surface temperature — cyclogenesis energy supply (threshold ≥ 26.5 °C).',
      'tip.mslp': 'Mean sea level pressure — deepening of the low-pressure core.',
      'tip.vort': '850 hPa relative vorticity — SH cyclonic rotation is negative.',
      'tip.shear': '200–850 hPa vertical wind shear — disrupts the warm-core structure.',
      'tip.rh': '700 hPa relative humidity — keeps the convective column moist.',
      'telem.h': 'Daily Telemetry', 'telem.date': 'Date', 'telem.pos': 'Center Coordinates', 'telem.bom': 'BoM Intensity', 'telem.param': 'Active Parameter',
      'telem.masked': 'Land (masked)', 'telem.maskedsub': 'center over land', 'telem.sea': 'Sea', 'telem.klim': 'Clim',
      'tl.play': 'Play', 'tl.pause': 'Pause', 'tl.prev': 'Previous day', 'tl.next': 'Next day', 'tl.speed': 'Speed',
      'load.map': 'Loading ERA5 & BoM dataset', 'load.charts': 'Preparing time-series charts', 'load.retry': 'Retry',
      'load.fail': 'Failed to load dataset', 'load.hint': 'Serve via a local server, e.g. python -m http.server.',
      'note.smooth': '4× BILINEAR INTERPOLATION · SMOOTH COAST', 'note.contour': '22-LEVEL CONTOURS · 4× INTERPOLATION', 'note.grid': 'NATIVE 0.5° GRID (PIXEL)',
      'lg.sf': 'Storm-Following ±0.5°', 'lg.ntt': 'Fixed NTT', 'tip.jump': 'click → jump to date',
      's03.tag': '03 · Temporal', 's03.h': 'Time Series & Anomalies',
      's03.p': 'Actual 2021 vs 1991–2020 climatology (7-day moving window) and Z-score anomalies for all five variables, 25 March – 13 April. Click a chart to jump to that date.',
      'ts.thr': 'Show ±2σ threshold', 'ts.csv': 'Export CSV',
      'chart1.h': 'Raw Data — Five Variables', 'chart1.p': 'Actual 2021 (solid) vs 1991–2020 climatology (dotted). Five panels sharing one x-axis.',
      'chart1.chip': '25 MAR – 13 APR · 20 DAYS',
      'chart2.h': 'Z-Score Anomalies — Five Variables', 'chart2.p': 'All five variables on one σ axis with direct end-of-line labels; the zero line is climatology.',
      'chart2.chip.off': 'NO σ THRESHOLD', 'chart2.chip.on': '±2σ THRESHOLD ON',
      'var.sst': 'SST — Sea Surface Temperature', 'var.mslp': 'MSLP — Mean Sea Level Pressure', 'var.vort': '850 hPa Relative Vorticity',
      'var.shear': '200–850 hPa Vertical Wind Shear', 'var.rh': '700 hPa Relative Humidity',
      'enso.on': 'ENSO FILTER ACTIVE', 'enso.off': 'ENSO FILTER INACTIVE', 'enso.used': 'years used', 'enso.drop': 'years dropped',
      'enso.note.off': 'The pipeline uses the all-years 1991–2020 composite with a 7-day moving window — one identical baseline for map, time series, Z-score, and conclusions.',
      'enso.note.on': 'ENSO-neutral composite (|ONI| &lt; 0.5 °C): El Niño / La Niña years are dropped so the daily baseline is not ENSO-biased.',
      's04.tag': '04 · Chronology', 's04.h': 'Four Phases of Seroja’s Evolution',
      's04.p': 'Based on the official BoM track and five-parameter dynamics. Every figure is computed live from this dashboard’s dataset — click a phase to open the map on its first day.',
      'phase.cta': 'View on Map →', 'phase.num': 'PHASE',
      'phase.0.t': 'Pre-Genesis & Tropical Low Seedling', 'phase.0.s': 'Seedling / Tropical Low',
      'phase.1.t': 'Early Intensification & Peak Impact over NTT', 'phase.1.s': 'Peak NTT Impact',
      'phase.2.t': 'Southwest Transit over the Indian Ocean', 'phase.2.s': 'Indian Ocean',
      'phase.3.t': 'Offshore Peak Intensity & Final Decay', 'phase.3.s': 'Landfall & Dissipation',
      's05.tag': '05 · Synthesis', 's05.h': 'Conclusions & References',
      's05.p': 'Three key findings — every figure is computed live from the dashboard dataset, consistent with the interactive charts.',
      'c1a': 'Tropical Cyclone Seroja (25 March – 13 April 2021) grew from a low-pressure seedling over the Timor–Savu Sea, supported by very warm sea surfaces (',
      'c1b': '), relaxed vertical wind shear in the core (', 'c1c': '), and abundant mid-tropospheric moisture (', 'c1d': ').',
      'c2a': 'The most extreme synoptic impact over the NTT study box (118–126°E, 8–13°S) occurred on <b>04–05 April 2021</b>: core MSLP ',
      'c2b': ' and low-level cyclonic vorticity ', 'c2c': ' with Z &lt; −3σ anomalies, followed by a regional sea-surface <i>cold wake</i> of up to ', 'c2d': '.',
      'c3a': 'After tracking southwest into the Indian Ocean (06–10 April) and making landfall in Western Australia (11 April), a sharp rise in vertical wind shear (',
      'c3b': '), dry-air intrusion (', 'c3c': '), and land friction dissipated the system, which fully ended on <b>13 April 2021</b>.',
      'refs.h': 'References',
      'ref.1': 'Bureau of Meteorology (BoM). (2021). <i>Australian Tropical Cyclone Best Track Database (IDCKMSTM0S.csv — Tropical Cyclone Seroja)</i>. Australian Government Bureau of Meteorology. <a href="http://www.bom.gov.au/cyclone/history/tracks/" target="_blank" rel="noopener">bom.gov.au/cyclone/history/tracks ↗</a>',
      'ref.2': 'Hersbach, H., et al. (2020). The ERA5 global reanalysis. <i>Quarterly Journal of the Royal Meteorological Society</i>, 146(730), 1999–2049. <a href="https://doi.org/10.1002/qj.3803" target="_blank" rel="noopener">doi:10.1002/qj.3803 ↗</a>',
      'ref.3': 'Latos, B., et al. (2023). The role of equatorial waves in the genesis of Tropical Cyclone Seroja (2021). <i>Communications Earth &amp; Environment</i>, 4, 214. <a href="https://doi.org/10.1038/s43247-023-00877-2" target="_blank" rel="noopener">doi:10.1038/s43247-023-00877-2 ↗</a>',
      'foot.desc': 'Tropical Climatology.<br/>Department of Geophysics and Meteorology, FMIPA — IPB University, 2026.',
      'foot.src': 'Data sources', 'foot.srcbody': 'ECMWF ERA5 Reanalysis (1991–2021)<br/>BoM Australia Best Track (IDCKMSTM0S)<br/>1991–2020 climatology · 7-day moving window',
      'modal.h': 'Export IPB Thesis-Standard Map Layout', 'modal.kel': 'Group', 'modal.mk': 'Course',
      'modal.kelph': 'e.g. 13', 'modal.mkph': 'e.g. Earth Spatial Analysis',
      'modal.saved': 'Saved automatically on this device', 'modal.note': 'Cartographic standards of the Department of Geophysics and Meteorology, IPB University',
      'modal.dl': 'Download High-Resolution PNG', 'modal.close': 'Close',
      'ax.lon': 'E', 'ax.lat': 'S', 'phase.word': 'Phase'
    }
  };

  let lang = 'id';
  try { lang = localStorage.getItem('seroja_lang') === 'en' ? 'en' : 'id'; } catch (e) {}
  const t = k => (dict[lang][k] !== undefined ? dict[lang][k] : (dict.id[k] !== undefined ? dict.id[k] : k));
  function apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.getAttribute('data-i18n-title')); });
    root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
    document.documentElement.lang = lang;
  }
  function set(l) {
    lang = l === 'en' ? 'en' : 'id';
    try { localStorage.setItem('seroja_lang', lang); } catch (e) {}
    apply();
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }
  return { t, apply, set, get lang() { return lang; } };
})();

/* Template naratif fase — angka dari summary.json / dataset, teks per bahasa.
   H = { fx(x,d), dt(i) } disediakan app.js. */
window.NARR = {
  id: {
    phase(n, s, H) {
      const { fx, dt } = H;
      if (n === 0) return [
        `Perairan Laut Timor, Arafura, dan Sawu sangat hangat: rata-rata wilayah NTT <b class="mono">${fx(s.sst.min)}–${fx(s.sst.max)} °C</b> (anomali <b class="mono">${fx(s.zs.min, 1)}σ s.d. +${fx(s.zs.max, 1)}σ</b>) — cadangan energi termal melimpah bagi konveksi dalam.`,
        `Geser angin vertikal di selatan Kepulauan Nusa Tenggara relatif rendah pada akhir Maret (minimum <b class="mono">${fx(s.sh.min)} m/s</b>, ${dt(s.sh.minI)}), prasyarat struktur inti hangat yang tegak.`,
        `Kelembapan troposfer tengah menanjak bertahap: RH700 wilayah hingga <b class="mono">${fx(s.rh.max)}%</b> (${dt(s.rh.maxI)}).`,
        `Palung tekanan rendah dengan vortisitas siklonik lemah terbentuk di sekitar Laut Timor (ζ850 wilayah hingga <b class="mono">${fx(s.vo.min)} ×10⁻⁵ s⁻¹</b>).`
      ];
      if (n === 1) return [
        `Bibit siklon bergerak lambat memasuki Laut Sawu (Rote–Sabu–Timor) dan resmi menjadi Siklon Tropis Seroja. MSLP inti anjlok dari <b class="mono">${fx(s.mpC.first)} hPa</b> (01 Apr) ke <b class="mono">${fx(s.mpC.min)} hPa</b> (${dt(s.mpC.minI)}); rata-rata wilayah NTT minimum <b class="mono">${fx(s.mpF.min)} hPa</b> (${dt(s.mpF.minI)}, Z <b class="mono">${fx(s.zmF.min, 1)}σ</b>).`,
        `Rotasi siklonik lapisan bawah memuncak ${dt(s.voF.minI)}: ζ850 wilayah <b class="mono">${fx(s.voF.min)} ×10⁻⁵ s⁻¹</b> (inti <b class="mono">${fx(s.voC.min)}</b>), Z &lt; −3σ.`,
        `Geser angin di inti terkendali (minimum <b class="mono">${fx(s.shC.min)} m/s</b>, ${dt(s.shC.minI)}) sehingga struktur inti hangat tetap simetris.`,
        `RH700 inti melonjak ke <b class="mono">${fx(s.rhC.max)}%</b> (${dt(s.rhC.maxI)}); wilayah NTT <b class="mono">${fx(s.rhF.max)}%</b> — kolom tengah jenuh oleh konveksi masif.`,
        `<i>Cold wake</i>: angin siklonik & tutupan awan memicu pencampuran vertikal dan upwelling — SST wilayah NTT turun <b class="mono">${fx(s.sstF.first)} → ${fx(s.sstF.last)} °C</b> (Δ <b class="mono">${fx(s.sstF.last - s.sstF.first, 2)} °C</b>).`
      ];
      if (n === 2) return [
        `Mulai 06 April Seroja menjauhi NTT ke barat daya; di atas perairan hangat Samudra Hindia inti siklon tetap kuat (MSLP inti minimum <b class="mono">${fx(s.mpC.min)} hPa</b>, ${dt(s.mpC.minI)}).`,
        `MSLP wilayah NTT berangsur pulih ke <b class="mono">${fx(s.mpF.last)} hPa</b> (10 Apr), mendekati normal klimatologis.`,
        `Vortisitas siklonik wilayah melemah ke <b class="mono">${fx(s.voF.last)} ×10⁻⁵ s⁻¹</b>; RH700 wilayah <b class="mono">${fx(s.rhF.min)}–${fx(s.rhF.max)}%</b>.`,
        `SST NTT sempat menyentuh <b class="mono">${fx(s.sstF.min)} °C</b> (${dt(s.sstF.minI)}, sisa cold wake) lalu menghangat kembali ke <b class="mono">${fx(s.sstF.last)} °C</b>.`
      ];
      return [
        `11 April: Seroja berbelok tenggara dan mendarat di pesisir Australia Barat (± Kalbarri); gesekan daratan memutus suplai uap air.`,
        `Intrusi udara kering lintang menengah: RH700 inti anjlok <b class="mono">${fx(s.rhC.first)}% → ${fx(s.rhC.last)}%</b>.`,
        `Geser angin vertikal inti melonjak ke <b class="mono">${fx(s.shC.max)} m/s</b> (${dt(s.shC.maxI)}) dan merusak struktur vertikal; sistem menjadi <i>ex-TC Seroja</i> lalu berakhir sepenuhnya <b>13 April 2021</b>.`
      ];
    }
  },
  en: {
    phase(n, s, H) {
      const { fx, dt } = H;
      if (n === 0) return [
        `The Timor, Arafura, and Savu seas were very warm: NTT-area means of <b class="mono">${fx(s.sst.min)}–${fx(s.sst.max)} °C</b> (anomalies <b class="mono">${fx(s.zs.min, 1)}σ to +${fx(s.zs.max, 1)}σ</b>) — abundant thermal energy for deep convection.`,
        `Vertical wind shear south of the Nusa Tenggara islands was relatively low in late March (minimum <b class="mono">${fx(s.sh.min)} m/s</b>, ${dt(s.sh.minI)}), a prerequisite for an upright warm-core structure.`,
        `Mid-tropospheric moisture rose steadily: area RH700 up to <b class="mono">${fx(s.rh.max)}%</b> (${dt(s.rh.maxI)}).`,
        `A low-pressure trough with weak cyclonic vorticity formed near the Timor Sea (area ζ850 down to <b class="mono">${fx(s.vo.min)} ×10⁻⁵ s⁻¹</b>).`
      ];
      if (n === 1) return [
        `The seedling drifted slowly into the Savu Sea (Rote–Sabu–Timor) and officially became Tropical Cyclone Seroja. Core MSLP plunged from <b class="mono">${fx(s.mpC.first)} hPa</b> (01 Apr) to <b class="mono">${fx(s.mpC.min)} hPa</b> (${dt(s.mpC.minI)}); the NTT-area mean bottomed at <b class="mono">${fx(s.mpF.min)} hPa</b> (${dt(s.mpF.minI)}, Z <b class="mono">${fx(s.zmF.min, 1)}σ</b>).`,
        `Low-level cyclonic rotation peaked on ${dt(s.voF.minI)}: area ζ850 <b class="mono">${fx(s.voF.min)} ×10⁻⁵ s⁻¹</b> (core <b class="mono">${fx(s.voC.min)}</b>), Z &lt; −3σ.`,
        `Core wind shear stayed manageable (minimum <b class="mono">${fx(s.shC.min)} m/s</b>, ${dt(s.shC.minI)}), keeping the warm core symmetric.`,
        `Core RH700 surged to <b class="mono">${fx(s.rhC.max)}%</b> (${dt(s.rhC.maxI)}); the NTT area reached <b class="mono">${fx(s.rhF.max)}%</b> — the mid-column saturated by massive convection.`,
        `<i>Cold wake</i>: cyclonic winds & cloud cover drove vertical mixing and upwelling — NTT-area SST fell <b class="mono">${fx(s.sstF.first)} → ${fx(s.sstF.last)} °C</b> (Δ <b class="mono">${fx(s.sstF.last - s.sstF.first, 2)} °C</b>).`
      ];
      if (n === 2) return [
        `From 06 April Seroja moved away from NTT to the southwest; over the warm Indian Ocean the core stayed strong (minimum core MSLP <b class="mono">${fx(s.mpC.min)} hPa</b>, ${dt(s.mpC.minI)}).`,
        `NTT-area MSLP gradually recovered to <b class="mono">${fx(s.mpF.last)} hPa</b> (10 Apr), near the climatological normal.`,
        `Area cyclonic vorticity weakened to <b class="mono">${fx(s.voF.last)} ×10⁻⁵ s⁻¹</b>; area RH700 ranged <b class="mono">${fx(s.rhF.min)}–${fx(s.rhF.max)}%</b>.`,
        `NTT SST briefly touched <b class="mono">${fx(s.sstF.min)} °C</b> (${dt(s.sstF.minI)}, cold-wake remnant) before warming back to <b class="mono">${fx(s.sstF.last)} °C</b>.`
      ];
      return [
        `11 April: Seroja recurved southeast and made landfall on the Western Australian coast (near Kalbarri); land friction cut off the moisture supply.`,
        `Mid-latitude dry-air intrusion: core RH700 collapsed <b class="mono">${fx(s.rhC.first)}% → ${fx(s.rhC.last)}%</b>.`,
        `Core vertical wind shear spiked to <b class="mono">${fx(s.shC.max)} m/s</b> (${dt(s.shC.maxI)}), tearing the vertical structure apart; the system became <i>ex-TC Seroja</i> and fully ended on <b>13 April 2021</b>.`
      ];
    }
  }
};