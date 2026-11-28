"use client";

/**
 * Page test « 18 » : Teodor dépasse du bord gauche de l'écran, le texte est à droite.
 * À chaque paragraphe qu'on lit, il change d'expression.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LocaleProvider } from "@/components/Locale";
import { Teodor, type Humeur } from "./Teodor";
import "./teodor.css";
import "./test18.css";

const PARTIES: { humeur: Humeur; titre?: string; petit?: string; texte: string }[] = [
  { humeur: "curieux", petit: "KAPITEL 2", titre: "Die Poly­mathie", texte: "Fais défiler. Teodor lit avec toi, et il réagit à chaque paragraphe." },
  { humeur: "joie", titre: "Tout savoir", texte: "La polymathie, c’est la connaissance approfondie d’un grand nombre de sujets différents : les sciences, la philosophie, les arts." },
  { humeur: "pensif", titre: "Un mot grec", texte: "Polymathe vient du grec πολυμαθής : πολύς, « beaucoup », et μανθάνω, « apprendre ». Littéralement : celui qui apprend beaucoup." },
  { humeur: "surpris", titre: "Homo universalis", texte: "C’est l’idéal de l’homme de la Renaissance : développer à la fois ses capacités intellectuelles, artistiques et scientifiques." },
  { humeur: "non", titre: "Se disperser ?", texte: "On croit souvent que s’intéresser à tout, c’est ne rien finir. Teodor n’est pas d’accord." },
  { humeur: "joie", titre: "La suite", texte: "Ensuite viendra l’Autoromantik. Teodor sera là aussi." },
];

function Contenu() {
  const [humeur, setHumeur] = useState<Humeur>("curieux");
  const blocs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    // le paragraphe au milieu de l'écran donne l'humeur de Teodor
    const obs = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((en) => {
          if (en.isIntersecting) setHumeur(PARTIES[Number((en.target as HTMLElement).dataset.i)]!.humeur);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    blocs.current.forEach((b) => b && obs.observe(b));
    return () => obs.disconnect();
  }, []);
  return (
    <main className="t18">
      <div className="t18-teodor">
        <Teodor humeur={humeur} ouverture={false} />
      </div>
      <div className="t18-texte">
        {PARTIES.map((p, i) => (
          <section
            key={i}
            data-i={i}
            ref={(el) => {
              blocs.current[i] = el;
            }}
            className={humeur === p.humeur ? "t18-bloc on" : "t18-bloc"}
          >
            {p.petit ? <small>{p.petit}</small> : null}
            {p.titre ? i === 0 ? <h1>{p.titre}</h1> : <h2>{p.titre}</h2> : null}
            <p>{p.texte}</p>
          </section>
        ))}
        <Link className="teo-btn" href="/">
          Zurück zur Startseite <em aria-hidden="true">→</em>
        </Link>
      </div>
    </main>
  );
}

export function Test18() {
  return (
    <LocaleProvider>
      <Contenu />
    </LocaleProvider>
  );
}
