/* Atlas de luz — lógica de navegación, fichas y demos. */
(function () {
  "use strict";

  const A = window.ATLAS;
  const SEA = window.SEA;
  const DEMOS = window.DEMOS;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DUR = reduce ? 0.01 : 1;

  const nodes = A.nodes;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const cats = Object.fromEntries(A.categories.map((c) => [c.id, c]));
  const nodeOrder = [...nodes].sort((a, b) => a.num.localeCompare(b.num));

  // validate references once
  nodes.forEach((n) => {
    (n.related || []).forEach((r) => {
      if (!byId[r]) console.warn("Atlas: related inexistente", n.id, "→", r);
    });
  });

  const els = {
    map: $("#map"),
    nodes: $("#nodes"),
    edges: $("#edges"),
    legend: $("#legendList"),
    legendAll: $("#legendAll"),
    legendCount: $("#legendCount"),
    panel: $("#panel"),
    panelScroll: $("#panelScroll"),
    panelFicha: $("#panelFicha"),
    panelCat: $("#panelCat"),
    panelClose: $("#panelClose"),
    progressFill: $("#progressFill"),
    progressText: $("#progressText"),
    progressPct: $("#progressPct"),
    depthCurrent: $("#depthCurrent"),
    hudCoords: $("#hudCoords"),
    mini: $("#minimap"),
    miniCoord: $("#miniCoord"),
    intro: $("#intro"),
    searchModal: $("#searchModal"),
    searchInput: $("#searchInput"),
    searchResults: $("#searchResults"),
    aboutModal: $("#aboutModal"),
    tourbar: $("#tourbar"),
    tourStep: $("#tourStep"),
    tourTitle: $("#tourTitle"),
    tourTicks: $("#tourTicks"),
    tourPrev: $("#tourPrev"),
    tourNext: $("#tourNext"),
    tourExit: $("#tourExit"),
    toast: $("#toast")
  };

  const state = {
    selected: null,
    hovered: null,
    filter: null,
    tour: -1,
    demo: null,
    home: { x: 0, y: 18, h: 200 },
    beforeFocus: null,
    visited: new Set(),
    drag: null,
    pointers: new Map(),
    pinch: null,
    moved: false,
    lastFocus: null
  };

  /* ---------- visitas ---------- */
  const STORE = "reblend-atlas-visited-v1";
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) JSON.parse(raw).forEach((id) => { if (byId[id]) state.visited.add(id); });
  } catch (e) { /* sin storage */ }

  function saveVisits() {
    try { localStorage.setItem(STORE, JSON.stringify([...state.visited])); } catch (e) {}
  }

  function updateProgress() {
    const n = state.visited.size;
    const pct = Math.round((n / nodes.length) * 100);
    els.progressText.textContent = n + " / " + nodes.length + " sumergidos";
    els.progressPct.textContent = pct + "%";
    els.progressFill.style.width = pct + "%";
  }

  /* ---------- leyenda ---------- */
  function buildLegend() {
    const frag = document.createDocumentFragment();
    A.categories.forEach((c) => {
      const count = nodes.filter((n) => n.cat === c.id).length;
      const b = document.createElement("button");
      b.className = "cat";
      b.dataset.cat = c.id;
      b.style.setProperty("--c", c.color);
      b.innerHTML = `<span class="cat__dot"></span><span class="cat__name">${c.label}</span><span class="cat__count">${String(count).padStart(2, "0")}</span><span class="cat__bar"></span>`;
      b.addEventListener("click", () => setFilter(state.filter === c.id ? null : c.id));
      frag.appendChild(b);
    });
    els.legend.appendChild(frag);
    els.legendCount.textContent = String(nodes.length).padStart(2, "0");
  }

  function setFilter(catId) {
    state.filter = catId;
    $$(".cat", els.legend).forEach((b) => b.classList.toggle("is-active", b.dataset.cat === catId));
    nodes.forEach((n) => {
      const el = nodeEls[n.id];
      if (!el) return;
      el.classList.toggle("is-dim", !!catId && n.cat !== catId);
    });
    if (!catId) {
      flyTo(state.home.x, state.home.y, state.home.h);
      return;
    }
    const group = nodes.filter((n) => n.cat === catId);
    flyToBounds(group, 34);
  }

  /* ---------- nodos ---------- */
  const nodeEls = {};
  const edgeList = [];
  const edgeByPair = {};

  function buildNodes() {
    const frag = document.createDocumentFragment();
    nodes.forEach((n) => {
      const c = cats[n.cat];
      const b = document.createElement("button");
      b.className = "node" + (n.id === "mapa" ? " node--hub" : "") + (n.id === "mapa" || n.id === "metodo" || n.id === "surface" || n.id === "recetas" ? " node--major" : "");
      b.dataset.id = n.id;
      b.style.setProperty("--c", c.color);
      b.setAttribute("aria-label", n.title + " — " + n.tagline);
      b.innerHTML = `
        <span class="node__halo"></span>
        <span class="node__ring"></span>
        <span class="node__core"></span>
        <span class="node__label">${n.short || n.title}</span>
        <span class="node__tip"><b>${n.title}</b>${n.tagline}</span>`;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        focusNode(n.id, true);
      });
      b.addEventListener("pointerenter", () => { state.hovered = n.id; highlightEdges(n.id); });
      b.addEventListener("pointerleave", () => { state.hovered = null; highlightEdges(state.selected); });
      b.addEventListener("focus", () => { state.hovered = n.id; highlightEdges(n.id); });
      b.addEventListener("blur", () => { state.hovered = null; highlightEdges(state.selected); });
      nodeEls[n.id] = b;
      frag.appendChild(b);
    });
    els.nodes.appendChild(frag);
    updateProgress();
  }

  function buildEdges() {
    const seen = new Set();
    nodes.forEach((n) => {
      (n.related || []).forEach((r) => {
        if (!byId[r]) return;
        const key = [n.id, r].sort().join("|");
        if (seen.has(key)) return;
        seen.add(key);
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.dataset.a = n.id;
        p.dataset.b = r;
        els.edges.appendChild(p);
        edgeList.push(p);
        edgeByPair[key] = p;
      });
    });
  }

  function renderPositions() {
    const w = window.innerWidth, h = window.innerHeight;
    const vw = SEA.view.h * (w / h);
    const vx = SEA.view.x, vy = SEA.view.y, vh = SEA.view.h;
    nodes.forEach((n) => {
      const el = nodeEls[n.id];
      if (!el) return;
      const x = ((n.x - vx) / vw + 0.5) * w;
      const y = (0.5 - (n.y - vy) / vh) * h;
      el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const visible = x > -80 && x < w + 80 && y > -60 && y < h + 60;
      el.style.visibility = visible ? "visible" : "hidden";
    });
    edgeList.forEach((p) => {
      const a = byId[p.dataset.a], b = byId[p.dataset.b];
      if (!a || !b) return;
      const x1 = ((a.x - vx) / vw + 0.5) * w;
      const y1 = (0.5 - (a.y - vy) / vh) * h;
      const x2 = ((b.x - vx) / vw + 0.5) * w;
      const y2 = (0.5 - (b.y - vy) / vh) * h;
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.09;
      const my = (y1 + y2) / 2 - (x2 - x1) * 0.09;
      p.setAttribute("d", `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`);
    });
    els.hudCoords.textContent = "X " + SEA.view.x.toFixed(1) + " · Y " + SEA.view.y.toFixed(1);
    els.miniCoord.textContent = SEA.view.x.toFixed(1) + " / " + SEA.view.y.toFixed(1);
    drawMinimap();
  }

  function highlightEdges(id) {
    edgeList.forEach((p) => {
      const on = id && (p.dataset.a === id || p.dataset.b === id);
      p.classList.toggle("is-lit", !!on);
      const sel = state.selected;
      const rel = sel && (p.dataset.a === sel || p.dataset.b === sel);
      p.classList.toggle("is-related", !!rel && !on);
    });
  }

  /* ---------- cámara ---------- */
  function applyView() {
    SEA.applyView();
    renderPositions();
  }

  function flyTo(x, y, h, done) {
    els.map.classList.add("is-flying");
    gsap.to(SEA.view, {
      x, y, h,
      duration: reduce ? 0.01 : 1.15,
      ease: "power3.inOut",
      onUpdate: applyView,
      onComplete: () => {
        els.map.classList.remove("is-flying");
        applyView();
        if (done) done();
      }
    });
  }

  function flyToBounds(group, pad) {
    const p = pad || 36;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    group.forEach((n) => {
      minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
    });
    const aspect = window.innerWidth / window.innerHeight;
    const h = Math.max(90, Math.min(215, Math.max((maxY - minY + p * 2), (maxX - minX + p * 2) / aspect)));
    flyTo((minX + maxX) / 2, (minY + maxY) / 2, h);
  }

  function resetView() {
    closePanel(false);
    state.filter = null;
    $$(".cat", els.legend).forEach((b) => b.classList.remove("is-active"));
    nodes.forEach((n) => { const el = nodeEls[n.id]; if (el) el.classList.remove("is-dim"); });
    flyTo(state.home.x, state.home.y, state.home.h);
  }

  /* ---------- panel ---------- */
  function catOf(n) { return cats[n.cat]; }

  function compareHTML(img, i) {
    const id = "cmp" + i + "-" + Math.random().toString(36).slice(2, 7);
    return `
      <figure class="figure cmp-figure">
        <div class="cmp" id="${id}">
          <img src="${img.before}" alt="${img.labelA || "Antes"}" loading="lazy">
          <div class="cmp__after"><img src="${img.after}" alt="${img.labelB || "Después"}" loading="lazy"></div>
          <span class="cmp__lab cmp__lab--a">${img.labelA || "A"}</span>
          <span class="cmp__lab cmp__lab--b">${img.labelB || "B"}</span>
          <span class="cmp__line"></span>
          <input type="range" min="0" max="100" value="50" aria-label="Comparar ${img.labelA || "A"} y ${img.labelB || "B"}">
        </div>
        ${img.caption ? `<figcaption>${img.caption}</figcaption>` : ""}
      </figure>`;
  }

  function figuresHTML(n) {
    if (!n.images || !n.images.length) return "";
    return n.images.map((img, i) => {
      if (img.before && img.after) return compareHTML(img, i);
      return `<figure class="figure"><img src="${img.src}" alt="${n.title}" loading="lazy">${img.caption ? `<figcaption>${img.caption}</figcaption>` : ""}</figure>`;
    }).join("");
  }

  const LENSES = [
    ["canon-ef-50-f10l.png", "Canon EF 50 f/1.0L"],
    ["leica-noctilux-50-f12.png", "Leica Noctilux 50 f/1.2"],
    ["zeiss-master-prime-50.png", "Zeiss Master Prime 50"],
    ["cooke-anamorphic-i-42-patent.png", "Cooke Anamorphic 42"],
    ["nikon-af-dx-fisheye-105-f28g.png", "Nikon Fisheye 10.5"],
    ["zeiss-sonnar-50-f15.png", "Zeiss Sonnar 50 f/1.5"],
    ["voigtlander-heliar-1900.png", "Voigtländer Heliar 1900"],
    ["canon-rf-50-f12l.png", "Canon RF 50 f/1.2L"]
  ];

  function lensRackHTML() {
    return `<div class="lensrack">${LENSES.map(([f, name]) => `
      <figure><img src="assets/img/lenses/${f}" alt="${name}" loading="lazy"><figcaption>${name}</figcaption></figure>`).join("")}</div>`;
  }

  function panelHTML(n) {
    const c = catOf(n);
    const body = (n.body || []).map((p) => `<p>${p}</p>`).join("");
    const how = (n.how || []).length ? `<section class="sec"><h3 class="sec__title"><b>01</b> Cómo se usa</h3><ol class="steps">${n.how.map((s) => `<li>${s}</li>`).join("")}</ol></section>` : "";
    const settings = (n.settings || []).length ? `<section class="sec"><h3 class="sec__title"><b>02</b> Ajustes</h3><table class="settings">${n.settings.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table></section>` : "";
    const yes = (n.yes || []).length ? `<div class="note note--yes"><h4>Cuándo sí</h4><ul>${n.yes.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : "";
    const no = (n.no || []).length ? `<div class="note note--no"><h4>Cuándo no</h4><ul>${n.no.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : "";
    const twocol = (yes || no) ? `<section class="sec"><h3 class="sec__title"><b>03</b> Criterio</h3><div class="twocol">${yes}${no}</div></section>` : "";
    const demo = n.demo ? `<div class="demo" data-demo="${n.demo}" data-mode="${n.demoMode || ""}"></div>` : "";
    const recipe = n.recipe ? `<div class="recipe"><h4>Receta de trabajo</h4><p>${n.recipe}</p></div>` : "";
    const related = (n.related || []).length ? `<section class="sec"><h3 class="sec__title"><b>04</b> Sigue el hilo</h3><div class="chips">${n.related.map((r) => {
      const t = byId[r]; if (!t) return "";
      return `<button class="chip" data-go="${r}" style="--accent:${cats[t.cat].color}">${t.short || t.title}</button>`;
    }).join("")}</div></section>` : "";
    const source = n.source ? `<a class="panel__source" href="${n.source}" target="_blank" rel="noopener">Guía oficial <span aria-hidden="true">↗</span></a>` : "";
    return `
      <div class="panel__num">FICHA ${n.num} · ${c.label.toUpperCase()} · ${n.depth} M</div>
      <h2>${n.title}</h2>
      <p class="panel__tagline">${n.tagline}</p>
      <p class="panel__lead">${n.lead}</p>
      ${body}
      ${figuresHTML(n)}
      ${n.id === "lentes" ? lensRackHTML() : ""}
      ${how}
      ${settings}
      ${twocol}
      ${demo}
      ${recipe}
      ${related}
      ${source}
      <div class="panel__foot">Build ${A.meta.build} · ${A.meta.buildDate} · ${A.meta.blender}.<br>Los nombres de la UI están en inglés porque así aparecen en Blender.</div>`;
  }

  function initCompares(root) {
    $$(".cmp", root).forEach((cmp) => {
      const range = $('input[type="range"]', cmp);
      const after = $(".cmp__after", cmp);
      const line = $(".cmp__line", cmp);
      const update = () => {
        const v = Number(range.value);
        after.style.clipPath = `inset(0 0 0 ${v}%)`;
        line.style.left = v + "%";
      };
      range.addEventListener("input", update);
      update();
    });
  }

  function openPanel(n) {
    const c = catOf(n);
    els.panel.style.setProperty("--accent", c.color);
    els.panelFicha.textContent = n.num;
    els.panelCat.textContent = c.label;
    els.panelScroll.innerHTML = panelHTML(n);
    initCompares(els.panelScroll);
    els.panelScroll.scrollTop = 0;
    els.panel.classList.add("is-open");
    els.panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("panel-open");
    if (state.demo && state.demo.destroy) state.demo.destroy();
    state.demo = null;
    const d = $(".demo", els.panelScroll);
    if (d && DEMOS) state.demo = DEMOS.create(d, n.demo, { mode: n.demoMode });
    $$(".chip", els.panelScroll).forEach((b) => b.addEventListener("click", () => focusNode(b.dataset.go, true)));
    // depth marker
    const pct = Math.max(0, Math.min(100, (n.depth / 120) * 100));
    els.depthCurrent.style.top = pct + "%";
    els.depthCurrent.dataset.depth = n.depth + " m";
    // visited
    state.visited.add(n.id);
    saveVisits();
    updateProgress();
    const el = nodeEls[n.id];
    if (el) el.classList.add("is-visited");
  }

  function closePanel(returnView) {
    if (!state.selected && !els.panel.classList.contains("is-open")) return;
    els.panel.classList.remove("is-open");
    els.panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("panel-open");
    if (state.demo && state.demo.destroy) state.demo.destroy();
    state.demo = null;
    if (state.selected && nodeEls[state.selected]) nodeEls[state.selected].classList.remove("is-active");
    state.selected = null;
    highlightEdges(null);
    els.depthCurrent.style.top = "0%";
    els.depthCurrent.dataset.depth = "0 m";
    if (returnView !== false && state.beforeFocus) {
      const b = state.beforeFocus;
      state.beforeFocus = null;
      flyTo(b.x, b.y, b.h);
    }
    if (location.hash) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { location.hash = ""; } }
  }

  function focusNode(id, fromMap) {
    const n = byId[id];
    if (!n) return;
    if (state.tour >= 0 && A.tourOrder.includes(id)) updateTour(id);
    if (!els.panel.classList.contains("is-open")) {
      state.beforeFocus = { x: SEA.view.x, y: SEA.view.y, h: SEA.view.h };
    }
    if (state.selected && nodeEls[state.selected]) nodeEls[state.selected].classList.remove("is-active");
    state.selected = id;
    const el = nodeEls[id];
    if (el) {
      el.classList.add("is-active");
      el.classList.add("is-visited");
    }
    highlightEdges(id);
    openPanel(n);
    const mobile = window.matchMedia("(max-width: 900px)").matches;
    const panelW = mobile ? 0 : Math.min(520, window.innerWidth * 0.48);
    const targetH = mobile ? 130 : 108;
    const offsetX = mobile ? 0 : (panelW / 2 / window.innerWidth) * targetH * (window.innerWidth / window.innerHeight);
    const offsetY = mobile ? -targetH * 0.38 : 0;
    flyTo(n.x + offsetX, n.y + offsetY, targetH);
    try { history.replaceState(null, "", "#" + id); } catch (e) { location.hash = id; }
    if (fromMap) els.panelScroll.scrollTop = 0;
  }

  /* ---------- minimapa ---------- */
  const MINI = { minX: -118, maxX: 118, minY: -72, maxY: 108 };
  function drawMinimap() {
    const cv = els.mini;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(3,11,14,.72)";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(120,200,190,.08)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const x = (W / 6) * i, y = (H / 5) * i;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    const px = (x) => ((x - MINI.minX) / (MINI.maxX - MINI.minX)) * W;
    const py = (y) => H - ((y - MINI.minY) / (MINI.maxY - MINI.minY)) * H;
    nodes.forEach((n) => {
      const c = cats[n.cat];
      const isSel = state.selected === n.id;
      ctx.fillStyle = c.color;
      ctx.globalAlpha = isSel ? 1 : 0.55;
      const r = isSel ? 4 : n.id === "mapa" ? 3 : 1.8;
      ctx.beginPath(); ctx.arc(px(n.x), py(n.y), r, 0, Math.PI * 2); ctx.fill();
    });
    // viewport rect
    const w = SEA.view.h * (window.innerWidth / window.innerHeight);
    const x1 = px(SEA.view.x - w / 2), x2 = px(SEA.view.x + w / 2);
    const y1 = py(SEA.view.y + SEA.view.h / 2), y2 = py(SEA.view.y - SEA.view.h / 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(233,244,239,.7)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    // crosshair
    ctx.strokeStyle = "rgba(99,232,212,.25)";
    ctx.beginPath(); ctx.moveTo(px(SEA.view.x) - 6, py(SEA.view.y)); ctx.lineTo(px(SEA.view.x) + 6, py(SEA.view.y)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px(SEA.view.x), py(SEA.view.y) - 6); ctx.lineTo(px(SEA.view.x), py(SEA.view.y) + 6); ctx.stroke();
  }

  els.mini.addEventListener("click", (e) => {
    const r = els.mini.getBoundingClientRect();
    const x = MINI.minX + ((e.clientX - r.left) / r.width) * (MINI.maxX - MINI.minX);
    const y = MINI.minY + (1 - (e.clientY - r.top) / r.height) * (MINI.maxY - MINI.minY);
    closePanel(false);
    flyTo(x, y, Math.min(SEA.view.h, 120));
  });

  /* ---------- interacción del mapa ---------- */
  function onWheel(e) {
    e.preventDefault();
    const before = SEA.unproject(e.clientX, e.clientY);
    const factor = Math.exp(e.deltaY * 0.0012);
    const h = Math.max(70, Math.min(215, SEA.view.h * factor));
    SEA.view.h = h;
    const after = SEA.unproject(e.clientX, e.clientY);
    SEA.view.x += before.x - after.x;
    SEA.view.y += before.y - after.y;
    clampView();
    applyView();
  }

  function clampView() {
    SEA.view.h = Math.max(70, Math.min(215, SEA.view.h));
    SEA.view.x = Math.max(-125, Math.min(125, SEA.view.x));
    SEA.view.y = Math.max(-80, Math.min(120, SEA.view.y));
  }

  function onPointerDown(e) {
    if (e.target.closest(".node")) return;
    els.map.setPointerCapture(e.pointerId);
    state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (state.pointers.size === 1) {
      state.drag = { x: e.clientX, y: e.clientY, vx: SEA.view.x, vy: SEA.view.y };
      state.moved = false;
      els.map.classList.add("is-dragging");
    } else if (state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      state.pinch = { d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), h: SEA.view.h };
      state.drag = null;
    }
  }

  function onPointerMove(e) {
    if (state.pointers.has(e.pointerId)) state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (state.pinch && state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      SEA.view.h = Math.max(70, Math.min(215, state.pinch.h * (state.pinch.d / Math.max(1, d))));
      applyView();
      return;
    }
    if (!state.drag) return;
    const dx = e.clientX - state.drag.x;
    const dy = e.clientY - state.drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) state.moved = true;
    SEA.view.x = state.drag.vx - (dx / window.innerWidth) * SEA.view.h * (window.innerWidth / window.innerHeight);
    SEA.view.y = state.drag.vy + (dy / window.innerHeight) * SEA.view.h;
    clampView();
    applyView();
  }

  function onPointerUp(e) {
    state.pointers.delete(e.pointerId);
    if (state.pointers.size < 2) state.pinch = null;
    if (state.drag && !state.moved && !e.target.closest(".node")) closePanel();
    state.drag = null;
    els.map.classList.remove("is-dragging");
  }

  els.map.addEventListener("wheel", onWheel, { passive: false });
  els.map.addEventListener("pointerdown", onPointerDown);
  els.map.addEventListener("pointermove", onPointerMove);
  els.map.addEventListener("pointerup", onPointerUp);
  els.map.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("pointermove", (e) => SEA.setMouse(e.clientX, e.clientY), { passive: true });

  /* ---------- búsqueda ---------- */
  let searchRows = [];
  let searchSel = 0;

  function openSearch() {
    openModal(els.searchModal);
    els.searchInput.value = "";
    renderSearch("");
    setTimeout(() => els.searchInput.focus(), 60);
  }

  function renderSearch(q) {
    const query = q.trim().toLowerCase();
    const list = nodes.filter((n) => {
      if (!query) return true;
      const c = cats[n.cat];
      const hay = [n.title, n.short, n.tagline, n.lead, c.label, (n.body || []).join(" "), (n.how || []).join(" ")].join(" ").toLowerCase();
      return hay.includes(query);
    });
    searchSel = 0;
    if (!list.length) {
      els.searchResults.innerHTML = '<div class="search__empty">Sin resultados. Probá “caústica”, “vidrio”, “film” o “lente”.</div>';
      searchRows = [];
      return;
    }
    els.searchResults.innerHTML = list.map((n) => {
      const c = cats[n.cat];
      return `<button class="search__row" data-id="${n.id}" style="--accent:${c.color}">
        <i>${n.num}</i>
        <span><b>${n.title}</b><span>${n.tagline}</span></span>
        <em>${c.label}</em>
      </button>`;
    }).join("");
    searchRows = $$(".search__row", els.searchResults);
    searchRows.forEach((row, i) => {
      row.addEventListener("click", () => {
        closeModal(els.searchModal);
        focusNode(row.dataset.id, true);
      });
      row.addEventListener("pointerenter", () => { searchSel = i; paintSearch(); });
    });
    paintSearch();
  }

  function paintSearch() {
    searchRows.forEach((r, i) => r.classList.toggle("is-sel", i === searchSel));
    const cur = searchRows[searchSel];
    if (cur) cur.scrollIntoView({ block: "nearest" });
  }

  els.searchInput.addEventListener("input", () => renderSearch(els.searchInput.value));
  els.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); searchSel = Math.min(searchRows.length - 1, searchSel + 1); paintSearch(); }
    if (e.key === "ArrowUp") { e.preventDefault(); searchSel = Math.max(0, searchSel - 1); paintSearch(); }
    if (e.key === "Enter" && searchRows[searchSel]) {
      const id = searchRows[searchSel].dataset.id;
      closeModal(els.searchModal);
      focusNode(id, true);
    }
  });

  /* ---------- modales ---------- */
  function openModal(m) {
    $$(".modal.is-open").forEach((x) => { if (x !== m) x.classList.remove("is-open"); });
    m.classList.add("is-open");
  }
  function closeModal(m) { m.classList.remove("is-open"); }
  $$("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal($("#" + b.dataset.close))));
  $$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModal(m); }));

  /* ---------- ruta guiada ---------- */
  function buildTour() {
    els.tourTicks.innerHTML = A.tourOrder.map(() => "<i></i>").join("");
  }

  function startTour(fromIntro) {
    state.tour = 0;
    els.tourbar.hidden = false;
    updateTour(A.tourOrder[0]);
    const go = () => focusNode(A.tourOrder[0], true);
    if (fromIntro) setTimeout(go, reduce ? 0 : 700); else go();
  }

  function updateTour(id) {
    const i = A.tourOrder.indexOf(id);
    if (i < 0) return;
    state.tour = i;
    els.tourStep.textContent = (i + 1) + " / " + A.tourOrder.length;
    els.tourTitle.textContent = byId[id] ? byId[id].title : "";
    els.tourPrev.disabled = i === 0;
    els.tourNext.disabled = i === A.tourOrder.length - 1;
    $$("i", els.tourTicks).forEach((el, k) => el.classList.toggle("on", k <= i));
  }

  function tourStep(dir) {
    if (state.tour < 0) return;
    const next = state.tour + dir;
    if (next < 0 || next >= A.tourOrder.length) return;
    focusNode(A.tourOrder[next], true);
  }

  function endTour() {
    state.tour = -1;
    els.tourbar.hidden = true;
  }

  els.tourPrev.addEventListener("click", () => tourStep(-1));
  els.tourNext.addEventListener("click", () => tourStep(1));
  els.tourExit.addEventListener("click", endTour);

  /* ---------- intro ---------- */
  function hideIntro() {
    document.body.classList.remove("intro-active");
    els.intro.classList.add("is-gone");
    setTimeout(() => { els.intro.style.display = "none"; }, 850);
  }

  $("#enterBtn").addEventListener("click", hideIntro);
  $("#tourBtn").addEventListener("click", () => { hideIntro(); startTour(true); });
  $("#brand").addEventListener("click", () => { endTour(); resetView(); });
  els.legendAll.addEventListener("click", () => { setFilter(null); });
  els.panelClose.addEventListener("click", () => closePanel());
  $("#resetVisits").addEventListener("click", () => {
    state.visited.clear();
    saveVisits();
    updateProgress();
    $$(".node.is-visited").forEach((n) => n.classList.remove("is-visited"));
    showToast("Visitas reiniciadas");
  });

  $$('[data-action="search"]').forEach((b) => b.addEventListener("click", openSearch));
  $$('[data-action="tour"]').forEach((b) => b.addEventListener("click", () => { hideIntro(); startTour(false); }));
  $$('[data-action="about"]').forEach((b) => b.addEventListener("click", () => openModal(els.aboutModal)));

  /* ---------- teclado ---------- */
  window.addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement && document.activeElement.tagName);
    if (e.key === "Escape") {
      if (els.searchModal.classList.contains("is-open")) return closeModal(els.searchModal);
      if (els.aboutModal.classList.contains("is-open")) return closeModal(els.aboutModal);
      if (state.tour >= 0) return endTour();
      return closePanel();
    }
    if (typing) return;
    if (e.key === "/") { e.preventDefault(); openSearch(); }
    if (e.key === "?" || (e.shiftKey && e.key === "/")) { e.preventDefault(); openModal(els.aboutModal); }
    if (e.key.toLowerCase() === "r") { e.preventDefault(); hideIntro(); startTour(false); }
    if (e.key === "ArrowRight" && state.selected) {
      const i = nodeOrder.findIndex((n) => n.id === state.selected);
      const n = nodeOrder[Math.min(nodeOrder.length - 1, i + 1)];
      if (n) focusNode(n.id, true);
    }
    if (e.key === "ArrowLeft" && state.selected) {
      const i = nodeOrder.findIndex((n) => n.id === state.selected);
      const n = nodeOrder[Math.max(0, i - 1)];
      if (n) focusNode(n.id, true);
    }
  });

  /* ---------- toast ---------- */
  let toastTimer;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-on"), 2200);
  }

  /* ---------- arranque ---------- */
  function init() {
    SEA.init();
    buildLegend();
    buildNodes();
    buildEdges();
    buildTour();
    updateProgress();
    applyView();

    // intro: visible de entrada; el mar ya aporta el movimiento.
    // No se anima la opacidad del contenido esencial: si la pestaña está en
    // segundo plano, rAF se pausa y la intro quedaría a medio revelar.

    // deep link
    const hash = decodeURIComponent(location.hash.replace("#", ""));
    if (hash && byId[hash]) {
      hideIntro();
      setTimeout(() => focusNode(hash, true), 120);
    }

    window.addEventListener("resize", () => {
      applyView();
      if (state.selected) {
        // keep the focused node in view after rotation
        const n = byId[state.selected];
        if (n) {
          const mobile = window.matchMedia("(max-width: 900px)").matches;
          const panelW = mobile ? 0 : Math.min(520, window.innerWidth * 0.48);
          const targetH = mobile ? 130 : 108;
          const offsetX = mobile ? 0 : (panelW / 2 / window.innerWidth) * targetH * (window.innerWidth / window.innerHeight);
          SEA.view.x = n.x + offsetX;
          SEA.view.y = n.y + (mobile ? -targetH * 0.38 : 0);
          SEA.view.h = targetH;
          applyView();
        }
      }
    });
  }

  init();
})();
