/* Demos explicativos. Todos son esquemas, no renders de Reblend. */
window.DEMOS = (function () {
  "use strict";

  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  function fit(canvas, cssHeight) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, rect.width);
    const h = cssHeight || 250;
    canvas.width = Math.round(w * DPR());
    canvas.height = Math.round(h * DPR());
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(DPR(), 0, 0, DPR(), 0, 0);
    return { ctx, w, h };
  }

  function hex(c) {
    return "rgb(" + Math.round(c[0] * 255) + "," + Math.round(c[1] * 255) + "," + Math.round(c[2] * 255) + ")";
  }

  function waveRGB(w) {
    let r = 0, g = 0, b = 0;
    if (w >= 380 && w < 440) { r = -(w - 440) / 60; b = 1; }
    else if (w < 490) { g = (w - 440) / 50; b = 1; }
    else if (w < 510) { g = 1; b = -(w - 510) / 20; }
    else if (w < 580) { r = (w - 510) / 70; g = 1; }
    else if (w < 645) { r = 1; g = -(w - 645) / 65; }
    else if (w <= 780) { r = 1; }
    let f = 1;
    if (w > 700) f = 0.3 + 0.7 * (780 - w) / 80;
    else if (w < 420) f = 0.3 + 0.7 * (w - 380) / 40;
    const gam = 0.8;
    return [Math.pow(r * f, gam), Math.pow(g * f, gam), Math.pow(b * f, gam)];
  }

  /* ---------------- Caustic ray lab ---------------- */
  function rays(container, opts) {
    container.innerHTML = `
      <canvas></canvas>
      <div class="demo__bar">
        <button data-mode="path">Path Tracing</button>
        <button data-mode="photon">Photon</button>
        <button data-mode="bidir">Bidir</button>
        <button data-mode="vcm">VCM</button>
        <label>flujo <input type="range" min="30" max="100" value="65"></label>
      </div>
      <div class="demo__note">Esquema, no un render. El mapa de fotones concentra la luz; el path tracing la dispersa.</div>`;
    const canvas = container.querySelector("canvas");
    let ctx, W, H, raf;
    let mode = opts.mode || "path";
    let flow = 65;
    let parts = [];
    let last = 0;

    const modes = {
      path: { rate: 5, focus: 0.15, glow: 0.12, label: "Path Tracing" },
      photon: { rate: 26, focus: 0.92, glow: 0.95, label: "Photon Caustics" },
      bidir: { rate: 15, focus: 0.75, glow: 0.62, label: "Bidirectional" },
      vcm: { rate: 22, focus: 0.88, glow: 0.82, label: "Bidirectional + VCM" }
    };

    function resize() {
      const r = fit(canvas, 250);
      ctx = r.ctx; W = r.w; H = r.h;
    }

    function scene() {
      ctx.fillStyle = "#030c0f";
      ctx.fillRect(0, 0, W, H);
      // grid
      ctx.strokeStyle = "rgba(120,200,190,.07)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // floor
      const fy = H * 0.83;
      ctx.fillStyle = "rgba(4,16,18,.9)";
      ctx.fillRect(0, fy, W, H - fy);
      ctx.strokeStyle = "rgba(160,230,220,.18)";
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();
      // glass
      const cx = W * 0.5, cy = H * 0.4, rad = Math.min(W, H) * 0.17;
      const grd = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, rad * 0.1, cx, cy, rad);
      grd.addColorStop(0, "rgba(99,232,212,.045)");
      grd.addColorStop(0.75, "rgba(99,232,212,.02)");
      grd.addColorStop(1, "rgba(99,232,212,.14)");
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(99,232,212,.42)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      // light
      ctx.fillStyle = "rgba(255,192,106,.95)";
      ctx.shadowColor = "rgba(255,192,106,.9)";
      ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(W * 0.12, H * 0.13, 4, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,192,106,.45)";
      ctx.font = "8px 'IBM Plex Mono', monospace";
      ctx.fillText("LUZ", W * 0.12 - 10, H * 0.13 - 11);
    }

    function spawn() {
      const cx = W * 0.5, cy = H * 0.4, rad = Math.min(W, H) * 0.17;
      const lx = W * 0.12, ly = H * 0.13;
      const fy = H * 0.83;
      const m = modes[mode];
      const target = W * (0.5 + (Math.random() - 0.5) * (1 - m.focus) * 0.9);
      const a = Math.atan2(cy - ly, cx - lx) + (Math.random() - 0.5) * 0.5;
      const dx = Math.cos(a), dy = Math.sin(a);
      // intersect circle
      const ox = cx - lx, oy = cy - ly;
      const b = 2 * (ox * dx + oy * dy);
      const c = ox * ox + oy * oy - rad * rad;
      const disc = b * b - 4 * c;
      let p1x, p1y;
      if (disc > 0) {
        const t = (-b - Math.sqrt(disc)) / 2;
        p1x = lx + dx * t; p1y = ly + dy * t;
      } else {
        p1x = cx; p1y = cy;
      }
      // exit toward floor, bent by focus
      const bx = cx + (target - cx) * (0.4 + Math.random() * 0.6);
      const p2x = bx + (Math.random() - 0.5) * (1 - m.focus) * W * 0.28;
      const p2y = fy;
      parts.push({
        p: [[lx, ly], [p1x, p1y], [p2x, p2y]],
        t: 0,
        v: 0.55 + Math.random() * 0.45,
        a: 0.5 + Math.random() * 0.5,
        c: Math.random() < 0.82 ? "rgba(99,232,212," : "rgba(255,192,106,"
      });
      if (parts.length > 220) parts.shift();
    }

    function drawPart(pt) {
      const [a, b, c] = pt.p;
      const t = pt.t;
      let x, y;
      if (t < 0.6) {
        const k = t / 0.6;
        x = a[0] + (b[0] - a[0]) * k;
        y = a[1] + (b[1] - a[1]) * k;
      } else {
        const k = (t - 0.6) / 0.4;
        x = b[0] + (c[0] - b[0]) * k;
        y = b[1] + (c[1] - b[1]) * k;
      }
      ctx.strokeStyle = pt.c + (pt.a * (0.58 - t * 0.26)) + ")";
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      if (t >= 0.6) ctx.lineTo(b[0], b[1]);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = pt.c + (pt.a * (0.8 - t * 0.5)) + ")";
      ctx.fillRect(x - 0.8, y - 0.8, 1.8, 1.8);
      if (t > 0.985) {
        ctx.fillStyle = "rgba(99,232,212,.30)";
        ctx.fillRect(c[0] - 1.2, c[1] - 0.5, 2.6, 1.2);
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!last) last = now;
      const dt = Math.min((now - last) / 16.67, 2);
      last = now;
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      scene();

      const m = modes[mode];
      const n = Math.round((m.rate * flow) / 100 * dt);
      for (let i = 0; i < n; i++) spawn();

      // caustic glow on floor
      const fy = H * 0.83;
      const cx = W * 0.5;
      const g = ctx.createRadialGradient(cx, fy, 0, cx, fy, W * (0.04 + 0.09 * m.focus));
      g.addColorStop(0, "rgba(120,255,232," + (0.20 * m.glow) + ")");
      g.addColorStop(0.4, "rgba(80,220,205," + (0.09 * m.glow) + ")");
      g.addColorStop(1, "rgba(40,120,120,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, fy + 2, W * (0.05 + 0.10 * m.focus), H * 0.045, 0, 0, Math.PI * 2); ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.t += 0.012 * p.v * dt;
        if (p.t <= 1) drawPart(p);
      }
      parts = parts.filter((p) => p.t <= 1);
      ctx.globalCompositeOperation = "source-over";

      // HUD
      ctx.fillStyle = "rgba(233,244,239,.8)";
      ctx.font = "9px 'IBM Plex Mono', monospace";
      ctx.fillText(m.label.toUpperCase(), 12, 18);
      ctx.fillStyle = "rgba(130,156,152,.8)";
      ctx.font = "8px 'IBM Plex Mono', monospace";
      ctx.fillText("ESQUEMA · FLUJO " + flow + "%", W - 130, 18);
    }

    const buttons = [...container.querySelectorAll("button[data-mode]")];
    buttons.forEach((b) => {
      b.classList.toggle("is-on", b.dataset.mode === mode);
      b.addEventListener("click", () => {
        mode = b.dataset.mode;
        buttons.forEach((x) => x.classList.toggle("is-on", x === b));
        parts = [];
        ctx.clearRect(0, 0, W, H);
      });
    });
    const slider = container.querySelector('input[type="range"]');
    slider.addEventListener("input", () => { flow = Number(slider.value); });

    resize();
    const onResize = () => resize();
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(frame);
    return {
      destroy() {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
      }
    };
  }

  /* ---------------- Spectrum lab ---------------- */
  function spectrum(container) {
    container.innerHTML = `
      <canvas></canvas>
      <div class="demo__bar">
        <button data-preset="d65">D65</button>
        <button data-preset="a">Tungsteno A</button>
        <button data-preset="led">LED-B3</button>
        <button data-preset="hps">Sodio</button>
        <label>λ <input type="range" min="380" max="780" value="520"></label>
      </div>
      <div class="demo__note">Una fuente no es un color: es una distribución. Reblend la usa en Light &gt; Spectrum.</div>`;
    const canvas = container.querySelector("canvas");
    let ctx, W, H, raf;
    let center = 520, width = 42;
    let preset = "d65";

    function resize() {
      const r = fit(canvas, 250);
      ctx = r.ctx; W = r.w; H = r.h;
    }

    const presets = {
      d65: { c: 560, w: 190, label: "D65 · daylight" },
      a: { c: 590, w: 150, label: "Tungsteno A" },
      led: { c: 495, w: 70, label: "LED-B3" },
      hps: { c: 589, w: 26, label: "Sodio HPS" }
    };

    function draw() {
      ctx.fillStyle = "#030c0f";
      ctx.fillRect(0, 0, W, H);
      // grid
      ctx.strokeStyle = "rgba(120,200,190,.08)";
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const barY = 34, barH = 22;
      const x0 = 28, x1 = W - 28;
      const map = (w) => x0 + ((w - 380) / 400) * (x1 - x0);
      for (let x = x0; x < x1; x++) {
        const w = 380 + ((x - x0) / (x1 - x0)) * 400;
        ctx.fillStyle = hex(waveRGB(w));
        ctx.fillRect(x, barY, 1, barH);
      }
      ctx.strokeStyle = "rgba(233,244,239,.25)";
      ctx.strokeRect(x0, barY, x1 - x0, barH);

      // spectral power curve
      const base = H - 38;
      const top = 84;
      ctx.beginPath();
      for (let x = x0; x <= x1; x++) {
        const w = 380 + ((x - x0) / (x1 - x0)) * 400;
        const v = Math.exp(-Math.pow((w - center) / width, 2));
        const y = base - v * (base - top) * 0.82;
        if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(255,192,106,.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.lineTo(x1, base); ctx.lineTo(x0, base); ctx.closePath();
      ctx.fillStyle = "rgba(255,192,106,.08)";
      ctx.fill();

      // axis labels
      ctx.fillStyle = "rgba(130,156,152,.8)";
      ctx.font = "8px 'IBM Plex Mono', monospace";
      [400, 500, 600, 700, 780].forEach((w) => {
        const x = map(w);
        ctx.fillRect(x, barY - 3, 1, 3);
        ctx.fillText(w, x - 8, barY - 8);
      });
      ctx.fillStyle = "rgba(233,244,239,.75)";
      ctx.fillText("380", x0 - 4, barY + barH + 14);
      ctx.fillText("780 nm", x1 - 34, barY + barH + 14);
      ctx.fillStyle = "rgba(233,244,239,.9)";
      ctx.font = "9px 'IBM Plex Mono', monospace";
      const label = preset ? presets[preset].label : "Personalizado";
      ctx.fillText(label.toUpperCase(), 12, 18);

      // marker
      const mx = map(center);
      ctx.fillStyle = "rgba(233,244,239,.9)";
      ctx.fillRect(mx, barY - 5, 1, barH + 10);
      ctx.fillStyle = hex(waveRGB(center));
      ctx.beginPath(); ctx.arc(mx, barY + barH + 24, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(233,244,239,.85)";
      ctx.font = "10px 'IBM Plex Mono', monospace";
      ctx.fillText(center + " nm", mx + 10, barY + barH + 28);
    }

    const slider = container.querySelector('input[type="range"]');
    slider.addEventListener("input", () => { center = Number(slider.value); preset = null; container.querySelectorAll("button[data-preset]").forEach((x) => x.classList.remove("is-on")); draw(); });
    container.querySelectorAll("button[data-preset]").forEach((b) => {
      b.addEventListener("click", () => {
        const p = presets[b.dataset.preset];
        center = p.c; width = p.w; preset = b.dataset.preset;
        slider.value = String(center);
        container.querySelectorAll("button[data-preset]").forEach((x) => x.classList.toggle("is-on", x === b));
        draw();
      });
    });
    resize();
    container.querySelector('button[data-preset="d65"]').classList.add("is-on");
    draw();
    const onResize = () => { resize(); draw(); };
    window.addEventListener("resize", onResize);
    return { destroy() { window.removeEventListener("resize", onResize); } };
  }

  /* ---------------- Lens / bokeh lab ---------------- */
  function lens(container) {
    container.innerHTML = `
      <canvas></canvas>
      <div class="demo__bar">
        <button data-lens="50" class="is-on">50 mm</button>
        <button data-lens="ana">Anamórfico</button>
        <button data-lens="fish">Fisheye</button>
        <label>f/ <input type="range" min="1.2" max="16" step="0.1" value="1.4"></label>
      </div>
      <div class="demo__note">Esquema de bokeh: el diafragma y el diseño de la lente cambian la forma y el tamaño.</div>`;
    const canvas = container.querySelector("canvas");
    let ctx, W, H, raf;
    let f = 1.4, kind = "50";
    const lights = [];
    for (let i = 0; i < 16; i++) {
      lights.push({
        x: 0.12 + Math.random() * 0.76,
        y: 0.16 + Math.random() * 0.62,
        r: 0.5 + Math.random() * 0.5,
        c: ["255,192,106", "99,232,212", "255,141,123", "124,201,255", "216,239,124"][i % 5]
      });
    }

    function resize() {
      const r = fit(canvas, 250);
      ctx = r.ctx; W = r.w; H = r.h;
    }

    function draw() {
      ctx.fillStyle = "#030c0f";
      ctx.fillRect(0, 0, W, H);
      // scene suggestion
      ctx.fillStyle = "rgba(10,30,34,.65)";
      ctx.fillRect(0, H * 0.68, W, H * 0.32);
      ctx.strokeStyle = "rgba(99,232,212,.10)";
      for (let x = 0; x < W; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

      const size = Math.max(3, (H * 0.16) / f);
      lights.forEach((l, i) => {
        const x = l.x * W, y = l.y * H;
        const s = size * l.r;
        const rx = kind === "ana" ? s * 2.2 : s;
        const ry = s;
        const g = ctx.createRadialGradient(x, y, s * 0.12, x, y, Math.max(rx, ry));
        g.addColorStop(0, "rgba(" + l.c + ",.95)");
        g.addColorStop(0.55, "rgba(" + l.c + ",.32)");
        g.addColorStop(1, "rgba(" + l.c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        if (kind === "50") {
          ctx.strokeStyle = "rgba(255,255,255,.08)";
          ctx.beginPath(); ctx.arc(x, y, s * 0.7, 0, Math.PI * 2); ctx.stroke();
        }
        if (kind === "fish") {
          ctx.strokeStyle = "rgba(255,255,255,.06)";
          ctx.beginPath(); ctx.arc(x, y, s * 1.25, 0, Math.PI * 2); ctx.stroke();
        }
      });

      // flare ghosts
      ctx.globalCompositeOperation = "lighter";
      lights.slice(0, 5).forEach((l, i) => {
        const x = W - l.x * W, y = H - l.y * H;
        const s = size * (1.6 + i * 0.5);
        const g = ctx.createRadialGradient(x, y, 0, x, y, s);
        g.addColorStop(0, "rgba(255,220,170,.06)");
        g.addColorStop(0.7, "rgba(255,190,120,.025)");
        g.addColorStop(1, "rgba(255,190,120,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";

      ctx.fillStyle = "rgba(233,244,239,.85)";
      ctx.font = "9px 'IBM Plex Mono', monospace";
      ctx.fillText((kind === "50" ? "50 MM" : kind === "ana" ? "2X ANAMÓRFICO" : "FISHEYE") + " · f/" + f.toFixed(1), 12, 18);
    }

    const slider = container.querySelector('input[type="range"]');
    slider.addEventListener("input", () => { f = Number(slider.value); draw(); });
    container.querySelectorAll("button[data-lens]").forEach((b) => {
      b.addEventListener("click", () => {
        kind = b.dataset.lens;
        container.querySelectorAll("button[data-lens]").forEach((x) => x.classList.toggle("is-on", x === b));
        draw();
      });
    });
    resize(); draw();
    const onResize = () => { resize(); draw(); };
    window.addEventListener("resize", onResize);
    return { destroy() { window.removeEventListener("resize", onResize); } };
  }

  /* ---------------- Film grain lab ---------------- */
  function grain(container) {
    container.innerHTML = `
      <canvas></canvas>
      <div class="demo__bar">
        <button data-stock="50" class="is-on">50D</button>
        <button data-stock="500">500T</button>
        <button data-stock="double">Double-X</button>
        <button data-halation="1" class="is-on">Halation</button>
        <label>grano <input type="range" min="0" max="100" value="55"></label>
      </div>
      <div class="demo__note">Esquema de grain/halation. El stock real cambia con el formato y el tamaño del negativo.</div>`;
    const canvas = container.querySelector("canvas");
    let ctx, W, H, raf, img;
    let grainAmt = 55, halation = true, stock = "50";
    const noise = document.createElement("canvas");
    noise.width = 220; noise.height = 140;
    const nctx = noise.getContext("2d");

    img = new Image();
    img.src = "assets/img/flare.webp";
    img.onload = () => draw();

    function resize() {
      const r = fit(canvas, 250);
      ctx = r.ctx; W = r.w; H = r.h;
    }

    function draw() {
      if (!ctx) return;
      ctx.fillStyle = "#030c0f";
      ctx.fillRect(0, 0, W, H);
      if (img && img.complete) {
        const s = Math.max(W / img.width, H / img.height);
        const iw = img.width * s, ih = img.height * s;
        ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
      } else {
        ctx.fillStyle = "#0a2024"; ctx.fillRect(0, 0, W, H);
      }
      if (halation) {
        ctx.globalCompositeOperation = "lighter";
        const g = ctx.createRadialGradient(W * 0.72, H * 0.3, 0, W * 0.72, H * 0.3, W * 0.32);
        g.addColorStop(0, "rgba(255,60,40,.10)");
        g.addColorStop(1, "rgba(255,60,40,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "source-over";
      }
      // grain
      const id = nctx.createImageData(noise.width, noise.height);
      const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = 110 + Math.random() * 145;
        d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
      }
      nctx.putImageData(id, 0, 0);
      ctx.globalAlpha = (grainAmt / 100) * (stock === "double" ? 0.30 : stock === "500" ? 0.22 : 0.14);
      ctx.globalCompositeOperation = "overlay";
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(noise, 0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      ctx.fillStyle = "rgba(233,244,239,.85)";
      ctx.font = "9px 'IBM Plex Mono', monospace";
      const name = stock === "50" ? "VISION3 50D" : stock === "500" ? "VISION3 500T" : "DOUBLE-X";
      ctx.fillText(name + " · GRANO " + grainAmt + "%", 12, 18);
    }

    container.querySelectorAll("button[data-stock]").forEach((b) => {
      b.addEventListener("click", () => {
        stock = b.dataset.stock;
        container.querySelectorAll("button[data-stock]").forEach((x) => x.classList.toggle("is-on", x === b));
        draw();
      });
    });
    container.querySelector('button[data-halation]').addEventListener("click", (e) => {
      halation = !halation;
      e.currentTarget.classList.toggle("is-on", halation);
      draw();
    });
    const slider = container.querySelector('input[type="range"]');
    slider.addEventListener("input", () => { grainAmt = Number(slider.value); draw(); });
    resize();
    const onResize = () => { resize(); draw(); };
    window.addEventListener("resize", onResize);
    return { destroy() { window.removeEventListener("resize", onResize); } };
  }

  /* ---------------- Paper (DOM) ---------------- */
  function paper(container) {
    container.innerHTML = `
      <div class="paper-stage">
        <div class="paper-light"></div>
        <img src="assets/img/receipt.webp" alt="Recibo iluminado desde atrás">
      </div>
      <div class="demo__bar">
        <label>espesor <input type="range" min="0" max="100" value="45"></label>
        <button data-paper="back" class="is-on">Luz detrás</button>
      </div>
      <div class="demo__note">Esquema: más espesor, menos luz atraviesa la hoja. El texto de la impresión se lee desde atrás.</div>`;
    const stage = container.querySelector(".paper-stage");
    const slider = container.querySelector('input[type="range"]');
    const btn = container.querySelector('button[data-paper]');
    let behind = true;
    function update() {
      const v = Number(slider.value) / 100;
      stage.style.setProperty("--paper", v.toFixed(2));
      stage.classList.toggle("is-front", !behind);
    }
    slider.addEventListener("input", update);
    btn.addEventListener("click", () => {
      behind = !behind;
      btn.classList.toggle("is-on", behind);
      update();
    });
    update();
    return { destroy() {} };
  }

  function create(container, type, opts) {
    switch (type) {
      case "rays": return rays(container, opts || {});
      case "spectrum": return spectrum(container);
      case "lens": return lens(container);
      case "grain": return grain(container);
      case "paper": return paper(container);
      default: return { destroy() {} };
    }
  }

  return { create, waveRGB, hex };
})();
