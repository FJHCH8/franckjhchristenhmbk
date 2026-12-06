"use client";

/**
 * Partout sur le site, dans le texte affiché : les adresses mail en vert, les liens (adresses de sites) en bleu foncé,
 * et ce qui est entre parenthèses en rouge (un lien dans des parenthèses reste bleu).
 *
 * On ne touche pas au texte (React en reste maître) : on pose des « surlignages » du navigateur
 * (CSS Custom Highlight API), que la feuille de style colore avec ::highlight(). Les vrais liens <a> gardent
 * leur couleur ; un lien « mailto: » passe en vert. Sur un navigateur trop ancien, rien ne change.
 */
import { useEffect } from "react";

const MAIL = /[\w.+-]+@[\w-]+\.[\w.]*\w/g;
const LIEN = /(?:https?:\/\/)?(?:[\w-]+\.)+(?:com|fr|org|net|app|io|ch|de|eu)(?:\/[^\s)]*)?/g;
const PAREN = /\([^()]*\)/g;
const IGNORE = "script, style, noscript, textarea, input, select, svg, a, code, pre, .tavissiv, [contenteditable], .pas-surligne";

type Hl = { add: (r: Range) => void; clear: () => void; priority: number };
type Registre = Map<string, Hl>;

export function Surligneur() {
  useEffect(() => {
    const css = (window as unknown as { CSS?: { highlights?: Registre } }).CSS;
    const Hc = (window as unknown as { Highlight?: new () => Hl }).Highlight;
    if (!css?.highlights || !Hc) return;
    const reg = css.highlights;
    const h = { mail: new Hc(), lien: new Hc(), paren: new Hc() };
    h.paren.priority = 1;
    h.lien.priority = 2;
    h.mail.priority = 3;
    reg.set("fjhc-mail", h.mail);
    reg.set("fjhc-lien", h.lien);
    reg.set("fjhc-paren", h.paren);

    let minuterie = 0;
    const passer = () => {
      minuterie = 0;
      h.mail.clear();
      h.lien.clear();
      h.paren.clear();
      const marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => {
          const t = n.nodeValue;
          if (!t || t.length < 3 || !/[@.(]/.test(t)) return NodeFilter.FILTER_REJECT;
          return n.parentElement?.closest(IGNORE) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        },
      });
      for (let n = marche.nextNode(); n; n = marche.nextNode()) {
        const t = n.nodeValue!;
        const poser = (motif: RegExp, cible: Hl, garde?: (a: number, b: number) => boolean) => {
          for (const m of t.matchAll(motif)) {
            const a = m.index ?? 0;
            const b = a + m[0].length;
            if (garde && !garde(a, b)) continue;
            const r = new Range();
            r.setStart(n, a);
            r.setEnd(n, b);
            cible.add(r);
          }
        };
        const mails: [number, number][] = [];
        for (const m of t.matchAll(MAIL)) mails.push([m.index ?? 0, (m.index ?? 0) + m[0].length]);
        poser(MAIL, h.mail);
        // un lien qui fait partie d'une adresse mail n'est pas un lien
        poser(LIEN, h.lien, (a, b) => !mails.some(([x, y]) => a < y && b > x));
        poser(PAREN, h.paren);
      }
    };
    const plusTard = () => {
      if (!minuterie) minuterie = window.setTimeout(passer, 250);
    };
    passer();
    const mo = new MutationObserver(plusTard);
    mo.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => {
      mo.disconnect();
      window.clearTimeout(minuterie);
      reg.delete("fjhc-mail");
      reg.delete("fjhc-lien");
      reg.delete("fjhc-paren");
    };
  }, []);
  return null;
}
