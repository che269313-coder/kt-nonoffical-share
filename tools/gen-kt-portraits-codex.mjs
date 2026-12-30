#!/usr/bin/env node
/**
 * Turbo-Fast Codex CLI 批量立绘生成器（仅由 Codex 调用 image_gen，本地 Python Pillow 负责转 1024x768 WebP）
 * 彻底规避 Codex 内部调用 PowerShell 触发 UAC / 沙箱等待，21 张首发特工 3 路并发 2-3 分钟完成！
 */

import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "apps", "web", "public", "art", "portraits");
const RAW_DIR = path.join(ROOT, "scripts", ".codex-portraits-tmp");
const LOG_PATH = path.join(ROOT, "scripts", "codex-portraits.log");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RAW_DIR, { recursive: true });

const OPERATIVES = [
  // Angels of Death (9)
  {
    id: "imp-aod-cpt",
    hint: "Heroic cobalt-blue armored sci-fi space knight captain in burnished gold trim, iron halo behind helmet, ornate crimson cloak, raising a crackling energy power fist and glowing blue plasma pistol, normal upright 3/4 heroic bust angle, smoky gothic ruins",
  },
  {
    id: "imp-aod-asgt",
    hint: "Fierce cobalt-blue armored sci-fi shock sergeant in gold trim, normal upright 3/4 portrait stance gripping a roaring chainsword and heavy bolt pistol, amber sparks in gothic battlefield smoke",
  },
  {
    id: "imp-aod-isgt",
    hint: "Veteran cobalt-blue armored sci-fi squad sergeant with red-crested helmet and gold pauldron trim, upright 3/4 bust aiming an ornate bolt rifle and gripping a glowing power sword, smoky gothic cathedral ruins",
  },
  {
    id: "imp-aod-snp",
    hint: "Stealthy cobalt-blue armored sci-fi reconnaissance sniper wearing a dark tattered camo cloak over heavy pauldrons and glowing optic visor helmet, upright 3/4 bust holding a long scoped sniper bolt rifle diagonally across chest, misty gothic ruins",
  },
  {
    id: "imp-aod-grn",
    hint: "Dynamic cobalt-blue armored sci-fi assault grenadier in upright 3/4 bust view, pulling the pin on a frag grenade with chainsword slung and heavy bolt pistol ready, warm amber rim light in gothic smoke",
  },
  {
    id: "imp-aod-awar",
    hint: "Aggressive cobalt-blue armored sci-fi assault warrior charging forward in upright 3/4 heroic bust view, revving chainsword high and aiming heavy bolt pistol, dramatic blue-amber rim lighting in gothic rubble",
  },
  {
    id: "imp-aod-hgnr",
    hint: "Massive hulking heavy-plated cobalt-blue armored sci-fi siege gunner in extra-thick heavy armour and backpack ammo feed, bracing a giant heavy bolter cannon in upright 3/4 bust stance, fiery muzzle flash in gothic ruins",
  },
  {
    id: "imp-aod-gnr",
    hint: "Cobalt-blue armored sci-fi tactical rifleman gunner in upright 3/4 bust portrait aiming a bolt rifle fitted with an underslung auxiliary grenade launcher, golden winged skull chest emblem, dark gothic warzone",
  },
  {
    id: "imp-aod-war",
    hint: "Stoic cobalt-blue armored sci-fi tactical infantry warrior in upright 3/4 heroic combat stance aiming a heavy bolt rifle with glowing optic scope, burnished gold trim, moody gothic cathedral smoke",
  },
  // Death Korps (12)
  {
    id: "imp-dkk-wm",
    hint: "Grimdark WW1-inspired sci-fi siege watchmaster officer in weathered slate-blue greatcoat, steel helmet, skull-like gas mask respirator, upright 3/4 heroic bust raising a glowing power sword and plasma pistol, trench flare glow",
  },
  {
    id: "imp-dkk-bru",
    hint: "Grimdark siege trench shock trooper bruiser in slate-blue greatcoat, armored shoulder pads, steel helmet and gas mask, upright 3/4 bust portrait gripping a heavy studded iron trench club with both hands, dark smoky trench",
  },
  {
    id: "imp-dkk-con",
    hint: "Grimdark veteran siege NCO confidant in slate-blue greatcoat, steel helmet and gas mask, upright 3/4 heroic bust holding a heavy boltgun and raising a rallying hand, smoky gothic trench ruins",
  },
  {
    id: "imp-dkk-gnr",
    hint: "Grimdark siege heavy weapons gunner in slate-blue greatcoat, steel helmet and gas mask, upright 3/4 bust portrait bracing a glowing blue-coil plasma gun, dramatic blue rim light in foggy mud trench",
  },
  {
    id: "imp-dkk-mdc",
    hint: "Grimdark battlefield trench combat medic in slate-blue greatcoat, white medical emblem on steel pauldron, gas mask and respirator pack, upright 3/4 bust holding med-kit and lasgun amidst artillery smoke",
  },
  {
    id: "imp-dkk-sap",
    hint: "Grimdark siege demolition sapper engineer in slate-blue greatcoat, armored breastplate, steel helmet and gas mask, upright 3/4 bust holding a wired remote detonator box and satchel charge, sparks in trench fog",
  },
  {
    id: "imp-dkk-snp",
    hint: "Grimdark siege marksman sniper in weathered slate-blue greatcoat, hooded camo wrap over steel helmet and gas mask with brass sniper monocle lens, NORMAL UPRIGHT 3/4 BUST PORTRAIT with helmet and face clearly centered in upper 60% of frame holding scoped long-las rifle diagonally, moody misty ruins",
  },
  {
    id: "imp-dkk-spt",
    hint: "Grimdark siege artillery spotter in slate-blue greatcoat, steel helmet and gas mask, upright 3/4 bust peering through heavy brass trench binoculars with mortar shell flares glowing in smoky sky behind",
  },
  {
    id: "imp-dkk-trp",
    hint: "Grimdark stoic trench line infantry trooper in weathered slate-blue greatcoat, steel helmet and gas mask, upright 3/4 bust holding a long lasgun with fixed steel bayonet, rain and artillery smoke",
  },
  {
    id: "imp-dkk-vet",
    hint: "Grimdark battle-scarred siege veteran trooper in ragged slate-blue greatcoat, steel helmet and gas mask, showing a gleaming steel cybernetic bionic arm gripping his bayonet lasgun in upright 3/4 bust portrait, smoky gothic rubble",
  },
  {
    id: "imp-dkk-vox",
    hint: "Grimdark siege radio vox-operator in slate-blue greatcoat, steel helmet and gas mask, large backpack brass-and-iron radio transmitter with tall whip antenna and glowing dials, holding handset to mask in upright 3/4 bust, trench smoke",
  },
  {
    id: "imp-dkk-zlt",
    hint: "Grimdark fanatical siege zealot preacher trooper in slate-blue greatcoat, steel helmet and gas mask, holding a glowing gothic reliquary scripture icon aloft in one hand and lasgun in the other, upright 3/4 bust, dramatic golden firelight",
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
  return fs.existsSync(marker) && fs.existsSync(outWebp) && fs.statSync(outWebp).size > 20_000;
}

function convertPngToCardWebp(srcPath, id) {
  const dstWebp = path.join(OUT_DIR, `${id}.webp`);
  const py = `
from PIL import Image, ImageDraw
src = r"""${srcPath}"""
dst = r"""${dstWebp}"""
im = Image.open(src).convert("RGB")
w, h = im.size
# Target 4:3 (1024x768) favoring upper 75% so helmet/head is NEVER cropped
target_ratio = 4.0 / 3.0
cur_ratio = w / h
if cur_ratio > target_ratio:
    nw = int(h * target_ratio)
    x0 = (w - nw) // 2
    im = im.crop((x0, 0, x0 + nw, h))
else:
    nh = int(w / target_ratio)
    y0 = max(0, int((h - nh) * 0.22))
    im = im.crop((0, y0, w, min(h, y0 + nh)))
im = im.resize((1024, 768), Image.Resampling.LANCZOS)
im.save(dst, "WEBP", quality=90, method=6)
print("SAVED", dst)
`;
  execFileSync("python", ["-c", py], { stdio: "pipe" });
  fs.writeFileSync(path.join(RAW_DIR, `${id}.done`), srcPath, "utf8");
}

function buildPrompt(batch, label) {
  const lines = batch.map((it, idx) => `${idx + 1}. id="${it.id}": ${it.hint}`).join("\n");
  return `Generate ${batch.length} grimdark oil-painted trading-card unit portraits for batch ${label} using ONLY your built-in \`image_gen\` tool.

CRITICAL RULES:
- DO NOT run any shell, PowerShell, Python, node_repl, or file-edit commands! ONLY call \`image_gen\`!
- Call \`image_gen\` with landscape 4:3 composition (e.g. 1536x1024 or 1024x768) for each item below.
- Style: Hearthstone / MTG grimdark oil painting, heroic upright 3/4 bust centered in upper 65% of frame, rich dark shadow fade at bottom 25%, NO text, NO borders, NO watermarks.
- In your final reply, output ONLY one JSON line per generated image in exact format:
{"id":"<id>","path":"<exact_local_png_path_returned_by_image_gen>"}

ITEMS:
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
      let converted = 0;
      for (const m of matches) {
        const id = m[1];
        const rawPath = m[2].replace(/\\\\/g, "\\");
        if (batch.some((b) => b.id === id) && fs.existsSync(rawPath)) {
          try {
            convertPngToCardWebp(rawPath, id);
            converted++;
            log(`  ✓ Converted ${id} <- ${path.basename(rawPath)}`);
          } catch (e) {
            log(`  ✗ Convert failed ${id}: ${e.message}`);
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
    log(`Pass ${pass}: ${pending.length} pending across ${batches.length} batches (concurrency=${CONCURRENCY})`);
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
  log(`ALL DONE: ${okCount}/${OPERATIVES.length} portraits converted to WebP!`);
}

main().catch((err) => {
  log(`FATAL: ${err?.stack || err}`);
  process.exit(1);
});
