"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./logo-cheval.css";

/**
 * Le logo d'Odyssée (versions 0.0 à 0.2) : la tête de cheval dessinée par Franck, retracée en courbes lisses.
 * Immobile dans l'historique des mises à jour. Avec `anime` (les logos de Franck), il se dessine trait par trait
 * dès qu'il entre à l'écran, puis s'allume en néon des années 80 par à-coups (tube, creux noir, fil du milieu),
 * comme le logo de l'entrée et l'enseigne du Pulpys Store.
 */
const TRAITS: { d: string; debut: number; duree: number }[] = [ { "d": "M373 267C373.8 260.7 369.7 234.8 378 229C386.3 223.2 408.2 229.5 423 232C437.8 234.5 450.8 257.5 467 244C483.2 230.5 509.2 172.7 520 151C530.8 129.3 528.5 122 532 114C535.5 106 538.7 104.8 541 103C543.3 101.2 543.7 100.3 546 103C548.3 105.7 551.2 102.8 555 119C558.8 135.2 567.2 179.8 569 200C570.8 220.2 569.5 222.8 566 240C562.5 257.2 552.3 292.7 548 303C543.7 313.3 548 306.8 540 302C532 297.2 512 283.5 500 274C488 264.5 473.3 249.8 468 245", "debut": 0, "duree": 0.25 }, { "d": "M378 227C375.7 220 371 198.8 364 185C357 171.2 342.5 158.2 336 144C329.5 129.8 329 108 325 100C321 92 320.2 95.2 312 96C303.8 96.8 284.5 99.8 276 105C267.5 110.2 264.5 115.3 261 127C257.5 138.7 253.2 155.2 255 175C256.8 194.8 263.8 224.7 272 246C280.2 267.3 298.7 292.2 304 303C309.3 313.8 306.2 310.2 304 311C301.8 311.8 291.7 310.2 291 308C290.3 305.8 298.5 299.7 300 298", "debut": 0.25, "duree": 0.183 }, { "d": "M304 313C305.3 331 308.2 394.7 312 421C315.8 447.3 324.7 453.3 327 471C329.3 488.7 320.7 497.2 326 527C331.3 556.8 349.8 623 359 650C368.2 677 372.3 679 381 689C389.7 699 399.2 706.2 411 710C422.8 713.8 443.8 712.3 452 712C460.2 711.7 459 710.8 460 708C461 705.2 458.3 697.2 458 695", "debut": 0.432, "duree": 0.203 }, { "d": "M462 708C466 713.7 474.5 732.7 486 742C497.5 751.3 521.5 758.3 531 764C540.5 769.7 536.8 762.2 543 776C549.2 789.8 556.2 827.5 568 847C579.8 866.5 602.7 884.2 614 893C625.3 901.8 628 899.2 636 900C644 900.8 650.2 902.3 662 898C673.8 893.7 696.5 881.2 707 874C717.5 866.8 719.8 864 725 855C730.2 846 735.2 836.5 738 820C740.8 803.5 747.8 774.8 742 756C736.2 737.2 714.3 726.7 703 707C691.7 687.3 685.7 659.3 674 638C662.3 616.7 643 597.5 633 579C623 560.5 617.7 544.3 614 527C610.3 509.7 611.5 483.7 611 475", "debut": 0.635, "duree": 0.329 }, { "d": "M548 305C553.8 311.2 570.5 325.8 583 342C595.5 358.2 612.8 385.2 623 402C633.2 418.8 639.2 430.5 644 443C648.8 455.5 650.7 471.3 652 477", "debut": 0.964, "duree": 0.085 }, { "d": "M651 478C649 476.8 644.5 477 639 471C633.5 465 623.5 452.5 618 442C612.5 431.5 613.2 419.7 606 408C598.8 396.3 581.7 378.5 575 372C568.3 365.5 567.8 367 566 369C564.2 371 567.8 381.8 564 384C560.2 386.2 559.2 392.8 543 382C526.8 371.2 482.2 332.7 467 319C451.8 305.3 454.5 303.2 452 300", "debut": 1.049, "duree": 0.126 }, { "d": "M411 710C405.7 718.3 384.8 744.8 379 760C373.2 775.2 375.2 788 376 801C376.8 814 382.5 820 384 838C385.5 856 389.3 889.8 385 909C380.7 928.2 362.5 945.7 358 953", "debut": 1.175, "duree": 0.108 }, { "d": "M267 557C262 537.7 242.5 469.7 237 441C231.5 412.3 231.7 396.7 234 385C236.3 373.3 246.5 377.3 251 371C255.5 364.7 255 357 261 347C267 337 283.7 317.5 287 311C290.3 304.5 290.5 303.7 281 308C271.5 312.3 245.8 324.8 230 337C214.2 349.2 189.5 370 186 381C182.5 392 201 385.3 209 403C217 420.7 227.2 466.5 234 487C240.8 507.5 246.3 518.8 250 526C253.7 533.2 255 529.3 256 530", "debut": 1.283, "duree": 0.236 }, { "d": "M234 383L227 342", "debut": 1.519, "duree": 0.025 }, { "d": "M185 382L117 449", "debut": 1.544, "duree": 0.04 }, { "d": "M465 320C462.7 334.5 454.5 390.2 451 407C447.5 423.8 448.2 416.2 444 421C439.8 425.8 429 433.5 426 436", "debut": 1.583, "duree": 0.053 }, { "d": "M419 462C421 450.2 429.8 413.2 431 391C432.2 368.8 428.7 342.8 426 329C423.3 315.2 419.3 312.5 415 308C410.7 303.5 402.8 301.3 400 302C397.2 302.7 397.3 305 398 312C398.7 319 400 332.5 404 344C408 355.5 419 374.8 422 381", "debut": 1.636, "duree": 0.108 }, { "d": "M374 366C374.2 359 372.2 335.8 375 324C377.8 312.2 389.7 303.7 391 295C392.3 286.3 385.8 276.5 383 272C380.2 267.5 376 263 374 268C372 273 374.7 290.8 371 302C367.3 313.2 355.2 329.5 352 335", "debut": 1.744, "duree": 0.076 }, { "d": "M392 295L399 301", "debut": 1.82, "duree": 0.025 }, { "d": "M418 463C413.3 463.2 396.7 462.3 390 464C383.3 465.7 380 471.5 378 473", "debut": 1.845, "duree": 0.025 }, { "d": "M418 474C413.8 475 396.7 476 393 480C389.3 484 394 493.7 396 498C398 502.3 400.7 505 405 506C409.3 507 415.2 503.3 422 504C428.8 504.7 440.3 506 446 510C451.7 514 453.2 526.3 456 528C458.8 529.7 463.8 523.3 463 520C462.2 516.7 453.8 512.3 451 508C448.2 503.7 449.7 498.5 446 494C442.3 489.5 433 483 429 481C425 479 423.7 484.8 422 482C420.3 479.2 419.5 467 419 464", "debut": 1.869, "duree": 0.089 }, { "d": "M421 483L423 503", "debut": 1.958, "duree": 0.025 }, { "d": "M565 368L529 333", "debut": 1.983, "duree": 0.025 }, { "d": "M679 844C681.7 836.8 676.8 829.5 672 822C667.2 814.5 656.3 802.7 650 799C643.7 795.3 641.5 796.7 634 800C626.5 803.3 610.5 814.8 605 819C599.5 823.2 601 821.7 601 825C601 828.3 602.3 834.3 605 839C607.7 843.7 612 848 617 853C622 858 628.5 867 635 869C641.5 871 648.7 869.2 656 865C663.3 860.8 676.3 851.2 679 844Z", "debut": 2.008, "duree": 0.092 } ];
/** La durée du dessin complet, en secondes (l'allumage suit). */
const DESSIN = 2.10;

export function LogoCheval({ className, anime = false }: { className?: string; anime?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [allume, setAllume] = useState(false);
  useEffect(() => {
    if (!anime || allume) return;
    const el = ref.current;
    if (!el) return;
    let minuteur = 0;
    // il se dessine quand on le voit (les paramètres peuvent être en pages : il attend la sienne)
    const io = new IntersectionObserver(
      (entrees) => {
        if (!entrees.some((e) => e.isIntersecting)) return;
        io.disconnect();
        minuteur = window.setTimeout(() => setAllume(true), 380);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(minuteur);
    };
  }, [anime, allume]);

  const chemins = TRAITS.map((t, i) => <path key={i} d={t.d} />);
  return (
    <svg
      ref={ref}
      className={["logo-cheval", anime ? "cheval-anime" : "", allume ? "allume" : "", className].filter(Boolean).join(" ")}
      viewBox="90 78 680 888"
      role="img"
      aria-label="Odyssée"
      style={anime ? ({ "--dessin": `${DESSIN}s` } as CSSProperties) : undefined}
    >
      {anime ? (
        <>
          {/* le dessin : chaque trait se trace à son tour, jamais deux à la fois */}
          <g className="cheval-trace">
            {TRAITS.map((t, i) => (
              <path key={i} d={t.d} pathLength={1} style={{ "--debut": `${t.debut}s`, "--duree": `${t.duree}s` } as CSSProperties} />
            ))}
          </g>
          {/* le néon : le tube, son creux noir, le fil du milieu */}
          <g className="cheval-neon" aria-hidden="true">
            <g className="nw">{chemins}</g>
            <g className="ng">{chemins}</g>
            <g className="nf">{chemins}</g>
          </g>
        </>
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round">
          {chemins}
        </g>
      )}
    </svg>
  );
}
