#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiPatinete.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `mipatinete-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mipatinete-images";
const TOKEN = process.env.MIPATINETE_IMG_TOKEN || "mipatinete-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm low-angle editorial street framing highlighting pneumatic tire tread and folding stem geometry",
  "50mm eye-level three-quarter perspective along a wide modern European urban bike lane",
  "85mm shallow depth-of-field detail shot emphasizing ventilated disc brake caliper and suspension fork",
  "45-degree elevated architectural perspective showing full scooter deck and commuter silhouette",
  "wide horizontal golden-hour urban commute framing beside minimalist glass office facade",
  "clean studio-like side profile emphasizing deck proportions, 10-inch wheels, and rear LED taillight",
  "tight editorial still life on concrete bench showing commuter helmet, U-lock, and compact air pump",
  "overhead 60-degree flat-lay on clean workshop oak bench with reinforced tires, tools, and pressure gauge",
  "dynamic three-quarter front angle capturing LED headlight housing, wide handlebar, and stem lock",
  "crisp daylight lifestyle angle parked neatly beside a minimalist European plaza handrail",
];

const LIGHTINGS = [
  "crisp early morning Mediterranean sunlight casting long soft shadows across clean asphalt",
  "warm late-afternoon golden sunbeams glazing anodized aluminum and matte rubber textures",
  "bright overcast northern European daylight providing neutral accurate reflections without harsh glare",
  "soft architectural skylight inside a bright modern sunlit urban garage workshop",
  "clean high-key morning plaza light highlighting metallic disc rotors and matte helmet contours",
  "warm dusk twilight glow accentuating subtle rear red LED and front beam without heavy darkness",
  "diffused midday shade under modern concrete portico with crisp specular highlights on metal",
];

const SETTINGS = [
  "sunlit paved bike lane in central Madrid with warm sandstone buildings softly blurred behind",
  "modern coastal promenade in Valencia with clean concrete paving and subtle Mediterranean greenery",
  "minimalist sunlit architectural plaza in Barcelona with travertine stone steps and clean lines",
  "bright Scandinavian-style clean urban mobility workshop with light birch bench and organized tools",
  "contemporary European pedestrian boulevard with subtle warm stone pavers and modern bike rack",
  "clean underground modern apartment parking bay with bright LED ceiling strips and painted floor",
  "quiet leafy urban park cycle path with dappled sunlight on smooth dark asphalt",
  "modern glass commuter train station forecourt with sleek concrete bollards",
  "minimalist loft entryway with polished concrete floor and warm plaster wall",
  "sunlit riverside cycle track with soft architectural bridge cables in background bokeh",
];

const PALETTES = [
  "anodized charcoal aluminum, matte obsidian rubber, crimson brake accent, warm sandstone backdrop",
  "slate graphite frame, subtle electric cobalt detail, crisp asphalt gray, warm cream daylight",
  "matte titanium silver, deep ochre suspension accents, sunlit terracotta paving, deep black tires",
  "stealth matte black chassis, subtle amber reflector glow, cool concrete gray, clean white sky",
  "brushed gunmetal steel, matte crimson taillight, pale travertine stone, soft natural olive foliage",
  "warm aluminum alloy, satin dark navy helmet tones, clean birch wood workbench, matte steel",
  "carbon-gray finish, high-visibility neon-lime safety detail, neutral light gray urban stone",
  "dark bronze metallic accents, matte charcoal frame, warm golden sunset concrete, deep slate",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-mipatinete-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`API error for ${item.slug}: ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const meta = await compressUnderLimit(rawBuf, outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedList.findIndex((x) => x.slug === item.slug);
  if (existingIdx >= 0) usedList[existingIdx] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp -> ${(meta.bytes / 1024).toFixed(1)} KB (${meta.width}x${meta.height}, q=${meta.quality})`
  );
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES})`);
  }

  const usedList = loadUsedPrompts();
  const slugFlagIdx = process.argv.indexOf("--slug");
  const allFlag = process.argv.includes("--all-required");

  if (slugFlagIdx >= 0 && process.argv[slugFlagIdx + 1]) {
    const slug = process.argv[slugFlagIdx + 1];
    const idx = requiredItems.findIndex((p) => p.slug === slug);
    if (idx < 0) throw new Error(`Slug "${slug}" is not in the 20 requiresImage transactional list.`);
    await generateOne(requiredItems[idx], idx, usedList);
    return;
  }

  if (allFlag) {
    for (let i = 0; i < requiredItems.length; i++) {
      await generateOne(requiredItems[i], i, usedList);
    }
    console.log(`DONE. Total WebP images on disk: ${countExistingImages()}/${MAX_TOTAL_IMAGES}`);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
}

main().catch((err) => {
  console.error("IMAGE PIPELINE ERROR:", err.message);
  process.exit(1);
});
