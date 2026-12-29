import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Metadata and the swatch labels require literal values outside the CSS cascade.
const source = readFileSync(join(process.cwd(), "src/design/colors.css"), "utf8");
export const brandColors = Object.fromEntries(
  Array.from(source.matchAll(/--([a-z-]+):\s*(#[\da-f]{6});/gi), ([, name, value]) => [name, value]),
);
