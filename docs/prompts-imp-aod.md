# 死亡天使 IMP-AOD · AI 出图提示词（完整原文）

从 `tools/gen-kt-portraits-codex.mjs` 与 `tools/gen-kt-minis-25d-codex.mjs` 抽取，逐字保留（只筛出 `IMP-AOD` 的 9 人；同格式的 `IMP-DKK` 12 人在脚本里）。

> 现状说明：仓库 `art/miniatures/imp-aod-*.webp` 9 张仍是这批 AI 2.5D 贴片；`art/portraits/imp-aod-*.webp` 在 2026-12-26 19:03 被官方数据卡提取图覆盖，AI 立绘已不在仓库里，下面的 hint 仍可用于重出。

## 一、立绘 portraits（4:3 → 1024×768 WebP q90）

每人生成时套用的统一指令（原脚本 `buildPrompt`）：

```
Generate N grimdark oil-painted trading-card unit portraits for batch <label> using ONLY your built-in image_gen tool.

CRITICAL RULES:
- Call image_gen with landscape 4:3 composition (e.g. 1536x1024 or 1024x768) for each item below.
- Style: Hearthstone / MTG grimdark oil painting, heroic upright 3/4 bust centered in upper 65% of frame, rich dark shadow fade at bottom 25%, NO text, NO borders, NO watermarks.
- In your final reply, output ONLY one JSON line per generated image: {"id":"<id>","path":"<exact_local_png_path_returned_by_image_gen>"}
```

各干员 `hint`：

| id | hint |
|---|---|
| imp-aod-cpt | Heroic cobalt-blue armored sci-fi space knight captain in burnished gold trim, iron halo behind helmet, ornate crimson cloak, raising a crackling energy power fist and glowing blue plasma pistol, normal upright 3/4 heroic bust angle, smoky gothic ruins |
| imp-aod-asgt | Fierce cobalt-blue armored sci-fi shock sergeant in gold trim, normal upright 3/4 portrait stance gripping a roaring chainsword and heavy bolt pistol, amber sparks in gothic battlefield smoke |
| imp-aod-isgt | Veteran cobalt-blue armored sci-fi squad sergeant with red-crested helmet and gold pauldron trim, upright 3/4 bust aiming an ornate bolt rifle and gripping a glowing power sword, smoky gothic cathedral ruins |
| imp-aod-snp | Stealthy cobalt-blue armored sci-fi reconnaissance sniper wearing a dark tattered camo cloak over heavy pauldrons and glowing optic visor helmet, upright 3/4 bust holding a long scoped sniper bolt rifle diagonally across chest, misty gothic ruins |
| imp-aod-grn | Dynamic cobalt-blue armored sci-fi assault grenadier in upright 3/4 bust view, pulling the pin on a frag grenade with chainsword slung and heavy bolt pistol ready, warm amber rim light in gothic smoke |
| imp-aod-awar | Aggressive cobalt-blue armored sci-fi assault warrior charging forward in upright 3/4 heroic bust view, revving chainsword high and aiming heavy bolt pistol, dramatic blue-amber rim lighting in gothic rubble |
| imp-aod-hgnr | Massive hulking heavy-plated cobalt-blue armored sci-fi siege gunner in extra-thick heavy armour and backpack ammo feed, bracing a giant heavy bolter cannon in upright 3/4 bust stance, fiery muzzle flash in gothic ruins |
| imp-aod-gnr | Cobalt-blue armored sci-fi tactical rifleman gunner in upright 3/4 bust portrait aiming a bolt rifle fitted with an underslung auxiliary grenade launcher, golden winged skull chest emblem, dark gothic warzone |
| imp-aod-war | Stoic cobalt-blue armored sci-fi tactical infantry warrior in upright 3/4 heroic combat stance aiming a heavy bolt rifle with glowing optic scope, burnished gold trim, moody gothic cathedral smoke |
| imp-dkk-wm | Grimdark WW1-inspired sci-fi siege watchmaster officer in weathered slate-blue greatcoat, steel helmet, skull-like gas mask respirator, upright 3/4 heroic bust raising a glowing power sword and plasma pistol, trench flare glow |
| imp-dkk-bru | Grimdark siege trench shock trooper bruiser in slate-blue greatcoat, armored shoulder pads, steel helmet and gas mask, upright 3/4 bust portrait gripping a heavy studded iron trench club with both hands, dark smoky trench |
| imp-dkk-con | Grimdark veteran siege NCO confidant in slate-blue greatcoat, steel helmet and gas mask, upright 3/4 heroic bust holding a heavy boltgun and raising a rallying hand, smoky gothic trench ruins |
| imp-dkk-gnr | Grimdark siege heavy weapons gunner in slate-blue greatcoat, steel helmet and gas mask, upright 3/4 bust portrait bracing a glowing blue-coil plasma gun, dramatic blue rim light in foggy mud trench |
| imp-dkk-mdc | Grimdark battlefield trench combat medic in slate-blue greatcoat, white medical emblem on steel pauldron, gas mask and respirator pack, upright 3/4 bust holding med-kit and lasgun amidst artillery smoke |
| imp-dkk-sap | Grimdark siege demolition sapper engineer in slate-blue greatcoat, armored breastplate, steel helmet and gas mask, upright 3/4 bust holding a wired remote detonator box and satchel charge, sparks in trench fog |
| imp-dkk-snp | Grimdark siege marksman sniper in weathered slate-blue greatcoat, hooded camo wrap over steel helmet and gas mask with brass sniper monocle lens, NORMAL UPRIGHT 3/4 BUST PORTRAIT with helmet and face clearly centered in upper 60% of frame holding scoped long-las rifle diagonally, moody misty ruins |
| imp-dkk-spt | Grimdark siege artillery spotter in slate-blue greatcoat, steel helmet and gas mask, upright 3/4 bust peering through heavy brass trench binoculars with mortar shell flares glowing in smoky sky behind |
| imp-dkk-trp | Grimdark stoic trench line infantry trooper in weathered slate-blue greatcoat, steel helmet and gas mask, upright 3/4 bust holding a long lasgun with fixed steel bayonet, rain and artillery smoke |
| imp-dkk-vet | Grimdark battle-scarred siege veteran trooper in ragged slate-blue greatcoat, steel helmet and gas mask, showing a gleaming steel cybernetic bionic arm gripping his bayonet lasgun in upright 3/4 bust portrait, smoky gothic rubble |
| imp-dkk-vox | Grimdark siege radio vox-operator in slate-blue greatcoat, steel helmet and gas mask, large backpack brass-and-iron radio transmitter with tall whip antenna and glowing dials, holding handset to mask in upright 3/4 bust, trench smoke |
| imp-dkk-zlt | Grimdark fanatical siege zealot preacher trooper in slate-blue greatcoat, steel helmet and gas mask, holding a glowing gothic reliquary scripture icon aloft in one hand and lasgun in the other, upright 3/4 bust, dramatic golden firelight |

## 二、2.5D 桌面棋子贴片 miniatures（1:1 → 512×512 RGBA WebP q88，纯白底抠图）

统一镜头/风格指令（原脚本 `buildPrompt`）：

```
Generate N isolated 2.5D tabletop wargaming miniature product photos for batch <label> using ONLY your built-in image_gen tool.

CRITICAL CAMERA & STYLE REQUIREMENTS (MUST MATCH 2.5D ISOMETRIC TABLETOP SPRITES):
- Camera Angle: HIGH 45-DEGREE ISOMETRIC TOP-DOWN TABLETOP VIEW (looking down at ~42-48 degrees from above onto the painted miniature and its circular black-rimmed textured gaming base, so the round base clearly reads as a 3D ellipse underneath the model, EXACTLY like a tabletop wargaming miniature viewed from a player standing over the table — NEVER a flat eye-level front view!).
- Subject: Single complete hand-painted 28mm/32mm sci-fi plastic miniature figurine with crisp edge highlights, realistic metallic drybrushing, weathered armor, and dark matte black-rimmed circular textured base.
- Background: PURE SOLID FLAT WHITE BACKGROUND (#FFFFFF), ZERO shadows extending to canvas edge, ZERO scenery, ZERO props outside the circular base, ZERO text, ZERO watermarks. Square 1:1 composition (1024x1024) with generous white margin around the entire figure and base.
- In your final reply, output ONLY one JSON line per generated image: {"id":"<id>","path":"<exact_local_png_path_returned_by_image_gen>"}
```

每人生成时拼成的一句：`A single hand-painted tabletop wargame miniature figurine of a <desc>, standing firmly on a <base>.`

| id | base | desc |
|---|---|---|
| imp-aod-cpt | 40mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi space knight captain with gold trim, ornate iron halo on backpack, crimson cape, oversized blue-gold power fist on right arm and glowing blue plasma pistol in left hand |
| imp-aod-asgt | 32mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi assault sergeant with red helmet and gold shoulder trim, wielding a buzzing chainsword in right hand and heavy bolt pistol in left hand, dynamic forward stride |
| imp-aod-isgt | 32mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi squad sergeant with red helmet and gold trim, carrying a bolt rifle across chest and a gleaming steel power sword in left hand |
| imp-aod-snp | 40mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi reconnaissance sniper wearing a mottled grey-brown camo cloak draped over shoulders and hooded optic helmet, kneeling slightly while aiming a long scoped bolt sniper rifle |
| imp-aod-grn | 32mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi assault grenadier with gold trim, throwing a frag grenade with one hand while holding a chainsword and bandolier of grenades on waist |
| imp-aod-awar | 32mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi assault warrior with gold trim, charging forward wielding a chainsword raised and a heavy bolt pistol extended |
| imp-aod-hgnr | 40mm dark grey rocky rubble round miniature base | massive bulky heavy-plated cobalt-blue armored sci-fi gravis siege gunner with thick hood collar and ammo backpack feed, firing a huge heavy bolter cannon two-handed |
| imp-aod-gnr | 32mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi tactical rifleman gunner with gold trim, aiming a bolt rifle equipped with a chunky underslung auxiliary grenade launcher barrel |
| imp-aod-war | 32mm dark grey rocky rubble round miniature base | cobalt-blue armored sci-fi tactical warrior with gold shoulder trim, standing firm in firing stance aiming a standard scoped bolt rifle |
| imp-dkk-wm | 25mm dark muddy trench earth round miniature base | grimdark trench siege watchmaster officer in weathered slate-blue greatcoat, steel helmet and gas mask, raising a crackling blue power sword and aiming a glowing plasma pistol |
| imp-dkk-bru | 25mm dark muddy trench earth round miniature base | grimdark trench shock bruiser soldier in slate-blue greatcoat, metal armor plates, steel helmet and gas mask, swinging a heavy iron studded trench club with both hands |
| imp-dkk-con | 25mm dark muddy trench earth round miniature base | grimdark veteran trench NCO soldier in slate-blue greatcoat, steel helmet and gas mask, holding a heavy boltgun in one hand and gesturing forward with the other |
| imp-dkk-gnr | 25mm dark muddy trench earth round miniature base | grimdark trench heavy weapons trooper in slate-blue greatcoat, steel helmet and gas mask, bracing and firing a glowing blue-coil plasma gun |
| imp-dkk-mdc | 25mm dark muddy trench earth round miniature base | grimdark trench battlefield medic in slate-blue greatcoat, white medical pouch and white shoulder cross on steel armor, gas mask, carrying a medical satchel and slung lasgun |
| imp-dkk-sap | 25mm dark muddy trench earth round miniature base | grimdark trench demolition sapper in slate-blue greatcoat, heavy chest plate, steel helmet and gas mask, carrying a wired detonator plunger box and explosive mine pack |
| imp-dkk-snp | 25mm dark muddy trench earth round miniature base | grimdark trench sniper in slate-blue greatcoat, hooded cloak over steel helmet and gas mask, kneeling compactly on the round base while aiming a long-barrel scoped sniper las-rifle |
| imp-dkk-spt | 25mm dark muddy trench earth round miniature base | grimdark trench artillery spotter in slate-blue greatcoat, steel helmet and gas mask, holding brass trench binoculars to his eyes with lasgun slung and ammo crates at feet |
| imp-dkk-trp | 25mm dark muddy trench earth round miniature base | grimdark trench line infantry trooper in slate-blue greatcoat, steel helmet and gas mask, advancing forward holding a long lasgun with fixed bayonet |
| imp-dkk-vet | 25mm dark muddy trench earth round miniature base | grimdark battle-hardened trench veteran in slate-blue greatcoat, steel helmet and gas mask, displaying a metallic steel cybernetic bionic right arm holding his bayonet lasgun |
| imp-dkk-vox | 25mm dark muddy trench earth round miniature base | grimdark trench radio vox-operator in slate-blue greatcoat, steel helmet and gas mask, wearing a bulky iron-and-brass radio backpack with tall whip antenna and holding radio handset |
| imp-dkk-zlt | 25mm dark muddy trench earth round miniature base | grimdark trench zealot trooper in slate-blue greatcoat, steel helmet and gas mask, holding an ornate brass gothic reliquary banner-icon aloft in one hand and lasgun in the other |

注：脚本里镜头角写的是 45°（~42–48°），而当前 2.5D 沙盘默认是 58°（正上方算 32°）；补图时建议改成 ~58°，见 `tools/README.md` 的「角度备注」。
