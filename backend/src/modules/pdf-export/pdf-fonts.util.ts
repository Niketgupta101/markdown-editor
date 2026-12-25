import { readFileSync } from "node:fs";

// the same font as in the editor, sent with every page because gotenberg does not have it
// NOTE: not the variable version, chrome would turn it into drawn shapes instead of a real font
const FONT_FOLDER = new URL("./", import.meta.resolve("@fontsource/inter/400.css"));

const readFontFile = (path: string) => {
  return readFileSync(new URL(path, FONT_FOLDER));
};

export const FONT_STYLES = ["400.css", "400-italic.css", "700.css", "700-italic.css"]
  .map(readFontFile)
  .join("\n")
  // gotenberg keeps all files in one folder
  .replaceAll("./files/", "");

export const FONT_FILES = Array.from(FONT_STYLES.matchAll(/url\(([\w-]+\.woff2)\)/g), ([, name]) => {
  return { name, content: readFontFile(`files/${name}`) };
});
