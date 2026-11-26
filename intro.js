/* ═══ SEROJA — animasi siklon sinematik (hero canvas) ═══ */
(() => {
  const cv = document.getElementById('intro-canvas');
  const ctx = cv.getContext('2d');
  const hud = document.getElementById('hud-text');
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  let W = 0, H = 0, raf = null, t0 = performance.now(), heroVis = true, lastHud = 0;

  const FALLBACK_TRACK = [
    { lat: -11.1, lon: 122.1, pres: 1002, wind: 10.3 }, { lat: -10.6, lon: 123.7, pres: 997, wind: 15.4 },
    { lat: -10.7, lon: 122.6, pres: 991, wind: 23.2 }, { lat: -11.6, lon: 119.5, pres: 988, wind: 23.2 },
    { lat: -14.9, lon: 115.7, pres: 1000, wind: 15.4 }, { lat: -18.7, lon: 111.3, pres: 993, wind: 18.0 },
    { lat: -20.5, lon: 107.9, pres: 980, wind: 25.7 }, { lat: -26.2, lon: 112.0, pres: 970, wind: 33.4 },
    { lat: -28.2, lon: 114.4, pres: 967, wind: 33.4 }, { lat: -33.5, lon: 120.2, pres: 992, wind: 12.9 }
  ];
  const FALLBACK_COAST = [
    [[105.2,-6],[108.6,-6.4],[112.7,-6.9],[114.5,-7.7],[114.4,-8.7],[111.5,-8.2],[108.5,-7.7],[106,-7],[105.2,-6]],
    [[116,-8.5],[116.5,-8.8],[116.1,-8.9],[116,-8.5]], [[116.9,-8.4],[119.2,-8.5],[118.8,-8.9],[117,-8.9],[116.9,-8.4]],
    [[119.8,-8.5],[123,-8.3],[122.8,-8.7],[120,-8.8],[119.8,-8.5]], [[119,-9.6],[120.8,-10.1],[120,-10.3],[119,-9.6]],
    [[123.4,-10.3],[125.1,-9.2],[124.9,-9.9],[123.5,-10.4]],
    [[114,-21.8],[113.8,-24.8],[113.1,-26],[114.1,-27.7],[115.1,-30.5],[115.7,-32],[115,-34.3],[116,-35],[121.9,-33.9],[128,-32]]
  ];
  let track = FALLBACK_TRACK, coast = FALLBACK_COAST;

  const proj = (lon, lat) => ({ x: (lon - 98) / 44 * W, y: (lat + 2) / -36 * H });
  const N = 420, parts = [];
  const RMAX = () => Math.min(W, H) * 0.44;
  function seed(p) {
    p.r = (0.18 + Math.random() * 0.82) * RMAX();
    p.a = Math.random() * Math.PI * 2;
    p.sp = 0.012 + (1 - p.r / RMAX()) * 0.03;
    p.dr = 0.25 + (1 - p.r / RMAX()) * 0.7;
    p.al = 0.25 + Math.random() * 0.6;
    p.h = [];
    return p;
  }
  for (let i = 0; i < N; i++) parts.push(seed({}));

  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(ts) {
    raf = requestAnimationFrame(draw);
    if (!heroVis || document.hidden) return;
    const t = Math.max(0, ts - t0), R = RMAX();

    // laut bergradien + cahaya ambient yang melayang
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0e3459'); bg.addColorStop(0.5, '#0b2848'); bg.addColorStop(1, '#081b31');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 2; i++) {
      const gx = W * (0.3 + 0.4 * i) + Math.sin(t * 0.00013 + i * 2.4) * W * 0.16;
      const gy = H * 0.35 + Math.cos(t * 0.0001 + i) * H * 0.18;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(W, H) * 0.45);
      g.addColorStop(0, i ? 'rgba(45,212,191,0.07)' : 'rgba(59,130,246,0.10)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    // grid koordinat
    ctx.save();
    ctx.strokeStyle = 'rgba(160,205,255,0.06)'; ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
    ctx.fillStyle = 'rgba(160,205,255,0.3)'; ctx.font = '10px "JetBrains Mono",monospace';
    for (let lon = 100; lon <= 140; lon += 5) {
      const p = proj(lon, -2); ctx.beginPath(); ctx.moveTo(p.x, 0); ctx.lineTo(p.x, H); ctx.stroke();
      ctx.fillText(lon + '°' + (window.I18N ? I18N.t('ax.lon') : 'BT'), p.x + 4, H - 10);
    }
    for (let lat = -5; lat >= -35; lat -= 5) {
      const p = proj(98, lat); ctx.beginPath(); ctx.moveTo(0, p.y); ctx.lineTo(W, p.y); ctx.stroke();
      ctx.fillText(Math.abs(lat) + '°' + (window.I18N ? I18N.t('ax.lat') : 'LS'), 10, p.y - 5);
    }
    ctx.restore();

    // garis pantai
    ctx.save();
    ctx.strokeStyle = 'rgba(170,215,255,0.34)'; ctx.lineWidth = 1.4;
    ctx.shadowColor = 'rgba(120,190,255,0.35)'; ctx.shadowBlur = 6;
    coast.forEach(seg => {
      if (seg.length < 2) return;
      ctx.beginPath();
      seg.forEach((pt, i) => { const p = proj(pt[0], pt[1]); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
      ctx.stroke();
    });
    ctx.restore();

    // posisi siklon menyusuri lintasan BoM (loop 16 detik)
    const prog = (t % 16000) / 16000;
    const fade = Math.min(1, prog / 0.07, (1 - prog) / 0.07);
    const f = prog * (track.length - 1), i0 = Math.floor(f), i1 = Math.min(track.length - 1, i0 + 1), k = f - i0;
    const A = track[i0], B = track[i1];
    const lat = A.lat + k * (B.lat - A.lat), lon = A.lon + k * (B.lon - A.lon);
    const pres = A.pres + k * (B.pres - A.pres), wind = A.wind + k * (B.wind - A.wind);
    const c = proj(lon, lat), cx = c.x, cy = c.y;

    // jejak lintasan bercahaya (cyan → amber → coral)
    ctx.save();
    ctx.globalAlpha = fade; ctx.lineCap = 'round'; ctx.lineWidth = 2.6;
    ctx.shadowColor = 'rgba(244,63,94,0.55)'; ctx.shadowBlur = 10;
    const colAt = u => u > 0.62 ? '#f43f5e' : u > 0.32 ? '#fbbf24' : '#38bdf8';
    for (let i = 0; i < i0; i++) {
      const p0 = proj(track[i].lon, track[i].lat), p1 = proj(track[i + 1].lon, track[i + 1].lat);
      const g = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
      g.addColorStop(0, colAt(i / (track.length - 1))); g.addColorStop(1, colAt((i + 1) / (track.length - 1)));
      ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    }
    const lp = proj(A.lon, A.lat);
    ctx.strokeStyle = colAt(prog); ctx.beginPath(); ctx.moveTo(lp.x, lp.y); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.restore();

    // lengan spiral awan (logaritmik, berputar searah jarum jam — BBS)
    ctx.save();
    ctx.globalAlpha = fade; ctx.lineCap = 'round';
    const rot = t * 0.00035;
    for (let arm = 0; arm < 3; arm++) {
      const off = arm * Math.PI * 2 / 3 + rot;
      for (let s = 0; s < 46; s++) {
        const u0 = s / 46, u1 = (s + 1) / 46;
        const th0 = off + u0 * 3.4, th1 = off + u1 * 3.4;
        const r0 = R * 0.12 * Math.exp(1.05 * u0 * 3.4) / Math.exp(1.05 * 3.4) * 3.2;
        const r1 = R * 0.12 * Math.exp(1.05 * u1 * 3.4) / Math.exp(1.05 * 3.4) * 3.2;
        ctx.strokeStyle = `rgba(210,235,255,${0.16 * (1 - u0) + 0.02})`;
        ctx.lineWidth = 9 * (1 - u0) + 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + r0 * Math.cos(th0), cy + r0 * Math.sin(th0));
        ctx.lineTo(cx + r1 * Math.cos(th1), cy + r1 * Math.sin(th1));
        ctx.stroke();
      }
    }
    ctx.restore();

    // cincin isobar berdenyut
    ctx.save();
    ctx.globalAlpha = fade; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.3;
    for (let j = 0; j < 3; j++) {
      const ph = (t * 0.0004 + j / 3) % 1;
      ctx.strokeStyle = `rgba(56,189,248,${(1 - ph) * 0.4})`;
      ctx.beginPath(); ctx.arc(cx, cy, R * (0.1 + ph * 0.85), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    // partikel angin spiral dengan jejak
    ctx.save();
    ctx.globalAlpha = fade; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    for (const p of parts) {
      p.a += p.sp; p.r -= p.dr;
      if (p.r < R * 0.06) seed(p);
      const x = cx + p.r * Math.cos(p.a), y = cy + p.r * Math.sin(p.a);
      p.h.push(x, y); if (p.h.length > 12) p.h.splice(0, 2);
      if (p.h.length > 3) {
        ctx.strokeStyle = `rgba(150,215,255,${p.al * (p.r / R) * 0.8})`;
        ctx.beginPath(); ctx.moveTo(p.h[0], p.h[1]);
        for (let h = 2; h < p.h.length; h += 2) ctx.lineTo(p.h[h], p.h[h + 1]);
        ctx.stroke();
      }
    }
    ctx.restore();

    // mata siklon: pijar hangat amber–coral
    ctx.save();
    ctx.globalAlpha = fade;
    const pulse = 1 + Math.sin(t * 0.002) * 0.12;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.34 * pulse);
    glow.addColorStop(0, 'rgba(251,191,36,0.5)'); glow.addColorStop(0.4, 'rgba(244,63,94,0.18)'); glow.addColorStop(1, 'rgba(244,63,94,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 0.34 * pulse, 0, Math.PI * 2); ctx.fill();
    const eye = ctx.createRadialGradient(cx, cy, 1, cx, cy, 22 * pulse);
    eye.addColorStop(0, '#ffffff'); eye.addColorStop(0.3, '#fbbf24'); eye.addColorStop(0.65, 'rgba(244,63,94,0.5)'); eye.addColorStop(1, 'rgba(244,63,94,0)');
    ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(cx, cy, 22 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // HUD live (5×/detik)
    if (ts - lastHud > 200 && hud) {
      lastHud = ts;
      const L = window.I18N;
      hud.textContent = `${L ? L.t('hero.hud') : 'SIMULASI LINTASAN BOM'} · ${Math.abs(lat).toFixed(1)}°${L ? L.t('ax.lat') : 'LS'} ${lon.toFixed(1)}°${L ? L.t('ax.lon') : 'BT'} · ${Math.round(pres)} hPa · ${L ? L.t('hero.wind') : 'ANGIN'} ${wind.toFixed(1)} m/s`;
    }
  }

  new IntersectionObserver(e => { heroVis = e[0].isIntersecting; }, { threshold: 0.02 }).observe(cv);
  document.getElementById('btn-replay-intro').addEventListener('click', () => {
    t0 = performance.now(); parts.forEach(seed);
  });

  window.Intro = {
    setTrack(tr) { if (tr && tr.length > 1) track = tr; },
    setCoast(cs) { if (cs && cs.length) coast = cs; }
  };
  raf = requestAnimationFrame(draw);
})();