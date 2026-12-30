#!/usr/bin/env node
/**
 * 从官方语料（数据卡人物立绘 06_人物立绘 PNG）批量生成本仓库缺失的干员立绘：
 *   art/portraits/<operative-id 小写>.webp
 *
 * 数据来源：
 *   - 队伍/干员清单：本仓库 data/teams/<ID>.en.json + data/locales/zh-CN/teams/<ID>.json
 *   - 官方特工数据库：%KT_DB_ROOT%/operatives.json（含每张卡的 art[] 相对路径）
 *   - 立绘 PNG：%KT_RULES_DIR%/06_人物立绘/<NN_队名>/<NN_干员名>.png
 *
 * 默认只补缺失文件，不覆盖已存在立绘。
 * 用法：
 *   node tools/extract-portraits.mjs --dry          # 只打印映射报告
 *   NODE_PATH=<含 sharp 的 node_modules> node tools/extract-portraits.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WB = process.env.KT_WB_ROOT || "C:/Users/che26/WorkBuddy/2026-12-25-21-28-37";
const DB_ROOT = path.join(WB, "杀戮小队模型数据库");
const ART_DIR = path.join(WB, "杀戮小队规则资料", "06_人物立绘");
const DRY = process.argv.includes("--dry");

const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");
const db = JSON.parse(fs.readFileSync(path.join(DB_ROOT, "operatives.json"), "utf8"));
const folderByKt = new Map();
for (const d of fs.readdirSync(ART_DIR)) {
  const m = d.match(/^\d+_(.+)$/);
  if (m) folderByKt.set(m[1], d);
}
const filesOf = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort();

// 队伍中文名 -> 数据 id（用 DB teams 的 nameCn 对齐文件夹名）
function folderForTeam(kt) {
  const t = db.teams.find((x) => x.killteamId === kt);
  const f = t && folderByKt.get(t.nameCn);
  return f ? path.join(ART_DIR, f) : null;
}

// 定位某张卡片立绘文件：优先 DB art[]，其次按 nameCn 在文件夹内找
function cardArtFile(card, ktFolder) {
  const rel = card.art?.[0];
  if (rel) {
    const p = path.resolve(DB_ROOT, rel);
    if (fs.existsSync(p)) return p;
  }
  if (ktFolder) {
    const hit = fs.readdirSync(ktFolder).find((f) => f.replace(/^\d+_/, "").replace(/\.png$/, "") === card.nameCn);
    if (hit) return path.join(ktFolder, hit);
  }
  return null;
}

// 解析一队（返回 Map<opId, pngPath|null>；null = 未解决）
function resolveTeam(kt, data, zh) {
  const folder = folderForTeam(kt);
  const res = new Map();
  if (!folder) return res;
  const files = filesOf(folder);
  const filePath = (name) => path.join(folder, name);

  // 特殊：队伍自定义（卡表与数据干员数/命名不一致）
  if (kt === "IMP-INB" || kt === "IMP-SPEC") {
    // 官方文件夹文件与数据干员一一同序（INB 11 个、SPEC 12 个，含无卡面的 CAT/侦测员/信标）
    if (files.length === data.operatives.length) {
      data.operatives.forEach((op, i) => res.set(op.id, filePath(files[i])));
      return res;
    }
  }
  if (kt === "IMP-INQ") {
    const byName = new Map(files.map((f) => [f.replace(/^\d+_/, "").replace(/\.png$/, ""), filePath(f)]));
    const pick = (zhName) => byName.get(zhName) ?? null;
    const CORE = {
      "IMP-INQ-INQ24-INT": "审讯者特工",
      "IMP-INQ-INQ24-AS": "自动学者特勤",
      "IMP-INQ-INQ24-VET": "死亡世界老兵特勤",
      "IMP-INQ-INQ24-ENL": "教化者特勤",
      "IMP-INQ-INQ24-HEX": "驱巫师特勤",
      "IMP-INQ-INQ24-MYS": "奥术师特勤",
      "IMP-INQ-INQ24-PEN": "刑罚兵团士兵特勤",
      "IMP-INQ-INQ24-PST": "手枪兵特勤",
      "IMP-INQ-INQ24-QK": "任务使特勤",
      "IMP-INQ-INQ24-GUNS": "被征用枪炮奴工",
      "IMP-INQ-SOS24-SOSPRO": "寂静修女判官",
      "IMP-INQ-SOS24-SOSVIG": "寂静修女警戒者",
      "IMP-INQ-SOS24-SOSWSK": "寂静修女猎巫者",
      "IMP-INQ-TS24-TSGUN": "风暴忠嗣军炮手",
      "IMP-INQ-TS24-TSMED": "风暴忠嗣军医疗兵",
      "IMP-INQ-TS24-TSTRP": "风暴忠嗣军士兵",
      "IMP-INQ-TS24-TSVOX": "风暴忠嗣军通讯兵",
    };
    for (const [id, zhName] of Object.entries(CORE)) res.set(id, pick(zhName));
    // 同盟特工 → 借用其所属队伍的同名立绘
    for (const op of data.operatives) {
      if (res.has(op.id)) continue;
      const m = op.id.match(/^IMP-INQ-(DKK24|KAS24|AES24|INB24)-/);
      if (m) res.set(op.id, `@borrow:${m[1]}:${op.nameEn}`);
      else res.set(op.id, null); // Tome-Skull 无独立卡面
    }
    return res;
  }

  // 通用：英文名精确 → 中文名精确 → opTypeId → 剩余按顺序配对
  const cards = db.operatives.filter((o) => o.teamId === db.teams.find((x) => x.killteamId === kt)?.id);
  const used = new Set();
  const pending = [];
  const take = (c, op) => {
    used.add(c.id);
    res.set(op.id, cardArtFile(c, folder));
  };
  for (const op of data.operatives) {
    const c = cards.find((x) => !used.has(x.id) && x.nameEn && norm(x.nameEn) === norm(op.nameEn));
    if (c) take(c, op);
    else pending.push(op);
  }
  const still = [];
  for (const op of pending) {
    const z = zh.operatives?.[op.id]?.nameZh ?? "";
    const c = z ? cards.find((x) => !used.has(x.id) && norm(x.nameCn) === norm(z)) : null;
    if (c) take(c, op);
    else still.push(op);
  }
  const rest = [];
  for (const op of still) {
    const c = cards.find((x) => !used.has(x.id) && x.opTypeId === op.id);
    if (c) take(c, op);
    else rest.push(op);
  }
  // 剩余干员与剩余卡面按顺序一一配对（此时数量相等才有意义）
  const restCards = cards.filter((c) => !used.has(c.id));
  if (rest.length && rest.length === restCards.length) {
    rest.forEach((op, i) => take(restCards[i], op));
  } else {
    for (const op of rest) res.set(op.id, null);
  }
  return res;
}

const man = JSON.parse(fs.readFileSync(path.join(ROOT, "data/manifest.json"), "utf8"));
const teamData = new Map();
const resolved = new Map(); // kt -> Map(opId->path)
for (const t of man.teams) {
  const kt = t.killteamId;
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, `data/teams/${kt}.en.json`), "utf8"));
  const zh = JSON.parse(fs.readFileSync(path.join(ROOT, `data/locales/zh-CN/teams/${kt}.json`), "utf8"));
  teamData.set(kt, { d, zh });
  resolved.set(kt, resolveTeam(kt, d, zh));
}
// 借用解析：@borrow:TEAM_PREFIX:EnglishName
const borrow = (key) => {
  const [, tag, enName] = key.split(":");
  const mapTag = { DKK24: "IMP-DKK", KAS24: "IMP-KAS", AES24: "IMP-AES", INB24: "IMP-INB" };
  const kt = mapTag[tag];
  const { d } = teamData.get(kt);
  const op = d.operatives.find((o) => o.nameEn === enName);
  return op ? resolved.get(kt).get(op.id) ?? null : null;
};

let sharpMod = null;
if (!DRY) {
  // sharp 不在本仓库依赖里：默认用 SHARP_MODULE 指向主项目的 node_modules/sharp/dist/index.cjs
  const spec = process.env.SHARP_MODULE || "sharp";
  const target = /[\\/:]/.test(spec) && !spec.startsWith("file:") ? pathToFileURL(spec).href : spec;
  sharpMod = (await import(target)).default;
}

let total = 0, existed = 0, wrote = 0, failed = 0, unresolved = 0;
const report = [];
for (const t of man.teams) {
  const kt = t.killteamId;
  const { d } = teamData.get(kt);
  const rows = [];
  for (const op of d.operatives) {
    total++;
    const dst = path.join(ROOT, "art/portraits", op.id.toLowerCase() + ".webp");
    if (fs.existsSync(dst)) { existed++; rows.push({ id: op.id, state: "exists" }); continue; }
    let src = resolved.get(kt).get(op.id) ?? null;
    if (typeof src === "string" && src.startsWith("@borrow:")) src = borrow(src);
    if (!src) { unresolved++; rows.push({ id: op.id, state: "unresolved" }); failed++; continue; }
    if (DRY) { rows.push({ id: op.id, state: "would-write", src }); continue; }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    await sharpMod(src).webp({ quality: 90, alphaQuality: 100, effort: 5 }).toFile(dst);
    wrote++;
    rows.push({ id: op.id, state: "wrote" });
  }
  report.push({ kt, rows });
}
const count = (s) => report.flatMap((r) => r.rows).filter((r) => r.state === s).length;
console.log({ total, existed, wrote, unresolved, dryWouldWrite: count("would-write"), failed });
for (const r of report) {
  const un = r.rows.filter((x) => x.state === "unresolved" || x.state === "would-write");
  if (un.length && (DRY || un.some((x) => x.state === "unresolved"))) {
    console.log("== " + r.kt + " :: " + un.map((x) => x.id + "=" + x.state + (x.src ? " <- " + path.basename(x.src) : "")).join(" ;; "));
  }
}
