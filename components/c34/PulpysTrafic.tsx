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

/** Un objet posé sur la planète à l'angle a (en degrés), à r du centre, grossi k fois. */
const pose = (a: number, r: number, w: number, h: number, k: number, enfant: ReactNode, cle: string | number) => (
  <g key={cle} transform={`rotate(${a.toFixed(2)}) translate(${(-w * k) / 2} ${-r - h * k}) scale(${k})`}>
    {enfant}
  </g>
);

/** La route sous la ville (juste sous le sol) : des voitures, phares allumés, qui roulent vers la droite. */
function Route() {
  return (
    <svg className="pu-ville pu-ville-route" viewBox="-560 -560 1120 1120" shapeRendering="crispEdges" aria-hidden="true">
      <circle r="463" fill="none" stroke="rgba(157,188,255,.12)" strokeWidth="1" strokeDasharray="6 8" />
      {[0, 38, 95, 140, 200, 248, 290, 331].map((a, i) =>
        pose(
          a,
          464,
          9,
          5,
          2,
          <>
            {/* le faisceau des phares, devant la voiture */}
            <path d="M9 2l7 -1.5v4z" fill="rgba(255,226,140,.22)" />
            <Sprite lignes={VOITURE} couleurs={{ "#": COULEURS_VOITURES[i % COULEURS_VOITURES.length]!, w: "#0b0f1c", h: "#ffe28c", r: "#ff3b3b", o: "#05060a" }} />
          </>,
          i,
        ),
      )}
    </svg>
  );
}

/** Le train, sur le rail du bord de la planète : une locomotive et quatre wagons éclairés, vers la gauche. */
function Train() {
  const k = 2;
  const r = 481;
  // chaque voiture du train à son propre angle : il épouse la courbe de la planète
  const deg = (u: number) => ((u * k) / r) * (180 / Math.PI);
  const morceaux: ReactNode[] = [];
  morceaux.push(pose(0, r, 14, 7, k, <Sprite lignes={LOCO} couleurs={{ "#": "#9dbcff", w: "#ffd27a", h: "#fff2b0", o: "#05060a" }} />, "loco"));
  for (let i = 0; i < 4; i++)
    morceaux.push(pose(deg(7 + 2 + 6 + i * 14), r, 12, 5, k, <Sprite lignes={WAGON} couleurs={{ "#": i % 2 ? "#c8ccd8" : "#9dbcff", w: "#ffd27a", o: "#05060a" }} />, i));
  return (
    <svg className="pu-ville pu-ville-train" viewBox="-560 -560 1120 1120" shapeRendering="crispEdges" aria-hidden="true">
      {/* le phare de la locomotive éclaire le rail devant elle */}
      <path d={`M-14 ${-r - 7}l-26 -3v9z`} fill="rgba(255,242,176,.25)" />
      {morceaux}
    </svg>
  );
}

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

function Ciel({ noel }: { noel: boolean }) {
  return (
    <div className="pu-trafic" aria-hidden="true">
      {noel ? (
        <>
          {/* Noël : un petit avion tire la banderole de la promo */}
          <div className="pu-engin pu-banniere">
            <span>NOËL −10 % DÈS 100 €</span>
            <i className="pu-corde" />
            <svg viewBox="0 0 16 7" width={32} height={14} shapeRendering="crispEdges">
              <Sprite lignes={AVION.map((l) => [...l].reverse().join(""))} couleurs={{ "#": "#ff3b3b", w: "#ffd27a", r: "#f4f5f9", g: "#4be3a1" }} />
            </svg>
          </div>
        </>
      ) : null}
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

/** La neige de Noël : trois couches de flocons carrés qui tombent à des vitesses différentes. */
function Neige() {
  return (
    <div className="pu-neige" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

/** Tout le trafic : ce qui roule sur la planète (tourne avec elle) et ce qui vole dans le ciel. */
export function Trafic({ noel = false }: { noel?: boolean }) {
  return (
    <>
      <Route />
      <Train />
      <Ciel noel={noel} />
      {noel ? <Neige /> : null}
    </>
  );
}
