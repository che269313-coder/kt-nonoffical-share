# 美术生成提示词（从主项目原样搬来）

两个脚本都是主项目里用 Codex CLI 的 `image_gen` 批量出图 + 本地 Python/PIL 后处理的原始脚本，
**逐字保留**，只换了个目录。脚本里的相对路径仍按主项目（`ROOT/apps/web/public/art/...`）写，
在本仓库直接跑会写错位置，请当提示词模板与规范参考看，或改 `OUT_DIR` 再跑。

## 1. 立绘 `gen-kt-portraits-codex.mjs`

- 目标尺寸：**4:3，1024×768，WebP q90**；裁剪偏上（头部/头盔不会被切）
- 每个干员一条 `hint`（英文描述），套进统一风格句：

```
Style: Hearthstone / MTG grimdark oil painting, heroic upright 3/4 bust centered in
upper 65% of frame, rich dark shadow fade at bottom 25%, NO text, NO borders, NO watermarks.
```

- 完整 `hint` 例子（`imp-aod-cpt`）：

```
Heroic cobalt-blue armored sci-fi space knight captain in burnished gold trim, iron halo
behind helmet, ornate crimson cloak, raising a crackling energy power fist and glowing
blue plasma pistol, normal upright 3/4 heroic bust angle, smoky gothic ruins
```

- 当前脚本里只写了 `IMP-AOD`（9 人）和 `IMP-DKK`（12 人）共 21 条 hint；想补其它队伍照这个格式加条目即可。

## 2. 2.5D 棋子贴片 `gen-kt-minis-25d-codex.mjs`

> **角度备注（重要）**：脚本注释和提示词里写的是 `HIGH 45-DEGREE`（42–48°），主项目 `sand3d.ts` 的底盘透视校准也是 `k = 0.72`（≈45°）；
> 但当前 2.5D 沙盘的标准默认视角是 **58°**（`usePresentation.ts` 的 `tiltDeg: 32`，`MapSettings.vue` 标注「58° · 标准 2.5D」，`PLAYER_ACCEPTANCE.md` 写「默认斜视从水平面算约 58°、从正上方算约 32°」）。
> 也就是说现有 `IMP-AOD`/`IMP-DKK` 的 AI 贴图是按 45° 出的，和 58° 默认桌面并不完全对齐。给缺的 42 队补图时建议把提示词里的
> `HIGH 45-DEGREE ISOMETRIC TOP-DOWN TABLETOP VIEW (looking down at ~42-48 degrees from above...)` 改成
> `HIGH ~58-DEGREE ELEVATION TOP-DOWN TABLETOP VIEW (camera ~58 degrees above the horizon / ~32 degrees off vertical, the round base reads as a clear ellipse under the model...)`，
> 并把 `sand3d.ts` 里的 `k` 从 0.72 改到约 `sin(58°) ≈ 0.85` 重新校准底盘椭圆；3D 战桌视图（`table3d.ts`）默认 pitch 是 `0.74 rad ≈ 42.4°`，不受影响。
>
> 补充（2026-12-30）：上游主项目已按 58° 新规范重出了 `AEL-MND`/`CHAOS-PM`/`ORK-KOM`/`TAU-SB`/`VOT-HKS` 五队共 43 张贴片（图集逐格裁切、原生透明底、单张尺寸不一，规范见主项目 `docs/TEAM_ART.md`），并已同步进本仓库；本目录的 45° 脚本只对应更早的 21 张 512×512 贴片。

- 目标：**1:1，1024×1024 出图 → 512×512 RGBA WebP q88**，Flood-Fill 抠纯白底（luma≥228、chroma≤26），2px 羽化 + 白色去污染，底部 488px 处居中贴底
- 每个干员一条 `desc` + 一条 `base`（底盘尺寸）
- 统一镜头/风格要求原文（脚本里的 45° 版，补图时按上面的备注改角度）：

```
- Camera Angle: HIGH 45-DEGREE ISOMETRIC TOP-DOWN TABLETOP VIEW (looking down at ~42-48
  degrees from above onto the painted miniature and its circular black-rimmed textured
  gaming base, so the round base clearly reads as a 3D ellipse underneath the model,
  EXACTLY like a tabletop wargaming miniature viewed from a player standing over the
  table — NEVER a flat eye-level front view!).
- Subject: Single complete hand-painted 28mm/32mm sci-fi plastic miniature figurine with
  crisp edge highlights, realistic metallic drybrushing, weathered armor, and dark matte
  black-rimmed circular textured base.
- Background: PURE SOLID FLAT WHITE BACKGROUND (#FFFFFF), ZERO shadows extending to canvas
  edge, ZERO scenery, ZERO props outside the circular base, ZERO text, ZERO watermarks.
  Square 1:1 composition (1024x1024) with generous white margin around the entire figure
  and base.
```

- 单条组装格式：`A single hand-painted tabletop wargame miniature figurine of a <desc>, standing firmly on a <base>.`
- 例子（`imp-aod-cpt`）：

```
desc: cobalt-blue armored sci-fi space knight captain with gold trim, ornate iron halo on
      backpack, crimson cape, oversized blue-gold power fist on right arm and glowing blue
      plasma pistol in left hand
base: 40mm dark grey rocky rubble round miniature base
```

- 脚本里同样只有 `IMP-AOD`（9 人，40mm/32mm 岩石底）和 `IMP-DKK`（12 人，25mm 泥地底）。

## 3. 命名与校验

- 输出文件名 = 干员 ID 小写，`<id>.webp`，例如 `imp-aod-cpt.webp`
- 主项目 `scripts/team-art.mjs` 的校验要求：宽高均 ≥100px；`miniatures` 必须有透明通道（alpha 最小 ≤5、最大 ≥248）；同队内立绘/棋子不得出现重复哈希
- 其它 6 队（`IMP-KAS` `CHAOS-PM` `TAU-SB` `AEL-MND` `VOT-HKS` `ORK-KOM`）不是 AI 出的，是从官方 Datacards PDF（立绘）和整版图集 PNG（棋子抠图）提取的

## 4. 立绘补齐 `extract-portraits.mjs`

把官方语料 `杀戮小队规则资料/06_人物立绘/<NN_队名>/<NN_干员>.png` 转成 `art/portraits/<干员ID小写>.webp`（只补缺失，不覆盖已有文件）。

```bash
node tools/extract-portraits.mjs --dry        # 只打印映射与缺口
SHARP_MODULE="C:/Users/che26/Desktop/killTeam/node_modules/sharp/dist/index.cjs" \
  node tools/extract-portraits.mjs            # 真正转换（默认 quality 90，保留原尺寸/透明通道）
```

- 语料路径可用环境变量 `KT_WB_ROOT` 覆盖（默认 `C:/Users/che26/WorkBuddy/2026-12-25-21-28-37`）
- 映射优先级：英文名 → 中文名 → 数据库 `opTypeId` → 剩余按顺序；`IMP-INB` / `IMP-SPEC` 整队按顺序对位，`IMP-INQ` 手工表 + 同盟干员借用所属队伍立绘（DKK24→死亡军团、KAS24→卡舍津、AES24→强征小队、INB24→帝国海军）
- 结果：507 个干员里 499 个有立绘；8 个在官方语料中本身没有独立立绘（见 `docs/coverage.md`）
- `build-coverage.mjs`：重新统计并写出 `docs/coverage.md`
