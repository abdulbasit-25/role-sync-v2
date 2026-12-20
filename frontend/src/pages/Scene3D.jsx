import { useEffect, useRef } from "react";
import * as THREE from "three";
import { animate, createAnimatable } from "animejs";
import "./scene3d.css";

/* ---------- shaders ---------- */
const DUST_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixel;
  uniform float uFade;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // dust rises slowly and wraps around
    p.y = mod(p.y + uTime * (0.25 + aSeed * 0.5) + 35.0, 70.0) - 35.0;
    p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.8;
    p.z += cos(uTime * 0.25 + aSeed * 25.0) * 0.8;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uPixel * (60.0 / max(-mv.z, 0.1)), 0.0, 72.0);

    vec3 a = vec3(0.54, 0.39, 1.0);
    vec3 b = vec3(1.0, 0.31, 0.60);
    vec3 c = vec3(0.24, 0.91, 1.0);
    vColor = aSeed < 0.5 ? mix(a, b, aSeed * 2.0) : mix(b, c, (aSeed - 0.5) * 2.0);

    float twinkle = 0.55 + 0.45 * sin(uTime * (1.0 + aSeed * 2.5) + aSeed * 60.0);
    float near = smoothstep(0.5, 7.0, -mv.z);
    vAlpha = twinkle * near * uFade;
  }
`;
const DUST_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    gl_FragColor = vec4(vColor, a * vAlpha);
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
  varying vec3 vW;
  void main() {
    vec2 c = vW.xz / 3.0;
    vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    float d = distance(vW, cameraPosition);
    float fade = 1.0 - smoothstep(12.0, 85.0, d);
    float pulse = 0.5 + 0.5 * sin(vW.z * 0.15 - uTime * 1.2);
    vec3 col = mix(vec3(0.54, 0.39, 1.0), vec3(1.0, 0.31, 0.6), pulse);
    gl_FragColor = vec4(col, line * fade * 0.6 * uFade);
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
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
    float scan = 0.55 + 0.45 * sin(vY * 14.0 - uTime * 2.5);
    float flick = 0.92 + 0.08 * sin(uTime * 31.0);
    float a = (fres * 0.85 + 0.06) * scan * flick * uFade;
    gl_FragColor = vec4(uColor, a);
  }
`;

/* ---------- component ---------- */
export default function Scene3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = innerWidth < 760;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !small,
        powerPreference: "high-performance",
      });
    } catch {
      return undefined; // no WebGL: the page still looks fine without it
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 220);
    camera.position.set(0, 1.2, 14);

    // shared uniforms
    const U = { uTime: { value: 0 }, uFade: { value: reduce ? 1 : 0 } };
    const fadeMats = []; // basic materials whose opacity follows the fade

    /* --- dust --- */
    const COUNT = small ? 1000 : 2600;
    const pos = new Float32Array(COUNT * 3);
    const seed = new Float32Array(COUNT);
    const size = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 2] = -100 + Math.random() * 120;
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

    /* --- neon grid floor --- */
    const floorGeo = new THREE.PlaneGeometry(170, 280);
    floorGeo.rotateX(-Math.PI / 2);
    const floor = new THREE.Mesh(
      floorGeo,
      new THREE.ShaderMaterial({
        uniforms: { uTime: U.uTime, uFade: U.uFade },
        vertexShader: GRID_VERT,
        fragmentShader: GRID_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    floor.position.set(0, -9, -40);
    scene.add(floor);

    /* --- holograms --- */
    const makeHolo = (geo, color) => {
      const g = new THREE.Group();
      const fill = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(color) },
            uTime: U.uTime,
            uFade: U.uFade,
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
      wireMat.userData.base = 0.5;
      fadeMats.push(wireMat);
      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(geo),
        wireMat,
      );
      g.add(fill, wire);
      return g;
    };
    const makeRing = (r, color, tilt) => {
      const m = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      m.userData.base = 0.55;
      fadeMats.push(m);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 120), m);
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
      },
      {
        geo: new THREE.TorusKnotGeometry(2, 0.55, 140, 14),
        color: 0xff4f9a,
        at: [-10, -1, -26],
        spin: [0.18, 0.28],
      },
      {
        geo: new THREE.OctahedronGeometry(3.4, 0),
        color: 0x8a63ff,
        at: [10, 2, -48],
        spin: [0.1, 0.3],
        rings: true,
      },
      {
        geo: new THREE.IcosahedronGeometry(3, 0),
        color: 0xc8ff3d,
        at: [-10, 0, -70],
        spin: [0.2, 0.16],
      },
    ];
    const holos = defs.map((d, i) => {
      const group = new THREE.Group();
      const body = makeHolo(d.geo, d.color);
      group.add(body);
      const rings = [];
      if (d.rings) {
        const r1 = makeRing(4.6, d.color, Math.PI / 2.4);
        const r2 = makeRing(5.4, 0xffffff, Math.PI / 1.7);
        group.add(r1, r2);
        rings.push(r1, r2);
      }
      group.position.set(...d.at);
      scene.add(group);
      return { group, body, rings, d, i, y0: d.at[1] };
    });

    /* --- interaction state, eased by anime.js --- */
    const look = { x: 0, y: 0 };
    const lookA = createAnimatable(look, { x: 900, y: 900, ease: "out(3)" });
    const sc = { p: 0 };
    const scA = createAnimatable(sc, { p: 1400, ease: "out(3)" });
    /* scroll speed gives the camera a gentle "warp" (wider field of view) */
    const vel = { v: 0 };
    const velA = createAnimatable(vel, { v: 500, ease: "out(3)" });
    let lastY = scrollY;
    let calm = 0;
    /* touch screens have no pointer to follow, so the camera sways on its own */
    const touch = matchMedia("(pointer: coarse)").matches;

    const onPointer = (e) => {
      lookA.x((e.clientX / innerWidth - 0.5) * 3.2);
      lookA.y(-(e.clientY / innerHeight - 0.5) * 2.2);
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
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dustUniforms.uPixel.value = renderer.getPixelRatio();
      if (reduce) draw(0);
    };

    /* --- render --- */
    function draw(t) {
      U.uTime.value = t;
      const f = U.uFade.value;
      for (const m of fadeMats) m.opacity = m.userData.base * f;

      const lx = look.x + (touch ? Math.sin(t * 0.25) * 1.6 : 0);
      const ly = look.y + (touch ? Math.cos(t * 0.19) * 0.9 : 0);
      camera.position.set(lx, ly + 1.2, 14 - sc.p * 70);
      camera.lookAt(lx * 0.4, ly * 0.4 - 0.5, camera.position.z - 30);
      camera.rotateZ(lx * 0.012);
      const fov = 60 + vel.v * 9;
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }

      for (const h of holos) {
        h.body.rotation.x = t * h.d.spin[0];
        h.body.rotation.y = t * h.d.spin[1];
        h.group.position.y = h.y0 + Math.sin(t * 0.6 + h.i * 1.7) * 0.6;
        h.rings.forEach((r, k) => {
          r.rotation.z = t * (0.25 + k * 0.18) * (k ? -1 : 1);
        });
      }
      renderer.render(scene, camera);
    }

    let raf = 0;
    const clock = new THREE.Clock();

    /* adaptive quality: if frames run slow, lower the pixel ratio, then thin the dust */
    let last = performance.now();
    let slow = 0;
    let level = 0;
    const govern = (now) => {
      const dt = now - last;
      last = now;
      if (dt > 250) return; // a tab switch or pause, not real load
      slow = slow * 0.95 + dt * 0.05; // moving average of frame time
      if (slow > 24 && level < 2 && clock.elapsedTime > 2.5) {
        level += 1;
        slow = 16;
        if (level === 1) {
          renderer.setPixelRatio(1);
          dustUniforms.uPixel.value = 1;
          renderer.setSize(innerWidth, innerHeight, false);
        } else {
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
      renderer.dispose();
    };
  }, []);

  return <canvas className="rs-3d" ref={canvasRef} aria-hidden="true" />;
}
