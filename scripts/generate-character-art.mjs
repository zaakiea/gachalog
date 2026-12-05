import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const SOURCE_URL = "https://www.prydwen.gg/genshin-impact/characters";
const CHARACTER_URL_PATTERN =
  /\/images\/genshin-impact\/characters\/([a-z0-9-]+)_card\.webp$/i;
const OUTPUT_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "character-art.json",
);

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractAttributes(tag) {
  const attributes = {};
  const attributePattern = /([a-zA-Z0-9:-]+)="([^"]*)"/g;
  let match;

  while ((match = attributePattern.exec(tag)) !== null) {
    attributes[match[1].toLowerCase()] = match[2];
  }

  return attributes;
}

async function main() {
  const response = await fetch(SOURCE_URL, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) PityCount/0.3 asset-generator",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    throw new Error(`Gagal mengambil Prydwen: HTTP ${response.status}`);
  }

  const html = await response.text();
  const characters = new Map();
  const imageTagPattern = /<img\b[^>]*>/gi;
  let tagMatch;

  while ((tagMatch = imageTagPattern.exec(html)) !== null) {
    const attributes = extractAttributes(tagMatch[0]);
    const src = attributes.src;
    const alt = attributes.alt?.trim();

    if (!src || !alt) {
      continue;
    }

    const urlMatch = src.match(CHARACTER_URL_PATTERN);

    if (!urlMatch) {
      continue;
    }

    const slug = urlMatch[1].toLowerCase();
    const card = src;
    const icon = src.replace(/_card\.webp$/i, "_icon.webp");
    const name = decodeHtmlEntities(alt);
    const key = name.toLowerCase();

    if (!characters.has(key)) {
      characters.set(key, {
        name,
        slug,
        card,
        icon,
      });
    }
  }

  const list = Array.from(characters.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  if (list.length < 100) {
    throw new Error(
      `Parsing Prydwen tidak lengkap: hanya ${list.length} karakter ditemukan.`,
    );
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    source: SOURCE_URL,
    cdn: "https://cdn.prydwen.gg",
    characters: list,
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(`Selesai: ${list.length} karakter Prydwen.`);
  console.log(`Ditulis ke ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
