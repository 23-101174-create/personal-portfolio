import { at, slab } from "./devices";
import { display } from "./paint";

const looks = {
  "city-arcade": { color: "#8fb0c9", ink: "#14273a", lines: ["CITY ARCADE"] },
  "beauty-store": { color: "#b0696f", ink: "#fff1f1", lines: ["BEAUTY STORE"] },
  "umm-kulthum": { color: "#4a2a22", ink: "#f3dfc8", lines: ["UMM KULTHUM"] },
  "silverstar-motors": { color: "#24262c", ink: "#e6e8ec", lines: ["SILVERSTAR", "MOTORS"] },
  "egypt-wonders-tours": { color: "#12505d", ink: "#fbeee4", lines: ["EGYPT", "WONDERS TOURS"] },
  fruzzy: { color: "#a30f3a", ink: "#ffe1ea", lines: ["FRUZZY"] },
  "grills-and-casseroles": { color: "#7d3517", ink: "#fdeade", lines: ["GRILLS AND", "CASSEROLES"] },
  "macan-restaurant": { color: "#26211e", ink: "#e3c27e", lines: ["MACAN"] },
  "jelly-dash": { color: "#1b86ab", ink: "#ffffff", lines: ["JELLY DASH"] },
  "ya-batata": { color: "#241f4a", ink: "#f8c06a", lines: ["YA ME'ASSELA", "YA BATATA"] },
  campusconnect: { color: "#7a5f50", ink: "#fbf2ea", lines: ["CAMPUSCONNECT"], w: 3.6 },
  "little-geniuses-world": { color: "#4f8f4d", ink: "#ffffff", lines: ["LITTLE GENIUSES", "WORLD"], w: 2.6 },
  "leo-game": { color: "#33206f", ink: "#bfeaf0", lines: ["LEO GAME"], w: 2.6 },
  "netflix-profiles": { color: "#1b1416", ink: "#ef2b36", lines: ["NETFLIX PROFILES"], h: 3.1 },
  "tv-home-screen": { color: "#22305f", ink: "#ffffff", lines: ["TV HOME SCREEN"], h: 3.1 },
  spotify: { color: "#16201b", ink: "#1ed15e", lines: ["SPOTIFY"], w: 2.6 },
  "book-your-trip": { color: "#0f6f7c", ink: "#ffffff", lines: ["BOOK YOUR TRIP"], w: 2.6 },
  "cib-atm": { color: "#2b2d33", ink: "#f2a93c", lines: ["CIB ATM"], w: 2.2 },
  "smartwatch-screens": { color: "#4b2a63", ink: "#f8d3ee", lines: ["SMARTWATCH", "SCREENS"], w: 2.4 },
};

export const backdrop = (kit, base, work) => {
  const { color, ink, lines, w = 3, h = 3.35 } = looks[work.slug];
  const low = 0.42;
  kit.add("poster", slab(w, h, 0.07, 0.025), at(base, 0, low + h / 2, 0), color);
  const wide = w - 0.5;
  const tall = 0.86;
  kit.murals.push({
    w: wide,
    h: tall,
    place: at(base, 0, low + h - 0.16 - tall / 2, 0.045),
    draw: (ctx, width, height) => {
      const unit = width / wide;
      const most = lines.length > 1 ? 0.4 : 0.52;
      ctx.font = `400 100px ${display}`;
      const longest = Math.max(...lines.map((line) => ctx.measureText(line).width));
      const size = Math.min(most * unit, (width / longest) * 100);
      ctx.font = `400 ${size}px ${display}`;
      ctx.textAlign = "center";
      ctx.fillStyle = ink;
      const step = size * 1.06;
      const first = height / 2 - ((lines.length - 1) * step) / 2 + size * 0.4;
      lines.forEach((line, i) => ctx.fillText(line, width / 2, first + i * step));
    },
  });
};
