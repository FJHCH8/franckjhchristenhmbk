"use client";

/**
 * Le dos du disque du Pulpys Shop, dessiné dans un seul <canvas> : le ciel étoilé, le halo de la planète,
 * la ville qui tourne (fenêtres, antennes, guirlandes de Noël), la route et le train.
 * Avant, chaque couche était un calque géant qui tournait (près de 800 Mo de mémoire graphique sur iPhone :
 * Safari finissait par recharger la page). Le canvas a la taille du disque, et il s'arrête quand on ne le voit pas.
 */
import { useEffect, useRef } from "react";
import { PLANETE_TRAFIC } from "./PulpysTrafic";

export type DessinVille = { murs: string; toits: string; fen: Record<string, string>; antennes: string; guir: Record<string, string> };

const ETOILES: [string, string, string] = ["data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' shape-rendering='crispEdges'%3E%3Crect x='66' y='44' width='2' height='2' fill='%23f4f5f9' opacity='0.35'/%3E%3Crect x='112' y='48' width='2' height='2' fill='%23f4f5f9'/%3E%3Crect x='38' y='42' width='2' height='2' fill='%239dbcff' opacity='0.55'/%3E%3Crect x='12' y='34' width='2' height='2' fill='%239dbcff' opacity='0.35'/%3E%3Crect x='98' y='18' width='2' height='2' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='32' y='94' width='2' height='2' fill='%23f4f5f9' opacity='0.55'/%3E%3Crect x='74' y='110' width='2' height='2' fill='%23f4f5f9'/%3E%3Crect x='40' y='26' width='2' height='2' fill='%23f4f5f9' opacity='0.55'/%3E%3Crect x='76' y='16' width='2' height='2' fill='%239dbcff'/%3E%3Crect x='30' y='30' width='2' height='2' fill='%239dbcff' opacity='0.35'/%3E%3Crect x='102' y='56' width='2' height='2' fill='%23f4f5f9' opacity='0.35'/%3E%3Crect x='74' y='36' width='2' height='2' fill='%23f4f5f9'/%3E%3Crect x='98' y='98' width='2' height='2' fill='%23f4f5f9' opacity='0.35'/%3E%3Crect x='66' y='94' width='2' height='2' fill='%23f4f5f9'/%3E%3Crect x='46' y='16' width='2' height='2' fill='%23f4f5f9' opacity='0.55'/%3E%3Crect x='28' y='20' width='2' height='2' fill='%23f4f5f9' opacity='0.35'/%3E%3Crect x='116' y='38' width='2' height='2' fill='%239dbcff' opacity='0.80'/%3E%3Crect x='52' y='118' width='2' height='2' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='96' y='68' width='2' height='2' fill='%239dbcff'/%3E%3Crect x='8' y='8' width='2' height='2' fill='%23f4f5f9'/%3E%3Crect x='40' y='22' width='2' height='2' fill='%239dbcff'/%3E%3Crect x='42' y='60' width='2' height='2' fill='%239dbcff' opacity='0.80'/%3E%3Crect x='0' y='118' width='2' height='2' fill='%239dbcff' opacity='0.35'/%3E%3Crect x='20' y='34' width='2' height='2' fill='%239dbcff' opacity='0.80'/%3E%3Crect x='10' y='108' width='2' height='2' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='82' y='88' width='2' height='2' fill='%23f4f5f9' opacity='0.55'/%3E%3C/svg%3E","data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' shape-rendering='crispEdges'%3E%3Crect x='166' y='94' width='4' height='4' fill='%239dbcff' opacity='0.35'/%3E%3Crect x='152' y='44' width='2' height='2' fill='%239dbcff'/%3E%3Crect x='180' y='208' width='4' height='4' fill='%23f4f5f9'/%3E%3Crect x='158' y='124' width='2' height='6' fill='%239dbcff' opacity='0.55'/%3E%3Crect x='156' y='126' width='6' height='2' fill='%239dbcff' opacity='0.55'/%3E%3Crect x='102' y='132' width='4' height='4' fill='%239dbcff'/%3E%3Crect x='104' y='224' width='4' height='4' fill='%23e2463b' opacity='0.80'/%3E%3Crect x='158' y='192' width='2' height='2' fill='%239dbcff' opacity='0.55'/%3E%3Crect x='184' y='126' width='2' height='6' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='182' y='128' width='6' height='2' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='30' y='198' width='4' height='4' fill='%23e2463b'/%3E%3Crect x='76' y='60' width='2' height='6' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='74' y='62' width='6' height='2' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='198' y='166' width='2' height='6' fill='%239dbcff' opacity='0.35'/%3E%3Crect x='196' y='168' width='6' height='2' fill='%239dbcff' opacity='0.35'/%3E%3Crect x='42' y='94' width='2' height='6' fill='%23f4f5f9' opacity='0.35'/%3E%3Crect x='40' y='96' width='6' height='2' fill='%23f4f5f9' opacity='0.35'/%3E%3Crect x='24' y='146' width='4' height='4' fill='%23f4f5f9' opacity='0.80'/%3E%3Crect x='110' y='214' width='2' height='2' fill='%239dbcff'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' shape-rendering='crispEdges'%3E%3Crect x='82' y='38' width='1' height='1' fill='%23f4f5f9' opacity='0.3'/%3E%3Crect x='136' y='24' width='1' height='1' fill='%23f4f5f9' opacity='0.45'/%3E%3Crect x='8' y='22' width='1' height='1' fill='%23f4f5f9' opacity='0.45'/%3E%3Crect x='22' y='140' width='1' height='1' fill='%239dbcff' opacity='0.3'/%3E%3Crect x='56' y='160' width='1' height='1' fill='%23f4f5f9' opacity='0.8'/%3E%3Crect x='12' y='56' width='2' height='2' fill='%23f4f5f9' opacity='0.6'/%3E%3Crect x='106' y='36' width='1' height='1' fill='%239dbcff' opacity='0.6'/%3E%3Crect x='142' y='174' width='2' height='2' fill='%239dbcff' opacity='0.45'/%3E%3Crect x='94' y='24' width='1' height='1' fill='%23f4f5f9' opacity='0.3'/%3E%3Crect x='158' y='52' width='1' height='1' fill='%239dbcff' opacity='0.8'/%3E%3Crect x='80' y='118' width='1' height='1' fill='%23f4f5f9' opacity='0.6'/%3E%3Crect x='76' y='62' width='1' height='1' fill='%239dbcff' opacity='0.45'/%3E%3Crect x='20' y='146' width='1' height='1' fill='%23f4f5f9' opacity='0.6'/%3E%3Crect x='114' y='72' width='1' height='1' fill='%23f4f5f9' opacity='0.3'/%3E%3Crect x='130' y='106' width='2' height='2' fill='%23f4f5f9' opacity='0.45'/%3E%3Crect x='124' y='106' width='2' height='2' fill='%239dbcff' opacity='0.3'/%3E%3Crect x='142' y='146' width='1' height='1' fill='%23f4f5f9' opacity='0.6'/%3E%3Crect x='176' y='88' width='1' height='1' fill='%239dbcff' opacity='0.8'/%3E%3Crect x='16' y='22' width='1' height='1' fill='%23f4f5f9' opacity='0.3'/%3E%3Crect x='14' y='178' width='1' height='1' fill='%239dbcff' opacity='0.8'/%3E%3Crect x='72' y='98' width='1' height='1' fill='%23f4f5f9' opacity='0.3'/%3E%3Crect x='118' y='90' width='2' height='2' fill='%23f4f5f9' opacity='0.8'/%3E%3Crect x='14' y='54' width='1' height='1' fill='%23f4f5f9' opacity='0.45'/%3E%3Crect x='100' y='100' width='1' height='1' fill='%23f4f5f9' opacity='0.3'/%3E%3Crect x='42' y='114' width='1' height='1' fill='%23f4f5f9' opacity='0.45'/%3E%3Crect x='110' y='140' width='1' height='1' fill='%23f4f5f9' opacity='0.6'/%3E%3C/svg%3E"];

/** Une suite de paliers (steps(1)) : la valeur du palier où l'on se trouve, entre 0 et 1 de la période. */
const palier = (u: number, paliers: [number, number][]) => {
  let v = paliers[0]![1];
  for (const [debut, val] of paliers) if (u >= debut) v = val;
  return v;
};
const cycle = (t: number, periode: number, decale = 0) => ((((t + decale) / periode) % 1) + 1) % 1;
/** L'allumage de la ville à l'arrivée : 0, .3, .7 puis 1, sur 1,2 s après un délai. */
const allume = (t: number, delai: number) => (t < delai ? 0 : palier(Math.min(1, (t - delai) / 1.2), [[0, 0], [0.25, 0.3], [0.5, 0.7], [0.75, 1]]));

export function Planete({ ville, noel, pause, epure = false }: { ville: DessinVille; noel: boolean; pause: boolean; epure?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pauseRef = useRef(pause);
  useEffect(() => {
    pauseRef.current = pause;
  }, [pause]);

  useEffect(() => {
    const cv = ref.current;
    const disque = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !disque || !ctx) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const P = (d: string) => new Path2D(d);
    const v = {
      murs: P(ville.murs),
      toits: P(ville.toits),
      j: P(ville.fen.j ?? ""),
      b: P(ville.fen.b ?? ""),
      vv: P(ville.fen.v ?? ""),
      ant: P(ville.antennes),
      g: [P(ville.guir.r ?? ""), P(ville.guir.v ?? ""), P(ville.guir.j ?? "")],
    };
    const trafic = {
      route: PLANETE_TRAFIC.route.map((m) => ({ ...m, chemins: m.calques.map((c) => ({ p: P(c.d), fill: c.fill })), f: m.faisceau ? P(m.faisceau) : null })),
      train: PLANETE_TRAFIC.train.map((m) => ({ ...m, chemins: m.calques.map((c) => ({ p: P(c.d), fill: c.fill })), f: null as Path2D | null })),
      phare: P(PLANETE_TRAFIC.phare),
    };
    const motifs: (CanvasPattern | null)[] = [null, null, null];
    ETOILES.forEach((src, i) => {
      const img = new Image();
      img.onload = () => {
        motifs[i] = ctx.createPattern(img, "repeat");
        dessiner(performance.now());
      };
      img.src = src;
    });

    let w = 0;
    let h = 0;
    let dpr = 1;
    const taille = () => {
      const r = disque.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      dessiner(performance.now());
    };

    const t0 = performance.now();
    // la parallaxe de la souris (posée par le disque en --px / --py), lissée
    let ppx = 0;
    let ppy = 0;
    const morceaux = (liste: typeof trafic.route, angle: number) => {
      for (const m of liste) {
        ctx.save();
        ctx.rotate(((angle + m.a) * Math.PI) / 180);
        ctx.translate((-m.w * m.k) / 2, -m.r - m.h * m.k);
        ctx.scale(m.k, m.k);
        if (m.f) {
          ctx.fillStyle = "rgba(255,226,140,.22)";
          ctx.fill(m.f);
        }
        for (const c of m.chemins) {
          ctx.fillStyle = c.fill;
          ctx.fill(c.p);
        }
        ctx.restore();
      }
    };

    function dessiner(maintenant: number) {
      if (!w || !h) return;
      const t = calme ? 1e4 : (maintenant - t0) / 1000;
      const R = Math.max(480, 0.9 * w);
      const cx = w / 2;
      const cy = 0.56 * h + R;
      const loin = R + 0.56 * h + 0.5 * w + 20;
      const cible = (n: string) => parseFloat(disque!.style.getPropertyValue(n)) || 0;
      ppx += (cible("--px") - ppx) * 0.08;
      ppy += (cible("--py") - ppy) * 0.08;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      ctx!.imageSmoothingEnabled = false;

      // le ciel : deux couches d'étoiles qui tournent autour du centre de la planète
      const couche = (i: number, periode: number, depl: number, alpha: number, decale: number) => {
        const m = motifs[i];
        if (!m) return;
        ctx!.save();
        ctx!.globalAlpha = alpha;
        ctx!.translate(cx + ppx * depl, cy + ppy * depl);
        ctx!.rotate((calme ? 0 : t / periode) * Math.PI * 2);
        ctx!.translate(-loin + decale, -loin);
        ctx!.fillStyle = m;
        // seule la partie qui tombe dans le disque compte : un carré qui couvre l'écran, quelle que soit la rotation
        ctx!.fillRect(-decale, 0, 2 * loin, 2 * loin);
        ctx!.restore();
      };
      // la poussière d'étoiles : petites et pâles, partout dans le ciel, la plus lointaine
      couche(2, 520, -4, 0.6, 61);
      couche(0, 400, -8, 0.7, 0);
      couche(1, 260, -20, palier(cycle(t, 2.6), [[0, 1], [0.7, 0.6], [0.8, 1], [0.9, 0.75]]), 37);
      // le ciel s'adoucit tout en haut, sous l'en-tête (les étoiles couvrent presque tout le ciel)
      ctx!.save();
      ctx!.globalCompositeOperation = "destination-in";
      const fondu = ctx!.createLinearGradient(0, 0, 0, h * 0.08);
      fondu.addColorStop(0, "rgba(0,0,0,.25)");
      fondu.addColorStop(1, "#000");
      ctx!.fillStyle = fondu;
      ctx!.fillRect(0, 0, w, h * 0.08);
      ctx!.restore();

      // le halo de la planète
      const halo = ctx!.createRadialGradient(cx, cy, 0, cx, cy, R + 150);
      const k = (r: number) => Math.min(1, Math.max(0, r / (R + 150)));
      halo.addColorStop(k(R - 1), "#000");
      halo.addColorStop(k(R + 10), "rgba(0,0,0,.75)");
      halo.addColorStop(k(R + 50), "rgba(0,0,0,.4)");
      halo.addColorStop(k(R + 90), "rgba(20,30,60,.18)");
      halo.addColorStop(1, "rgba(20,30,60,0)");
      ctx!.fillStyle = halo;
      ctx!.fillRect(0, 0, w, h);

      // la ville (unités de la boîte de 1120 → px)
      const s = (R * 7) / 3 / 1120;
      ctx!.save();
      ctx!.translate(cx, cy);
      ctx!.scale(s, s);
      ctx!.save();
      ctx!.rotate((calme ? 0 : t / 300) * Math.PI * 2);
      ctx!.fillStyle = "#000";
      ctx!.beginPath();
      ctx!.arc(0, 0, 480, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = "#0b0f1c";
      ctx!.fill(v.murs);
      ctx!.fillStyle = "#2a3352";
      ctx!.fill(v.toits);
      ctx!.strokeStyle = "rgba(157,188,255,.28)";
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      ctx!.arc(0, 0, 481, 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.globalAlpha = allume(t, 0.7);
      ctx!.fillStyle = "#ffd27a";
      ctx!.fill(v.j);
      ctx!.fillStyle = "#9dbcff";
      ctx!.fill(v.b);
      ctx!.globalAlpha = palier(cycle(t, 3.4), [[0, 1], [0.7, 0.6], [0.8, 1], [0.9, 0.75]]);
      ctx!.fillStyle = "#8dffc0";
      ctx!.fill(v.vv);
      ctx!.globalAlpha = palier(cycle(t, 1.6), [[0, 1], [0.5, 0.15]]);
      ctx!.fillStyle = "#e2463b";
      ctx!.fill(v.ant);
      if (noel) {
        ["#ff3b3b", "#4be3a1", "#ffd23f"].forEach((c, i) => {
          ctx!.globalAlpha = palier(cycle(t, 1.5, i * 0.5), [[0, 1], [0.34, 0.2]]);
          ctx!.fillStyle = c;
          ctx!.shadowColor = c;
          ctx!.shadowBlur = 3 * s * dpr;
          ctx!.fill(v.g[i]!);
        });
        ctx!.shadowBlur = 0;
      }
      ctx!.restore();

      // la route : voitures deux fois plus rapides que la ville (pas dans la version épurée : la ville seule)
      if (epure) {
        ctx!.restore();
        ctx!.globalAlpha = 1;
        return;
      }
      ctx!.globalAlpha = allume(t, 1.1);
      ctx!.save();
      ctx!.rotate((calme ? 0 : t / 150) * Math.PI * 2);
      ctx!.strokeStyle = "rgba(157,188,255,.12)";
      ctx!.lineWidth = 1;
      ctx!.setLineDash([6, 8]);
      ctx!.beginPath();
      ctx!.arc(0, 0, 463, 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.setLineDash([]);
      morceaux(trafic.route, 0);
      ctx!.restore();
      // le train, en sens inverse
      ctx!.globalAlpha = allume(t, 1.3);
      ctx!.save();
      ctx!.rotate((calme ? 0 : -t / 95) * Math.PI * 2);
      ctx!.fillStyle = "rgba(255,242,176,.25)";
      ctx!.fill(trafic.phare);
      morceaux(trafic.train, 0);
      ctx!.restore();
      ctx!.restore();
      ctx!.globalAlpha = 1;
    }

    let id = 0;
    let dernier = 0;
    const boucle = (n: number) => {
      id = requestAnimationFrame(boucle);
      // ~30 images par seconde suffisent (la ville avance de moins d'un pixel par image) ;
      // rien n'est dessiné quand une fiche ou un panneau couvre le disque, ou que l'onglet est caché
      if (pauseRef.current || document.hidden || !vu || n - dernier < 33) return;
      dernier = n;
      dessiner(n);
    };
    const ro = new ResizeObserver(taille);
    ro.observe(disque);
    // hors de l'écran (la vitrine défile), la planète ne se dessine plus
    let vu = true;
    const io = new IntersectionObserver(([e]) => {
      vu = !!e?.isIntersecting;
    });
    io.observe(disque);
    taille();
    if (!calme) id = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      io.disconnect();
    };
  }, [ville, noel, epure]);

  return <canvas ref={ref} className="pu-planete" aria-hidden="true" />;
}
