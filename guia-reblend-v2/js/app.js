/* El Reino de Reblend — diario de misiones, ruta y progreso. */
(function () {
  "use strict";

  const A = window.ATLAS;
  const W = window.WORLD;
  const REALM = window.REALM;
  const DEMOS = window.DEMOS;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const byId = Object.fromEntries(A.nodes.map((n) => [n.id, n]));
  const regionById = Object.fromEntries(W.regions.map((r) => [r.id, r]));
  const order = [...A.nodes].sort((a, b) => a.num.localeCompare(b.num));

  const els = {
    journal: $("#journal"),
    journalScroll: $("#journalScroll"),
    journalKicker: $("#journalKicker"),
    journalRegion: $("#journalRegion"),
    journalClose: $("#journalClose"),
    journalComplete: $("#journalComplete"),
    journalNext: $("#journalNext"),
    journalStamp: $("#journalStamp"),
    legend: $("#legendList"),
    legendAll: $("#legendAll"),
    rankNumeral: $("#rankNumeral"),
    rankName: $("#rankName"),
    rankText: $("#rankText"),
    rankFill: $("#rankFill"),
    diarioList: $("#diarioList"),
    diarioFilter: $("#diarioFilter"),
    diarioModal: $("#diarioModal"),
    searchModal: $("#searchModal"),
    searchInput: $("#searchInput"),
    searchResults: $("#searchResults"),
    fuentesModal: $("#fuentesModal"),
    intro: $("#intro"),
    routebar: $("#routebar"),
    routeStep: $("#routeStep"),
    routeTitle: $("#routeTitle"),
    routeTicks: $("#routeTicks"),
    routePrev: $("#routePrev"),
    routeNext: $("#routeNext"),
    routeExit: $("#routeExit"),
    toast: $("#toast"),
    map: $("#map")
  };

  const state = {
    selected: null,
    route: -1,
    completed: new Set(),
    region: null,
    demo: null,
    searchRows: [],
    searchSel: 0
  };

  const STORE = "reblend-realm-done-v1";
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) JSON.parse(raw).forEach((id) => { if (byId[id]) state.completed.add(id); });
  } catch (e) {}

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify([...state.completed])); } catch (e) {}
  }

  /* ---------- progreso ---------- */
  function rankFor(n) {
    let out = W.ranks[0];
    W.ranks.forEach((r) => { if (n >= r.at) out = r; });
    return out;
  }

  function updateProgress() {
    const n = state.completed.size;
    const total = A.nodes.length;
    const r = rankFor(n);
    els.rankNumeral.textContent = r.numeral;
    els.rankName.textContent = r.name;
    els.rankText.textContent = n + " / " + total + " misiones selladas";
    els.rankFill.style.width = Math.round((n / total) * 100) + "%";
    const dp = document.getElementById("dockProgress");
    if (dp) dp.textContent = n + " / " + total + " misiones selladas";
    REALM.setCompleted(state.completed);
  }

  /* ---------- leyenda ---------- */
  function buildLegend() {
    const frag = document.createDocumentFragment();
    W.regions.forEach((r) => {
      const count = A.nodes.filter((n) => n.cat === r.id).length;
      const b = document.createElement("button");
      b.className = "region";
      b.dataset.region = r.id;
      b.style.setProperty("--c", r.color);
      b.innerHTML = `<span class="region__dot"></span><span class="region__name">${r.short}</span><span class="region__count">${String(count).padStart(2, "0")}</span>`;
      b.addEventListener("click", () => toggleRegion(r.id));
      frag.appendChild(b);

      const dock = document.getElementById("dockRegions");
      if (dock) {
        const d = document.createElement("button");
        d.className = "dock-region";
        d.style.setProperty("--c", r.color);
        d.innerHTML = `<span>${r.short}</span><b>${String(count).padStart(2, "0")}</b>`;
        d.addEventListener("click", () => { toggleRegion(r.id); });
        dock.appendChild(d);
      }
    });
    els.legend.appendChild(frag);
  }

  function toggleRegion(id) {
    state.region = state.region === id ? null : id;
    $$(".region", els.legend).forEach((b) => b.classList.toggle("is-active", b.dataset.region === state.region));
    REALM.setFilter(state.region);
    if (state.region) {
      REALM.focusRegion(state.region);
      const r = regionById[state.region];
      showToast(r.name + " · " + A.nodes.filter((n) => n.cat === state.region).length + " misiones");
    } else {
      REALM.flyHome();
    }
  }

  /* ---------- ilustraciones ---------- */
  function compareHTML(img, i) {
    const id = "cmp" + i + "-" + Math.random().toString(36).slice(2, 7);
    return `<figure class="illum">
      <div class="cmp" id="${id}">
        <img src="${img.before}" alt="${img.labelA || "Antes"}" loading="lazy">
        <div class="cmp__after"><img src="${img.after}" alt="${img.labelB || "Después"}" loading="lazy"></div>
        <span class="cmp__lab cmp__lab--a">${img.labelA || "A"}</span>
        <span class="cmp__lab cmp__lab--b">${img.labelB || "B"}</span>
        <span class="cmp__line"></span>
        <input type="range" min="0" max="100" value="50" aria-label="Comparar">
      </div>
      ${img.caption ? `<figcaption>${img.caption}</figcaption>` : ""}
    </figure>`;
  }

  function figuresHTML(n) {
    if (!n.images || !n.images.length) return "";
    return `<section class="qsec"><h3 class="qsec__title">Ilustraciones del archivo</h3>${n.images.map((img, i) => {
      if (img.before && img.after) return compareHTML(img, i);
      return `<figure class="illum"><img src="${img.src}" alt="${n.title}" loading="lazy">${img.caption ? `<figcaption>${img.caption}</figcaption>` : ""}</figure>`;
    }).join("")}</section>`;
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

  function initCompares(root) {
    $$(".cmp", root).forEach((cmp) => {
      const range = $('input[type="range"]', cmp);
      const after = $(".cmp__after", cmp);
      const line = $(".cmp__line", cmp);
      const update = () => {
        const v = Number(range.value);
        after.style.clipPath = "inset(0 0 0 " + v + "%)";
        line.style.left = v + "%";
      };
      range.addEventListener("input", update);
      update();
    });
  }

  function stars(d) {
    return `<span class="stars" aria-label="${d} de 5">${"★".repeat(d)}${"☆".repeat(5 - d)}</span>`;
  }

  /* ---------- diario / misión ---------- */
  function nextQuest(id) {
    if (state.route >= 0) {
      const i = W.route.indexOf(id);
      if (i >= 0 && i < W.route.length - 1) return W.route[i + 1];
    }
    const i = order.findIndex((n) => n.id === id);
    return order[(i + 1) % order.length].id;
  }

  function renderJournal(id) {
    const n = byId[id];
    const p = W.places[id];
    const r = regionById[n.cat];
    const done = state.completed.has(id);
    els.journal.style.setProperty("--accent", r.color);
    els.journalKicker.textContent = "Misión " + n.num + " / " + A.nodes.length;
    els.journalRegion.textContent = r.name;
    els.journal.classList.toggle("is-done", done);
    els.journalStamp.classList.toggle("is-on", done);
    els.journalComplete.textContent = done ? "Romper el sello" : "Sellar misión";
    els.journalComplete.classList.toggle("is-done", done);

    const stage = p.stage ? `<span class="meta__item"><em>Ruta</em> etapa ${p.stage} de ${W.route.length}</span>` : `<span class="meta__item"><em>Ruta</em> fuera de ruta</span>`;
    const body = (n.body || []).map((t) => `<p>${t}</p>`).join("");
    const how = (n.how || []).length ? `<section class="qsec"><h3 class="qsec__title">Pasos de la misión</h3><ol class="qsteps">${n.how.map((s, i) => `<li><b>${String(i + 1).padStart(2, "0")}</b><span>${s}</span></li>`).join("")}</ol></section>` : "";
    const settings = (n.settings || []).length ? `<section class="qsec"><h3 class="qsec__title">Ajustes del oficio</h3><table class="qtable">${n.settings.map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`).join("")}</table></section>` : "";
    const warn = (n.no || []).length ? `<section class="qsec"><h3 class="qsec__title qsec__title--warn">Advertencias del gremio</h3><ul class="qwarn">${n.no.map((x) => `<li>${x}</li>`).join("")}</ul></section>` : "";
    const recipe = n.recipe ? `<aside class="loot"><h4>Botín / receta</h4><p>${n.recipe}</p></aside>` : "";
    const related = (n.related || []).length ? `<section class="qsec"><h3 class="qsec__title">Misiones vinculadas</h3><div class="qchips">${n.related.map((rid) => {
      const t = byId[rid]; if (!t) return "";
      return `<button class="qchip" data-go="${rid}" style="--c:${regionById[t.cat].color}">${W.places[rid].name}</button>`;
    }).join("")}</div></section>` : "";
    const demo = n.demo ? `<section class="qsec"><h3 class="qsec__title">Espejo de observación</h3><div class="scrying"><div class="demo" data-demo="${n.demo}" data-mode="${n.demoMode || ""}"></div><span class="scrying__note">Esquema de estudio · no es un render de Reblend</span></div></section>` : "";
    const source = n.source ? `<a class="qsource" href="${n.source}" target="_blank" rel="noopener">Consultar la crónica oficial ↗</a>` : "";

    els.journalScroll.innerHTML = `
      <div class="quest__num">FICHA ${n.num} · ${r.short.toUpperCase()} ${p.stage ? "· ETAPA " + p.stage : ""}</div>
      <h2>${p.name}</h2>
      <p class="quest__real">${n.title} · ${r.name}</p>
      <p class="quest__objective">${n.lead}</p>
      <div class="quest__meta">
        <span class="meta__item"><em>Dificultad</em> ${stars(p.difficulty)}</span>
        <span class="meta__item"><em>Otorga</em> ${p.giver}</span>
        <span class="meta__item"><em>Recompensa</em> ${p.reward}</span>
        ${stage}
      </div>
      <section class="qsec qsec--story"><h3 class="qsec__title">Relato del gremio</h3><div class="quest__body">${body}</div></section>
      ${figuresHTML(n)}
      ${n.id === "lentes" ? `<section class="qsec"><h3 class="qsec__title">El gabinete de lentes</h3>${lensRackHTML()}</section>` : ""}
      ${how}
      ${settings}
      ${warn}
      ${demo}
      ${recipe}
      ${related}
      ${source}
      <div class="quest__foot">Crónica levantada de la guía oficial y de la build <b>${A.meta.build}</b> (${A.meta.buildDate}). Si la UI difiere, gana la UI.</div>`;

    initCompares(els.journalScroll);
    if (state.demo && state.demo.destroy) state.demo.destroy();
    state.demo = null;
    const d = $(".demo", els.journalScroll);
    if (d) state.demo = DEMOS.create(d, n.demo, { mode: n.demoMode });

    $$(".qchip", els.journalScroll).forEach((b) => b.addEventListener("click", () => openQuest(b.dataset.go)));
    els.journalNext.dataset.next = nextQuest(id);
    els.journalNext.textContent = done ? "Siguiente misión →" : "Siguiente →";
  }

  function openQuest(id, opts) {
    const n = byId[id];
    if (!n) return;
    if (state.route >= 0 && W.route.includes(id)) updateRoute(id);
    state.selected = id;
    REALM.setSelected(id);
    renderJournal(id);
    els.journal.classList.add("is-open");
    els.journal.setAttribute("aria-hidden", "false");
    document.body.classList.add("journal-open");
    els.journalScroll.scrollTop = 0;
    REALM.focusQuest(id);
    try { history.replaceState(null, "", "#" + id); } catch (e) { location.hash = id; }
    if (opts && opts.fromRoute) els.journalScroll.scrollTop = 0;
  }

  function closeJournal() {
    els.journal.classList.remove("is-open");
    els.journal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("journal-open");
    if (state.demo && state.demo.destroy) state.demo.destroy();
    state.demo = null;
    state.selected = null;
    REALM.setSelected(null);
    if (location.hash) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { location.hash = ""; } }
  }

  function toggleComplete() {
    const id = state.selected;
    if (!id) return;
    const n = byId[id];
    const p = W.places[id];
    const was = state.completed.has(id);
    if (was) {
      state.completed.delete(id);
      showToast("Sello roto: " + p.name);
    } else {
      state.completed.add(id);
      const xp = 100 + p.difficulty * 25;
      showToast("Misión sellada · +" + xp + " XP · " + p.reward);
    }
    save();
    updateProgress();
    els.journal.classList.toggle("is-done", !was);
    els.journalStamp.classList.toggle("is-on", !was);
    els.journalComplete.textContent = was ? "Sellar misión" : "Romper el sello";
    els.journalComplete.classList.toggle("is-done", !was);
    if (state.route >= 0 && state.route === W.route.length - 1 && !was) {
      showToast("Ruta del aprendiz completada");
    }
    if ($("#diarioModal").classList.contains("is-open")) renderDiario(els.diarioFilter.value);
  }

  /* ---------- diario modal ---------- */
  function renderDiario(filter) {
    const q = (filter || "").trim().toLowerCase();
    let html = "";
    W.regions.forEach((r) => {
      const list = A.nodes.filter((n) => {
        if (n.cat !== r.id) return false;
        if (!q) return true;
        const p = W.places[n.id];
        return (p.name + " " + n.title + " " + p.giver).toLowerCase().includes(q);
      });
      if (!list.length) return;
      html += `<div class="ledger__group"><h4 style="--c:${r.color}">${r.name} <span>${list.length}</span></h4>`;
      list.forEach((n) => {
        const p = W.places[n.id];
        const done = state.completed.has(n.id);
        html += `<button class="ledger__row ${done ? "is-done" : ""}" data-id="${n.id}" style="--c:${r.color}">
          <span class="ledger__num">${n.num}</span>
          <span class="ledger__name"><b>${p.name}</b><small>${n.title} · ${p.giver}</small></span>
          <span class="ledger__stars">${"★".repeat(p.difficulty)}</span>
          <span class="ledger__seal">${done ? "✓" : ""}</span>
        </button>`;
      });
      html += "</div>";
    });
    if (!html) html = `<p class="ledger__empty">No hay misiones que coincidan con “${filter}”.</p>`;
    els.diarioList.innerHTML = html;
    $$(".ledger__row", els.diarioList).forEach((b) => b.addEventListener("click", () => {
      closeModal(els.diarioModal);
      openQuest(b.dataset.id);
    }));
  }

  /* ---------- búsqueda ---------- */
  function openSearch() {
    openModal(els.searchModal);
    els.searchInput.value = "";
    renderSearch("");
    setTimeout(() => els.searchInput.focus(), 60);
  }

  function renderSearch(q) {
    const query = q.trim().toLowerCase();
    const list = A.nodes.filter((n) => {
      if (!query) return true;
      const p = W.places[n.id];
      return (p.name + " " + n.title + " " + n.tagline + " " + p.giver + " " + n.lead).toLowerCase().includes(query);
    });
    state.searchSel = 0;
    if (!list.length) {
      els.searchResults.innerHTML = `<div class="search__empty">El escriba no encontró esa misión.</div>`;
      state.searchRows = [];
      return;
    }
    els.searchResults.innerHTML = list.map((n) => {
      const p = W.places[n.id];
      const r = regionById[n.cat];
      return `<button class="search__row" data-id="${n.id}" style="--c:${r.color}">
        <i>${n.num}</i><span><b>${p.name}</b><small>${n.title} · ${r.short}</small></span><em>${"★".repeat(p.difficulty)}</em>
      </button>`;
    }).join("");
    state.searchRows = $$(".search__row", els.searchResults);
    state.searchRows.forEach((row, i) => {
      row.addEventListener("click", () => { closeModal(els.searchModal); openQuest(row.dataset.id); });
      row.addEventListener("pointerenter", () => { state.searchSel = i; paintSearch(); });
    });
    paintSearch();
  }

  function paintSearch() {
    state.searchRows.forEach((r, i) => r.classList.toggle("is-sel", i === state.searchSel));
    const cur = state.searchRows[state.searchSel];
    if (cur) cur.scrollIntoView({ block: "nearest" });
  }

  /* ---------- ruta ---------- */
  function buildRoute() {
    els.routeTicks.innerHTML = W.route.map(() => "<i></i>").join("");
  }

  function startRoute(fromIntro) {
    state.route = 0;
    els.routebar.hidden = false;
    REALM.setRouteActive(true);
    updateRoute(W.route[0]);
    const go = () => openQuest(W.route[0], { fromRoute: true });
    if (fromIntro) setTimeout(go, reduce ? 0 : 500); else go();
  }

  function updateRoute(id) {
    const i = W.route.indexOf(id);
    if (i < 0) return;
    state.route = i;
    els.routeStep.textContent = "Etapa " + (i + 1) + " / " + W.route.length;
    els.routeTitle.textContent = W.places[id].name;
    els.routePrev.disabled = i === 0;
    els.routeNext.disabled = i === W.route.length - 1;
    $$("i", els.routeTicks).forEach((el, k) => el.classList.toggle("on", k <= i));
  }

  function routeStep(dir) {
    if (state.route < 0) return;
    const next = state.route + dir;
    if (next < 0 || next >= W.route.length) return;
    openQuest(W.route[next], { fromRoute: true });
  }

  function endRoute() {
    state.route = -1;
    els.routebar.hidden = true;
    REALM.setRouteActive(false);
  }

  /* ---------- modales ---------- */
  function openModal(m) {
    $$(".modal.is-open").forEach((x) => { if (x !== m) x.classList.remove("is-open"); });
    m.classList.add("is-open");
  }
  function closeModal(m) { m.classList.remove("is-open"); }

  /* ---------- toast ---------- */
  let toastTimer;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-on"), 2800);
  }

  /* ---------- intro ---------- */
  function hideIntro() {
    document.body.classList.remove("intro-active");
    els.intro.classList.add("is-gone");
    setTimeout(() => { els.intro.style.display = "none"; }, 800);
    setTimeout(() => { const m = REALM.getMap(); if (m) { m.invalidateSize(); REALM.flyHome(); } }, 120);
  }

  /* ---------- init ---------- */
  function init() {
    REALM.init({
      onQuest: (id) => openQuest(id),
      onRegion: (id) => toggleRegion(id),
      onBlank: () => closeJournal()
    });
    buildLegend();
    buildRoute();
    updateProgress();
    renderDiario("");

    els.legendAll.addEventListener("click", () => {
      state.region = null;
      $$(".region", els.legend).forEach((b) => b.classList.remove("is-active"));
      REALM.setFilter(null);
      REALM.flyHome();
    });
    els.journalClose.addEventListener("click", closeJournal);
    els.journalComplete.addEventListener("click", toggleComplete);
    els.journalNext.addEventListener("click", () => openQuest(els.journalNext.dataset.next));
    els.routePrev.addEventListener("click", () => routeStep(-1));
    els.routeNext.addEventListener("click", () => routeStep(1));
    els.routeExit.addEventListener("click", endRoute);
    els.diarioFilter.addEventListener("input", () => renderDiario(els.diarioFilter.value));
    els.searchInput.addEventListener("input", () => renderSearch(els.searchInput.value));
    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); state.searchSel = Math.min(state.searchRows.length - 1, state.searchSel + 1); paintSearch(); }
      if (e.key === "ArrowUp") { e.preventDefault(); state.searchSel = Math.max(0, state.searchSel - 1); paintSearch(); }
      if (e.key === "Enter" && state.searchRows[state.searchSel]) {
        const id = state.searchRows[state.searchSel].dataset.id;
        closeModal(els.searchModal);
        openQuest(id);
      }
    });

    $$("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal($("#" + b.dataset.close))));
    $$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModal(m); }));
    $$('[data-action="diario"]').forEach((b) => b.addEventListener("click", () => { renderDiario(els.diarioFilter.value); openModal(els.diarioModal); }));
    $$('[data-action="search"]').forEach((b) => b.addEventListener("click", openSearch));
    $$('[data-action="route"]').forEach((b) => b.addEventListener("click", () => { hideIntro(); startRoute(false); }));
    $$('[data-action="fuentes"]').forEach((b) => b.addEventListener("click", () => openModal(els.fuentesModal)));
    $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => b.dataset.zoom === "in" ? REALM.zoomIn() : REALM.zoomOut()));
    $("#homeBtn").addEventListener("click", () => { endRoute(); closeJournal(); REALM.flyHome(); });
    $("#brandBtn").addEventListener("click", () => { endRoute(); closeJournal(); REALM.flyHome(); });
    $("#enterBtn").addEventListener("click", hideIntro);
    $("#routeBtn").addEventListener("click", () => { hideIntro(); startRoute(true); });
    $("#resetQuest").addEventListener("click", () => {
      state.completed.clear(); save(); updateProgress(); renderDiario(els.diarioFilter.value);
      showToast("Crónicas reiniciadas");
    });

    window.addEventListener("keydown", (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement && document.activeElement.tagName);
      if (e.key === "Escape") {
        if (els.searchModal.classList.contains("is-open")) return closeModal(els.searchModal);
        if (els.diarioModal.classList.contains("is-open")) return closeModal(els.diarioModal);
        if (els.fuentesModal.classList.contains("is-open")) return closeModal(els.fuentesModal);
        if (state.route >= 0) return endRoute();
        return closeJournal();
      }
      if (typing) return;
      if (e.key === "/") { e.preventDefault(); openSearch(); }
      if (e.key === "?") { e.preventDefault(); openModal(els.fuentesModal); }
      if (e.key.toLowerCase() === "r") { e.preventDefault(); hideIntro(); startRoute(false); }
      if (e.key === "ArrowRight" && state.selected) {
        const i = order.findIndex((n) => n.id === state.selected);
        openQuest(order[Math.min(order.length - 1, i + 1)].id);
      }
      if (e.key === "ArrowLeft" && state.selected) {
        const i = order.findIndex((n) => n.id === state.selected);
        openQuest(order[Math.max(0, i - 1)].id);
      }
    });

    const hash = decodeURIComponent(location.hash.replace("#", ""));
    if (hash && byId[hash]) {
      hideIntro();
      setTimeout(() => openQuest(hash), 100);
    }
  }

  init();
})();
