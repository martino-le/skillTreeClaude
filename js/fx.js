/*
 * Effekte: Konfetti (Canvas) und kurze Sounds (Web Audio, keine Audiodateien).
 *  - Anforderung abgehakt → kleiner Konfetti-Stoß an der Checkbox + „Pling“
 *  - Skill gemeistert     → großer Konfetti-Regen + kleine Fanfare
 * Sound lässt sich im Menü abschalten (pro Gerät). Bei „Bewegung reduzieren“
 * im Betriebssystem fällt das Konfetti deutlich kleiner aus.
 */
(() => {
  "use strict";
  const ST = window.ST;

  const COLORS = ["#ffd34d", "#ff8f5a", "#5ad1ff", "#7ee081", "#c792ff", "#ff6b9a"];
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── Konfetti ──────────────────────────────────────────
  let canvas = null, ctx = null, parts = [], raf = 0, last = 0;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "fx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
  }

  function burst(x, y, { count = 40, spread = Math.PI * 0.9, power = 7, angle = -Math.PI / 2, size = 1 } = {}) {
    if (reduced()) count = Math.min(count, 10);
    ensureCanvas();
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = power * (0.45 + Math.random() * 0.75);
      parts.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        w: (5 + Math.random() * 5) * size,
        h: (3 + Math.random() * 4) * size,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        round: Math.random() < 0.25,
        life: 0,
        ttl: 70 + Math.random() * 50
      });
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function tick(now) {
    const dt = Math.min(3, (now - last) / 16.7);
    last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life < p.ttl && p.y < innerHeight + 40);
    for (const p of parts) {
      p.life += dt;
      p.vy += 0.22 * dt;          // Schwerkraft
      p.vx *= Math.pow(0.985, dt); // Luftwiderstand
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl) * 0.95 + 0.05;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h / 1.6, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 1.7)) + 1);
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick);
    else { raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  function celebrate() {
    const w = innerWidth;
    burst(w * 0.25, innerHeight * 0.75, { count: 70, angle: -Math.PI / 2.6, spread: 0.9, power: 15, size: 1.2 });
    burst(w * 0.75, innerHeight * 0.75, { count: 70, angle: -Math.PI + Math.PI / 2.6, spread: 0.9, power: 15, size: 1.2 });
    setTimeout(() => burst(w * 0.5, innerHeight * 0.35, { count: 60, spread: Math.PI * 2, power: 8, size: 1.1 }), 180);
  }

  // ── Sound ─────────────────────────────────────────────
  let audio = null;
  const soundOn = () => ST.lsGet("st-sound", true) !== false;

  function ac() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audio = new AC();
    }
    if (audio.state === "suspended") audio.resume();
    return audio;
  }

  // Ein kurzer Ton mit weicher Hüllkurve
  function tone(freq, start, dur, { type = "sine", vol = 0.16 } = {}) {
    const a = ac();
    if (!a) return;
    const t = a.currentTime + start;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  const sounds = {
    check() {           // helles „Pling“ (Quinte nach oben)
      tone(880, 0, 0.18, { type: "triangle", vol: 0.14 });
      tone(1318.5, 0.07, 0.26, { type: "sine", vol: 0.12 });
    },
    uncheck() {         // leiser Ton nach unten
      tone(523.25, 0, 0.12, { type: "sine", vol: 0.06 });
    },
    master() {          // kleine Fanfare (C-Dur-Arpeggio)
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.32, { type: "triangle", vol: 0.13 }));
      tone(1567.98, 0.38, 0.5, { type: "sine", vol: 0.08 });
    }
  };
  function play(name) {
    if (!soundOn()) return;
    try { sounds[name](); } catch { /* Audio nicht verfügbar */ }
  }

  // ── Verdrahtung ───────────────────────────────────────
  // Position der Checkbox (oder Seitenleiste) als Ausgangspunkt
  function originFor(ids) {
    for (const id of ids) {
      const el = document.querySelector(`input[data-req="${CSS.escape(id)}"]`);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    }
    const p = document.getElementById("panel");
    if (p && !p.hidden) { const r = p.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 120 }; }
    return { x: innerWidth / 2, y: innerHeight / 2 };
  }

  let masteredThisTick = false;
  ST.on("checked", (ids, on) => {
    if (!on) return play("uncheck");
    // Ausgangspunkt nach dem Neuzeichnen bestimmen
    requestAnimationFrame(() => {
      const o = originFor(ids);
      burst(o.x, o.y, { count: ids.length > 1 ? 60 : 34, power: ids.length > 1 ? 9 : 7 });
      if (!masteredThisTick) play("check");
    });
  });
  ST.on("mastered", () => {
    if (masteredThisTick) return;
    masteredThisTick = true;
    setTimeout(() => { celebrate(); play("master"); }, 120);
    setTimeout(() => { masteredThisTick = false; }, 400);
  });

  ST.fx = {
    burst, celebrate, play,
    get soundOn() { return soundOn(); },
    setSound(on) { ST.lsSet("st-sound", !!on); if (on) play("check"); }
  };
})();
