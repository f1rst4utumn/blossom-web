/* El Reino de Reblend — mapa SVG inline + Leaflet (CRS.Simple).
   La geografía es dibujada, no un tile real. Leaflet aporta paneo, zoom y marcadores. */
window.REALM = (function () {
  "use strict";

  const W = 1000, H = 700;
  const ll = (x, y) => [H - y, x];
  const nodeById = Object.fromEntries((window.ATLAS ? ATLAS.nodes : []).map((n) => [n.id, n]));
  const regionById = Object.fromEntries(WORLD.regions.map((r) => [r.id, r]));

  let map, routeBase, routeLine, homeBounds;
  let selected = null;
  let completed = new Set();
  let callbacks = {};
  let markerById = {};

  /* ---------- pinceles ---------- */
  const INK = "#2b1e13";
  const GOLD = "#c1974a";
  const RED = "#8e2f24";

  function mountain(x, y, s, snow) {
    return `<g transform="translate(${x},${y}) scale(${s})" class="mtn">
      <path d="M-34 0 L0 -52 L34 0 Z" fill="#b7a184" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-34 0 L0 -52 L0 0 Z" fill="#967c60" opacity=".62"/>
      <path d="M0 -52 L-10 -30 L0 -34 L10 -30 Z" fill="${snow ? "#f2e7cf" : "#cbb694"}" stroke="${INK}" stroke-width=".7"/>
      <path d="M-21 -10 L-9 -25 M9 -24 L21 -9" stroke="${INK}" stroke-width=".8" opacity=".40"/>
      <path d="M-34 0 H34" stroke="${INK}" stroke-width=".9" opacity=".35"/>
    </g>`;
  }

  function pine(x, y, s, color) {
    return `<g transform="translate(${x},${y}) scale(${s})" class="pine">
      <path d="M0 0 V-8" stroke="${INK}" stroke-width="2"/>
      <path d="M0 -5 L-8 -19 L-3 -18 L-11 -32 L-4 -31 L-14 -47 L14 -47 L4 -31 L11 -32 L3 -18 L8 -19 Z" fill="${color}" stroke="${INK}" stroke-width=".9"/>
      <path d="M0 -47 V-7" stroke="${INK}" stroke-width=".7" opacity=".30"/>
    </g>`;
  }

  function crystal(x, y, s, color) {
    return `<g transform="translate(${x},${y}) scale(${s})" class="crystal">
      <path d="M0 -54 L18 -14 L11 8 L-13 8 L-20 -12 Z" fill="${color}" stroke="${INK}" stroke-width="1.2" filter="url(#glow)"/>
      <path d="M0 -54 L6 8 L11 8 L18 -14 Z" fill="#c9f0e2" opacity=".45"/>
      <path d="M0 -54 L-20 -12 L-13 8 L0 8 Z" fill="#ffffff" opacity=".14"/>
      <path d="M-20 -12 L18 -14 M0 -54 L0 8" stroke="${INK}" stroke-width=".6" opacity=".35"/>
    </g>`;
  }

  function tent(x, y, s, color) {
    return `<g transform="translate(${x},${y}) scale(${s})" class="tent">
      <path d="M-28 0 L0 -38 L28 0 Z" fill="${color}" stroke="${INK}" stroke-width="1.3"/>
      <path d="M0 -38 L0 0 M0 -38 L-12 0" stroke="${INK}" stroke-width=".8" opacity=".55"/>
      <path d="M-28 0 L-34 4 M28 0 L34 4" stroke="${INK}" stroke-width="1"/>
      <circle cx="0" cy="-38" r="2" fill="${GOLD}"/>
    </g>`;
  }

  function cloud(x, y, s) {
    return `<g transform="translate(${x},${y}) scale(${s})" class="cloud" filter="url(#soft)">
      <ellipse cx="0" cy="0" rx="46" ry="16" fill="#f6efdc" opacity=".16"/>
      <ellipse cx="-22" cy="-6" rx="24" ry="12" fill="#f6efdc" opacity=".14"/>
      <ellipse cx="26" cy="-4" rx="28" ry="13" fill="#f6efdc" opacity=".13"/>
    </g>`;
  }

  function icon(name) {
    const paths = {
      anchor: '<path d="M12 3v18M8 7h8M5 13c0 5 3 8 7 8s7-3 7-8M5 13l-2-3M19 13l2-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      sun: '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="1.3"/>',
      eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>',
      crystal: '<path d="M12 2l6 5-3 13-9 0-3-13z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12 2v18M6 7h12M9 20l3-13 3 13" fill="none" stroke="currentColor" stroke-width="1"/>',
      castle: '<path d="M4 21V8l3-2v-3l3 2v3h4V5l3-2v3l3 2v13z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M9 21v-5h6v5M7 11h2M15 11h2" stroke="currentColor" stroke-width="1.2"/>',
      tent: '<path d="M3 20L12 4l9 16zM8 20l4-9 4 9M12 4v16" fill="none" stroke="currentColor" stroke-width="1.4"/>'
    };
    return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${paths[name] || ""}</svg>`;
  }

  function ornateCorner(transform) {
    return `<g transform="${transform}" filter="url(#soft)">
      <path d="M0 0 H122 L122 18 H36 Q22 18 18 34 V122 H0 Z" fill="url(#metalGrad)" stroke="#384b57" stroke-width="1.4"/>
      <path d="M18 18 Q58 22 68 50 Q44 38 18 42" fill="none" stroke="#f2fbff" stroke-width="1.3" opacity=".62"/>
      <path d="M18 18 Q22 58 50 68 Q38 44 42 18" fill="none" stroke="#f2fbff" stroke-width="1" opacity=".42"/>
      <path d="M122 18 l-12 -12 M18 122 l-12 -12" stroke="#f2fbff" stroke-width="1" opacity=".45"/>
      <circle cx="28" cy="28" r="4.5" fill="${GOLD}" stroke="#384b57" stroke-width="1"/>
    </g>`;
  }

  /* ---------- SVG del reino ---------- */
  function buildSVG() {
    const coastline = "M118 470 C96 420 118 360 164 324 C174 268 232 234 302 244 C342 194 412 184 462 220 C516 180 586 190 632 234 C702 204 792 224 822 280 C878 290 918 340 902 396 C942 446 926 512 882 536 C872 592 812 626 752 610 C702 654 632 658 586 624 C526 664 456 650 422 614 C352 640 292 618 266 580 C202 596 152 566 136 520 C106 506 96 490 118 470 Z";
    const bay = "M120 518 Q168 492 222 518 Q246 548 212 580 Q162 600 126 574 Q106 548 120 518 Z";
    const lake = "M580 514 C596 492 638 490 658 512 C676 536 660 562 630 566 C600 568 566 542 580 514 Z";
    const roads = "M228 560 C284 500 326 430 386 342 C468 296 560 278 710 250 C770 292 806 336 860 382 C818 434 742 470 660 508 C606 552 540 596 480 618 C404 610 328 592 270 600";
    const rivers = [
      "M748 224 C710 268 700 316 716 360 C730 398 706 432 676 462 C654 484 632 498 620 520",
      "M620 520 C600 550 570 580 540 610 C512 636 496 650 480 662",
      "M420 330 C392 376 366 410 330 444 C304 468 282 492 268 520",
      "M862 350 C838 390 812 414 784 438"
    ];

    let zoneWash = "", zoneFill = "", zoneBorder = "", roadsHTML = "", riversHTML = "";
    const zones = {
      cimientos: { cx: 245, cy: 566, rx: 150, ry: 104, g: "gCim" },
      luz: { cx: 388, cy: 324, rx: 168, ry: 128, g: "gLuz" },
      camara: { cx: 760, cy: 254, rx: 154, ry: 116, g: "gCam" },
      materia: { cx: 640, cy: 530, rx: 166, ry: 122, g: "gMat" },
      escena: { cx: 868, cy: 392, rx: 108, ry: 104, g: "gEsc" },
      practica: { cx: 482, cy: 620, rx: 120, ry: 84, g: "gPra" }
    };
    Object.entries(zones).forEach(([id, z]) => {
      zoneWash += `<ellipse cx="${z.cx}" cy="${z.cy}" rx="${z.rx}" ry="${z.ry}" fill="url(#${z.g})"/>`;
    });

    const fills = {
      cimientos: { d: "M132 500 Q205 462 300 500 Q336 556 300 626 Q210 650 150 596 Z", c: "#4f8a5f" },
      luz: { d: "M280 230 Q382 198 472 242 Q512 316 474 408 Q394 448 314 402 Q270 314 280 230 Z", c: "#e0a93f" },
      camara: { d: "M640 166 Q724 138 824 182 Q862 250 824 324 Q752 362 680 326 Q630 246 640 166 Z", c: "#6f8aa8" },
      materia: { d: "M510 438 Q606 404 710 438 Q780 490 752 586 Q678 636 592 610 Q512 562 510 438 Z", c: "#3f8a74" },
      escena: { d: "M800 326 Q862 300 930 344 Q956 406 922 474 Q854 510 806 466 Q778 396 800 326 Z", c: "#7a5a8a" },
      practica: { d: "M392 566 Q468 540 552 572 Q604 618 580 678 Q500 694 430 670 Q382 626 392 566 Z", c: "#8a9448" }
    };
    Object.values(fills).forEach((f) => {
      zoneFill += `<path d="${f.d}" fill="${f.c}" opacity=".30" filter="url(#rough)"/>`;
    });

    const borders = [
      "M150 500 Q250 462 330 520 Q360 570 312 620",
      "M270 420 Q340 386 440 400 Q506 430 500 470",
      "M640 330 Q704 300 820 318 Q854 350 830 386",
      "M510 500 Q580 470 700 480 Q770 520 742 590",
      "M800 460 Q850 444 930 458",
      "M400 584 Q470 556 560 584 Q600 612 574 662"
    ];
    borders.forEach((d) => {
      zoneBorder += `<path d="${d}" fill="none" stroke="#6d4a2e" stroke-width="2.6" stroke-dasharray="8 6" opacity=".55" filter="url(#rough)"/>`;
    });

    // caminos: borde oscuro + calzada clara + eje punteado
    roadsHTML = `<path d="${roads}" fill="none" stroke="#5b3c24" stroke-width="10" opacity=".40" filter="url(#rough)"/>
      <path d="${roads}" fill="none" stroke="#dcb97c" stroke-width="6" opacity=".85"/>
      <path d="${roads}" fill="none" stroke="#7b5531" stroke-width="1.6" stroke-dasharray="5 6" opacity=".72"/>`;
    riversHTML = rivers.map((d) => `<path d="${d}" fill="none" stroke="#275a63" stroke-width="5" opacity=".80" filter="url(#rough)"/>
      <path d="${d}" fill="none" stroke="#8fc3c0" stroke-width="2" opacity=".75"/>`).join("");

    // arboledas
    let forest = "", forestFloor = "";
    const pineColor = ["#3f6658", "#4a7361", "#355a4f", "#567d68"];
    const forestSpots = [
      [556, 500], [574, 522], [548, 544], [590, 558], [612, 584], [636, 598],
      [660, 590], [684, 606], [708, 588], [730, 566], [700, 548], [676, 530],
      [646, 512], [622, 490], [596, 474], [570, 468], [724, 520], [742, 498],
      [536, 566], [558, 586], [580, 604], [600, 620], [626, 632], [654, 622],
      [678, 632], [702, 618], [726, 602], [748, 584], [760, 558], [752, 532]
    ];
    forestSpots.forEach((p, i) => { forest += pine(p[0], p[1], .55 + (i % 3) * .10, pineColor[i % 4]); });
    const camaraPines = [[806, 320], [824, 334], [790, 340], [846, 310], [864, 330], [812, 356], [780, 360], [836, 366], [858, 352], [796, 378]];
    camaraPines.forEach((p, i) => { forest += pine(p[0], p[1], .50 + (i % 2) * .10, "#43675c"); });
    forestFloor += `<ellipse cx="650" cy="550" rx="118" ry="70" fill="#3f6b4f" opacity=".18"/>`;
    forestFloor += `<ellipse cx="700" cy="590" rx="70" ry="38" fill="#355a4f" opacity=".16"/>`;
    forestFloor += `<ellipse cx="820" cy="345" rx="60" ry="40" fill="#43675c" opacity=".14"/>`;

    // dunas del Reino del Sol
    let dunes = "";
    for (let i = 0; i < 7; i++) {
      dunes += `<path d="M${322 + (i % 3) * 44} ${326 + Math.floor(i / 3) * 18} q 16 -12 32 0" fill="none" stroke="#8f6a3b" stroke-width="1.1" opacity=".40"/>`;
    }

    // campos del puerto
    let fields = "";
    for (let i = 0; i < 9; i++) {
      const fx = 168 + (i % 3) * 34, fy = 542 + Math.floor(i / 3) * 20;
      fields += `<rect x="${fx}" y="${fy}" width="26" height="13" fill="none" stroke="#6c7c4b" stroke-width=".9" opacity=".45" transform="rotate(-4 ${fx} ${fy})"/>`;
    }

    // colinas suaves y bosquecillos del centro
    let hills = "";
    const hillSpots = [[350, 480, .9], [402, 506, .7], [560, 420, .8], [622, 452, .65], [306, 452, .6], [545, 610, .55]];
    hillSpots.forEach(([hx, hy, hs]) => {
      hills += `<path d="M${hx - 24 * hs} ${hy} Q${hx} ${hy - 26 * hs} ${hx + 24 * hs} ${hy}" fill="#cfa351" stroke="#6b4a2e" stroke-width="1" opacity=".55"/>`;
    });
    const groveSpots = [[330, 466], [348, 478], [540, 404], [558, 418], [570, 492], [588, 506], [446, 386], [464, 398], [502, 604], [520, 612]];
    groveSpots.forEach((p, i) => { hills += pine(p[0], p[1], .48 + (i % 3) * .06, "#4f7a55"); });
    // círculo de piedras
    let stones = `<g fill="none" stroke="#5e4937" stroke-width="1.4" opacity=".8">`;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const sx = 420 + Math.cos(a) * 16, sy = 498 + Math.sin(a) * 9;
      stones += `<path d="M${sx} ${sy} l2 -9 l4 0 l1 9 z" fill="#b7a184"/>`;
    }
    stones += `</g>`;

    // olas del mar
    let waves = "";
    for (let i = 0; i < 18; i++) {
      const wx = 40 + (i % 6) * 38 + (Math.floor(i / 6) % 2) * 16;
      const wy = 90 + Math.floor(i / 6) * 40;
      waves += `<path d="M${wx} ${wy} q 7 -5 14 0 t 14 0" fill="none" stroke="#9fc6bb" stroke-width="1" opacity=".24"/>`;
    }

    const svg = `<svg id="realm-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa ilustrado del Reino de Reblend">
      <defs>
        <radialGradient id="seaGrad" cx="50%" cy="42%" r="82%">
          <stop offset="0" stop-color="#6c9a92"/>
          <stop offset=".52" stop-color="#3f6f70"/>
          <stop offset="1" stop-color="#23474e"/>
        </radialGradient>
        <linearGradient id="landGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f0cf7a"/>
          <stop offset=".48" stop-color="#dfb85f"/>
          <stop offset="1" stop-color="#bd873a"/>
        </linearGradient>
        <radialGradient id="gCim"><stop offset="0" stop-color="#6da06a" stop-opacity=".55"/><stop offset="1" stop-color="#6da06a" stop-opacity="0"/></radialGradient>
        <radialGradient id="gLuz"><stop offset="0" stop-color="#f0c25c" stop-opacity=".62"/><stop offset="1" stop-color="#f0c25c" stop-opacity="0"/></radialGradient>
        <radialGradient id="gCam"><stop offset="0" stop-color="#8fa2b8" stop-opacity=".52"/><stop offset="1" stop-color="#8fa2b8" stop-opacity="0"/></radialGradient>
        <radialGradient id="gMat"><stop offset="0" stop-color="#4f9a82" stop-opacity=".58"/><stop offset="1" stop-color="#4f9a82" stop-opacity="0"/></radialGradient>
        <radialGradient id="gEsc"><stop offset="0" stop-color="#8b6c94" stop-opacity=".52"/><stop offset="1" stop-color="#8b6c94" stop-opacity="0"/></radialGradient>
        <radialGradient id="gPra"><stop offset="0" stop-color="#9aa354" stop-opacity=".48"/><stop offset="1" stop-color="#9aa354" stop-opacity="0"/></radialGradient>
        <linearGradient id="lakeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#a7d5c8"/><stop offset=".55" stop-color="#4f8f8c"/><stop offset="1" stop-color="#2d6068"/>
        </linearGradient>
        <linearGradient id="metalGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#dce8ec"/>
          <stop offset=".35" stop-color="#8fa6b2"/>
          <stop offset=".62" stop-color="#e9f2f4"/>
          <stop offset="1" stop-color="#5a7180"/>
        </linearGradient>
        <radialGradient id="stain">
          <stop offset="0" stop-color="#5b3a1e" stop-opacity=".16"/>
          <stop offset="1" stop-color="#5b3a1e" stop-opacity="0"/>
        </radialGradient>
        <pattern id="fiber" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 1 H9" stroke="#5b3a1e" stroke-width=".45" opacity=".10"/>
          <path d="M1 0 V9" stroke="#5b3a1e" stroke-width=".35" opacity=".07"/>
        </pattern>
        <pattern id="streak" width="34" height="70" patternUnits="userSpaceOnUse">
          <path d="M18 0 V70" stroke="#1f4048" stroke-width="2.4" opacity=".12"/>
          <path d="M28 0 V70" stroke="#a8ccc1" stroke-width="1" opacity=".08"/>
        </pattern>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="2" seed="11" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="glow"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="mottle" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="4" seed="21" result="n"/>
          <feColorMatrix in="n" type="saturate" values="0" result="g"/>
          <feComponentTransfer in="g"><feFuncA type="linear" slope=".55"/></feComponentTransfer>
        </filter>
        <radialGradient id="lightwash" cx="30%" cy="20%" r="85%">
          <stop offset="0" stop-color="#fff3c9" stop-opacity=".55"/>
          <stop offset=".55" stop-color="#fff3c9" stop-opacity=".12"/>
          <stop offset="1" stop-color="#5b3a1e" stop-opacity=".15"/>
        </radialGradient>
        <filter id="landShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="4" dy="8" stdDeviation="7" flood-color="#122024" flood-opacity=".40"/>
        </filter>
        <clipPath id="landClip"><path d="${coastline}"/></clipPath>
        <pattern id="wavePattern" width="58" height="26" patternUnits="userSpaceOnUse">
          <path d="M2 14 q 8 -6 16 0 t 16 0 t 16 0" fill="none" stroke="#a8ccc1" stroke-width="1" opacity=".25"/>
        </pattern>
        <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".8" fill="#8a6236" opacity=".28"/>
        </pattern>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M0 0v8" stroke="#5e4937" stroke-width=".7" opacity=".22"/>
        </pattern>
        <marker id="routeArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#8e2f24"/>
        </marker>
      </defs>

      <!-- mar -->
      <rect width="${W}" height="${H}" fill="url(#seaGrad)"/>
      <rect width="${W}" height="${H}" fill="url(#streak)" opacity=".55"/>
      <rect width="${W}" height="${H}" fill="url(#wavePattern)"/>
      ${waves}
      <path d="${coastline}" fill="none" stroke="#9fd0be" stroke-width="30" opacity=".22" filter="url(#soft)"/>
      <path d="${coastline}" fill="none" stroke="#bfe0cf" stroke-width="10" opacity=".22" filter="url(#soft)"/>

      <!-- islas -->
      <g class="islands">        <path d="M64 292 q 26 -22 58 -4 q 20 18 2 38 q -34 20 -60 -6 q -12 -14 0 -28z" fill="#d9bf8d" stroke="${INK}" stroke-width="1.5" filter="url(#rough)"/>
        <path d="M70 300 q 18 -8 34 2" fill="none" stroke="#6d8a55" stroke-width="2" opacity=".7"/>
        <path d="M906 534 q 30 -18 62 4 q 16 22 -4 38 q -36 16 -60 -8 q -8 -16 2 -34z" fill="#d9bf8d" stroke="${INK}" stroke-width="1.5" filter="url(#rough)"/>
        <path d="M918 542 q 16 -6 30 4" fill="none" stroke="#6d8a55" stroke-width="2" opacity=".7"/>
        <path d="M54 604 q 22 -14 42 2 q 12 18 -4 30 q -26 12 -42 -6 q -6 -14 4 -26z" fill="#d9bf8d" stroke="${INK}" stroke-width="1.2" filter="url(#rough)"/>
      </g>
      ${pine(86, 306, .55, "#4f7a55")}
      ${pine(110, 320, .48, "#5d8a63")}
      ${pine(930, 556, .58, "#4f7a55")}
      ${pine(952, 568, .46, "#5d8a63")}

      <!-- remolino -->
      <g transform="translate(120,392)" fill="none" stroke="#a8ccc1" opacity=".38">
        <path d="M0 0 c 18 -12 34 4 26 18 c -8 14 -30 10 -30 -6 c 0 -12 16 -18 24 -8 c 6 8 -2 18 -10 14"/>
      </g>

      <!-- navegantes -->
      <g transform="translate(98,618) rotate(-7)" stroke="${INK}" stroke-width="1.3" fill="none">
        <path d="M-24 0 h58 l-9 14 h-38 z" fill="#8e2f24" opacity=".85"/>
        <path d="M6 -2 v-42 M6 -44 c 22 6 30 20 30 28 h-30" fill="#f4e7c8" opacity=".95"/>
        <path d="M-2 -5 v-32 M-2 -37 c -16 5 -22 15 -22 22 h22" fill="#e6d2aa" opacity=".95"/>
        <path d="M6 -44 l 10 -3 l -4 8 z" fill="#c1974a" stroke="none"/>
      </g>
      <g transform="translate(948,612) rotate(8) scale(.68)" stroke="${INK}" stroke-width="1.3" fill="none">
        <path d="M-24 0 h58 l-9 14 h-38 z" fill="#8e2f24" opacity=".85"/>
        <path d="M6 -2 v-42 M6 -44 c 22 6 30 20 30 28 h-30" fill="#f4e7c8" opacity=".95"/>
        <path d="M-2 -5 v-32 M-2 -37 c -16 5 -22 15 -22 22 h22" fill="#e6d2aa" opacity=".95"/>
      </g>

      <!-- serpiente marina -->
      <g transform="translate(852,620) scale(.78)" class="serpent" fill="none" stroke="${INK}" stroke-width="2.2" opacity=".9">
        <path d="M0 34 c 18 -34 34 20 52 -8 c 14 -22 28 12 42 -10"/>
        <path d="M0 34 c 18 -34 34 20 52 -8 c 14 -22 28 12 42 -10" stroke="#5f8f7d" stroke-width="4.5" opacity=".55"/>
        <path d="M94 16 c 10 -12 22 -12 32 -2 c -12 10 -22 12 -32 2z" fill="#4f7a55" opacity=".85"/>
        <circle cx="111" cy="9" r="2" fill="${INK}" stroke="none"/>
        <path d="M100 4 l -8 -10 M110 3 l 2 -12 M8 36 q -12 4 -14 14 M52 -8 q 8 -10 18 -10" stroke-width="1.4"/>
        <path d="M94 16 c 4 6 4 12 0 18" stroke-width="1.2"/>
      </g>

      <!-- continente -->
      <path d="${coastline}" fill="#7a5c3a" stroke="none" transform="translate(7,10)" opacity=".38" filter="url(#landShadow)"/>
      <path d="${coastline}" fill="url(#landGrad)" stroke="#4a2e18" stroke-width="3.6" filter="url(#rough)"/>
      <path d="${coastline}" fill="none" stroke="#f7e1a8" stroke-width="1.6" opacity=".55" transform="translate(-4,-5)"/>
      <g clip-path="url(#landClip)">
        <path d="${coastline}" fill="none" stroke="#5b3a1e" stroke-width="24" opacity=".16" filter="url(#soft)"/>
        <path d="${coastline}" fill="none" stroke="#f7e1a8" stroke-width="8" opacity=".45" filter="url(#soft)"/>
        ${zoneFill}
        ${zoneWash}
        <rect width="${W}" height="${H}" filter="url(#mottle)" opacity=".13" style="mix-blend-mode:multiply"/>
        <rect width="${W}" height="${H}" fill="url(#lightwash)" opacity=".55" style="mix-blend-mode:soft-light"/>
        <rect x="296" y="244" width="210" height="190" fill="url(#dots)" opacity=".60"/>
        <rect x="690" y="300" width="160" height="170" fill="url(#hatch)" opacity=".38"/>
        <rect x="520" y="440" width="230" height="170" fill="url(#hatch)" opacity=".20"/>
        <rect x="820" y="330" width="130" height="150" fill="url(#hatch)" opacity=".38"/>
        ${borders}
        ${fields}
        ${dunes}
        ${hills}
        ${stones}
        ${riversHTML}
        ${roadsHTML}
        ${forestFloor}
        ${forest}
        ${mountainsHTML()}
        ${landmarksHTML()}
      </g>

      <!-- costa: hatching interior -->
      <g clip-path="url(#landClip)" fill="none" stroke="#6b4a2e" stroke-width="1" opacity=".35">
        <path d="${coastline}" stroke-dasharray="1 7" transform="translate(8,9)"/>
        <path d="${coastline}" stroke-dasharray="1 9" transform="translate(15,17)" opacity=".55"/>
        <path d="${coastline}" stroke-dasharray="1 11" transform="translate(22,25)" opacity=".35"/>
      </g>
      <path d="${coastline}" fill="none" stroke="#f2e3c4" stroke-width="1.3" opacity=".45" transform="translate(-5,-6)"/>

      <!-- puerto: bahía y muelle -->
      <path d="${bay}" fill="#3f7376" stroke="${INK}" stroke-width="1.6" filter="url(#rough)"/>
      <path d="${bay}" fill="none" stroke="#a8ccc1" stroke-width="1" stroke-dasharray="2 5" opacity=".55"/>
      <g stroke="${INK}" stroke-width="1.4" fill="none" opacity=".8">
        <path d="M150 560 l44 8 M160 548 l32 5 M174 538 l22 3"/>
        <path d="M188 548 l-5 36 M208 554 l-4 40 M228 558 l-3 30"/>
      </g>
      <path d="M162 520 l8 -38 l10 0 l-6 38 z" fill="#e6d2aa" stroke="${INK}" stroke-width="1.2"/>
      <path d="M165 500 h12 M166 492 h10" stroke="#8e2f24" stroke-width="3"/>
      <path d="M160 482 l12 -8 l12 8 z" fill="#8e2f24" stroke="${INK}" stroke-width=".8"/>

      <!-- ciudad -->
      <g class="town">
        ${townHouse(214, 566, .95, "#8e2f24")}
        ${townHouse(238, 558, .8, "#7a5c3a")}
        ${townHouse(260, 570, .9, "#8e2f24")}
        ${townHouse(188, 578, .8, "#7a5c3a")}
        ${townHouse(246, 584, .75, "#8e2f24")}
        ${townHouse(282, 588, .7, "#7a5c3a")}
        <path d="M178 592 q 60 -12 120 2" fill="none" stroke="#7b5531" stroke-width="3" opacity=".55"/>
      </g>

      <!-- templo del sol -->
      <g class="temple" transform="translate(424,356)">
        <ellipse cx="0" cy="12" rx="64" ry="12" fill="#8a6236" opacity=".25"/>
        <path d="M-54 0 h108 l-8 14 h-92 z" fill="#d9bf8d" stroke="${INK}" stroke-width="1.3"/>
        <path d="M-44 -12 h88 l-6 12 h-76 z" fill="#e6d2aa" stroke="${INK}" stroke-width="1.2"/>
        <path d="M-34 -24 h68 l-6 12 h-56 z" fill="#f0dfbd" stroke="${INK}" stroke-width="1.2"/>
        <g stroke="${INK}" stroke-width="1.2" fill="#f4e7c8">
          <rect x="-26" y="-46" width="7" height="22"/><rect x="-9" y="-46" width="7" height="22"/>
          <rect x="8" y="-46" width="7" height="22"/><rect x="-42" y="-38" width="6" height="14"/>
          <rect x="36" y="-38" width="6" height="14"/>
        </g>
        <path d="M-34 -52 h68 l-8 -10 h-52 z" fill="#c1974a" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="0" cy="-72" r="12" fill="#e7c97e" stroke="${INK}" stroke-width="1.3" filter="url(#glow)"/>
        <g stroke="#c1974a" stroke-width="1.5">
          <path d="M0 -90 v-10 M0 -54 v10 M-18 -72 h-10 M18 -72 h10 M-13 -85 l-7 -7 M13 -85 l7 -7 M-13 -59 l-7 7 M13 -59 l7 7"/>
        </g>
        <path d="M-74 -6 l8 -34 l7 0 l-5 34 z M66 -6 l8 -34 l7 0 l-5 34 z" fill="#e6d2aa" stroke="${INK}" stroke-width="1.1"/>
        <path d="M-68 -40 l6 0 l-2 -8 z M74 -40 l6 0 l-2 -8 z" fill="#8e2f24"/>
      </g>

      <!-- torre del ojo -->
      <g class="tower" transform="translate(772,250)">
        <path d="M-46 18 L-30 -16 L18 -16 L40 18 Z" fill="#8c7b69" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-22 -54 h44 v70 h-44 z" fill="#cfc3ae" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-22 -54 h44 v10 h-44 z" fill="#8d7d69"/>
        <path d="M-28 -54 a28 22 0 0 1 56 0 z" fill="#7d8fa3" stroke="${INK}" stroke-width="1.5"/>
        <path d="M0 -76 v-8" stroke="${INK}" stroke-width="2"/>
        <circle cx="0" cy="-88" r="3" fill="${GOLD}"/>
        <path d="M-10 -30 h20 M-10 -16 h20 M-10 -2 h20" stroke="#7b5531" stroke-width="1"/>
        <circle cx="0" cy="-40" r="4" fill="#c1974a" stroke="${INK}" stroke-width=".8"/>
        <path d="M10 -58 l 30 -18" stroke="${INK}" stroke-width="3"/>
        <circle cx="42" cy="-77" r="4" fill="#8fc3c0" stroke="${INK}" stroke-width="1"/>
        <path d="M-46 18 h92" stroke="${INK}" stroke-width="1.2"/>
      </g>
      <!-- torre del ojo: sin nubes para no tapar la silueta -->

      <!-- castillo en ruinas -->
      <g class="castle" transform="translate(884,382)">
        <path d="M-62 22 L-42 -10 L18 -10 L48 22 Z" fill="#7f6d77" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-50 -8 v-52 h18 v18 h8 v-18 h14 v26 h10 v-26 h16 v52 z" fill="#a495a1" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-50 -60 h8 v8 h-8 z M-34 -60 h8 v8 h-8 z M-10 -60 h8 v8 h-8 z M2 -34 h8 v8 h-8 z M22 -52 h8 v8 h-8 z" fill="#7f6d77"/>
        <path d="M-58 -6 v-38 h14 v38 z M24 -6 v-30 h14 v30 z" fill="#b3a5ae" stroke="${INK}" stroke-width="1.2"/>
        <path d="M-58 -44 l7 -9 l7 9 M24 -36 l7 -9 l7 9" fill="#8e2f24"/>
        <path d="M-14 6 v-28 a14 14 0 0 1 28 0 v28 z" fill="#4a3556" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-14 6 v-28 a14 14 0 0 1 28 0 v28" fill="none" stroke="#c9a7e2" stroke-width="1.6" opacity=".8" filter="url(#glow)"/>
        <path d="M0 -56 v-18 l 16 6 l -16 6" fill="#8e2f24" stroke="${INK}" stroke-width=".8"/>
        <path d="M-74 22 h148" stroke="${INK}" stroke-width="1.2" opacity=".6"/>
        <path d="M-46 8 l14 -6 M8 12 l18 -8 M32 4 l10 -6" stroke="#3a2a1b" stroke-width="1" opacity=".5"/>
      </g>

      <!-- campamento -->
      <g class="camp" transform="translate(492,628)">
        <ellipse cx="0" cy="16" rx="88" ry="20" fill="#6c7c4b" opacity=".18"/>
        ${tent(-46, 8, .9, "#6c7c4b")}
        ${tent(36, 12, .8, "#8e6b3a")}
        ${tent(4, 2, .65, "#7b5531")}
        <g transform="translate(-6,18)">
          <path d="M-12 8 l24 -8 M-10 0 l20 10" stroke="#4a3522" stroke-width="3"/>
          <path d="M0 -2 c -8 -12 2 -18 4 -6 c 4 -12 10 -4 6 6 c 8 -4 8 4 -2 8 c -10 2 -16 -2 -8 -8z" fill="#c96a2e" stroke="${INK}" stroke-width=".8"/>
        </g>
        <g transform="translate(62,20)">
          <rect x="-14" y="-12" width="28" height="14" fill="#a87a43" stroke="${INK}" stroke-width="1.2"/>
          <circle cx="-10" cy="3" r="5" fill="none" stroke="${INK}" stroke-width="2"/>
          <circle cx="10" cy="3" r="5" fill="none" stroke="${INK}" stroke-width="2"/>
        </g>
        <path d="M-82 22 q 82 -18 164 0" fill="none" stroke="#5c4a2d" stroke-width="1.2" stroke-dasharray="3 4" opacity=".6"/>
      </g>

      <!-- cristales y lago -->
      <path d="${lake}" fill="url(#lakeGrad)" stroke="${INK}" stroke-width="1.5" filter="url(#rough)"/>
      <path d="${lake}" fill="none" stroke="#c9f0e2" stroke-width="1" stroke-dasharray="2 6" opacity=".5"/>
      <g transform="translate(636,548)" stroke="#a8ccc1" fill="none" opacity=".4">
        <path d="M-26 0 q 12 -4 24 0 M-18 8 q 10 -3 20 0"/>
      </g>
      ${crystal(596, 536, .9, "#5fb8a7")}
      ${crystal(628, 526, 1.1, "#7cc9ff")}
      ${crystal(662, 548, .8, "#8b7ad1")}
      ${crystal(688, 534, .65, "#5fb8a7")}
      ${crystal(574, 554, .55, "#7cc9ff")}

      <!-- aldea del cruce y lago interior -->
      <g class="village">
        <path d="M452 490 C468 470 508 472 524 494 C540 518 520 544 492 542 C464 540 442 516 452 490 Z" fill="url(#lakeGrad)" stroke="${INK}" stroke-width="1.5" filter="url(#rough)"/>
        <path d="M452 490 C468 470 508 472 524 494" fill="none" stroke="#d6efe0" stroke-width="1.2" opacity=".6"/>
        <path d="M468 506 q 12 -5 24 0 M486 520 q 10 -4 20 0" fill="none" stroke="#c9f0e2" stroke-width=".9" opacity=".45"/>
        <text x="492" y="532" text-anchor="middle" class="lake-label">Lago Espejo</text>
        ${townHouse(492, 430, .72, "#8e2f24")}
        ${townHouse(514, 438, .62, "#7a5c3a")}
        ${townHouse(470, 442, .58, "#8e2f24")}
        <path d="M456 474 L528 462" stroke="#7b5531" stroke-width="2" opacity=".55"/>
        <path d="M480 462 h20 M480 458 v8 M500 458 v8" stroke="${INK}" stroke-width="1.2"/>
        <g transform="translate(452,408)">
          <path d="M-9 0 h18 l-3 -24 h-12 z" fill="#e6d2aa" stroke="${INK}" stroke-width="1.1"/>
          <circle cx="0" cy="-27" r="3" fill="${INK}"/>
          <g stroke="${INK}" stroke-width="1.1" fill="none">
            <path d="M0 -30 L-19 -40 M0 -30 L19 -40 M0 -30 L0 -52 M0 -30 L-10 -12 M0 -30 L10 -12"/>
            <circle cx="0" cy="-30" r="17" stroke-dasharray="2 4" opacity=".35"/>
          </g>
        </g>
        <g fill="#6d7a4e" stroke="${INK}" stroke-width=".8">
          <circle cx="430" cy="424" r="2.4"/><circle cx="424" cy="416" r="2"/><circle cx="438" cy="414" r="1.8"/>
        </g>
      </g>

      <!-- brújula -->
      <g transform="translate(878,112)" class="compass" stroke="${INK}" fill="none">
        <circle r="46" fill="#ecdcba" stroke-width="1.8"/>
        <circle r="37" stroke-width=".8" stroke-dasharray="2 4"/>
        <circle r="23" stroke-width=".7"/>
        <g fill="${RED}" stroke="none" opacity=".9">
          <path d="M0 -42 L6 0 L0 42 L-6 0 Z"/>
          <path d="M-42 0 L0 6 L42 0 L0 -6 Z" opacity=".55"/>
        </g>
        <g fill="${GOLD}" stroke="none" opacity=".9">
          <path d="M0 -30 L15 -15 L0 0 L-15 -15 Z"/>
          <path d="M0 30 L15 15 L0 0 L-15 15 Z"/>
          <path d="M-30 0 L-15 15 L0 0 L-15 -15 Z"/>
          <path d="M30 0 L15 15 L0 0 L15 -15 Z"/>
        </g>
        <circle r="5" fill="#ecdcba" stroke-width="1.2"/>
        <text x="0" y="-54" text-anchor="middle" class="compass-letter" stroke="none">N</text>
        <text x="0" y="63" text-anchor="middle" class="compass-letter" stroke="none">S</text>
        <text x="59" y="4" text-anchor="middle" class="compass-letter" stroke="none">E</text>
        <text x="-59" y="4" text-anchor="middle" class="compass-letter" stroke="none">O</text>
      </g>

      <!-- nubes retiradas: el pergamino ya tiene textura -->

      <!-- título del mapa -->
      <g class="maptitle" transform="translate(500,54)">
        <text text-anchor="middle" class="map-title">EL REINO DE REBLEND</text>
        <text y="17" text-anchor="middle" class="map-sub">MAPA DE LAS ARTES DE LA LUZ · CRÓNICA 0.1.203</text>
        <path d="M-172 25 H172" stroke="${GOLD}" stroke-width="1" opacity=".65"/>
        <path d="M-160 25 l-8 -4 l0 8 z M160 25 l8 -4 l0 8 z" fill="${GOLD}" opacity=".8"/>
      </g>

      <!-- etiquetas de reino -->
      <g class="zone-labels">
        <text x="248" y="636" text-anchor="middle" class="zone-label">PUERTO</text>
        <text x="360" y="258" text-anchor="middle" class="zone-label">REINO DEL SOL</text>
        <text x="716" y="170" text-anchor="middle" class="zone-label">TORRE DEL OJO</text>
        <text x="720" y="430" text-anchor="middle" class="zone-label">BOSQUE DE CRISTAL</text>
        <text x="884" y="276" text-anchor="middle" class="zone-label">RUINAS</text>
        <text x="520" y="592" text-anchor="middle" class="zone-label zone-label--small">CAMPAMENTO</text>
      </g>

      <!-- líneas de rumbo -->
      <g stroke="#f4e7c8" stroke-width="1" opacity=".09">
        <path d="M878 112 L80 300 M878 112 L160 620 M878 112 L520 690 M878 112 L960 620 M878 112 L990 380 M878 112 L700 18 M878 112 L380 40 M878 112 L20 120"/>
      </g>

      <!-- ballena -->
      <g transform="translate(622,604) scale(.9)" fill="#3d6b70" stroke="#24484f" stroke-width="1.4" opacity=".75">
        <path d="M-34 0 c 10 -16 34 -18 50 -4 c 8 7 16 8 24 4 c -2 8 -8 12 -16 12 c -18 0 -40 4 -52 -2 c -8 -4 -10 -8 -6 -10z"/>
        <path d="M-34 0 c -10 2 -16 8 -20 14 c 8 0 16 -2 22 -6" fill="none"/>
        <circle cx="20" cy="-4" r="1.6" fill="#f4e7c8" stroke="none"/>
        <path d="M0 -2 q 8 -8 16 0" fill="none" opacity=".5"/>
      </g>

      <!-- dragón sobre las ruinas -->
      <g transform="translate(928,246) scale(.8)" fill="#3b2b3e" stroke="#241a11" stroke-width="1" opacity=".8">
        <path d="M-18 0 c 8 -10 16 -10 22 -4 l 14 -8 l -4 12 l 12 4 l -14 4 l 2 10 l -10 -6 c -8 4 -16 2 -22 -12z"/>
        <path d="M-18 0 c -10 -6 -18 -4 -24 2 c 8 0 14 4 18 8" fill="none"/>
      </g>

      <!-- textos del mar -->
      <text x="82" y="218" class="sea-label" transform="rotate(-63 82 218)">MAR DE LOS ESPEJOS</text>
      <text x="772" y="652" class="sea-note">Aquí hay dragones</text>
      <text x="610" y="690" text-anchor="middle" class="sea-label sea-label--small">GOLFO DE LOS PRISMAS</text>

      <!-- escala -->
      <g transform="translate(330,670)">
        <path d="M0 0 H150" stroke="${INK}" stroke-width="1.2"/>
        <path d="M0 -5 V5 M37 -3 V3 M75 -5 V5 M112 -3 V3 M150 -5 V5" stroke="${INK}" stroke-width="1.2"/>
        <text x="0" y="17" class="scale-label">0</text>
        <text x="75" y="17" text-anchor="middle" class="scale-label">50</text>
        <text x="150" y="17" text-anchor="end" class="scale-label">100 leguas</text>
      </g>

      <!-- textura de papel y manchas -->
      <rect width="${W}" height="${H}" fill="url(#fiber)" opacity=".75" style="mix-blend-mode:multiply"/>
      <ellipse cx="64" cy="640" rx="170" ry="96" fill="url(#stain)"/>
      <ellipse cx="938" cy="80" rx="150" ry="90" fill="url(#stain)"/>
      <ellipse cx="880" cy="660" rx="120" ry="70" fill="url(#stain)"/>

      <!-- esquinas ornamentales -->
      ${ornateCorner("translate(0,0)")}
      ${ornateCorner("translate(1000,0) scale(-1,1)")}
      ${ornateCorner("translate(0,700) scale(1,-1)")}
      ${ornateCorner("translate(1000,700) scale(-1,-1)")}

      <!-- marco -->
      <rect x="12" y="12" width="976" height="676" fill="none" stroke="${INK}" stroke-width="3.2"/>
      <rect x="19" y="19" width="962" height="662" fill="none" stroke="${GOLD}" stroke-width="1.2"/>
      <rect x="25" y="25" width="950" height="650" fill="none" stroke="${INK}" stroke-width=".8" stroke-dasharray="2 6" opacity=".6"/>
      <g fill="${RED}" stroke="${INK}" stroke-width=".6">
        <circle cx="28" cy="28" r="5"/><circle cx="972" cy="28" r="5"/>
        <circle cx="28" cy="672" r="5"/><circle cx="972" cy="672" r="5"/>
      </g>
      <g fill="${GOLD}" stroke="none">
        <path d="M500 12 l7 7 l-7 7 l-7 -7 z"/><path d="M500 681 l7 7 l-7 7 l-7 -7 z"/>
      </g>
    </svg>`;
    return svg;
  }

  function townHouse(x, y, s, roof) {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <rect x="-9" y="-12" width="18" height="13" fill="#f0dfbd" stroke="${INK}" stroke-width="1"/>
      <path d="M-12 -12 L0 -23 L12 -12 Z" fill="${roof}" stroke="${INK}" stroke-width="1"/>
      <rect x="-2" y="-6" width="4" height="7" fill="#7b5531"/>
      <rect x="4" y="-9" width="3" height="3" fill="#c1974a"/>
    </g>`;
  }

  function mountainsHTML() {
    let out = "";
    out += `<ellipse cx="730" cy="286" rx="178" ry="58" fill="#6b4a2e" opacity=".12" filter="url(#soft)"/>`;
    out += `<ellipse cx="872" cy="382" rx="94" ry="40" fill="#6b4a2e" opacity=".12" filter="url(#soft)"/>`;
    // cordillera del norte, dos filas
    const northBack = [[612, 248, .92, true], [652, 238, 1.08, true], [696, 246, 1.02, true], [742, 234, 1.18, true], [788, 242, 1.05, true], [832, 232, .96, true], [874, 244, .82, true]];
    northBack.forEach(([x, y, s, snow]) => { out += mountain(x, y, s, snow); });
    const northFront = [[632, 268, .72, false], [676, 262, .84, true], [716, 272, .78, false], [760, 264, .90, true], [806, 272, .74, false], [846, 268, .68, false]];
    northFront.forEach(([x, y, s, snow]) => { out += mountain(x, y, s, snow); });
    // cordillera del este
    const east = [[826, 390, .78, false], [852, 376, .92, false], [882, 360, 1.02, false], [912, 374, .86, false], [938, 392, .70, false], [866, 404, .62, false]];
    east.forEach(([x, y, s, snow]) => { out += mountain(x, y, s, snow); });
    // colinas del sur
    out += mountain(408, 612, .55, false);
    out += mountain(442, 626, .48, false);
    out += mountain(472, 614, .42, false);
    return out;
  }

  function landmarksHTML() {
    let out = "";
    // hitos del Reino del Sol
    out += `<g transform="translate(470,262)" stroke="${INK}" stroke-width="1.1" fill="#e6d2aa">
      <path d="M-7 0 l4 -34 l6 0 l-3 34 z"/><path d="M-3 -38 l6 0 l-2 -7 z" fill="#8e2f24"/>
    </g>`;
    out += `<g transform="translate(330,388)" stroke="${INK}" stroke-width="1.1" fill="#e6d2aa">
      <path d="M-7 0 l4 -34 l6 0 l-3 34 z"/><path d="M-3 -38 l6 0 l-2 -7 z" fill="#8e2f24"/>
    </g>`;
    // caravana del sol
    out += `<g transform="translate(468,300)" stroke="${INK}" stroke-width="1.2" fill="none">
      <path d="M-22 0 h34 l-4 9 h-26 z" fill="#a87a43"/>
      <path d="M-18 0 v-16 h26 v16" fill="#e6d2aa"/>
      <path d="M-18 -16 q 13 -10 26 0" fill="#8e2f24"/>
      <circle cx="-14" cy="10" r="5" fill="none" stroke-width="2"/><circle cx="8" cy="10" r="5" fill="none" stroke-width="2"/>
      <path d="M20 4 l12 -2 l-3 5 z" fill="#c1974a"/>
      <path d="M-26 2 q -8 -4 -12 2 q 8 2 12 2" fill="#7b5531"/>
    </g>`;
    // columnas y estandartes de las ruinas
    out += `<g transform="translate(918,414)" stroke="${INK}" stroke-width="1.2" fill="#b3a5ae">
      <path d="M-5 0 v-22 h10 v22 z"/><path d="M-8 -22 h16 v-4 h-16 z" opacity=".8"/>
    </g>`;
    out += `<g transform="translate(846,422)" stroke="${INK}" stroke-width="1.2" fill="#a495a1">
      <path d="M-4 0 v-17 h8 v17 z"/><path d="M-7 -17 h14 v-3 h-14 z" opacity=".8"/>
    </g>`;
    out += `<g transform="translate(902,352)" stroke="${INK}" stroke-width="1" fill="#8e2f24">
      <path d="M0 0 v-26 l12 4 l-12 4"/><path d="M-4 0 h8" />
    </g>`;
    // tiendas extra del campamento
    out += `<g transform="translate(548,640)" stroke="${INK}" stroke-width="1.1" fill="#8a9448">
      <path d="M-16 0 L0 -22 L16 0 Z"/><path d="M0 -22 V0" opacity=".5"/>
    </g>`;
    out += `<g transform="translate(454,654)" stroke="${INK}" stroke-width="1.1" fill="#7b5531">
      <path d="M-13 0 L0 -18 L13 0 Z"/><path d="M0 -18 V0" opacity=".5"/>
    </g>`;
    out += `<g transform="translate(566,614)" stroke="${INK}" stroke-width="1">
      <path d="M0 0 v-28" /><path d="M0 -28 l16 5 l-16 5" fill="#8e2f24"/>
    </g>`;
    // cajas y puestos del puerto
    out += `<g transform="translate(300,574)" stroke="${INK}" stroke-width=".9" fill="#c1974a">
      <rect x="-6" y="-5" width="12" height="8"/><rect x="8" y="-3" width="9" height="6"/>
    </g>`;
    // cristales menores
    out += crystal(706, 520, .45, "#8b7ad1");
    out += crystal(560, 470, .38, "#7cc9ff");
    // mojones de ruta
    out += `<g fill="#e7c97e" stroke="${INK}" stroke-width=".8">
      <circle cx="228" cy="540" r="3"/><circle cx="160" cy="585" r="3"/><circle cx="270" cy="600" r="3"/>
      <circle cx="310" cy="530" r="3"/><circle cx="360" cy="330" r="3"/><circle cx="390" cy="370" r="3"/>
      <circle cx="330" cy="410" r="3"/><circle cx="370" cy="445" r="3"/><circle cx="600" cy="470" r="3"/>
      <circle cx="610" cy="560" r="3"/><circle cx="730" cy="230" r="3"/><circle cx="450" cy="640" r="3"/>
    </g>`;
    return out;
  }

  /* ---------- inicialización ---------- */
  function init(cb) {
    callbacks = cb || {};
    const host = document.getElementById("svg-source");
    host.innerHTML = buildSVG();
    const svg = host.querySelector("svg");

    homeBounds = L.latLngBounds([[0, 0], [H, W]]);
    map = L.map("map", {
      crs: L.CRS.Simple,
      minZoom: -1.5,
      maxZoom: 3,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      zoomControl: false,
      attributionControl: false,
      maxBounds: homeBounds.pad(0.22),
      maxBoundsViscosity: 0.9,
      preferCanvas: false
    });

    L.svgOverlay(svg, [[0, 0], [H, W]], { interactive: false, className: "realm-svg" }).addTo(map);

    const pts = WORLD.route.map((id) => {
      const p = WORLD.places[id];
      return ll(p.x, p.y);
    });
    routeBase = L.polyline(pts, {
      color: "#f0ddb6", weight: 11, opacity: 0.9, lineCap: "round", lineJoin: "round",
      className: "route-base", interactive: false
    }).addTo(map);
    routeLine = L.polyline(pts, {
      color: "#8e2f24", weight: 4, opacity: 0.92, lineCap: "round", lineJoin: "round",
      className: "route-line", interactive: false
    }).addTo(map);
    L.polyline(pts, {
      color: "#e7c97e", weight: 1.6, opacity: 0.95, dashArray: "7 9", lineCap: "round",
      className: "route-dash", interactive: false
    }).addTo(map);

    ATLAS.nodes.forEach((n) => {
      const p = WORLD.places[n.id];
      if (!p) return;
      const color = (ATLAS.categories.find((c) => c.id === n.cat) || {}).color || "#8e2f24";
      const stage = p.stage ? `<em>Etapa ${p.stage}</em>` : "";
      const html = `<div class="qmark ${p.stage ? "is-stage" : ""}" data-id="${n.id}" style="--c:${color}">
        <span class="qmark__pin"><b>${n.num}</b></span>
        <span class="qmark__label"><strong>${p.name}</strong><small>${n.title} · ${p.difficulty}★</small></span>
      </div>`;
      const marker = L.marker(ll(p.x, p.y), {
        icon: L.divIcon({ className: "qmark-wrap", html, iconSize: [30, 42], iconAnchor: [15, 38] }),
        riseOnHover: true,
        keyboard: true,
        title: p.name + " — " + n.title
      }).addTo(map);
      marker.on("click", () => { if (callbacks.onQuest) callbacks.onQuest(n.id); });
      markerById[n.id] = marker;
    });

    // Los puestos se marcan en el mapa con las etiquetas de reino; la leyenda
    // permite filtrar. No agregamos shields extra para no tapar el arte.

    const pad = homePadding();
    if (window.innerWidth <= 600) {
      map.setView(ll(500, 350), -1.25);
    } else {
      map.fitBounds(homeBounds, pad);
    }
    setTimeout(() => {
      if (!map) return;
      map.invalidateSize();
      if (!selected) {
        if (window.innerWidth <= 600) map.setView(ll(500, 350), -1.25, { animate: false });
        else map.fitBounds(homeBounds, homePadding());
      }
    }, 220);
    map.on("zoomend", updateZoomClass);
    map.on("click", () => { if (callbacks.onBlank) callbacks.onBlank(); });
    updateZoomClass();
    window.addEventListener("resize", () => {
      map.invalidateSize();
      if (!selected) setTimeout(() => {
        if (window.innerWidth <= 600) map.setView(ll(500, 350), -1.25, { animate: false });
        else map.fitBounds(homeBounds, homePadding());
      }, 80);
    });
    return map;
  }

  function homePadding() {
    return { paddingTopLeft: [0, 0], paddingBottomRight: [0, 0], maxZoom: 0.25 };
  }

  function updateZoomClass() {
    if (!map) return;
    const z = map.getZoom();
    document.body.classList.toggle("zoom-far", z < 0.35);
  }

  function markerEl(id) {
    const m = markerById[id];
    return m ? m.getElement() : null;
  }

  function setSelected(id) {
    if (selected && markerEl(selected)) markerEl(selected).classList.remove("is-active");
    selected = id;
    if (id && markerEl(id)) markerEl(id).classList.add("is-active");
  }

  function setCompleted(set) {
    completed = set || new Set();
    Object.keys(markerById).forEach((id) => {
      const el = markerEl(id);
      if (el) el.classList.toggle("is-done", completed.has(id));
    });
  }

  function setFilter(catId) {
    ATLAS.nodes.forEach((n) => {
      const el = markerEl(n.id);
      if (el) el.classList.toggle("is-dim", !!catId && n.cat !== catId);
    });
  }

  function focusQuest(id, opts) {
    const p = WORLD.places[id];
    if (!p) return;
    setSelected(id);
    const targetZoom = Math.max(map.getZoom(), 0.65);
    const point = map.project(ll(p.x, p.y), targetZoom);
    const mobile = window.innerWidth <= 900;
    const panelW = mobile ? 0 : Math.min(580, window.innerWidth * 0.44);
    point.x += panelW / 2;
    point.y += mobile ? 130 : 0;
    const center = map.unproject(point, targetZoom);
    map.flyTo(center, targetZoom, { duration: (opts && opts.instant) ? 0 : 1.15, easeLinearity: 0.25 });
  }

  function focusRegion(id) {
    const r = regionById[id];
    if (!r) return;
    map.flyTo(ll(r.x, r.y), Math.max(map.getZoom(), 0.35), { duration: 1.1 });
  }

  function flyHome() {
    setSelected(null);
    if (window.innerWidth <= 600) {
      map.flyTo(ll(500, 350), -1.25, { duration: 1.1 });
    } else {
      map.flyToBounds(homeBounds, Object.assign({ duration: 1.2 }, homePadding()));
    }
  }

  function setRouteActive(on) {
    document.body.classList.toggle("route-active", !!on);
  }

  function zoomIn() { map.zoomIn(); }
  function zoomOut() { map.zoomOut(); }

  function getMap() { return map; }
  function getSelected() { return selected; }

  return { init, focusQuest, focusRegion, flyHome, setCompleted, setFilter, setSelected, setRouteActive, zoomIn, zoomOut, getMap, getSelected, ll };
})();
