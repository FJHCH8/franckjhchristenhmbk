"use client";

/**
 * Le héros de la vitrine en WebGL (three.js, chargé seulement sur la boutique) : toutes les icônes en voxels
 * tiennent dans UN InstancedMesh (un cube, un matériau, un appel de dessin). Le passage d'une forme à l'autre
 * (les cubes s'écartent, la forme tourne d'un tour, ils se reposent ailleurs) est calculé par la carte graphique,
 * dans le shader : à chaque image, le processeur ne fait que lire le défilement et poser quelques nombres.
 *
 *  - 3 appels de dessin en tout : le halo, la poussière (Points), les cubes (InstancedMesh) ;
 *  - rien n'est créé dans la boucle (ni vecteur, ni tableau, ni fonction) ;
 *  - les attributs des formes ne sont recopiés que quand on change de chapitre ;
 *  - le pas de temps est borné (dt ≤ 50 ms), le rendu s'arrête hors de l'écran, onglet caché ou panneau ouvert ;
 *  - densité de pixels bornée à 1,5 ; tout est libéré (dispose) en partant.
 * Avec ?debug dans l'adresse, renderer.info est écrit dans la console toutes les deux secondes.
 */
import { useEffect, useRef, type RefObject } from "react";
import type { Forme } from "./Vitrine";

const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lisse = (a: number, b: number, v: number) => {
  const x = borne((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const doux = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const hex = (h: string) => {
  const x = h.replace("#", "");
  const n = parseInt(x.length === 3 ? [...x].map((c) => c + c).join("") : x, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
};

/* le cube : il prend la position, la taille et la couleur du moment entre la forme A et la forme B */
const VERT_CUBES = /* glsl */ `
attribute vec4 aA;   // forme A : x, y, z, taille
attribute vec4 aB;   // forme B
attribute vec3 aCA;  // couleur A
attribute vec3 aCB;  // couleur B
attribute vec4 aD;   // direction d'envol (xyz) et retard (w)
uniform float uE;    // le passage de A à B (0 → 1)
uniform float uArr;  // l'arrivée (0 → 1)
uniform float uSort; // la sortie (0 → 1)
varying vec3 vC;
varying vec3 vN;
float doux(float x) { return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0; }
void main() {
  float e = doux(clamp((uE - aD.w * 0.38) / 0.62, 0.0, 1.0));
  float arr = doux(clamp(uArr * 1.25 - aD.w * 0.25, 0.0, 1.0));
  float vole = sin(3.14159265 * e) * 0.62 + (1.0 - arr) * 2.2 + uSort * uSort * 2.6;
  vec3 c = mix(aA.xyz, aB.xyz, e) + aD.xyz * vole + vec3(0.0, uSort * 0.5, 0.0);
  float s = mix(aA.w, aB.w, e) * 0.94;
  vC = mix(aCA, aCB, e) * (0.25 + 0.75 * arr);
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position * s + c, 1.0);
}`;
const FRAG_CUBES = /* glsl */ `
precision mediump float;
varying vec3 vC;
varying vec3 vN;
void main() {
  // la lumière vient d'en haut à gauche, un peu de devant (repère de la caméra)
  float l = 0.32 + 0.74 * max(0.0, dot(vN, normalize(vec3(-0.43, 0.74, 0.52))));
  gl_FragColor = vec4(min(vC * l, vec3(1.0)), 1.0);
}`;

/* la poussière : des points qui tournent plus lentement que l'icône et montent doucement */
const VERT_POUSSIERE = /* glsl */ `
attribute float aT;
uniform float uTemps;
uniform float uPx;
varying float vA;
void main() {
  vec3 p = position;
  p.y = mod(p.y + 1.7 + uTemps * 0.03 * (0.4 + aT), 3.4) - 1.7;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (aT > 0.85 ? 2.0 : 1.2) * uPx * clamp(3.4 / -mv.z, 0.4, 1.6);
  vA = 0.15 + aT * 0.5;
}`;
const FRAG_POUSSIERE = /* glsl */ `
precision mediump float;
uniform float uFondu;
varying float vA;
void main() { gl_FragColor = vec4(0.957, 0.961, 0.976, vA * uFondu); }`;

/* le halo, à la couleur du chapitre */
const VERT_HALO = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG_HALO = /* glsl */ `
precision mediump float;
uniform vec3 uCouleur;
uniform float uForce;
varying vec2 vUv;
void main() { float d = length(vUv); gl_FragColor = vec4(uCouleur, (1.0 - smoothstep(0.0, 1.0, d)) * uForce); }`;

type Props = { formes: Forme[]; section: RefObject<HTMLElement | null>; pause: boolean; chapitre: (i: number, sortie: number) => void };

export function Voxels3D({ formes, section, pause, chapitre }: Props) {
  const hote = useRef<HTMLDivElement>(null);
  const pauseRef = useRef(pause);
  const chapRef = useRef(chapitre);
  const reveilRef = useRef<() => void>(() => {});
  useEffect(() => {
    pauseRef.current = pause;
    chapRef.current = chapitre;
    if (!pause) reveilRef.current();
  }, [pause, chapitre]);

  useEffect(() => {
    const el = hote.current;
    const sec = section.current;
    if (!el || !sec) return;
    let fini = false;
    let nettoyer = () => {};
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const debug = /[?&]debug\b/.test(window.location.search);

    import("three").then((THREE) => {
      if (fini) return;
      /* ---- les formes, préparées une fois : même taille (la plus grande dimension = 1), triées de haut en bas ---- */
      const S = formes.length;
      const N = Math.max(...formes.map((f) => f.vox.length));
      const POS = formes.map(() => new Float32Array(N * 4));
      const COL = formes.map(() => new Float32Array(N * 3));
      const HALO = formes.map((f) => hex(f.c));
      formes.forEach((f, s) => {
        const u = 1 / Math.max(f.w, f.h);
        const v = [...f.vox].sort((a, b) => a.y - b.y || a.x - b.x);
        const k = v.length;
        for (let i = 0; i < N; i++) {
          const p = v[Math.floor((i * k) / N)]!;
          const c = hex(p.c);
          // y vers le haut en 3D ; les pixels « o » avancent un peu
          POS[s]!.set([(p.x - (f.w - 1) / 2) * u, -(p.y - (f.h - 1) / 2) * u, p.o ? 0.45 * u : 0, u], i * 4);
          COL[s]!.set(c, i * 3);
        }
      });
      let graine = 7;
      const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
      const DIR = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) {
        const th = h() * Math.PI * 2, ph = Math.acos(2 * h() - 1), m = 0.45 + h() * 0.75;
        DIR.set([Math.sin(ph) * Math.cos(th) * m, Math.sin(ph) * Math.sin(th) * m, Math.cos(ph) * m, borne(i / N + (h() - 0.5) * 0.25)], i * 4);
      }

      /* ---- le moteur ---- */
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "vt-toile";
      renderer.domElement.setAttribute("aria-hidden", "true");
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
      camera.position.set(0, 0, 3.4);

      // les cubes : un seul InstancedMesh, ses attributs par instance
      const cube = new THREE.BoxGeometry(1, 1, 1);
      const geo = new THREE.InstancedBufferGeometry();
      geo.index = cube.index;
      geo.setAttribute("position", cube.getAttribute("position"));
      geo.setAttribute("normal", cube.getAttribute("normal"));
      const aA = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
      const aB = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
      const aCA = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
      const aCB = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
      geo.setAttribute("aA", aA);
      geo.setAttribute("aB", aB);
      geo.setAttribute("aCA", aCA);
      geo.setAttribute("aCB", aCB);
      geo.setAttribute("aD", new THREE.InstancedBufferAttribute(DIR, 4));
      geo.instanceCount = N;
      const uCubes = { uE: { value: 0 }, uArr: { value: reduit ? 1 : 0 }, uSort: { value: 0 } };
      const matCubes = new THREE.ShaderMaterial({ vertexShader: VERT_CUBES, fragmentShader: FRAG_CUBES, uniforms: uCubes });
      const cubes = new THREE.Mesh(geo, matCubes);
      cubes.frustumCulled = false;
      const icone = new THREE.Group();
      icone.add(cubes);
      scene.add(icone);

      // la poussière
      const NP = 110;
      const pp = new Float32Array(NP * 3), pt = new Float32Array(NP);
      for (let i = 0; i < NP; i++) {
        pp.set([(h() - 0.5) * 3.4, (h() - 0.5) * 3.4, (h() - 0.5) * 2.4], i * 3);
        pt[i] = h();
      }
      const geoP = new THREE.BufferGeometry();
      geoP.setAttribute("position", new THREE.BufferAttribute(pp, 3));
      geoP.setAttribute("aT", new THREE.BufferAttribute(pt, 1));
      const uP = { uTemps: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uFondu: { value: 0 } };
      const matP = new THREE.ShaderMaterial({ vertexShader: VERT_POUSSIERE, fragmentShader: FRAG_POUSSIERE, uniforms: uP, transparent: true, depthWrite: false });
      const poussiere = new THREE.Points(geoP, matP);
      poussiere.frustumCulled = false;
      scene.add(poussiere);

      // le halo, derrière
      const geoH = new THREE.PlaneGeometry(1.9, 1.9);
      const uH = { uCouleur: { value: new THREE.Color() }, uForce: { value: 0 } };
      const matH = new THREE.ShaderMaterial({ vertexShader: VERT_HALO, fragmentShader: FRAG_HALO, uniforms: uH, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const halo = new THREE.Mesh(geoH, matH);
      halo.position.z = -0.9;
      halo.renderOrder = -1;
      scene.add(halo);

      /* ---- la taille : l'icône fait min(74 % de la largeur, 40 % de la hauteur), un peu au-dessus du milieu ---- */
      let W = 1, H = 1;
      const taille = () => {
        const r = el.getBoundingClientRect();
        W = Math.max(1, r.width);
        H = Math.max(1, r.height);
        renderer.setSize(W, H, false);
        const L = Math.min(W * 0.74, H * 0.4); // pixels pour une unité, à z = 0
        camera.fov = (2 * Math.atan(H / L / 2 / 3.4) * 180) / Math.PI;
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        icone.position.y = halo.position.y = (0.12 * H) / L;
        reveil();
      };

      /* ---- le défilement : la position de la section, mesurée au redimensionnement seulement ---- */
      let haut = 0, course = 1;
      const mesurer = () => {
        const r = sec.getBoundingClientRect();
        haut = r.top + window.scrollY;
        course = Math.max(1, sec.offsetHeight - window.innerHeight);
      };

      const souris = { x: 0, y: 0, vx: 0, vy: 0 };
      const bouge = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        souris.x = (e.clientX / window.innerWidth - 0.5) * 2;
        souris.y = (e.clientY / window.innerHeight - 0.5) * 2;
        reveil();
      };

      let p = -1;
      let temps = 0;
      let avant = 0;
      let seg = -1;
      let chap = -2;
      let opacite = -1;
      let visible = true;
      let raf = 0;
      let dernierLog = 0;
      const HC = uH.uCouleur.value;

      const poser = (s0: number, s1: number) => {
        aA.array.set(POS[s0]!);
        aB.array.set(POS[s1]!);
        aCA.array.set(COL[s0]!);
        aCB.array.set(COL[s1]!);
        aA.needsUpdate = aB.needsUpdate = aCA.needsUpdate = aCB.needsUpdate = true;
      };

      const image = (now: number) => {
        raf = 0;
        const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 1 / 60;
        avant = now;
        if (!reduit) temps += dt;
        const arrivee = reduit ? 1 : borne(temps / 1.8);
        const cible = borne((window.scrollY - haut) / course);
        p = p < 0 || reduit ? cible : p + (cible - p) * (1 - Math.exp(-dt * 9));
        if (Math.abs(cible - p) < 0.0002) p = cible;

        const brut = p * S;
        const s0 = Math.min(S - 1, Math.floor(brut));
        const s1 = Math.min(S - 1, s0 + 1);
        const sortie = borne((brut - (S - 1) - 0.4) / 0.6);
        const tt = s0 < S - 1 ? brut - s0 : 0;
        const e = reduit ? (tt < 0.5 ? 0 : 1) : lisse(0.22, 0.82, tt);
        if (s0 !== seg) {
          seg = s0;
          poser(s0, s1);
        }
        const c = e < 0.5 ? s0 : s1;
        if (c !== chap) {
          chap = c;
          chapRef.current(c, sortie);
        }
        const o = Math.round((1 - sortie * 0.92) * 100) / 100;
        if (o !== opacite) {
          opacite = o;
          renderer.domElement.style.opacity = String(o);
        }

        souris.vx += (souris.x - souris.vx) * (1 - Math.exp(-dt * 4));
        souris.vy += (souris.y - souris.vy) * (1 - Math.exp(-dt * 4));
        icone.rotation.y = Math.sin(temps * 0.42) * 0.5 + souris.vx * 0.35 + doux(e) * Math.PI * 2 + sortie * 1.4;
        icone.rotation.x = 0.32 + Math.sin(temps * 0.31) * 0.09 + souris.vy * 0.2;
        poussiere.rotation.y = icone.rotation.y * 0.35;
        poussiere.position.y = icone.position.y;

        uCubes.uE.value = e;
        uCubes.uArr.value = arrivee;
        uCubes.uSort.value = sortie;
        uP.uTemps.value = temps;
        uP.uFondu.value = arrivee * (1 - sortie * 0.6);
        const a = HALO[s0]!, b = HALO[s1]!;
        HC.setRGB(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e);
        uH.uForce.value = 0.3 * arrivee * (1 - sortie);

        renderer.render(scene, camera);
        if (debug && now - dernierLog > 2000) {
          dernierLog = now;
          const { render, memory } = renderer.info;
          console.info(`[voxels] appels ${render.calls} · triangles ${render.triangles} · géométries ${memory.geometries} · textures ${memory.textures} · cubes ${N}`);
        }
        // on continue tant que c'est visible (l'icône respire) ; mouvements réduits : seulement quand le défilement bouge
        if (visible && !pauseRef.current && !document.hidden && (!reduit || p !== cible)) raf = requestAnimationFrame(image);
        else avant = 0;
      };
      const reveil = () => {
        if (!raf && visible && !pauseRef.current && !document.hidden) raf = requestAnimationFrame(image);
      };
      reveilRef.current = reveil;

      const io = new IntersectionObserver(([en]) => {
        visible = !!en?.isIntersecting;
        reveil();
      });
      io.observe(sec);
      const ro = new ResizeObserver(() => {
        mesurer();
        taille();
      });
      ro.observe(el);
      ro.observe(document.documentElement);
      const vis = () => reveil();
      document.addEventListener("visibilitychange", vis);
      window.addEventListener("scroll", reveil, { passive: true });
      window.addEventListener("pointermove", bouge, { passive: true });
      mesurer();
      taille();

      nettoyer = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", vis);
        window.removeEventListener("scroll", reveil);
        window.removeEventListener("pointermove", bouge);
        reveilRef.current = () => {};
        cube.dispose();
        geo.dispose();
        matCubes.dispose();
        geoP.dispose();
        matP.dispose();
        geoH.dispose();
        matH.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    });

    return () => {
      fini = true;
      nettoyer();
    };
  }, [formes, section]);

  return <div ref={hote} className="vt-toile-hote" aria-hidden="true" />;
}
