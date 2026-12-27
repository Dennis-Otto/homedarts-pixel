// Pixel: the LED dart machine of the eighties as a look for the scoreboard of HomeDarts.
// https://github.com/Dennis-Otto/homedarts-pixel · MIT License
// This file only says that there is a skin. What it draws is in homedarts-pixel-parts.js, which
// the card loads once somebody has chosen it.
(window.homedartsSkins ??= []).push({
  id: "pixel",
  name: "Pixel",
  version: "1.0.5",
  api: 1,
  issues: "https://github.com/Dennis-Otto/homedarts-pixel/issues",
  // For whoever chooses a look.
  about: { en: "The LED dart machine of the eighties", de: "Der LED-Dartautomat der Achtziger", es: "La máquina de dardos LED de los ochenta", fr: "La machine à fléchettes LED des années 80", nl: "De led-dartautomaat van de jaren tachtig" },
  author: "Dennis Otto",
  picture: "homedarts-pixel.webp",
  from: import.meta.url,
  file: "homedarts-pixel-parts.js",
  settings: [
    {
      id: "led",
      type: "select",
      label: { en: "Color of the LEDs", de: "Farbe der LEDs", es: "Color de los LED", fr: "Couleur des LED", nl: "Kleur van de leds" },
      values: [
        { value: "all", label: { en: "All colors", de: "Alle Farben", es: "Todos los colores", fr: "Toutes les couleurs", nl: "Alle kleuren" } },
        { value: "red", label: { en: "Red", de: "Rot", es: "Rojo", fr: "Rouge", nl: "Rood" } },
        { value: "amber", label: { en: "Amber", de: "Bernstein", es: "Ámbar", fr: "Ambre", nl: "Amber" } },
        { value: "green", label: { en: "Green", de: "Grün", es: "Verde", fr: "Vert", nl: "Groen" } },
        { value: "blue", label: { en: "Blue", de: "Blau", es: "Azul", fr: "Bleu", nl: "Blauw" } },
      ],
      default: "all",
    },
    {
      id: "brightness",
      type: "number",
      label: { en: "Brightness", de: "Helligkeit", es: "Brillo", fr: "Luminosité", nl: "Helderheid" },
      min: 40,
      max: 100,
      step: 10,
      unit: "%",
      default: 100,
    },
    { id: "scanlines", type: "switch", label: { en: "Scan lines", de: "Bildzeilen", es: "Líneas de barrido", fr: "Lignes de balayage", nl: "Beeldlijnen" }, default: false },
    { id: "beeps", type: "switch", label: { en: "Beeps", de: "Pieptöne", es: "Pitidos", fr: "Bips", nl: "Piepjes" }, default: true },
  ],
});
