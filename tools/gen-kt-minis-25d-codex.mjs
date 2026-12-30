#!/usr/bin/env node
/**
 * Codex CLI 2.5D 桌游斜俯视微缩棋子贴片批量生成器（严格对齐 wh_cards 2.5D 俯视角度与抠底规范）
 * - 由 Codex `image_gen` 生成 45° 高角度斜俯视（Isometric 2.5D tabletop angle）手涂微缩模型（带圆形暗色质感底盘、纯白背景）
 * - 本地 Python scipy/PIL 执行 wh_cards 同款四边连通域 Flood-Fill 抠白底 + 2px 边缘羽化 + 白边去污染（de-fringing）
 * - 输出 512x512 RGBA 透明 WebP 直接覆盖 apps/web/public/art/miniatures/<id>.webp
 */

import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "apps", "web", "public", "art", "miniatures");
const RAW_DIR = path.join(ROOT, "scripts", ".codex-minis25d-tmp");
const LOG_PATH = path.join(ROOT, "scripts", "codex-minis25d.log");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RAW_DIR, { recursive: true });

const OPERATIVES = [
  // Angels of Death (9) - Cobalt blue Ultramarines ceramite power armor, burnished gold trim, dark rocky rubble round base
  {
    id: "imp-aod-cpt",
    base: "40mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi space knight captain with gold trim, ornate iron halo on backpack, crimson cape, oversized blue-gold power fist on right arm and glowing blue plasma pistol in left hand",
  },
  {
    id: "imp-aod-asgt",
    base: "32mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi assault sergeant with red helmet and gold shoulder trim, wielding a buzzing chainsword in right hand and heavy bolt pistol in left hand, dynamic forward stride",
  },
  {
    id: "imp-aod-isgt",
    base: "32mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi squad sergeant with red helmet and gold trim, carrying a bolt rifle across chest and a gleaming steel power sword in left hand",
  },
  {
    id: "imp-aod-snp",
    base: "40mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi reconnaissance sniper wearing a mottled grey-brown camo cloak draped over shoulders and hooded optic helmet, kneeling slightly while aiming a long scoped bolt sniper rifle",
  },
  {
    id: "imp-aod-grn",
    base: "32mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi assault grenadier with gold trim, throwing a frag grenade with one hand while holding a chainsword and bandolier of grenades on waist",
  },
  {
    id: "imp-aod-awar",
    base: "32mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi assault warrior with gold trim, charging forward wielding a chainsword raised and a heavy bolt pistol extended",
  },
  {
    id: "imp-aod-hgnr",
    base: "40mm dark grey rocky rubble round miniature base",
    desc: "massive bulky heavy-plated cobalt-blue armored sci-fi gravis siege gunner with thick hood collar and ammo backpack feed, firing a huge heavy bolter cannon two-handed",
  },
  {
    id: "imp-aod-gnr",
    base: "32mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi tactical rifleman gunner with gold trim, aiming a bolt rifle equipped with a chunky underslung auxiliary grenade launcher barrel",
  },
  {
    id: "imp-aod-war",
    base: "32mm dark grey rocky rubble round miniature base",
    desc: "cobalt-blue armored sci-fi tactical warrior with gold shoulder trim, standing firm in firing stance aiming a standard scoped bolt rifle",
  },
  // Death Korps (12) - Weathered slate-blue trench greatcoats, dark steel WW1-style helmets & gas masks, muddy trench round 25mm base
  {
    id: "imp-dkk-wm",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench siege watchmaster officer in weathered slate-blue greatcoat, steel helmet and gas mask, raising a crackling blue power sword and aiming a glowing plasma pistol",
  },
  {
    id: "imp-dkk-bru",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench shock bruiser soldier in slate-blue greatcoat, metal armor plates, steel helmet and gas mask, swinging a heavy iron studded trench club with both hands",
  },
  {
    id: "imp-dkk-con",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark veteran trench NCO soldier in slate-blue greatcoat, steel helmet and gas mask, holding a heavy boltgun in one hand and gesturing forward with the other",
  },
  {
    id: "imp-dkk-gnr",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench heavy weapons trooper in slate-blue greatcoat, steel helmet and gas mask, bracing and firing a glowing blue-coil plasma gun",
  },
  {
    id: "imp-dkk-mdc",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench battlefield medic in slate-blue greatcoat, white medical pouch and white shoulder cross on steel armor, gas mask, carrying a medical satchel and slung lasgun",
  },
  {
    id: "imp-dkk-sap",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench demolition sapper in slate-blue greatcoat, heavy chest plate, steel helmet and gas mask, carrying a wired detonator plunger box and explosive mine pack",
  },
  {
    id: "imp-dkk-snp",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench sniper in slate-blue greatcoat, hooded cloak over steel helmet and gas mask, kneeling compactly on the round base while aiming a long-barrel scoped sniper las-rifle",
  },
  {
    id: "imp-dkk-spt",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench artillery spotter in slate-blue greatcoat, steel helmet and gas mask, holding brass trench binoculars to his eyes with lasgun slung and ammo crates at feet",
  },
  {
    id: "imp-dkk-trp",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench line infantry trooper in slate-blue greatcoat, steel helmet and gas mask, advancing forward holding a long lasgun with fixed bayonet",
  },
  {
    id: "imp-dkk-vet",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark battle-hardened trench veteran in slate-blue greatcoat, steel helmet and gas mask, displaying a metallic steel cybernetic bionic right arm holding his bayonet lasgun",
  },
  {
    id: "imp-dkk-vox",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench radio vox-operator in slate-blue greatcoat, steel helmet and gas mask, wearing a bulky iron-and-brass radio backpack with tall whip antenna and holding radio handset",
  },
  {
    id: "imp-dkk-zlt",
    base: "25mm dark muddy trench earth round miniature base",
    desc: "grimdark trench zealot trooper in slate-blue greatcoat, steel helmet and gas mask, holding an ornate brass gothic reliquary banner-icon aloft in one hand and lasgun in the other",
  },
];

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(LOG_PATH, line + "\n", "utf8");
}

function isGeneratedValid(id) {
  const marker = path.join(RAW_DIR, `${id}.done`);
  const outWebp = path.join(OUT_DIR, `${id}.webp`);
  return fs.existsSync(marker) && fs.existsSync(outWebp) && fs.statSync(outWebp).size > 18_000;
}

/** Exact wh_cards Flood-Fill white-background removal + 2px edge feathering + color decontamination -> 512x512 RGBA WebP */
function processTo25DSprite(srcPath, id) {
  const dstWebp = path.join(OUT_DIR, `${id}.webp`);
  const py = `
import numpy as np
from PIL import Image
from scipy import ndimage

src = r"""${srcPath}"""
dst = r"""${dstWebp}"""

img = Image.open(src).convert("RGBA")
arr = np.asarray(img, dtype=np.float32)
h, w, _ = arr.shape
r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]

corners_a = [a[0, 0], a[0, w - 1], a[h - 1, 0], a[h - 1, w - 1]]
if float(np.mean(corners_a)) >= 25.0:
    maxc = np.maximum(np.maximum(r, g), b)
    minc = np.minimum(np.minimum(r, g), b)
    chroma = maxc - minc
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    bg_cand = (luma >= 228.0) & (chroma <= 26.0)
    labeled, _ = ndimage.label(bg_cand)
    edge_labels = set()
    edge_labels.update(np.unique(labeled[0, :]).tolist())
    edge_labels.update(np.unique(labeled[h - 1, :]).tolist())
    edge_labels.update(np.unique(labeled[:, 0]).tolist())
    edge_labels.update(np.unique(labeled[:, w - 1]).tolist())
    edge_labels.discard(0)
    if edge_labels:
        bg_mask = np.isin(labeled, list(edge_labels))
        dist_bg = ndimage.distance_transform_edt(~bg_mask)
        new_a = np.where(bg_mask, 0.0, 255.0).astype(np.float32)
        fringe = (~bg_mask) & (dist_bg <= 2.4) & (luma >= 195.0) & (chroma <= 38.0)
        whiteness = np.clip((luma - 188.0) / 67.0, 0.0, 1.0)
        edge_f = np.clip((dist_bg - 0.4) / 2.0, 0.0, 1.0)
        fringe_a = 255.0 * np.clip(1.0 - whiteness * (1.0 - edge_f * 0.65), 0.0, 1.0)
        new_a = np.where(fringe, np.minimum(new_a, fringe_a), new_a)
        near_edge = ndimage.binary_dilation(bg_mask, iterations=2) & (~bg_mask)
        smooth_a = ndimage.gaussian_filter(new_a, sigma=0.65)
        new_a = np.where(near_edge, smooth_a, new_a)
        new_a = np.where(new_a < 14.0, 0.0, new_a)
        a_norm = new_a / 255.0
        semi = (a_norm > 0.04) & (a_norm < 0.98) & near_edge
        out = arr.copy()
        for c in range(3):
            ch = out[:, :, c]
            decont = np.clip((ch - (1.0 - a_norm) * 255.0) / np.maximum(a_norm, 0.14), 0.0, 255.0)
            out[:, :, c] = np.where(semi, decont, ch)
        out[:, :, 3] = np.clip(new_a, 0.0, 255.0)
        img = Image.fromarray(out.astype(np.uint8), mode="RGBA")

# Tight crop + center onto clean 512x512 RGBA sprite (matching wh_cards miniature-layer.ts)
bbox = img.getbbox()
if bbox:
    img = img.crop(bbox)
cw, ch = img.size
scale = min(460.0 / max(cw, 1), 460.0 / max(ch, 1))
nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
img = img.resize((nw, nh), Image.Resampling.LANCZOS)
canvas = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
canvas.paste(img, ((512 - nw) // 2, 488 - nh), img)
canvas.save(dst, "WEBP", quality=88, method=6)
print("OK", dst)
`;
  execFileSync("python", ["-c", py], { stdio: "pipe" });
  fs.writeFileSync(path.join(RAW_DIR, `${id}.done`), srcPath, "utf8");
}

function buildPrompt(batch, label) {
  const lines = batch
    .map((it, idx) => `${idx + 1}. id="${it.id}": A single hand-painted tabletop wargame miniature figurine of a ${it.desc}, standing firmly on a ${it.base}.`)
    .join("\n");

  return `Generate ${batch.length} isolated 2.5D tabletop wargaming miniature product photos for batch ${label} using ONLY your built-in \`image_gen\` tool.

CRITICAL CAMERA & STYLE REQUIREMENTS (MUST MATCH 2.5D ISOMETRIC TABLETOP SPRITES):
- DO NOT run any shell, PowerShell, Python, or file commands! ONLY call \`image_gen\`!
- Camera Angle: HIGH 45-DEGREE ISOMETRIC TOP-DOWN TABLETOP VIEW (looking down at ~42-48 degrees from above onto the painted miniature and its circular black-rimmed textured gaming base, so the round base clearly reads as a 3D ellipse underneath the model, EXACTLY like a tabletop wargaming miniature viewed from a player standing over the table — NEVER a flat eye-level front view!).
- Subject: Single complete hand-painted 28mm/32mm sci-fi plastic miniature figurine with crisp edge highlights, realistic metallic drybrushing, weathered armor, and dark matte black-rimmed circular textured base.
- Background: PURE SOLID FLAT WHITE BACKGROUND (#FFFFFF), ZERO shadows extending to canvas edge, ZERO scenery, ZERO props outside the circular base, ZERO text, ZERO watermarks. Square 1:1 composition (1024x1024) with generous white margin around the entire figure and base.
- In your final reply, output ONLY one JSON line per generated image in exact format:
{"id":"<id>","path":"<exact_local_png_path_returned_by_image_gen>"}

MINIATURES TO GENERATE:
${lines}`;
}

function runBatch(batch, label) {
  return new Promise((resolve) => {
    const prompt = buildPrompt(batch, label);
    const child = spawn(
      "cmd.exe",
      ["/c", "codex.cmd", "exec", "-s", "read-only", "--skip-git-repo-check", "-C", ROOT, "--ephemeral", "-"],
      { cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] }
    );
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      log(`TIMEOUT ${label} after 6m`);
      child.kill("SIGKILL");
    }, 6 * 60 * 1000);
    child.stdout.on("data", (d) => (out += d.toString("utf8")));
    child.stderr.on("data", (d) => (err += d.toString("utf8")));
    child.on("close", (code) => {
      clearTimeout(timer);
      const combined = out + "\n" + err;
      const matches = [...combined.matchAll(/\{"id"\s*:\s*"([^"]+)"\s*,\s*"path"\s*:\s*"([^"]+)"\}/g)];
      const seen = new Set();
      let converted = 0;
      for (const m of matches) {
        const id = m[1];
        const rawPath = m[2].replace(/\\\\/g, "\\");
        if (seen.has(id)) continue;
        if (batch.some((b) => b.id === id) && fs.existsSync(rawPath)) {
          seen.add(id);
          try {
            processTo25DSprite(rawPath, id);
            converted++;
            log(`  ✓ 2.5D Sprite ${id} <- ${path.basename(rawPath)}`);
          } catch (e) {
            log(`  ✗ Process failed ${id}: ${e.message}`);
          }
        }
      }
      log(`Batch ${label} done: exit=${code}, converted=${converted}/${batch.length}`);
      resolve(converted);
    });
    child.stdin.write(prompt, "utf8");
    child.stdin.end();
  });
}

async function main() {
  fs.writeFileSync(LOG_PATH, "", "utf8");
  const CONCURRENCY = 3;
  const BATCH_SIZE = 3;
  for (let pass = 1; pass <= 2; pass++) {
    const pending = OPERATIVES.filter((o) => !isGeneratedValid(o.id));
    if (pending.length === 0) break;
    const batches = [];
    for (let i = 0; i < pending.length; i += BATCH_SIZE) batches.push(pending.slice(i, i + BATCH_SIZE));
    log(`Pass ${pass}: ${pending.length} 2.5D minis pending across ${batches.length} batches (concurrency=${CONCURRENCY})`);
    let idx = 0;
    const worker = async (wid) => {
      while (true) {
        const my = idx++;
        if (my >= batches.length) return;
        await runBatch(batches[my], `P${pass}-B${my + 1}/${batches.length}-W${wid}`);
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i + 1)));
  }
  const okCount = OPERATIVES.filter((o) => isGeneratedValid(o.id)).length;
  log(`ALL DONE: ${okCount}/${OPERATIVES.length} 2.5D miniature sprites ready!`);
}

main().catch((err) => {
  log(`FATAL: ${err?.stack || err}`);
  process.exit(1);
});
