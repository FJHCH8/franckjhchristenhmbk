"use client";

/**
 * Porte de la page /test : le code à 6 chiffres de Google Authenticator (le même que l'espace d'édition).
 * Un code juste ouvre une session ; la page se recharge et montre le test.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Teodor } from "@/components/teodor/Teodor";
import "@/components/teodor/teodor.css";

export function CodeTest() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<"" | "envoi" | "faux">("");
  const envoyer = async (c: string) => {
    setEtat("envoi");
    try {
      const r = await fetch("/api/edition/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: c }) });
      if (r.ok) {
        router.refresh();
        return;
      }
    } catch {
      /* réseau */
    }
    setEtat("faux");
    setCode("");
  };
  return (
    <main className="teo-page est-pret code-test">
      <Teodor humeur={etat === "faux" ? "non" : "curieux"} ouverture={false} />
      <div className="teo-texte">
        <h1>Test</h1>
        <p className="teo-sous">Code Google Authenticator</p>
        <input
          className="code-test-champ"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          aria-label="Code à 6 chiffres"
          placeholder="••••••"
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 6);
            setCode(v);
            if (etat === "faux") setEtat("");
            if (v.length === 6) void envoyer(v);
          }}
          disabled={etat === "envoi"}
        />
        {etat === "faux" ? <p className="teo-bas">Code incorrect.</p> : null}
      </div>
    </main>
  );
}
