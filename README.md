# Kill Team Fan Asset Archive

> **非官方同人项目 / Fan-made, UNOFFICIAL.**
> 本项目与 Games Workshop、Warhammer 40,000: Kill Team 的版权方及发行方没有任何关联，也未获其授权或认可。
> This is an unofficial fan project. It is not affiliated with, endorsed by, or sponsored by Games Workshop.

一个只包含**美术资产**与**整理好的队伍数据 / 中英文词条**的公开仓库，供社区查阅、做工具、做翻译对照。
不含 3D 模型（`.glb`）、不含音频、不含规则引擎代码。

---

## 目录结构

```
art/
├─ portraits/      干员立绘 499 张（webp，透明底，官方数据卡插画）—— 50 队全覆盖
├─ miniatures/     2.5D 桌面用棋子贴片 72 张（1:1 webp，512×512，透明底）—— 仅 8 队
├─ terrain/        地形贴图 14 张
├─ mats/           战斗垫 4 张
├─ equipment/      装备图标 13 张
└─ lobby-bg.jpg    大厅背景
data/
├─ manifest.json           50 支队伍索引（id、中英文名、版本、赛季、原型、干员数）
├─ teams/<ID>.en.json      50 份英文完整队伍数据（干员、武器、规则）
├─ locales/zh-CN/teams/    50 份简体中文词条（干员名、武器名、规则名…）
├─ locales/zh-CN/core.json 核心规则中文词条
├─ locales/zh-CN/plugin-supplements.json 插件补充词条
├─ core-rules.en.json      核心规则英文
├─ rules-ledger.json       规则账本
├─ manual-rules-ledger.json 人工校对账本
└─ source-manifest.json    数据来源与摘要指纹
tools/
├─ gen-kt-portraits-codex.mjs   立绘批量生成脚本（含完整提示词）
├─ gen-kt-minis-25d-codex.mjs   2.5D 棋子贴片批量生成脚本（含完整提示词）
├─ extract-portraits.mjs        从官方 06_人物立绘 PNG 补齐缺失立绘为 webp
├─ build-coverage.mjs           生成 docs/coverage.md
└─ README.md                    提示词与出图规范说明
docs/
├─ coverage.md                   美术覆盖情况（立绘 / 贴片，按队）
└─ prompts-imp-aod.md            死亡天使 AI 提示词逐人清单
```

## 美术覆盖

- **立绘** `art/portraits/`：**499 / 507 个干员，50 / 50 队全覆盖**。唯一缺口是 8 个官方没有单独立绘的干员
  （`CHAOS-GPI-CM` `CHAOS-WC-SOT` `CHAOS-WC-SOW` `IMP-INQ-INQ24-TS` `IMP-NOV-PUR` `IMP-SANC-MIR` `NEC-CAN-WAR` `TAU-FSKB-STK`）。
- **2.5D 棋子贴片** `art/miniatures/`：**72 / 507 个干员，仅 8 队**（`IMP-AOD` `IMP-DKK` `IMP-KAS` `CHAOS-PM` `TAU-SB` `AEL-MND` `VOT-HKS` `ORK-KOM`），其余 42 队 / 435 个干员位待补。
- 完整按队明细见 [docs/coverage.md](docs/coverage.md)

命名规则（与原项目一致，勿改）：

- 立绘：`art/portraits/<干员ID小写>.webp`，如 `imp-aod-cpt.webp`
- 棋子：`art/miniatures/<干员ID小写>.webp`，如 `imp-aod-cpt.webp`
- 干员 ID 就是 `data/teams/<ID>.en.json` → `operatives[].id` 的小写形式

## 数据说明

- 英文为源数据（`data/teams/*.en.json`），中文以词条映射方式存放在 `data/locales/zh-CN/`，两份文件通过 `killteamId`、`operatives[].id`、武器名等键关联。
- 队伍索引见 `data/manifest.json`（50 支队伍，`edition: kt3-2026`）。
- 中英词条目前 **50/50 队全部对齐**；如发现缺漏欢迎提 Issue / PR。

## 来源与图片生成

- **立绘**：全部为官方数据卡插画的抠图（`06_人物立绘`），或官方涂装实拍（`IMP-AOD`/`IMP-DKK` 的 72 张旧图里部分是 `07_涂装模型实拍`）。此前用 AI 生成过的 21 张立绘（AOD 9 + DKK 12）已被官方图覆盖，现仓库里不再有 AI 立绘；提示词仍保留在 `tools/gen-kt-portraits-codex.mjs`。
- **2.5D 棋子贴片**（72 张，三种来源）：
  - `IMP-AOD`、`IMP-DKK` 共 21 张：AI 生成，45° 斜俯视，512×512 纯白底 + Flood-Fill 抠底（脚本/提示词见 `tools/gen-kt-minis-25d-codex.mjs`，提示词角度已落后于当前 58° 规范）；
  - `AEL-MND`、`CHAOS-PM`、`ORK-KOM`、`TAU-SB`、`VOT-HKS` 共 43 张：AI 生成，**58° 斜俯视**（水平面向下看 58° / 距垂直 32°）图集逐格裁切，原生透明底、单张裁切尺寸不一（2026-12-30 同步自上游，规范见主项目 `docs/TEAM_ART.md`）；
  - `IMP-KAS` 8 张：官方图集裁切抠图（旧来源）。
  当前 2.5D 沙盘的标准默认视角是 **58°**，补图请按 58° 写，详见 `tools/README.md`。
- **地形 / 战斗垫 / 装备 / 大厅背景**：2.5D 桌面用图，AI 生成（暂无留存的提示词脚本）。
- 文字、规则名与规则原文版权属于 Games Workshop；本仓库的中文词条与数据整理为非官方同人翻译/整理。

## 许可

- `data/` 下的**整理与翻译部分**：CC BY-NC-SA 4.0（署名-非商业性使用-相同方式共享），详见 [LICENSE](LICENSE)。
- `art/` 下美术资产**不**适用上述许可，版权归各自权利人所有，此处仅作非商业的同人交流展示；如权利人要求，会立即删除。

## 免责声明与删除请求

详见 [DISCLAIMER.md](DISCLAIMER.md)。如你是权利人并希望移除某内容，请开 Issue 或联系仓库维护者，我们会尽快处理。
