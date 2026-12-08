import "@/app/blason.css";

/**
 * Le blason des Christen (public/blason-christen.webp : le trait blanc sur fond transparent).
 * Il signe le bas des pages et apparaît toujours en dernier, par crans (app/blason.css) :
 * tant que `vu` est faux il reste éteint, puis il s'allume après un court délai (--bd).
 */
export function Blason({ vu = true, className = "" }: { vu?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`blason-christen${vu ? " vu" : ""}${className ? ` ${className}` : ""}`}
      src="/blason-christen.webp"
      alt="Blason des Christen"
      width={600}
      height={688}
      decoding="async"
      draggable={false}
    />
  );
}
