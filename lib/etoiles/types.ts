export type Police = "fraunces" | "outfit" | "georgia";
export type StyleTexte = "normal" | "italic";
export type GenreEtoile = "citation" | "projet";
export type MediaKind = "photo" | "video" | "audio" | "fichier";

export type Media = { id: string; kind: MediaKind; nom: string };

export type Etoile = {
  id: string;
  titre: string;
  texte: string;
  auteur: string;
  date: string;
  police: Police;
  style: StyleTexte;
  ra: number;
  dec: number;
  seuil: number;
  genre?: GenreEtoile;
  medias: Media[];
  /** Titre affiché dans le dossier Citations (liste et détail), seulement s'il est défini. */
  titreAffiche?: string;
};

export type PublicEtoile = Etoile & { coeurs?: number };
