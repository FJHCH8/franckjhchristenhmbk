/**
 * Les icônes du système : Material Icons (pleines), licence Apache 2.0 — Google.
 * Une seule bibliothèque pour tout le site.
 */
const ICONES = {
  build: ["M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"],
  home: ["M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"],
  person: ["M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"],
  search: ["M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"],
  settings: ["M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"],
  language: ["M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.987 7.987 0 0 1 5.08 16zm2.95-8H5.08a7.987 7.987 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"],
  mail: ["M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"],
  info: ["M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"],
  folder: ["M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"],
  edit: ["M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"],
  arrow_back: ["M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"],
  close: ["M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"],
  chevron_right: ["M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"],
  chevron_left: ["M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"],
  play_arrow: ["M8 5v14l11-7z"],
  pause: ["M6 19h4V5H6v14zm8-14v14h4V5h-4z"],
  skip_next: ["M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"],
  skip_previous: ["M6 6h2v12H6zm3.5 6 8.5 6V6z"],
  image: ["M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"],
  calendar_today: ["M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"],
  star: ["M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"],
  photo_camera: ["M9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"],
  egg_alt: ["M19 9c-2-2-3.01-7-9.03-7C4.95 2 1.94 6 2 11.52 2.06 17.04 6.96 19 9.97 19c2.01 0 2.01 3 6.02 3C19 22 22 19 22 15.02 22 12 21.01 11 19 9zm-7 6.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"],
  phone_iphone: ["M15.5 1h-8A2.5 2.5 0 0 0 5 3.5v17A2.5 2.5 0 0 0 7.5 23h8a2.5 2.5 0 0 0 2.5-2.5v-17A2.5 2.5 0 0 0 15.5 1zm-4 21c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4.5-4H7V4h9v14z"],
  expand_more: ["M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z"],
  verified: ["m23 12-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"],
  format_quote: ["M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"],
  lightbulb: ["M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .5.4 1 1 1h6c.6 0 1-.5 1-1v-2.3c1.8-1.3 3-3.4 3-5.7 0-3.9-3.1-7-7-7z"],
  volume_up: ["M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"],
  volume_off: ["M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"],
  schedule: ["M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z", "M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"],
  north_west: ["M5 15h2V8.41L18.59 20 20 18.59 8.41 7H15V5H5v10z"],
  history: ["M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"],
  lock: ["M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"],
  backspace: ["M22 3H7c-.69 0-1.23.35-1.59.88L0 12l5.41 8.11c.36.53.9.89 1.59.89h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 12.59L17.59 17 14 13.41 10.41 17 9 15.59 12.59 12 9 8.41 10.41 7 14 10.59 17.59 7 19 8.41 15.41 12 19 15.59z"],
  palette: ["M12 2C6.49 2 2 6.49 2 12s4.49 10 10 10a2.5 2.5 0 0 0 2.5-2.5c0-.61-.23-1.2-.64-1.67a.528.528 0 0 1-.13-.33c0-.28.22-.5.5-.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-9-10-9zm5.5 11c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-3-4c-.83 0-1.5-.67-1.5-1.5S13.67 6 14.5 6s1.5.67 1.5 1.5S15.33 9 14.5 9zM5 11.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S7.33 13 6.5 13 5 12.33 5 11.5zm6-4c0 .83-.67 1.5-1.5 1.5S8 8.33 8 7.5 8.67 6 9.5 6s1.5.67 1.5 1.5z"],
  auto_stories: ["m19 1-5 5v11l5-4.5V1zM1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5V6c-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6zm22 13.5V6c-.6-.45-1.25-.75-2-1v13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5v2c1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5v-1.1z"],
  menu: ["M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"],
  arrow_forward: ["M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"],
  expand_less: ["M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z"],
  check: ["M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"],
  panier: ["M2 8.5h20v3h-1.2l-1.7 8.7c-.1.5-.5.8-1 .8H5.9c-.5 0-.9-.3-1-.8L3.2 11.5H2zM7.4 8.5l3-5 1.7 1-2.4 4zm9.2 0-3-5-1.7 1 2.4 4z"],
  /** la tête de mort (les lois du site), en pixels */
  skull: ["M6 1h2v2h-2zM8 1h2v2h-2zM10 1h2v2h-2zM12 1h2v2h-2zM14 1h2v2h-2zM16 1h2v2h-2zM4 3h2v2h-2zM6 3h2v2h-2zM8 3h2v2h-2zM10 3h2v2h-2zM12 3h2v2h-2zM14 3h2v2h-2zM16 3h2v2h-2zM18 3h2v2h-2zM2 5h2v2h-2zM4 5h2v2h-2zM6 5h2v2h-2zM8 5h2v2h-2zM10 5h2v2h-2zM12 5h2v2h-2zM14 5h2v2h-2zM16 5h2v2h-2zM18 5h2v2h-2zM20 5h2v2h-2zM2 7h2v2h-2zM4 7h2v2h-2zM6 7h2v2h-2zM8 7h2v2h-2zM10 7h2v2h-2zM12 7h2v2h-2zM14 7h2v2h-2zM16 7h2v2h-2zM18 7h2v2h-2zM20 7h2v2h-2zM2 9h2v2h-2zM8 9h2v2h-2zM10 9h2v2h-2zM12 9h2v2h-2zM14 9h2v2h-2zM20 9h2v2h-2zM2 11h2v2h-2zM8 11h2v2h-2zM10 11h2v2h-2zM12 11h2v2h-2zM14 11h2v2h-2zM20 11h2v2h-2zM2 13h2v2h-2zM4 13h2v2h-2zM6 13h2v2h-2zM8 13h2v2h-2zM10 13h2v2h-2zM12 13h2v2h-2zM14 13h2v2h-2zM16 13h2v2h-2zM18 13h2v2h-2zM20 13h2v2h-2zM4 15h2v2h-2zM6 15h2v2h-2zM8 15h2v2h-2zM14 15h2v2h-2zM16 15h2v2h-2zM18 15h2v2h-2zM6 17h2v2h-2zM8 17h2v2h-2zM10 17h2v2h-2zM12 17h2v2h-2zM14 17h2v2h-2zM16 17h2v2h-2zM6 19h2v2h-2zM10 19h2v2h-2zM12 19h2v2h-2zM16 19h2v2h-2zM6 21h2v2h-2zM8 21h2v2h-2zM10 21h2v2h-2zM12 21h2v2h-2zM14 21h2v2h-2zM16 21h2v2h-2z"],
} as const;

/** Les mêmes icônes, dessinées au trait (style de l"interface Odyssée 0.7). Chaque pièce animable porte un nom. */
const TRAITS: Record<keyof typeof ICONES, [string, string][]> = {
  skull: [["M7 3h10l3 3v7l-3 3v5H7v-5l-3-3V6zM8 9h3v3H8zM13 9h3v3h-3zM11 14h2M10 18v3M14 18v3", ""]],
  panier: [["M3 9.5h18M5 9.5l1.6 9.5h10.8L19 9.5M8.5 9.5 11 4.5M15.5 9.5 13 4.5M9.5 13v3M14.5 13v3", ""]],
  build: [["M14.5 9.5l7 7-2.5 2.5-7-7c-2 .8-4.4.3-6-1.3S3.7 6.6 4.3 4.7l3.2 3.2 2.4-2.4-3.2-3.2c1.9-.6 4.1-.1 5.6 1.4s2.1 3.8 1.3 5.8z", ""]],
  home: [["M4 10.5 12 4l8 6.5V20h-5.2v-5.8H9.2V20H4z", ""]],
  person: [["M12 4.4a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0 -7.2z", "tete"], ["M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4", ""]],
  search: [["M10.5 4.5a6 6 0 1 1 0 12a6 6 0 1 1 0 -12z", "verre"], ["M15 15l5 5", "manche"]],
  settings: [["M18.90 10.31 L21.10 10.63 L21.10 13.37 L18.90 13.69 L18.07 15.68 L19.40 17.46 L17.46 19.40 L15.68 18.07 L13.69 18.90 L13.37 21.10 L10.63 21.10 L10.31 18.90 L8.32 18.07 L6.54 19.40 L4.60 17.46 L5.93 15.68 L5.10 13.69 L2.90 13.37 L2.90 10.63 L5.10 10.31 L5.93 8.32 L4.60 6.54 L6.54 4.60 L8.32 5.93 L10.31 5.10 L10.63 2.90 L13.37 2.90 L13.69 5.10 L15.68 5.93 L17.46 4.60 L19.40 6.54 L18.07 8.32Z", "roue"], ["M12 9a3 3 0 1 1 0 6a3 3 0 1 1 0 -6z", "axe"]],
  language: [["M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0 -18z", ""], ["M12 3c-2.6 2.6-3.8 5.6-3.8 9s1.2 6.4 3.8 9c2.6-2.6 3.8-5.6 3.8-9S14.6 5.6 12 3z", "meridien"], ["M3.6 9h16.8M3.6 15h16.8", ""]],
  mail: [["M5 6h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z", ""], ["M4.6 7.2 12 12.8l7.4-5.6", "rabat"]],
  info: [["M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0 -18z", ""], ["M12 11v5.5", "barre"], ["M12 7.7v.1", "point"]],
  folder: [["M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z", ""]],
  edit: [["M4 20l1-4.5L15.5 5a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z", "crayon"], ["M14 6.5l3.5 3.5", ""]],
  arrow_back: [["M19 12H5", "fut"], ["M11 6l-6 6 6 6", "tete"]],
  lock: [["M6.5 10.5h11v9.5h-11z", ""], ["M8.8 10.5V8a3.2 3.2 0 0 1 6.4 0v2.5", "anse"], ["M12 14v2.5", ""]],
  arrow_forward: [["M5 12h14", "fut"], ["M13 6l6 6-6 6", "tete"]],
  close: [["M6 6l12 12", "b1"], ["M18 6 6 18", "b2"]],
  chevron_right: [["M9.5 6l6 6-6 6", "tete"]],
  chevron_left: [["M14.5 6l-6 6 6 6", "tete"]],
  expand_more: [["M6 9.5l6 6 6-6", "tete"]],
  expand_less: [["M6 14.5l6-6 6 6", "tete"]],
  play_arrow: [["M8 5.5v13l10.5-6.5z", ""]],
  pause: [["M8.5 5.5v13", "b1"], ["M15.5 5.5v13", "b2"]],
  skip_next: [["M6 6.5v11l8-5.5z", ""], ["M17 6v12", ""]],
  skip_previous: [["M18 6.5v11l-8-5.5z", ""], ["M7 6v12", ""]],
  image: [["M5 4.5h14A1.5 1.5 0 0 1 20.5 6v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5z", ""], ["M4 17l5-5 4 4 2.5-2.5L20 18", ""], ["M15.5 7.5a1.5 1.5 0 1 1 0 3.0a1.5 1.5 0 1 1 0 -3.0z", "soleil"]],
  calendar_today: [["M6 5.5h12A1.5 1.5 0 0 1 19.5 7v11.5A1.5 1.5 0 0 1 18 20H6a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 6 5.5z", ""], ["M4.5 10h15M8.5 3.5v4M15.5 3.5v4", ""]],
  star: [["M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z", "etoile"]],
  photo_camera: [["M4 8a1.5 1.5 0 0 1 1.5-1.5H8l1.5-2h5l1.5 2h2.5A1.5 1.5 0 0 1 20 8v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z", ""], ["M12 9.4a3.4 3.4 0 1 1 0 6.8a3.4 3.4 0 1 1 0 -6.8z", "objectif"]],
  egg_alt: [["M12 3.5c3.6 0 6.5 5 6.5 9.2a6.5 6.5 0 0 1-13 0C5.5 8.5 8.4 3.5 12 3.5zM8.6 13.2l1.7 1.3 1.7-1.3 1.7 1.3 1.7-1.3", "oeuf"]],
  phone_iphone: [["M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3z", ""], ["M10.5 18h3", ""]],
  verified: [["M12 3l7 3v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6z", ""], ["M8.8 12.2l2.2 2.2 4.4-4.6", "coche"]],
  format_quote: [["M6.5 11.5a2 2 0 1 1 4 0c0 2.5-1.5 4.5-4 5.5M13.5 11.5a2 2 0 1 1 4 0c0 2.5-1.5 4.5-4 5.5", ""]],
  lightbulb: [["M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1v.5h5V16c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z", "ampoule"], ["M9.5 19h5M10.5 21.5h3", ""]],
  volume_up: [["M4 9.5h3.5L12 5.5v13l-4.5-4H4z", ""], ["M15.5 9a4 4 0 0 1 0 6", "onde1"], ["M18 6.5a7.5 7.5 0 0 1 0 11", "onde2"]],
  volume_off: [["M4 9.5h3.5L12 5.5v13l-4.5-4H4z", ""], ["M16 9.5l5 5M21 9.5l-5 5", "croix"]],
  schedule: [["M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0 -18z", ""], ["M12 7.5V12l3 2", "aiguilles"]],
  north_west: [["M17 17 7 7", "fut"], ["M7 14V7h7", "tete"]],
  history: [["M4.5 12a7.5 7.5 0 1 0 2.2-5.3", "arc"], ["M4 4.5V8h3.5", ""], ["M12 8.5V12l2.5 1.8", "aiguilles"]],
  backspace: [["M8.5 5.5H19A1.5 1.5 0 0 1 20.5 7v10a1.5 1.5 0 0 1-1.5 1.5H8.5L3 12z", ""], ["M11 9.5l5 5M16 9.5l-5 5", "croix"]],
  palette: [["M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1a4 4 0 0 0 4-4C20.5 6.8 16.7 3.5 12 3.5z", ""], ["M7.5 11.5v.1M9.5 7.8v.1M14 7.3v.1M16.8 10v.1", ""]],
  auto_stories: [["M12 6.5c-2-1.5-4.5-2-7.5-2v13c3 0 5.5.5 7.5 2 2-1.5 4.5-2 7.5-2v-13c-3 0-5.5.5-7.5 2z", ""], ["M12 6.5v13", ""]],
  menu: [["M4 7h16", "b1"], ["M4 12h16", "b2"], ["M4 17h16", "b3"]],
  check: [["M5 12.5l4.5 4.5L19 7.5", "coche"]],
};


/**
 * Icônes de la nouvelle interface : Phosphor Icons (graisse « regular »), licence MIT — Phosphor Icons.
 * Dessinées sur 256 × 256 ; affichées seulement quand l'interface Odyssée 0.7 est active (variable --ic-ph).
 */
const PHOSPHOR = {
  brain: ["M248,124a56.11,56.11,0,0,0-32-50.61V72a48,48,0,0,0-88-26.49A48,48,0,0,0,40,72v1.39a56,56,0,0,0,0,101.2V176a48,48,0,0,0,88,26.49A48,48,0,0,0,216,176v-1.41A56.09,56.09,0,0,0,248,124ZM88,208a32,32,0,0,1-31.81-28.56A55.87,55.87,0,0,0,64,180h8a8,8,0,0,0,0-16H64A40,40,0,0,1,50.67,86.27,8,8,0,0,0,56,78.73V72a32,32,0,0,1,64,0v68.26A47.8,47.8,0,0,0,88,128a8,8,0,0,0,0,16,32,32,0,0,1,0,64Zm104-44h-8a8,8,0,0,0,0,16h8a55.87,55.87,0,0,0,7.81-.56A32,32,0,1,1,168,144a8,8,0,0,0,0-16,47.8,47.8,0,0,0-32,12.26V72a32,32,0,0,1,64,0v6.73a8,8,0,0,0,5.33,7.54A40,40,0,0,1,192,164Zm16-52a8,8,0,0,1-8,8h-4a36,36,0,0,1-36-36V80a8,8,0,0,1,16,0v4a20,20,0,0,0,20,20h4A8,8,0,0,1,208,112ZM60,120H56a8,8,0,0,1,0-16h4A20,20,0,0,0,80,84V80a8,8,0,0,1,16,0v4A36,36,0,0,1,60,120Z"],
  plus: ["M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"],
  scroll: ["M96,104a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H104A8,8,0,0,1,96,104Zm8,40h64a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16Zm128,48a32,32,0,0,1-32,32H88a32,32,0,0,1-32-32V64a16,16,0,0,0-32,0c0,5.74,4.83,9.62,4.88,9.66h0A8,8,0,0,1,24,88a7.89,7.89,0,0,1-4.79-1.61h0C18.05,85.54,8,77.61,8,64A32,32,0,0,1,40,32H176a32,32,0,0,1,32,32V168h8a8,8,0,0,1,4.8,1.6C222,170.46,232,178.39,232,192ZM96.26,173.48A8.07,8.07,0,0,1,104,168h88V64a16,16,0,0,0-16-16H67.69A31.71,31.71,0,0,1,72,64V192a16,16,0,0,0,32,0c0-5.74-4.83-9.62-4.88-9.66A7.82,7.82,0,0,1,96.26,173.48ZM216,192a12.58,12.58,0,0,0-3.23-8h-94a26.92,26.92,0,0,1,1.21,8,31.82,31.82,0,0,1-4.29,16H200A16,16,0,0,0,216,192Z"],
  info: ["M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z"],
  translate: ["M247.15,212.42l-56-112a8,8,0,0,0-14.31,0l-21.71,43.43A88,88,0,0,1,108,126.93,103.65,103.65,0,0,0,135.69,64H160a8,8,0,0,0,0-16H104V32a8,8,0,0,0-16,0V48H32a8,8,0,0,0,0,16h87.63A87.76,87.76,0,0,1,96,116.35a87.74,87.74,0,0,1-19-31,8,8,0,1,0-15.08,5.34A103.63,103.63,0,0,0,84,127a87.55,87.55,0,0,1-52,17,8,8,0,0,0,0,16,103.46,103.46,0,0,0,64-22.08,104.18,104.18,0,0,0,51.44,21.31l-26.6,53.19a8,8,0,0,0,14.31,7.16L148.94,192h70.11l13.79,27.58A8,8,0,0,0,240,224a8,8,0,0,0,7.15-11.58ZM156.94,176,184,121.89,211.05,176Z"],
} as const;
export type NomPh = keyof typeof PHOSPHOR;

/** Icônes pixel (Pixelarticons, MIT, github.com/halfmage/pixelarticons) ; le cerveau est dessiné à la main dans la même grille. */
const PIXEL: Partial<Record<string, string[]>> = {
  skull: ["M6 1h2v2h-2zM8 1h2v2h-2zM10 1h2v2h-2zM12 1h2v2h-2zM14 1h2v2h-2zM16 1h2v2h-2zM4 3h2v2h-2zM6 3h2v2h-2zM8 3h2v2h-2zM10 3h2v2h-2zM12 3h2v2h-2zM14 3h2v2h-2zM16 3h2v2h-2zM18 3h2v2h-2zM2 5h2v2h-2zM4 5h2v2h-2zM6 5h2v2h-2zM8 5h2v2h-2zM10 5h2v2h-2zM12 5h2v2h-2zM14 5h2v2h-2zM16 5h2v2h-2zM18 5h2v2h-2zM20 5h2v2h-2zM2 7h2v2h-2zM4 7h2v2h-2zM6 7h2v2h-2zM8 7h2v2h-2zM10 7h2v2h-2zM12 7h2v2h-2zM14 7h2v2h-2zM16 7h2v2h-2zM18 7h2v2h-2zM20 7h2v2h-2zM2 9h2v2h-2zM8 9h2v2h-2zM10 9h2v2h-2zM12 9h2v2h-2zM14 9h2v2h-2zM20 9h2v2h-2zM2 11h2v2h-2zM8 11h2v2h-2zM10 11h2v2h-2zM12 11h2v2h-2zM14 11h2v2h-2zM20 11h2v2h-2zM2 13h2v2h-2zM4 13h2v2h-2zM6 13h2v2h-2zM8 13h2v2h-2zM10 13h2v2h-2zM12 13h2v2h-2zM14 13h2v2h-2zM16 13h2v2h-2zM18 13h2v2h-2zM20 13h2v2h-2zM4 15h2v2h-2zM6 15h2v2h-2zM8 15h2v2h-2zM14 15h2v2h-2zM16 15h2v2h-2zM18 15h2v2h-2zM6 17h2v2h-2zM8 17h2v2h-2zM10 17h2v2h-2zM12 17h2v2h-2zM14 17h2v2h-2zM16 17h2v2h-2zM6 19h2v2h-2zM10 19h2v2h-2zM12 19h2v2h-2zM16 19h2v2h-2zM6 21h2v2h-2zM8 21h2v2h-2zM10 21h2v2h-2zM12 21h2v2h-2zM14 21h2v2h-2zM16 21h2v2h-2z"],
  panier: ["M9 2h2v2H9zM13 2h2v2h-2zM7 4h2v4H7zM15 4h2v4h-2zM1 8h22v3H1zM3 11h2v8H3zM19 11h2v8h-2zM5 19h14v2H5zM8 13h2v4H8zM11 13h2v4h-2zM14 13h2v4h-2z"],
  build: ["M2 3h21v2H2zM7 1h2v2H7zM6 5h3v15H6zM2 5h3v3H2zM19 5h1v7h-1zM17 12h5v2h-5zM17 14h1v2h-1zM21 14h1v2h-1zM3 20h10v2H3zM2 22h12v1H2zM10 7h2v1h-2zM12 9h2v1h-2zM14 7h2v1h-2z"],
  home: ["M4 20h16v2H4zm16-10h2v10h-2zM2 10h2v10H2zm2-2h2v2H4zm2-2h2v2H6zm2-2h2v2H8zm2-2h4v2h-4zm4 2h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zM8 14h2v6H8zm2-2h4v2h-4zm4 2h2v6h-2z"],
  person: ["M9 2h6v2H9zm0 8h6v2H9zm6-6h2v6h-2zM7 4h2v6H7zM4 18h2v4H4zm14 0h2v4h-2zM8 14h8v2H8zm-2 2h2v2H6zm10 0h2v2h-2z"],
  search: ["M22 22h-2v-2h2v2Zm-2-2h-2v-2h2v2Zm-6-2H6v-2h8v2Zm4 0h-2v-2h2v2ZM6 16H4v-2h2v2Zm10 0h-2v-2h2v2ZM4 14H2V6h2v8Zm14 0h-2V6h2v8ZM6 6H4V4h2v2Zm10 0h-2V4h2v2Zm-2-2H6V2h8v2Z"],
  settings: ["M4 20h3v-2h4v4h2v-4h4v2h-2v4H9v-4H7v2H2v-5h2v3Zm18 2h-5v-2h3v-3h2v5ZM6 11H2v2h4v4H4v-2H0V9h4V7h2v4Zm14-2h4v6h-4v2h-2v-4h4v-2h-4V7h2v2Zm-6 7h-4v-2h4v2Zm-4-2H8v-4h2v4Zm6 0h-2v-4h2v4Zm-2-4h-4V8h4v2ZM7 4H4v3H2V2h5v2Zm8 0h2V2h5v5h-2V4h-3v2h-4V2h-2v4H7V4h2V0h6v4Z"],
  language: ["M7 2h4v2H7zM2 5h14v2H2zm9 2h2v2h-2zM9 9h2v2H9zm-2 2h2v2H7zM5 9h2v2H5zm4 4h2v2H9zm-4 0h2v2H5zm8 2h2v7h-2zm2-2h5v2h-5zm5 2h2v7h-2zm-5 2h5v2h-5z"],
  mail: ["M6 8h2v2H6zm2 2h2v2H8zm10-2h-2v2h2zm-2 2h-2v2h2zm-6 2h4v2h-4zM2 6h2v12H2zm18 0h2v12h-2zM4 4h16v2H4zm0 14h16v2H4z"],
  info: ["M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zm-9 5h2V7h-2zm0 8h2v-6h-2z"],
  folder: ["M4 4h6v2H4zm0 14h16v2H4zM20 8h2v10h-2zM2 6h2v12H2zm8 0h10v2H10z"],
  edit: ["M4 16H6V18H8V20H10V22H2V14H4V16ZM12 20H10V18H12V20ZM14 18H12V16H14V18ZM10 16H8V14H10V16ZM16 16H14V14H16V16ZM6 14H4V12H6V14ZM12 14H10V12H12V14ZM18 14H16V12H18V14ZM8 12H6V10H8V12ZM14 12H12V10H14V12ZM20 12H18V10H20V12ZM10 10H8V8H10V10ZM18 10H16V8H18V10ZM22 10H20V8H22V10ZM12 8H10V6H12V8ZM16 8H14V6H16V8ZM20 8H18V6H20V8ZM14 6H12V4H14V6ZM18 6H16V4H18V6ZM16 4H14V2H16V4Z"],
  arrow_back: ["M20 11v2H4v-2zM8 13v2H6v-2zm2 2v2H8v-2zm2 2v2h-2v-2zm-4-6V9H6v2z", "M10 15V7H8v8zm2 2V5h-2v12z"],
  close: ["M7 19H5V17H7V19ZM19 19H17V17H19V19ZM9 15V17H7V15H9ZM17 17H15V15H17V17ZM11 15H9V13H11V15ZM15 15H13V13H15V15ZM13 13H11V11H13V13ZM11 11H9V9H11V11ZM15 11H13V9H15V11ZM9 9H7V7H9V9ZM17 9H15V7H17V9ZM7 7H5V5H7V7ZM19 7H17V5H19V7Z"],
  chevron_right: ["M16 13v-2h-2v2h2Zm-2-2V9h-2v2h2Zm0 4v-2h-2v2h2Zm-2-6V7h-2v2h2Zm0 8v-2h-2v2h2ZM10 7V5H8v2h2Zm0 12v-2H8v2h2Z"],
  chevron_left: ["M8 13v-2h2v2H8Zm2-2V9h2v2h-2Zm0 4v-2h2v2h-2Zm2-6V7h2v2h-2Zm0 8v-2h2v2h-2Zm2-10V5h2v2h-2Zm0 12v-2h2v2h-2Z"],
  play_arrow: ["M15 11h-2V9h2zm0 4h-2v-2h2zm-2 2h-2v-2h2zm0-8h-2V7h2zm-2-2H9V5h2zM9 21H7V3h2zm6-8h2v-2h-2zm-6 4h2v2H9z"],
  pause: ["M10 20H4V4h6v16Zm8-16v16h-6V4h6Zm-4 2v12h2V6h-2ZM6 18h2V6H6v12Z"],
  skip_next: ["M6 5h2v14H6zM8 7h2v10H8zM10 9h2v6h-2zM12 11h2v2h-2zM16 5h2v14h-2z"],
  skip_previous: ["M16 5h2v14h-2zM14 7h2v10h-2zM12 9h2v6h-2zM10 11h2v2h-2zM6 5h2v14H6z"],
  image: ["M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zm-4 8h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2zm-8 0h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2z", "M20 16h2v2h-2zM8 16h2v2H8zm-2 2h2v2H6zM8 6h2v2H8zM6 8h2v2H6zm2 2h2v2H8zm2-2h2v2h-2z"],
  calendar_today: ["M5 4h14v2H5zm0 16h14v2H5zM3 10h2v10H3zm0-4h2v2H3zm16 0h2v2h-2zm0 4h2v10h-2zM3 8h18v2H3zm12-6h2v2h-2zM7 2h2v2H7z"],
  star: ["M5 20H8V22H3V16H5V20ZM21 22H16V20H19V16H21V22ZM10 20H8V18H10V20ZM16 20H14V18H16V20ZM14 18H10V16H14V18ZM7 16H5V13H7V16ZM19 16H17V13H19V16ZM5 13H3V11H5V13ZM21 13H19V11H21V13ZM9 9H3V11H1V7H9V9ZM23 11H21V9H15V7H23V11ZM11 7H9V3H11V7ZM15 7H13V3H15V7ZM13 3H11V1H13V3Z"],
  photo_camera: ["M4 5h4v2H4zm4-2h8v2H8zm8 2h4v2h-4zM2 7h2v12H2zm2 12h16v2H4zM20 7h2v12h-2zM10 8h4v2h-4zm0 6h4v2h-4zm-2-4h2v4H8zm6 0h2v4h-2z"],
  phone_iphone: ["M6 2h12v2H6zm0 18h12v2H6zM4 4h2v16H4zm14 0h2v16h-2zm-7 13h2v2h-2z"],
  expand_more: ["M13 16h-2v-2h2v2Zm-2-2H9v-2h2v2Zm4 0h-2v-2h2v2Zm-6-2H7v-2h2v2Zm8 0h-2v-2h2v2ZM7 10H5V8h2v2Zm12 0h-2V8h2v2Z"],
  verified: ["M4 2h16v2H4zM2 4h2v10H2zm18 0h2v10h-2zM4 14h2v2H4zm2 2h2v2H6zm4 4h4v2h-4zm10-6h-2v2h2zm-2 2h-2v2h2zm-2 2h-2v2h2zm-6 0H8v2h2z"],
  format_quote: ["M2 8h4v4H2zm6 0h4v4H8zM2 6h2v2H2zm6 0h2v2H8zM4 4h2v2H4zm6 0h2v2h-2zm4 2h8v2h-8zm0 4h8v2h-8zM2 14h20v2H2zm0 4h20v2H2z"],
  lightbulb: ["M9 4h6v2H9zM7 6h2v2H7zm8 0h2v2h-2zm4-2h2v2h-2zm2-2h2v2h-2zM0 10h3v2H0zm21 0h3v2h-3zM3 4h2v2H3zM1 2h2v2H1zm6 12h2v2H7zm8 0h2v2h-2zM5 8h2v6H5zm12 0h2v6h-2zm-8 8h6v2H9zm0 4h6v2H9zm0-2h2v2H9zm4 0h2v2h-2zM11 0h2v3h-2z"],
  volume_up: ["M11 22H9v-2H7v-2h2V6H7V4h2V2h2v20Zm8 0h-6v-2h6v2Zm2-2h-2v-2h2v2ZM7 18H5v-2h2v2Zm10 0h-4v-2h4v2Zm6 0h-2V6h2v12ZM5 10H3v4h2v2H1V8h4v2Zm14 6h-2V8h2v8Zm-4-2h-2v-4h2v4ZM7 8H5V6h2v2Zm10 0h-4V6h4v2Zm4-2h-2V4h2v2Zm-2-2h-6V2h6v2Z"],
  volume_off: ["M13 22h-2v-2H9v-2h2V6H9V4h2V2h2v20Zm-4-4H7v-2h2v2Zm-2-8H5v4h2v2H3V8h4v2Zm10.001 5.224h-2v-2H17v-2h-1.999v-2h2v2H19v2h-1.999v2Zm3.999 0h-2v-2h2v2Zm0-4h-2v-2h2v2ZM9 8H7V6h2v2Z"],
  schedule: ["M6 2h12v2H6zM2 6h2v12H2zm18 0h2v12h-2zm-2-2h2v2h-2zM4 4h2v2H4zm2 18h12v-2H6zm12-2h2v-2h-2zM4 20h2v-2H4zm7-14h2v7h-2zm2 7h2v2h-2zm2 2h2v2h-2z"],
  north_west: ["M18 8H4v2h14zm2 2h-2v10h2zM8 14h2v-2H8zm-2-2h2v-2H6zm0-4h2V6H6z", "M8 12h2V4H8z"],
  history: ["M16 4h2v6h-2zm-2-2h2v2h-2zm0 2h2v8h-2zM4 8H2v5h2z", "M4 6h16v2H4zm4 14H6v-6h2zm2 2H8v-2h2zm0-2H8v-8h2zm10-4h2v-5h-2z", "M20 18H4v-2h16z"],
  backspace: ["M6 7h2v2H6zm14 0h2v10h-2zM8 5h12v2H8zM4 9h2v2H4zm-2 2h2v2H2zm2 2h2v2H4zm2 2h2v2H6zm2 2h12v2H8zm6-6h2v2h-2zm2 2h2v2h-2zm0-4h2v2h-2zm-4 4h2v2h-2zm0-4h2v2h-2z"],
  palette: ["M14 2h6v2h-6zm0 18h6v2h-6zM4 20h10v2H4zm8-16h2v16h-2zm8 0h2v16h-2zM2 16h2v4H2zm2-2h8v2H4zm12 2h2v2h-2zM6 12h2v2H6zM4 8h2v4H4zm2-2h4v2H6zm4 2h2v2h-2z"],
  auto_stories: ["M2 3h9v2H2zM0 19h11v2H0zM13 3h9v2h-9zm0 16h11v2H13zM11 5h2v18h-2zM0 5h2v14H0zm22 0h2v14h-2zm-7 2h5v2h-5zm0 4h5v2h-5zm0 4h2v2h-2z"],
  menu: ["M20 18H4v-2h16v2Zm0-5H4v-2h16v2Zm0-5H4V6h16v2Z"],
  arrow_forward: ["M4 11v2h16v-2zm12 2v2h2v-2zm-2 2v2h2v-2zm-2 2v2h2v-2zm4-6V9h2v2z", "M14 15V7h2v8zm-2 2V5h2v12z"],
  expand_less: ["M13 8h-2v2h2V8Zm-2 2H9v2h2v-2Zm4 0h-2v2h2v-2Zm-6 2H7v2h2v-2Zm8 0h-2v2h2v-2ZM7 14H5v2h2v-2Zm12 0h-2v2h2v-2Z"],
  check: ["M10 18H8v-2h2v2Zm-2-2H6v-2h2v2Zm4-2v2h-2v-2h2Zm-6 0H4v-2h2v2Zm8 0h-2v-2h2v2Zm2-2h-2v-2h2v2Zm2-2h-2V8h2v2Zm2-2h-2V6h2v2Z"],
  egg_alt: ["M11 1h2v4h-2zm0 22h2v-4h-2zM9 5h2v4H9zm0 14h2v-4H9zm4-14h2v4h-2zm0 14h2v-4h-2zM5 9h4v2H5zm14 0h-4v2h4zM1 11h4v2H1zm22 0h-4v2h4zM5 13h4v2H5zm14 0h-4v2h4z"],
  ph_plus: ["M10 2h2v2h-2zM10 4h2v2h-2zM10 6h2v2h-2zM10 8h2v2h-2zM2 10h18v2h-18zM10 12h2v2h-2zM10 14h2v2h-2zM10 16h2v2h-2zM10 18h2v2h-2z"],
  ph_scroll: ["M16 19h2v2H4v-2h10v-2h2v2ZM6 15h8v2H4v2H2v-4h2V5h2v10ZM20 5h2v6h-2v8h-2V5H6V3h14v2Z"],
  ph_info: ["M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zm-9 5h2V7h-2zm0 8h2v-6h-2z"],
  ph_translate: ["M7 2h4v2H7zM2 5h14v2H2zm9 2h2v2h-2zM9 9h2v2H9zm-2 2h2v2H7zM5 9h2v2H5zm4 4h2v2H9zm-4 0h2v2H5zm8 2h2v7h-2zm2-2h5v2h-5zm5 2h2v7h-2zm-5 2h5v2h-5z"],
  ph_brain: ["M4 2h6v2h-6zM12 2h6v2h-6zM2 4h2v2h-2zM10 4h2v2h-2zM18 4h2v2h-2zM0 6h2v2h-2zM6 6h2v2h-2zM10 6h2v2h-2zM14 6h2v2h-2zM20 6h2v2h-2zM0 8h2v2h-2zM4 8h2v2h-2zM10 8h2v2h-2zM16 8h2v2h-2zM20 8h2v2h-2zM0 10h2v2h-2zM10 10h2v2h-2zM20 10h2v2h-2zM0 12h2v2h-2zM4 12h4v2h-4zM10 12h2v2h-2zM14 12h4v2h-4zM20 12h2v2h-2zM0 14h2v2h-2zM10 14h2v2h-2zM20 14h2v2h-2zM2 16h2v2h-2zM8 16h2v2h-2zM12 16h2v2h-2zM18 16h2v2h-2zM4 18h4v2h-4zM10 18h2v2h-2zM14 18h4v2h-4zM10 20h2v2h-2z"],
};

export type NomIcone = keyof typeof ICONES;
/** Les carrés d'une icône pixel (pour la dessiner dans un SVG ou une toile). */
export const cheminsPixel = (nom: NomIcone, ph?: NomPh): string[] => (ph ? PIXEL[`ph_${ph}`] : undefined) ?? PIXEL[nom] ?? [];

export function Icone({ nom, className, titre, ph }: { nom: NomIcone; className?: string; titre?: string; ph?: NomPh }) {
  const px = (ph ? PIXEL[`ph_${ph}`] : undefined) ?? PIXEL[nom];
  return (
    <svg
      viewBox="0 0 24 24"
      className={["icone", className].filter(Boolean).join(" ")}
      fill="currentColor"
      role={titre ? "img" : undefined}
      aria-label={titre}
      aria-hidden={titre ? undefined : true}
    >
      {/* pleines partout ; au trait quand l'interface Odyssée 0.7 le demande ; en pixels quand --ic-px est actif */}
      <g className="ic-plein" style={{ display: px ? "var(--ic-px-off, var(--ic-plein, inline))" : "var(--ic-plein, inline)" }}>
        {ICONES[nom].map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g className={`ic-trait ic-${nom}`} style={{ display: px ? "var(--ic-px-off, var(--ic-trait, none))" : ph ? "var(--ic-ph-off, var(--ic-trait, none))" : "var(--ic-trait, none)" }} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        {TRAITS[nom].map(([d, c], i) => (
          <path key={i} d={d} className={c || undefined} pathLength={c ? 1 : undefined} />
        ))}
      </g>
      {ph ? (
        <g className={`ic-ph ic-ph-${ph}`} style={{ display: px ? "var(--ic-px-off, var(--ic-ph, none))" : "var(--ic-ph, none)" }} transform="scale(0.09375)">
          {PHOSPHOR[ph].map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ) : null}
      {px ? (
        <g className={`ic-px ic-px-${ph ?? nom}`} style={{ display: "var(--ic-px, none)" }} shapeRendering="crispEdges">
          {px.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ) : null}
    </svg>
  );
}
