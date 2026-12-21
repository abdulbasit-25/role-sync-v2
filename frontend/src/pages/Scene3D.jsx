import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { animate, createAnimatable } from "animejs";
import "./scene3d.css";

/* =====================================================================
   Scene3D  -  cinematic neon-holographic background
   Needs three >= r163 and animejs v4.

   What's new vs. the first version
   - Real render pipeline: HDR targets, MSAA, bloom, ACES tone mapping,
     chromatic aberration (reacts to scroll speed), vignette, film grain
   - Procedural nebula sky with a glowing horizon
   - Glossy reflective floor under the neon grid
   - Holograms now have a physical glass/metal core (iridescence,
     clearcoat, image-based lighting) inside the holographic shell
   - Coloured point lights per object + a light that follows the cursor
   - Hover a hologram: it brightens, swells and spins faster
   - Click / tap: a shockwave ripples across the grid
   - Shooting stars, depth fog, camera "breathing" and S-curve dolly
   - Adaptive quality governor (pixel ratio -> bloom/reflection/dust)
   ===================================================================== */

/* ---------- shaders ---------- */
const NOISE = /* glsl */ `
  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                   mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                   mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p){
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return s;
  }
`;

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  varying vec3 vDir;
  ${NOISE}
  void main() {
    vec3 d = normalize(vDir);
    float n1 = fbm(d * 2.2 + vec3(0.0, uTime * 0.012, uTime * 0.02));
    float n2 = fbm(d * 4.5 - vec3(uTime * 0.015, 0.0, 3.0));
    float neb = smoothstep(0.35, 0.85, n1) * (0.5 + 0.5 * n2);

    vec3 deep   = vec3(0.012, 0.008, 0.035);
    vec3 violet = vec3(0.16, 0.07, 0.38);
    vec3 pink   = vec3(0.42, 0.06, 0.24);
    vec3 cyan   = vec3(0.03, 0.22, 0.30);

    vec3 col = deep;
    col += mix(violet, pink, n2) * neb * 0.9;
    col += cyan * smoothstep(0.55, 0.9, n2) * (1.0 - neb) * 0.5;

    // glowing horizon band
    float h = exp(-pow(d.y * 7.0, 2.0));
    col += mix(vec3(0.55, 0.12, 0.45), vec3(0.2, 0.18, 0.7), 0.5 + 0.5 * d.x) * h * 0.55;
    col *= smoothstep(-0.25, 0.05, d.y) * 0.85 + 0.15; // darker below the horizon

    // sparse far stars
    vec3 sp = d * 260.0;
    float st = step(0.9965, hash(floor(sp)));
    float tw = 0.6 + 0.4 * sin(uTime * 2.0 + hash(floor(sp)) * 50.0);
    col += st * tw * vec3(0.8, 0.85, 1.0) * 0.9;

    gl_FragColor = vec4(col * uFade, 1.0);
  }
`;

const DUST_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixel;
  uniform float uFade;
  uniform vec4 uPull; // xyz = world point the dust is drawn to, w = strength
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.25 + aSeed * 0.5) + 35.0, 70.0) - 35.0;
    p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.8;
    p.z += cos(uTime * 0.25 + aSeed * 25.0) * 0.8;
    // cursor gravity: dust leans toward the pointer, hold to make a vortex
    vec3 toPull = uPull.xyz - p;
    float reach = smoothstep(26.0, 0.0, length(toPull));
    p += toPull * reach * uPull.w * 0.55;
    p.xy += vec2(-toPull.y, toPull.x) * reach * uPull.w * 0.08; // swirl
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uPixel * (60.0 / max(-mv.z, 0.1)), 0.0, 72.0);

    vec3 a = vec3(0.54, 0.39, 1.0);
    vec3 b = vec3(1.0, 0.31, 0.60);
    vec3 c = vec3(0.24, 0.91, 1.0);
    vColor = aSeed < 0.5 ? mix(a, b, aSeed * 2.0) : mix(b, c, (aSeed - 0.5) * 2.0);

    float twinkle = 0.55 + 0.45 * sin(uTime * (1.0 + aSeed * 2.5) + aSeed * 60.0);
    float near = smoothstep(0.5, 7.0, -mv.z);
    float far = 1.0 - smoothstep(70.0, 140.0, -mv.z);
    vAlpha = twinkle * near * far * uFade;
  }
`;
const DUST_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    float core = smoothstep(0.12, 0.0, d); // hot centre -> blooms nicely
    gl_FragColor = vec4(vColor + core * 0.8, a * vAlpha * 0.85);
  }
`;

const GRID_VERT = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const GRID_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  uniform vec4 uRip[8]; // xy = centre (x,z), z = start time, w = strength
  varying vec3 vW;
  void main() {
    vec2 c = vW.xz / 3.0;
    vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    // thicker major lines every 5 cells
    vec2 c5 = vW.xz / 15.0;
    vec2 g5 = abs(fract(c5 - 0.5) - 0.5) / fwidth(c5);
    float major = 1.0 - min(min(g5.x, g5.y), 1.0);

    float d = distance(vW, cameraPosition);
    float fade = 1.0 - smoothstep(14.0, 140.0, d);
    float pulse = 0.5 + 0.5 * sin(vW.z * 0.15 - uTime * 1.2);
    vec3 col = mix(vec3(0.54, 0.39, 1.0), vec3(1.0, 0.31, 0.6), pulse);

    float rip = 0.0;
    for (int i = 0; i < 8; i++) {
      float age = uTime - uRip[i].z;
      if (age > 0.0 && age < 4.0) {
        float r = age * 26.0;
        float dist = distance(vW.xz, uRip[i].xy);
        float ring = exp(-pow((dist - r) / 2.2, 2.0));
        rip += ring * (1.0 - age / 4.0) * uRip[i].w;
      }
    }
    col = mix(col, vec3(0.3, 0.95, 1.0), clamp(rip, 0.0, 1.0));

    float a = (line * 0.55 + major * 0.5 + rip * 0.45 * (0.25 + line)) * fade;
    gl_FragColor = vec4(col * (1.0 + rip * 1.5), a * uFade);
  }
`;

const VEIL_VERT = GRID_VERT;
const VEIL_FRAG = /* glsl */ `
  uniform float uFade;
  varying vec3 vW;
  void main() {
    float d = distance(vW, cameraPosition);
    // near: let the reflection through, far: dissolve into the horizon colour
    float a = mix(0.72, 1.0, smoothstep(25.0, 120.0, d));
    a = mix(1.0, a, uFade);
    gl_FragColor = vec4(vec3(0.02, 0.012, 0.06), a);
  }
`;

const HOLO_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = -mv.xyz;
    vY = (modelMatrix * vec4(position, 1.0)).y;
    gl_Position = projectionMatrix * mv;
  }
`;
const HOLO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uFade;
  uniform float uBoost;
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
    float scan = 0.55 + 0.45 * sin(vY * 14.0 - uTime * 2.5);
    // a bright band sweeping upward, plus occasional glitch flicker
    float sweep = exp(-pow(fract(vY * 0.08 - uTime * 0.12) - 0.5, 2.0) * 90.0);
    float glitch = step(0.985, fract(sin(floor(uTime * 9.0) * 91.7) * 437.5));
    float flick = 0.92 + 0.08 * sin(uTime * 31.0) - glitch * 0.35;
    float a = (fres * 0.85 + 0.06 + sweep * 0.25) * scan * flick * uFade;
    a *= 1.0 + uBoost * 1.1;
    vec3 col = uColor * (1.0 + uBoost * 0.8 + sweep * 0.6);
    gl_FragColor = vec4(col, a);
  }
`;

const FX_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uAberr: { value: 0.0015 },
    uGrain: { value: 0.035 },
    uVig: { value: 0.85 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uAberr;
    uniform float uGrain;
    uniform float uVig;
    varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 r = vUv - 0.5;
      float k = dot(r, r);
      vec2 off = r * k * uAberr * 12.0;
      float R = texture2D(tDiffuse, vUv + off).r;
      float G = texture2D(tDiffuse, vUv).g;
      float B = texture2D(tDiffuse, vUv - off).b;
      vec3 col = vec3(R, G, B);
      col *= 1.0 - smoothstep(0.15, 0.95, k * 1.9) * uVig;
      col += (rnd(vUv * 1024.0 + fract(uTime) * 60.0) - 0.5) * uGrain;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

/* ---------- component ---------- */
export default function Scene3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = innerWidth < 760;
    const touch = matchMedia("(pointer: coarse)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false, // MSAA is handled by the composer's render target
        powerPreference: "high-performance",
      });
    } catch {
      return undefined; // no WebGL: the page still looks fine without it
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x05030f, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07051a, 0.009);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 420);
    camera.position.set(0, 1.2, 14);

    /* image-based lighting for the glass/metal cores */
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.45;

    // shared uniforms
    const U = { uTime: { value: 0 }, uFade: { value: reduce ? 1 : 0 } };
    const fadeMats = []; // basic materials whose opacity follows the fade

    /* --- nebula sky (follows the camera) --- */
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(300, 32, 20),
      new THREE.ShaderMaterial({
        uniforms: { uTime: U.uTime, uFade: U.uFade },
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    );
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    scene.add(sky);

    /* --- dust --- */
    const COUNT = small ? 1000 : 2800;
    const pos = new Float32Array(COUNT * 3);
    const seed = new Float32Array(COUNT);
    const size = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 2] = -110 + Math.random() * 130;
      seed[i] = Math.random();
      size[i] = 0.6 + Math.random() * 1.8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    dustGeo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    const dustUniforms = {
      uTime: U.uTime,
      uFade: U.uFade,
      uPixel: { value: renderer.getPixelRatio() },
      uPull: { value: new THREE.Vector4(0, 0, -20, 0.1) },
    };
    const dust = new THREE.Points(
      dustGeo,
      new THREE.ShaderMaterial({
        uniforms: dustUniforms,
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    dust.frustumCulled = false;
    scene.add(dust);

    /* --- floor: reflection + dark veil + neon grid --- */
    const FLOOR_Y = -9;
    const ripples = Array.from(
      { length: 8 },
      () => new THREE.Vector4(0, 0, -100, 0),
    );
    let ripIdx = 0;

    let reflector = null;
    if (!small) {
      reflector = new Reflector(new THREE.PlaneGeometry(900, 900), {
        color: 0x3a2a7a,
        textureWidth: 768,
        textureHeight: 768,
        clipBias: 0.003,
      });
      reflector.rotation.x = -Math.PI / 2;
      reflector.position.set(0, FLOOR_Y - 0.06, -150);
      scene.add(reflector);
    }
    const veilGeo = new THREE.PlaneGeometry(900, 900);
    veilGeo.rotateX(-Math.PI / 2);
    const veil = new THREE.Mesh(
      veilGeo,
      new THREE.ShaderMaterial({
        uniforms: { uFade: U.uFade },
        vertexShader: VEIL_VERT,
        fragmentShader: VEIL_FRAG,
        transparent: true,
        depthWrite: false,
      }),
    );
    veil.position.set(0, FLOOR_Y - 0.03, -150);
    // with no reflector the veil must be opaque enough to hide the sky below
    if (!reflector)
      veil.material.fragmentShader = VEIL_FRAG.replace("0.72", "0.97");
    scene.add(veil);

    const floorGeo = new THREE.PlaneGeometry(900, 900);
    floorGeo.rotateX(-Math.PI / 2);
    const floor = new THREE.Mesh(
      floorGeo,
      new THREE.ShaderMaterial({
        uniforms: { uTime: U.uTime, uFade: U.uFade, uRip: { value: ripples } },
        vertexShader: GRID_VERT,
        fragmentShader: GRID_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    floor.position.set(0, FLOOR_Y, -150);
    scene.add(floor);

    /* --- holograms (holographic shell + physical core + light) --- */
    const makeHolo = (geo, color, flat) => {
      const g = new THREE.Group();
      const boost = { value: 0 };
      const fill = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(color) },
            uTime: U.uTime,
            uFade: U.uFade,
            uBoost: boost,
          },
          vertexShader: HOLO_VERT,
          fragmentShader: HOLO_FRAG,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      );
      const wireMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(geo),
        wireMat,
      );

      const tint = new THREE.Color(color);
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: tint.clone().multiplyScalar(0.18),
        emissive: tint,
        emissiveIntensity: 0.22,
        metalness: 0.9,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        iridescence: 1,
        iridescenceIOR: 1.35,
        iridescenceThicknessRange: [120, 520],
        flatShading: flat,
        transparent: true,
        opacity: 0,
        envMapIntensity: 1.4,
      });
      coreMat.userData.base = 0.95;
      fadeMats.push(coreMat);
      const core = new THREE.Mesh(geo, coreMat);
      core.scale.setScalar(0.78);

      g.add(core, fill, wire);
      return { group: g, fill, wireMat, core, boost };
    };
    const makeRing = (r, color, tilt) => {
      const m = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      m.userData.base = 0.7;
      fadeMats.push(m);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 160), m);
      ring.rotation.x = tilt;
      return ring;
    };

    const defs = [
      {
        geo: new THREE.IcosahedronGeometry(3, 1),
        color: 0x3de8ff,
        at: [10, 1, -4],
        spin: [0.12, 0.22],
        rings: true,
        flat: true,
      },
      {
        geo: new THREE.TorusKnotGeometry(2, 0.55, 140, 14),
        color: 0xff4f9a,
        at: [-10, -1, -26],
        spin: [0.18, 0.28],
        flat: false,
      },
      {
        geo: new THREE.OctahedronGeometry(3.4, 0),
        color: 0x8a63ff,
        at: [10, 2, -48],
        spin: [0.1, 0.3],
        rings: true,
        flat: true,
      },
      {
        geo: new THREE.IcosahedronGeometry(3, 0),
        color: 0xc8ff3d,
        at: [-10, 0, -70],
        spin: [0.2, 0.16],
        flat: true,
      },
    ];
    const holos = defs.map((d, i) => {
      const group = new THREE.Group();
      const body = makeHolo(d.geo, d.color, d.flat);
      body.group.userData.holo = i;
      group.add(body.group);
      const rings = [];
      if (d.rings) {
        const r1 = makeRing(4.6, d.color, Math.PI / 2.4);
        const r2 = makeRing(5.4, 0xffffff, Math.PI / 1.7);
        group.add(r1, r2);
        rings.push(r1, r2);
      }
      group.position.set(...d.at);
      scene.add(group);

      const light = new THREE.PointLight(d.color, 0, 0, 2);
      scene.add(light);
      /* shockwave ring, fired on click */
      const shockMat = new THREE.MeshBasicMaterial({
        color: d.color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      const shock = new THREE.Mesh(
        new THREE.RingGeometry(0.93, 1, 72),
        shockMat,
      );
      shock.userData.t = -1;
      shock.visible = false;
      group.add(shock);

      return {
        group,
        body,
        rings,
        d,
        i,
        y0: d.at[1],
        hv: 0,
        target: 0,
        light,
        shock,
        kick: 0,
      };
    });
    const pickables = holos.map((h) => h.body.fill);
    /* click / burst: glow, spin impulse and an expanding shockwave */
    const pulse = (h) => {
      h.hv = 1.6;
      h.kick += 3.2;
      h.shock.userData.t = 0;
      h.shock.visible = true;
    };

    /* cursor-following light for the glossy cores */
    const cursorLight = new THREE.PointLight(0x9fe9ff, 0, 0, 2);
    scene.add(cursorLight);

    /* --- shooting stars --- */
    const METEORS = small ? 3 : 6;
    const mPos = new Float32Array(METEORS * 6);
    const mCol = new Float32Array(METEORS * 6);
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.BufferAttribute(mPos, 3));
    mGeo.setAttribute("color", new THREE.BufferAttribute(mCol, 3));
    const mMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const meteorLines = new THREE.LineSegments(mGeo, mMat);
    meteorLines.frustumCulled = false;
    scene.add(meteorLines);
    const meteors = Array.from({ length: METEORS }, () => ({
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      life: -Math.random() * 6,
      ttl: 1,
      len: 8,
      hue: new THREE.Color(),
    }));
    const hues = [0x3de8ff, 0xff4f9a, 0xc9b8ff];
    const spawnMeteor = (m) => {
      const dir = Math.random() < 0.5 ? 1 : -1;
      m.p.set(
        camera.position.x + (Math.random() - 0.5) * 50 + dir * 25,
        camera.position.y + 8 + Math.random() * 22,
        camera.position.z - 50 - Math.random() * 70,
      );
      m.v.set(-dir * (35 + Math.random() * 30), -(6 + Math.random() * 10), 0);
      m.ttl = 0.9 + Math.random() * 0.8;
      m.len = 0.14 + Math.random() * 0.1; // tail length in seconds of travel
      m.life = 0;
      m.hue.setHex(hues[(Math.random() * hues.length) | 0]);
    };
    const updateMeteors = (dt, f) => {
      meteors.forEach((m, k) => {
        m.life += dt;
        if (!m.active) {
          if (m.life < 0) {
            mCol.fill(0, k * 6, k * 6 + 6);
            return;
          }
          spawnMeteor(m);
          m.active = true;
        }
        if (m.life > m.ttl) {
          m.active = false;
          m.life = -(2 + Math.random() * 7);
          mCol.fill(0, k * 6, k * 6 + 6);
          return;
        }
        m.p.addScaledVector(m.v, dt);
        const head = k * 6;
        mPos[head] = m.p.x;
        mPos[head + 1] = m.p.y;
        mPos[head + 2] = m.p.z;
        mPos[head + 3] = m.p.x - m.v.x * m.len;
        mPos[head + 4] = m.p.y - m.v.y * m.len;
        mPos[head + 5] = m.p.z - m.v.z * m.len;
        const b = Math.sin((m.life / m.ttl) * Math.PI) * 2.2 * f;
        mCol[head] = m.hue.r * b;
        mCol[head + 1] = m.hue.g * b;
        mCol[head + 2] = m.hue.b * b;
        mCol[head + 3] = 0;
        mCol[head + 4] = 0;
        mCol[head + 5] = 0;
      });
      mGeo.attributes.position.needsUpdate = true;
      mGeo.attributes.color.needsUpdate = true;
    };

    /* --- post-processing --- */
    const rt = new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      samples: small ? 0 : 4,
    });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(256, 256),
      small ? 0.7 : 0.95,
      0.75,
      0.18,
    );
    composer.addPass(bloom);
    const fx = new ShaderPass(FX_SHADER);
    composer.addPass(fx);
    composer.addPass(new OutputPass());

    /* --- interaction state, eased by anime.js --- */
    const look = { x: 0, y: 0 };
    const lookA = createAnimatable(look, { x: 900, y: 900, ease: "out(3)" });
    const sc = { p: 0 };
    const scA = createAnimatable(sc, { p: 1400, ease: "out(3)" });
    /* scroll speed gives the camera a gentle "warp" + chromatic aberration */
    const vel = { v: 0 };
    const velA = createAnimatable(vel, { v: 500, ease: "out(3)" });
    let lastY = scrollY;
    let calm = 0;

    const ndc = new THREE.Vector2(0, 0);
    let pointerMoved = false;
    const raycaster = new THREE.Raycaster();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR_Y);
    const hit = new THREE.Vector3();
    const pullPt = new THREE.Vector3();
    let held = false; // pointer is down: gravity well + drag-to-spin
    let holdT = 0;
    let flick = 0; // horizontal drag speed, turned into spin on the next frame
    let lastX = 0;
    let lastTrail = 0;
    let scoreT = 0.5; // match score from the page, eases into scoreV
    let scoreV = 0.5;
    const BLOOM_BASE = small ? 0.7 : 0.95;
    const ripAt = (x, z, s) => {
      ripples[ripIdx].set(x, z, U.uTime.value, s);
      ripIdx = (ripIdx + 1) % ripples.length;
    };

    const setNdc = (e) => {
      ndc.set(
        (e.clientX / innerWidth) * 2 - 1,
        -(e.clientY / innerHeight) * 2 + 1,
      );
    };
    const onPointer = (e) => {
      setNdc(e);
      pointerMoved = true;
      if (held) flick += (e.clientX - lastX) * 0.0025;
      lastX = e.clientX;
      /* moving over the floor leaves faint ripples */
      const now = performance.now();
      if (!touch && now - lastTrail > 900) {
        lastTrail = now;
        raycaster.setFromCamera(ndc, camera);
        if (
          raycaster.ray.intersectPlane(floorPlane, hit) &&
          hit.distanceTo(camera.position) < 90
        )
          ripAt(hit.x, hit.z, 0.3);
      }
      lookA.x((e.clientX / innerWidth - 0.5) * 3.2);
      lookA.y(-(e.clientY / innerHeight - 0.5) * 2.2);
    };
    const onDown = (e) => {
      held = true;
      lastX = e.clientX;
      setNdc(e);
      raycaster.setFromCamera(ndc, camera);
      // ripple on the floor if the ray goes down, otherwise at a point ahead
      if (
        raycaster.ray.intersectPlane(floorPlane, hit) &&
        hit.distanceTo(camera.position) < 200
      ) {
        ripAt(hit.x, hit.z, 1);
      } else {
        ripAt(camera.position.x, camera.position.z - 35, 0.8);
      }
      // click on a hologram: pulse + shockwave
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length) pulse(holos[hits[0].object.parent.userData.holo]);
    };
    const onUp = () => {
      held = false;
    };
    /* the page can talk to the scene: a confetti burst or a new match score */
    const onBurst = (e) => {
      const { x, y } = e.detail || {};
      if (x == null) return;
      ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(floorPlane, hit)) ripAt(hit.x, hit.z, 1);
      holos.forEach(pulse);
    };
    const onScore = (e) => {
      const s = e.detail?.score;
      if (typeof s === "number") scoreT = Math.min(Math.max(s / 100, 0), 1);
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      scA.p(max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0);
      const dy = Math.abs(scrollY - lastY);
      lastY = scrollY;
      velA.v(Math.min(dy / 60, 1));
      clearTimeout(calm);
      calm = setTimeout(() => velA.v(0), 140);
    };

    /* --- sizing --- */
    const resize = () => {
      const w = innerWidth;
      const h = innerHeight;
      renderer.setSize(w, h, false);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dustUniforms.uPixel.value = renderer.getPixelRatio();
      if (reduce) draw(0);
    };

    /* --- render --- */
    let prevT = 0;
    function draw(t) {
      const dt = Math.min(Math.max(t - prevT, 0), 0.1);
      prevT = t;
      U.uTime.value = t;
      const f = U.uFade.value;
      for (const m of fadeMats) m.opacity = m.userData.base * f;

      /* camera: parallax + scroll dolly on a gentle S-curve + breathing */
      const sway = touch ? 1 : 0;
      const lx = look.x + sway * Math.sin(t * 0.25) * 1.6;
      const ly = look.y + sway * Math.cos(t * 0.19) * 0.9;
      const breathe = Math.sin(t * 0.5) * 0.12;
      const s = Math.sin(sc.p * Math.PI * 2) * 2.2;
      camera.position.set(lx + s, ly + 1.2 + breathe, 14 - sc.p * 70);
      camera.lookAt(
        lx * 0.4 - s * 0.35,
        ly * 0.4 - 0.5,
        camera.position.z - 30,
      );
      camera.rotateZ(lx * 0.012 - s * 0.006);
      const fov = 60 + vel.v * 9;
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      sky.position.copy(camera.position);

      /* hover picking */
      if (pointerMoved && !reduce) {
        pointerMoved = false;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(pickables, false);
        const idx = hits.length ? hits[0].object.parent.userData.holo : -1;
        holos.forEach((h) => (h.target = h.i === idx ? 1 : 0));
      }

      /* lights */
      cursorLight.position.set(
        camera.position.x + look.x * 3,
        camera.position.y + look.y * 3 + 1,
        camera.position.z - 7,
      );
      cursorLight.intensity = 90 * f;

      for (const h of holos) {
        h.hv += (h.target - h.hv) * Math.min(1, dt * 6);
        if (h.hv > 1) h.hv += (h.target - h.hv) * Math.min(1, dt * 3); // let click pulse settle
        const hv = Math.min(h.hv, 1.6);
        h.body.boost.value = hv;
        const spinMul = 1 + hv * 1.8;
        if (flick) h.kick += flick * 40; // drag the background to spin them
        h.kick *= Math.exp(-dt * 1.6);
        h.spinX = (h.spinX || 0) + dt * (h.d.spin[0] * spinMul + h.kick * 0.35);
        h.spinY = (h.spinY || 0) + dt * (h.d.spin[1] * spinMul + h.kick);
        if (h.shock.userData.t >= 0) {
          const st = (h.shock.userData.t += dt);
          h.shock.scale.setScalar(3.5 + st * 18);
          h.shock.material.opacity = Math.max(0, 1 - st / 1.2) * 0.9;
          h.shock.quaternion.copy(camera.quaternion);
          if (st > 1.2) {
            h.shock.userData.t = -1;
            h.shock.visible = false;
          }
        }
        h.body.group.rotation.x = h.spinX;
        h.body.group.rotation.y = h.spinY;
        h.body.group.scale.setScalar(1 + hv * 0.1);
        h.group.position.y = h.y0 + Math.sin(t * 0.6 + h.i * 1.7) * 0.6;
        h.body.wireMat.opacity = Math.min(1, 0.5 * f * (1 + hv * 1.2));
        h.body.core.material.emissiveIntensity = 0.22 + hv * 0.7;
        h.rings.forEach((r, k) => {
          r.rotation.z = t * (0.25 + k * 0.18) * (k ? -1 : 1);
        });
        h.light.position.set(
          h.group.position.x * 0.6,
          h.group.position.y + 2.5,
          h.group.position.z + 6,
        );
        h.light.intensity = (110 + hv * 220) * f;
      }

      flick = 0;

      /* gravity: always a gentle lean toward the pointer, a vortex while held */
      holdT += ((held ? 1 : 0) - holdT) * Math.min(1, dt * 4);
      raycaster.setFromCamera(ndc, camera);
      raycaster.ray.at(22, pullPt);
      dustUniforms.uPull.value.set(
        pullPt.x,
        pullPt.y,
        pullPt.z,
        0.12 + holdT * 0.85,
      );

      /* the page's match score drives the glow: better match, brighter scene */
      scoreV += (scoreT - scoreV) * Math.min(1, dt * 3);
      bloom.strength = BLOOM_BASE + scoreV * 0.45;
      cursorLight.color
        .setHex(0x9fe9ff)
        .lerp(new THREE.Color(0xc8ff3d), scoreV * scoreV * scoreV);

      updateMeteors(dt, f);

      fx.uniforms.uTime.value = t;
      fx.uniforms.uAberr.value = 0.0012 + vel.v * 0.006;
      composer.render();
    }

    let raf = 0;
    const clock = new THREE.Clock();

    /* adaptive quality: lower pixel ratio -> drop bloom/reflection and thin the dust */
    let last = performance.now();
    let slow = 0;
    let level = 0;
    const govern = (now) => {
      const dt = now - last;
      last = now;
      if (dt > 250) return; // a tab switch or pause, not real load
      slow = slow * 0.95 + dt * 0.05;
      if (slow > 24 && level < 2 && clock.elapsedTime > 2.5) {
        level += 1;
        slow = 16;
        if (level === 1) {
          renderer.setPixelRatio(1);
          resize();
          if (reflector) reflector.visible = false;
          veil.material.fragmentShader = VEIL_FRAG.replace("0.72", "0.97");
          veil.material.needsUpdate = true;
        } else {
          bloom.enabled = false;
          dustGeo.setDrawRange(0, Math.floor(COUNT * 0.5));
        }
      }
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      govern(now ?? performance.now());
      draw(clock.getElapsedTime());
    };

    resize();
    /* debounced: mobile address bars fire resize while scrolling */
    let rz = 0;
    const onResize = () => {
      clearTimeout(rz);
      rz = setTimeout(resize, 120);
    };
    addEventListener("resize", onResize);

    /* if the GPU resets, stop drawing and pick the loop back up when it returns */
    const onLost = (e) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
    };
    const onRestored = () => {
      if (reduce) draw(0);
      else loop();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    let intro;
    if (reduce) {
      draw(0);
    } else {
      addEventListener("pointermove", onPointer, { passive: true });
      addEventListener("pointerdown", onDown, { passive: true });
      addEventListener("pointerup", onUp, { passive: true });
      addEventListener("pointercancel", onUp, { passive: true });
      addEventListener("blur", onUp);
      addEventListener("rs:burst", onBurst);
      addEventListener("rs:score", onScore);
      addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      intro = animate(U.uFade, {
        value: [0, 1],
        duration: 2600,
        delay: 250,
        ease: "outExpo",
      });
      loop();
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rz);
      clearTimeout(calm);
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onPointer);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      removeEventListener("blur", onUp);
      removeEventListener("rs:burst", onBurst);
      removeEventListener("rs:score", onScore);
      removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      intro?.pause();
      lookA.revert();
      scA.revert();
      velA.revert();
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => m?.dispose?.());
      });
      reflector?.dispose?.();
      envRT.dispose();
      pmrem.dispose();
      composer.dispose();
      rt.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas className="rs-3d" ref={canvasRef} aria-hidden="true" />;
}
