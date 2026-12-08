"use client";

/**
 * La vie autour de la planète du Pulpys Shop (le dos du disque) : des voitures sur la route qui fait le tour
 * de la planète, un train sur le rail du bord, et, dans le ciel, des avions, un hélicoptère et son projecteur,
 * un satellite, une soucoupe qui vient éclairer la ville, des étoiles filantes. Tout est en pixels ; chaque
 * événement revient à son rythme (boutique.css, « le trafic »).
 */
import type { CSSProperties, ReactNode } from "react";

/** Une grille de caractères → un chemin SVG pour un caractère (1 unité par pixel). */
const px = (lignes: string[], c: string) => {
  let d = "";
  lignes.forEach((l, y) => {
    let x = 0;
    while (x < l.length) {
      if (l[x] !== c) {
        x++;
        continue;
      }
      let f = x;
      while (l[f] === c) f++;
      d += `M${x} ${y}h${f - x}v1h${x - f}z`;
      x = f;
    }
  });
  return d;
};

/** Un dessin en pixels : chaque caractère a sa couleur (et sa classe, pour les lumières qui clignotent). */
function Sprite({ lignes, couleurs, classes = {} }: { lignes: string[]; couleurs: Record<string, string>; classes?: Record<string, string> }) {
  return (
    <>
      {Object.entries(couleurs).map(([c, f]) => (
        <path key={c} d={px(lignes, c)} fill={f} className={classes[c]} />
      ))}
    </>
  );
}

/* ---------------- sur la planète (dans la boîte de la ville : rayon 480, boîte de 1120) ---------------- */

const VOITURE = ["..####...", ".#w##w#..", "########h", "r#######.", ".o....o.."];
const LOCO = ["....########..", "...#ww#######.", "..###########.", ".#############", "h#############", "##############", ".o.o.....o.o.."];
const WAGON = ["############", "#ww.ww.ww.w#", "############", "############", ".o.o....o.o."];
const COULEURS_VOITURES = ["#e2463b", "#5ab8ff", "#ffd23f", "#8dffc0", "#f4f5f9", "#ff7eb0", "#b48cff"];

/* ---------------- pour le canvas de la planète (Planete.tsx) : les mêmes voitures et le même train ---------------- */

export type Morceau = { a: number; r: number; w: number; h: number; k: number; calques: { d: string; fill: string }[]; faisceau?: string };
const calques = (lignes: string[], couleurs: Record<string, string>) => Object.entries(couleurs).map(([c, fill]) => ({ d: px(lignes, c), fill }));

/** Les voitures de la route (sens horaire) et le train du bord (sens inverse), en unités de la boîte de 1120. */
export const PLANETE_TRAFIC = (() => {
  const route: Morceau[] = [0, 38, 95, 140, 200, 248, 290, 331].map((a, i) => ({
    a,
    r: 464,
    w: 9,
    h: 5,
    k: 2,
    faisceau: "M9 2l7 -1.5v4z",
    calques: calques(VOITURE, { "#": COULEURS_VOITURES[i % COULEURS_VOITURES.length]!, w: "#0b0f1c", h: "#ffe28c", r: "#ff3b3b", o: "#05060a" }),
  }));
  const k = 2;
  const r = 481;
  const deg = (u: number) => ((u * k) / r) * (180 / Math.PI);
  const train: Morceau[] = [{ a: 0, r, w: 14, h: 7, k, calques: calques(LOCO, { "#": "#9dbcff", w: "#ffd27a", h: "#fff2b0", o: "#05060a" }) }];
  for (let i = 0; i < 4; i++) train.push({ a: deg(7 + 2 + 6 + i * 14), r, w: 12, h: 5, k, calques: calques(WAGON, { "#": i % 2 ? "#c8ccd8" : "#9dbcff", w: "#ffd27a", o: "#05060a" }) });
  return { route, train, phare: `M-14 ${-r - 7}l-26 -3v9z` };
})();

/* ---------------- dans le ciel ---------------- */

const AVION = ["##..............", "###.............", "####.....###....", "###############g", "r##w.w.w.w.w.##.", "......####......", ".......##......."];
const HELICO_A = ["rrrrrrrrrrrrr.", "......#.......", "....#####.....", "...##ww###....", "########w###..", "#.....#####...", "......#..#....", "....########.."];
const HELICO_B = ["...rrrrrrr....", "......#.......", "....#####.....", "...##ww###....", "########w###..", "#.....#####...", "......#..#....", "....########.."];
const SATELLITE = ["##.....##", "##..#..##", "##-###-##", "##..#..##", "##..r..##"];
const SOUCOUPE = [".....###.....", "....#ccc#....", ".###########.", "#############", ".l.l.l.l.l.l."];

/** Un engin du ciel : son dessin à l'échelle k (px par pixel), dans un conteneur qui traverse l'écran. */
function Engin({ classe, lignes, couleurs, classes, k = 3, style, avant, apres }: { classe: string; lignes: string[]; couleurs: Record<string, string>; classes?: Record<string, string>; k?: number; style?: CSSProperties; avant?: ReactNode; apres?: ReactNode }) {
  const w = lignes[0]!.length;
  const h = lignes.length;
  return (
    <div className={`pu-engin ${classe}`} style={style}>
      {avant}
      <svg viewBox={`0 0 ${w} ${h}`} width={w * k} height={h * k} shapeRendering="crispEdges">
        <Sprite lignes={lignes} couleurs={couleurs} classes={classes} />
      </svg>
      {apres}
    </div>
  );
}

function Ciel() {
  return (
    <div className="pu-trafic" aria-hidden="true">
      {/* étoiles filantes */}
      <i className="pu-filante f1" />
      <i className="pu-filante f2" />
      {/* un satellite, très haut, qui passe lentement */}
      <Engin classe="pu-satellite" lignes={SATELLITE} k={2} couleurs={{ "#": "#5a7bd6", "-": "#c8ccd8", r: "#ff3b3b" }} classes={{ r: "pu-feu" }} />
      {/* un avion de ligne, haut, vers la droite, avec sa traînée */}
      <Engin
        classe="pu-avion a1"
        lignes={AVION}
        couleurs={{ "#": "#d8dce6", w: "#ffd27a", r: "#ff3b3b", g: "#4be3a1" }}
        classes={{ r: "pu-feu", g: "pu-feu b" }}
        avant={<i className="pu-trainee" />}
      />
      {/* un autre, plus loin (plus petit, plus lent), vers la gauche */}
      <Engin
        classe="pu-avion a2"
        lignes={AVION}
        k={2}
        couleurs={{ "#": "#9aa3b8", w: "#ffd27a", r: "#ff3b3b", g: "#4be3a1" }}
        classes={{ r: "pu-feu", g: "pu-feu b" }}
        avant={<i className="pu-trainee" />}
      />
      {/* l'hélicoptère, bas au-dessus de la ville, son projecteur balaie les toits */}
      <div className="pu-engin pu-helico">
        <i className="pu-projecteur" />
        <svg className="h1" viewBox="0 0 14 8" width={42} height={24} shapeRendering="crispEdges">
          <Sprite lignes={HELICO_A} couleurs={{ "#": "#2a3352", w: "#9dbcff", r: "#c8ccd8" }} />
        </svg>
        <svg className="h2" viewBox="0 0 14 8" width={42} height={24} shapeRendering="crispEdges">
          <Sprite lignes={HELICO_B} couleurs={{ "#": "#2a3352", w: "#9dbcff", r: "#c8ccd8" }} />
        </svg>
        <i className="pu-feu-helico" />
      </div>
      {/* la soucoupe : elle arrive, s'arrête au-dessus de la ville, l'éclaire, puis repart d'un coup */}
      <Engin
        classe="pu-soucoupe"
        lignes={SOUCOUPE}
        couleurs={{ "#": "#c8ccd8", c: "#8dffc0", l: "#ffd23f" }}
        classes={{ l: "pu-feu" }}
        apres={<i className="pu-rayon" />}
      />
    </div>
  );
}

/** Tout le trafic : ce qui roule sur la planète (tourne avec elle) et ce qui vole dans le ciel. */
export function Trafic() {
  return <Ciel />;
}
