/**
 * Le logo : l'œil de Franck, dessiné d'après son tableau (sourcil, paupières, cils, iris, larme).
 * Il se trace une seule fois, comme à la main (chaque trait à son tour), puis reste immobile.
 * Les classes donnent l'épaisseur : g (gras), m (moyen), f (fin) ; p = la pupille, pleine.
 */
import type { CSSProperties } from "react";

const W = { g: 16, m: 10, f: 6 } as const;
const TRAITS: { d: string; k: "g" | "m" | "f" | "p"; debut: number; duree: number }[] = [
  { d: "M159 433 Q183 417 202 391", k: "f", debut: 0.0, duree: 0.07 },
  { d: "M159 411 Q183 396 203 371", k: "f", debut: 0.025, duree: 0.07 },
  { d: "M175 423 Q201 407 222 382", k: "f", debut: 0.049, duree: 0.07 },
  { d: "M188 431 Q215 416 237 391", k: "f", debut: 0.074, duree: 0.07 },
  { d: "M190 411 Q219 395 245 369", k: "f", debut: 0.098, duree: 0.07 },
  { d: "M207 428 Q233 414 257 390", k: "f", debut: 0.122, duree: 0.07 },
  { d: "M215 424 Q246 408 274 383", k: "f", debut: 0.147, duree: 0.07 },
  { d: "M217 400 Q243 388 267 366", k: "f", debut: 0.171, duree: 0.07 },
  { d: "M223 387 Q257 371 288 345", k: "f", debut: 0.196, duree: 0.07 },
  { d: "M236 395 Q269 382 298 358", k: "f", debut: 0.22, duree: 0.07 },
  { d: "M251 410 Q279 400 305 379", k: "f", debut: 0.245, duree: 0.07 },
  { d: "M257 395 Q286 384 313 365", k: "f", debut: 0.269, duree: 0.07 },
  { d: "M270 404 Q301 393 330 373", k: "f", debut: 0.294, duree: 0.07 },
  { d: "M281 407 Q314 396 346 376", k: "f", debut: 0.319, duree: 0.07 },
  { d: "M288 391 Q325 379 361 358", k: "f", debut: 0.343, duree: 0.07 },
  { d: "M297 387 Q334 376 368 357", k: "f", debut: 0.368, duree: 0.07 },
  { d: "M308 385 Q345 376 380 357", k: "f", debut: 0.392, duree: 0.07 },
  { d: "M318 385 Q352 378 385 361", k: "f", debut: 0.417, duree: 0.07 },
  { d: "M327 367 Q367 358 407 339", k: "f", debut: 0.441, duree: 0.07 },
  { d: "M338 371 Q376 364 414 347", k: "f", debut: 0.466, duree: 0.07 },
  { d: "M351 386 Q385 381 418 366", k: "f", debut: 0.49, duree: 0.07 },
  { d: "M361 386 Q394 382 426 368", k: "f", debut: 0.515, duree: 0.07 },
  { d: "M371 371 Q407 367 442 353", k: "f", debut: 0.539, duree: 0.07 },
  { d: "M382 368 Q418 365 453 352", k: "f", debut: 0.564, duree: 0.07 },
  { d: "M393 365 Q433 362 473 349", k: "f", debut: 0.588, duree: 0.07 },
  { d: "M405 392 Q439 391 472 380", k: "f", debut: 0.613, duree: 0.07 },
  { d: "M416 366 Q452 366 488 355", k: "f", debut: 0.637, duree: 0.07 },
  { d: "M428 365 Q463 365 498 356", k: "f", debut: 0.661, duree: 0.07 },
  { d: "M438 390 Q475 391 512 382", k: "f", debut: 0.686, duree: 0.07 },
  { d: "M451 372 Q483 374 517 366", k: "f", debut: 0.71, duree: 0.07 },
  { d: "M461 390 Q494 393 528 386", k: "f", debut: 0.735, duree: 0.07 },
  { d: "M474 369 Q510 372 547 366", k: "f", debut: 0.759, duree: 0.07 },
  { d: "M484 391 Q515 396 547 390", k: "f", debut: 0.784, duree: 0.07 },
  { d: "M495 393 Q524 398 554 393", k: "f", debut: 0.808, duree: 0.07 },
  { d: "M509 378 Q538 384 569 379", k: "f", debut: 0.833, duree: 0.07 },
  { d: "M520 385 Q551 392 583 388", k: "f", debut: 0.857, duree: 0.07 },
  { d: "M530 396 Q562 403 596 400", k: "f", debut: 0.882, duree: 0.07 },
  { d: "M542 399 Q572 407 605 405", k: "f", debut: 0.906, duree: 0.07 },
  { d: "M553 402 Q581 410 611 408", k: "f", debut: 0.931, duree: 0.07 },
  { d: "M566 402 Q591 411 620 409", k: "f", debut: 0.955, duree: 0.07 },
  { d: "M581 390 Q610 399 641 399", k: "f", debut: 0.98, duree: 0.07 },
  { d: "M590 406 Q618 416 649 417", k: "f", debut: 1.004, duree: 0.07 },
  { d: "M601 411 Q625 421 652 421", k: "f", debut: 1.029, duree: 0.07 },
  { d: "M616 403 Q641 413 668 414", k: "f", debut: 1.053, duree: 0.07 },
  { d: "M624 420 Q649 432 678 434", k: "f", debut: 1.078, duree: 0.07 },
  { d: "M636 422 Q656 433 680 434", k: "f", debut: 1.102, duree: 0.07 },
  { d: "M651 417 Q671 428 694 430", k: "f", debut: 1.127, duree: 0.07 },
  { d: "M660 429 Q678 440 698 441", k: "f", debut: 1.151, duree: 0.07 },
  { d: "M671 437 Q690 449 713 451", k: "f", debut: 1.176, duree: 0.07 },
  { d: "M684 439 Q702 451 724 454", k: "f", debut: 1.2, duree: 0.07 },
  { d: "M696 443 Q713 455 734 458", k: "f", debut: 1.225, duree: 0.07 },
  { d: "M712 440 Q728 453 749 456", k: "f", debut: 1.249, duree: 0.07 },
  { d: "M721 451 Q739 465 761 469", k: "f", debut: 1.274, duree: 0.07 },
  { d: "M730 462 Q744 474 763 478", k: "f", debut: 1.298, duree: 0.07 },
  { d: "M746 459 Q763 474 785 479", k: "f", debut: 1.323, duree: 0.07 },
  { d: "M754 474 Q767 487 786 491", k: "f", debut: 1.347, duree: 0.07 },
  { d: "M768 475 Q785 490 806 497", k: "f", debut: 1.372, duree: 0.07 },
  { d: "M777 488 Q793 503 814 510", k: "f", debut: 1.396, duree: 0.07 },
  { d: "M792 488 Q806 503 826 509", k: "f", debut: 1.421, duree: 0.07 },
  { d: "M801 500 Q812 514 830 519", k: "f", debut: 1.445, duree: 0.07 },
  { d: "M810 511 Q824 527 845 535", k: "f", debut: 1.47, duree: 0.07 },
  { d: "M822 518 Q835 533 855 541", k: "f", debut: 1.494, duree: 0.07 },
  { d: "M834 526 Q847 542 866 550", k: "f", debut: 1.519, duree: 0.07 },
  { d: "M847 532 Q857 547 874 554", k: "f", debut: 1.543, duree: 0.07 },
  { d: "M298 604 C385 528 560 520 672 694", k: "g", debut: 1.568, duree: 0.42 },
  { d: "M286 560 C400 470 610 462 730 640", k: "f", debut: 1.904, duree: 0.07 },
  { d: "M333 580 Q322 560 330 548", k: "f", debut: 1.928, duree: 0.07 },
  { d: "M353 570 Q342 545 353 530", k: "f", debut: 1.953, duree: 0.07 },
  { d: "M374 563 Q367 539 379 526", k: "f", debut: 1.977, duree: 0.07 },
  { d: "M396 557 Q391 530 406 517", k: "f", debut: 2.002, duree: 0.07 },
  { d: "M419 554 Q416 522 437 509", k: "f", debut: 2.026, duree: 0.07 },
  { d: "M443 553 Q443 517 469 504", k: "f", debut: 2.051, duree: 0.07 },
  { d: "M467 554 Q471 518 499 509", k: "f", debut: 2.075, duree: 0.07 },
  { d: "M492 558 Q500 525 528 518", k: "f", debut: 2.1, duree: 0.07 },
  { d: "M517 565 Q531 525 568 522", k: "f", debut: 2.124, duree: 0.07 },
  { d: "M542 575 Q557 541 591 543", k: "f", debut: 2.149, duree: 0.07 },
  { d: "M566 588 Q585 556 619 563", k: "f", debut: 2.174, duree: 0.07 },
  { d: "M591 604 Q615 571 653 583", k: "f", debut: 2.198, duree: 0.07 },
  { d: "M614 624 Q645 591 685 609", k: "f", debut: 2.223, duree: 0.07 },
  { d: "M637 647 Q668 619 704 642", k: "f", debut: 2.247, duree: 0.07 },
  { d: "M658 674 Q695 647 731 677", k: "f", debut: 2.272, duree: 0.07 },
  { d: "M312 630 C420 706 575 738 670 700", k: "m", debut: 2.296, duree: 0.3 },
  { d: "M330 668 C440 752 585 784 690 735", k: "f", debut: 2.536, duree: 0.07 },
  { d: "M400 678 L399 695", k: "f", debut: 2.561, duree: 0.07 },
  { d: "M429 689 L429 707", k: "f", debut: 2.585, duree: 0.07 },
  { d: "M458 699 L459 717", k: "f", debut: 2.61, duree: 0.07 },
  { d: "M487 706 L489 725", k: "f", debut: 2.634, duree: 0.07 },
  { d: "M516 711 L519 730", k: "f", debut: 2.659, duree: 0.07 },
  { d: "M544 715 L549 734", k: "f", debut: 2.683, duree: 0.07 },
  { d: "M572 716 L578 736", k: "f", debut: 2.708, duree: 0.07 },
  { d: "M599 715 L607 735", k: "f", debut: 2.732, duree: 0.07 },
  { d: "M625 712 L634 732", k: "f", debut: 2.757, duree: 0.07 },
  { d: "M649 707 L661 726", k: "f", debut: 2.781, duree: 0.07 },
  { d: "M298 604 Q292 622 312 630", k: "m", debut: 2.806, duree: 0.3 },
  { d: "M549 583 A84 84 0 1 1 404 560", k: "m", debut: 3.046, duree: 0.3 },
  { d: "M510 611 L544 611", k: "f", debut: 3.286, duree: 0.07 },
  { d: "M509 621 L542 629", k: "f", debut: 3.31, duree: 0.07 },
  { d: "M507 627 L538 641", k: "f", debut: 3.335, duree: 0.07 },
  { d: "M502 636 L529 657", k: "f", debut: 3.359, duree: 0.07 },
  { d: "M493 645 L513 672", k: "f", debut: 3.384, duree: 0.07 },
  { d: "M485 649 L498 681", k: "f", debut: 3.408, duree: 0.07 },
  { d: "M478 651 L485 684", k: "f", debut: 3.433, duree: 0.07 },
  { d: "M469 652 L468 686", k: "f", debut: 3.457, duree: 0.07 },
  { d: "M461 651 L453 684", k: "f", debut: 3.482, duree: 0.07 },
  { d: "M454 649 L441 680", k: "f", debut: 3.506, duree: 0.07 },
  { d: "M447 645 L428 673", k: "f", debut: 3.531, duree: 0.07 },
  { d: "M440 639 L415 662", k: "f", debut: 3.555, duree: 0.07 },
  { d: "M433 627 L402 640", k: "f", debut: 3.58, duree: 0.07 },
  { d: "M431 620 L397 626", k: "f", debut: 3.604, duree: 0.07 },
  { d: "M430 609 L396 607", k: "f", debut: 3.629, duree: 0.07 },
  { d: "M430 606 L397 600", k: "f", debut: 3.653, duree: 0.07 },
  { d: "M434 594 L404 579", k: "f", debut: 3.678, duree: 0.07 },
  { d: "M439 587 L412 566", k: "f", debut: 3.702, duree: 0.07 },
  { d: "M446 580 L432 561", k: "f", debut: 3.727, duree: 0.07 },
  { d: "M452 576 L444 561", k: "f", debut: 3.751, duree: 0.07 },
  { d: "M464 572 L462 562", k: "f", debut: 3.776, duree: 0.07 },
  { d: "M468 572 L467 564", k: "f", debut: 3.8, duree: 0.07 },
  { d: "M479 573 L481 565", k: "f", debut: 3.825, duree: 0.07 },
  { d: "M489 577 L493 568", k: "f", debut: 3.849, duree: 0.07 },
  { d: "M497 582 L507 571", k: "f", debut: 3.874, duree: 0.07 },
  { d: "M502 588 L520 575", k: "f", debut: 3.898, duree: 0.07 },
  { d: "M507 596 L538 582", k: "f", debut: 3.923, duree: 0.07 },
  { d: "M509 605 L543 599", k: "f", debut: 3.947, duree: 0.07 },
  { d: "M502 612A32 32 0 1 0 438 612A32 32 0 1 0 502 612ZM462 596A11 11 0 1 1 440 596A11 11 0 1 1 462 596Z", k: "p", debut: 3.972, duree: 0.4 },
  { d: "M388 672 C394 712 380 760 372 800", k: "m", debut: 4.292, duree: 0.3 },
  { d: "M372 800 C356 838 352 868 368 880 C384 890 398 872 390 846 C386 830 378 816 372 800", k: "m", debut: 4.532, duree: 0.3 },
];
/** Le nombre de traits (pour le compteur « tracé » des paramètres). */
export const TRAITS_OEIL = TRAITS.length;
/** En tout petit (en-tête), on garde le sourcil d'un seul trait. */
const SOURCIL = "M150 440 C320 350 620 345 860 545";

export function LogoOdyssee({ className }: { className?: string }) {
  return (
    <svg className={["logo-odyssee", "logo-oeil", className].filter(Boolean).join(" ")} viewBox="130 330 760 580" role="img" aria-label="Odyssée">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path className="oeil-petit" d={SOURCIL} strokeWidth={W.m} />
        {TRAITS.map((t, i) =>
          t.k === "p" ? (
            <path key={i} className="oeil-p" d={t.d} fill="currentColor" stroke="none" fillRule="evenodd" style={{ ["--debut" as string]: `${t.debut}s` } as CSSProperties} />
          ) : (
            <path
              key={i}
              className={`oeil-${t.k}`}
              d={t.d}
              strokeWidth={W[t.k]}
              pathLength={1}
              style={{ ["--debut" as string]: `${t.debut}s`, ["--duree" as string]: `${t.duree}s` } as CSSProperties}
            />
          ),
        )}
      </g>
    </svg>
  );
}
