import available from "./available.json";

export type Style = {
  name: string;
  /** file name expected in public/clips (any of .mp4/.mov/.webm) */
  slug: string;
  /** placeholder gradient, used until the real clip is dropped in */
  colors: [string, string];
};

export const STYLES: Style[] = [
  { name: "Claymation", slug: "01-claymation", colors: ["#8ec5e8", "#e8c79a"] },
  { name: "3D Animated", slug: "02-3d-animated", colors: ["#0b1640", "#f4b860"] },
  { name: "Storybook", slug: "03-storybook", colors: ["#f6e7c8", "#b9d7a1"] },
  { name: "Toy Bricks", slug: "04-toy-bricks", colors: ["#1e63c7", "#f6c514"] },
  { name: "Pixel Art", slug: "05-pixel-art", colors: ["#2a145c", "#22d3ee"] },
  { name: "Anime", slug: "06-anime", colors: ["#5bb6f2", "#ffffff"] },
  { name: "Flat Vector", slug: "07-flat-vector", colors: ["#9cae8c", "#f2e8cf"] },
  { name: "Comic Book", slug: "08-comic-book", colors: ["#e63946", "#ffd166"] },
  { name: "TV Cartoon", slug: "09-tv-cartoon", colors: ["#7b2cbf", "#ff8c1a"] },
  { name: "Low-Poly", slug: "10-low-poly", colors: ["#cfe8f7", "#ffffff"] },
];

/** Six styles shown in the closing grid. */
export const GRID = [0, 1, 3, 4, 5, 8];

const files = available as string[];
export const clipFor = (s: Style): string | null =>
  files.find((f) => f.replace(/\.[^.]+$/, "") === s.slug) ?? null;
