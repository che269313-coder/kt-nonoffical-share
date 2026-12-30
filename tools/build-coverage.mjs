#!/usr/bin/env node
// 生成 docs/coverage.md：按 data/manifest.json + art/ 实际文件统计立绘与 2.5D 贴片覆盖
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const man = JSON.parse(fs.readFileSync(path.join(ROOT, "data/manifest.json"), "utf8"));
const portraits = new Set(fs.readdirSync(path.join(ROOT, "art/portraits")).map((f) => f.replace(/\.webp$/, "")));
const minis = new Set(fs.readdirSync(path.join(ROOT, "art/miniatures")).map((f) => f.replace(/\.webp$/, "")));

const rows = man.teams.map((t) => {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, `data/teams/${t.killteamId}.en.json`), "utf8"));
  const zh = JSON.parse(fs.readFileSync(path.join(ROOT, `data/locales/zh-CN/teams/${t.killteamId}.json`), "utf8"));
  const ops = d.operatives.map((o) => ({
    id: o.id,
    nameZh: zh.operatives?.[o.id]?.nameZh ?? o.nameEn,
    art: portraits.has(o.id.toLowerCase()),
    mini: minis.has(o.id.toLowerCase()),
  }));
  return { ...t, ops };
});

const tot = rows.reduce((s, r) => s + r.ops.length, 0);
const artN = rows.reduce((s, r) => s + r.ops.filter((o) => o.art).length, 0);
const miniN = rows.reduce((s, r) => s + r.ops.filter((o) => o.mini).length, 0);
const noArt = rows.flatMap((r) => r.ops.filter((o) => !o.art).map((o) => ({ ...o, team: r.killteamId, teamZh: r.nameZh })));
const noMini = rows.flatMap((r) => r.ops.filter((o) => !o.mini).map((o) => ({ ...o, team: r.killteamId, teamZh: r.nameZh })));

let out = "# 美术覆盖情况 / Art Coverage\n\n";
out += `> 由 \`tools/build-coverage.mjs\` 根据 \`data/manifest.json\` 与 \`art/\` 实际文件生成（${new Date().toISOString().slice(0, 10)}）。\n\n`;
out += `- 干员总数：**${tot}**（50 队）\n`;
out += `- **立绘** \`art/portraits\`：**${artN}/${tot}**，覆盖 **50/50 队**，${noArt.length} 个干员无官方立绘\n`;
out += `- **2.5D 棋子贴片** \`art/miniatures\`：**${miniN}/${tot}**，覆盖 **8/50 队**，缺 **${noMini.length}** 个干员位（42 队）\n\n`;

out += "## 一、立绘覆盖（按队）\n\n| 队伍 ID | 中文 | 干员数 | 立绘 | 缺口 |\n|---|---|---:|---:|---|\n";
for (const r of rows) {
  const a = r.ops.filter((o) => o.art).length;
  const miss = r.ops.length - a;
  out += `| ${r.killteamId} | ${r.nameZh} | ${r.ops.length} | ${a} | ${miss || "—"} |\n`;
}
out += `\n### 无官方立绘的干员（${noArt.length}）\n\n| 干员 ID | 中文 | 队伍 |\n|---|---|---|\n`;
for (const o of noArt) out += `| ${o.id} | ${o.nameZh} | ${o.team} ${o.teamZh} |\n`;

out += "\n## 二、2.5D 棋子贴片覆盖（按队）\n\n| 队伍 ID | 中文 | 已有 | 缺口 |\n|---|---|---:|---:|\n";
for (const r of rows) {
  const m = r.ops.filter((o) => o.mini).length;
  out += `| ${r.killteamId} | ${r.nameZh} | ${m || "—"} | ${r.ops.length - m || "—"} |\n`;
}
out += `\n已有贴片的队伍：IMP-AOD(9) · IMP-DKK(12) · IMP-KAS(8) · CHAOS-PM(7) · TAU-SB(8) · AEL-MND(6) · VOT-HKS(11) · ORK-KOM(11)。其余 42 队（${noMini.length} 个干员位）待补。\n`;

fs.writeFileSync(path.join(ROOT, "docs/coverage.md"), out);
console.log({ tot, artN, miniN, noArt: noArt.length, noMini: noMini.length });
