/* Mar cenital: shader de cáusticas + partículas.
   Usa Three.js (r160, UMD) y expone una vista ortográfica que la app anima con GSAP. */
window.SEA = (function () {
  "use strict";

  const canvas = document.getElementById("sea");
  let renderer, scene, camera, material, particles, pointsMat;
  let aspect = window.innerWidth / window.innerHeight;
  const view = { x: 0, y: 18, h: 200 };
  const state = { mx: 0, my: 40, tx: 0, ty: 40, ready: false };
  const anchors = (window.ATLAS ? window.ATLAS.categories : []).map((c) => new THREE.Vector2(c.x, c.y));
  const colors = (window.ATLAS ? window.ATLAS.categories : []).map((c) => new THREE.Color(c.color));

  const vert = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const frag = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uRes;
    uniform vec4 uView;
    uniform vec2 uMouse;
    uniform vec2 uAnchors[6];
    uniform vec3 uColors[6];

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    vec2 hash2(vec2 p) {
      p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
      return fract(sin(p) * 43758.5453);
    }
    vec2 voronoi(vec2 p) {
      vec2 n = floor(p), f = fract(p);
      float md = 8.0, md2 = 8.0;
      for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
          vec2 g = vec2(float(i), float(j));
          vec2 o = hash2(n + g);
          vec2 r = g + o - f;
          float d = dot(r, r);
          if (d < md) { md2 = md; md = d; }
          else if (d < md2) { md2 = d; }
        }
      }
      return vec2(sqrt(md), sqrt(md2));
    }
    float caustic(vec2 p, float t) {
      vec2 q = p;
      q += vec2(noise(q * 0.7 + t * 0.08), noise(q * 0.7 + 13.0 - t * 0.06)) * 0.55;
      vec2 v1 = voronoi(q * 0.95 + t * 0.025);
      vec2 v2 = voronoi(q * 1.85 - t * 0.035 + 7.3);
      float e1 = smoothstep(0.20, 0.0, v1.y - v1.x);
      float e2 = smoothstep(0.13, 0.0, v2.y - v2.x);
      return e1 * 0.72 + e2 * 0.34;
    }

    void main() {
      vec2 world = (vUv - 0.5) * 420.0;
      float t = uTime * 0.20;
      float c1 = caustic(world * 0.052, t);
      float c2 = caustic(world * 0.105 + 23.0, -t * 0.62);
      float ca = clamp(c1 * 0.68 + c2 * 0.42, 0.0, 1.0);

      vec3 deep = vec3(0.005, 0.017, 0.024);
      vec3 base = vec3(0.010, 0.037, 0.045);
      vec3 col = mix(deep, base, smoothstep(-210.0, 210.0, world.y));

      // luz de superficie: un haz ancho que entra desde arriba a la izquierda
      float shaft = 1.0 - abs(world.x * 0.0032 + world.y * 0.0018 + sin(world.y * 0.018 + t) * 0.16);
      col += vec3(0.018, 0.075, 0.070) * smoothstep(0.0, 1.0, shaft) * 0.33;

      // cáusticas: verde-azul con un núcleo ámbar
      col += vec3(0.09, 0.46, 0.41) * ca * 0.50;
      col += vec3(0.42, 0.25, 0.08) * pow(ca, 3.5) * 0.16;

      // anillos batimétricos y halo de cada archipiélago
      for (int i = 0; i < 6; i++) {
        float d = distance(world, uAnchors[i]);
        float g = exp(-d * d / 8200.0);
        col += uColors[i] * g * 0.030;
        float rings = fract(d * 0.052 - uTime * 0.010);
        float ring = smoothstep(0.982, 1.0, rings) * smoothstep(0.0, 0.18, rings);
        col += uColors[i] * ring * 0.026 * exp(-d / 240.0);
      }

      // retícula de carta
      vec2 g = abs(fract(world / 26.0) - 0.5);
      float grid = smoothstep(0.485, 0.5, max(g.x, g.y));
      col += vec3(0.08, 0.16, 0.15) * grid * 0.030;

      // luz del cursor
      float md = distance(world, uMouse);
      col += vec3(0.07, 0.22, 0.20) * exp(-md * md / 1500.0) * 0.20;

      // viñeta y grano
      float vig = smoothstep(420.0, 120.0, length(world * vec2(1.0, 1.18)));
      col *= mix(0.52, 1.0, vig);
      col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.013;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const pVert = `
    attribute float aPhase;
    attribute float aSize;
    attribute float aSpeed;
    uniform float uTime;
    varying float vPhase;
    void main() {
      vPhase = aPhase;
      vec3 p = position;
      p.y = mod(p.y + uTime * aSpeed + 200.0, 400.0) - 200.0;
      p.x += sin(uTime * 0.08 + aPhase * 6.283) * 2.0;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = aSize;
      gl_Position = projectionMatrix * mv;
    }
  `;

  const pFrag = `
    precision highp float;
    varying float vPhase;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = smoothstep(0.5, 0.05, d);
      vec3 c = mix(vec3(0.35, 0.95, 0.84), vec3(1.0, 0.72, 0.36), step(0.82, vPhase));
      gl_FragColor = vec4(c, a * 0.34);
    }
  `;

  function applyView() {
    if (!camera) return;
    aspect = window.innerWidth / window.innerHeight;
    const w = view.h * aspect;
    camera.left = view.x - w / 2;
    camera.right = view.x + w / 2;
    camera.top = view.y + view.h / 2;
    camera.bottom = view.y - view.h / 2;
    camera.updateProjectionMatrix();
    if (material) {
      material.uniforms.uView.value.set(view.x, view.y, w, view.h);
      material.uniforms.uRes.value.set(window.innerWidth, window.innerHeight);
    }
  }

  function project(x, y) {
    const w = view.h * aspect;
    return {
      x: ((x - view.x) / w + 0.5) * window.innerWidth,
      y: (0.5 - (y - view.y) / view.h) * window.innerHeight
    };
  }

  function unproject(px, py) {
    const w = view.h * aspect;
    return {
      x: view.x + (px / window.innerWidth - 0.5) * w,
      y: view.y + (0.5 - py / window.innerHeight) * view.h
    };
  }

  function setMouse(px, py) {
    const p = unproject(px, py);
    state.tx = p.x;
    state.ty = p.y;
  }

  function init() {
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (err) {
      canvas.style.display = "none";
      document.body.classList.add("no-sea");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x040b0e, 1);

    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-100, 100, 100, -100, 0.1, 200);
    camera.position.set(0, 0, 30);
    camera.lookAt(0, 0, 0);
    scene.add(camera);

    material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uView: { value: new THREE.Vector4(view.x, view.y, 100, 200) },
        uMouse: { value: new THREE.Vector2(0, 40) },
        uAnchors: { value: anchors.length ? anchors : [new THREE.Vector2(0, 0)] },
        uColors: { value: colors.length ? colors : [new THREE.Color("#63e8d4")] }
      },
      vertexShader: vert,
      fragmentShader: frag,
      depthWrite: false,
      depthTest: false
    });

    const plane = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), material);
    plane.position.z = 0;
    scene.add(plane);

    // partículas: plancton / polvo en suspensión
    const N = 900;
    const pos = new Float32Array(N * 3);
    const phase = new Float32Array(N);
    const size = new Float32Array(N);
    const speed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 420;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 400;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      phase[i] = Math.random();
      size[i] = 1.0 + Math.random() * 2.2;
      speed[i] = 0.6 + Math.random() * 1.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
    pointsMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: pVert,
      fragmentShader: pFrag,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending
    });
    particles = new THREE.Points(geo, pointsMat);
    scene.add(particles);

    applyView();
    window.addEventListener("resize", onResize);

    let last = performance.now();
    function loop(now) {
      requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (document.hidden) return;
      state.mx += (state.tx - state.mx) * Math.min(1, dt * 4);
      state.my += (state.ty - state.my) * Math.min(1, dt * 4);
      const t = now * 0.001;
      material.uniforms.uTime.value = t;
      material.uniforms.uMouse.value.set(state.mx, state.my);
      pointsMat.uniforms.uTime.value = t;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
    state.ready = true;
  }

  function onResize() {
    if (!renderer) return;
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    applyView();
  }

  return {
    view,
    init,
    applyView,
    project,
    unproject,
    setMouse,
    get aspect() { return aspect; },
    get ready() { return state.ready; }
  };
})();
