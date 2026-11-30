// Lists which clips exist in public/clips so the composition can fall back to placeholders.
import { readdirSync, writeFileSync } from "node:fs";
const files = readdirSync(new URL("../public/clips", import.meta.url)).filter((f) =>
  /\.(mp4|mov|webm)$/i.test(f),
);
writeFileSync(new URL("../src/available.json", import.meta.url), JSON.stringify(files, null, 2));
console.log(`clips found: ${files.length ? files.join(", ") : "none (placeholders will be used)"}`);
