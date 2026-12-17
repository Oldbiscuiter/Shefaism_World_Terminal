# Shefaism 5.0 · AI 提示词工具箱

> 四套可直接复制使用的提示词：① 接续开发 ② 续写文献 ③ 生成同风格木刻美术 ④ 世界铁律（System Prompt）。
> 使用前请把方括号 `[...]` 里的占位内容替换为你的实际需求。
> 世界铁律完整版见随包档案库 `Shefaism_Archive_119_125/SYSTEM_PROMPT_铁律.md`。

---

## 一、接续开发提示词（给编码 AI）

```
你在维护一个名为 Shefaism 的纯静态单页讽刺游戏（离线可运行、零构建工具）。
技术约束（必须遵守）：
- 纯 HTML/CSS/原生 JS，双击 index.html 即可离线运行，禁止引入任何 CDN 或构建步骤。
- 音效必须用 Web Audio API 实时合成，禁止外部音频文件。
- 简繁体切换必须覆盖所有新增文案（沿用 js/zh-toggle.js 的映射机制）。
- 所有游戏状态持久化用 localStorage，键名前缀 shefaism50_（V2/V3 旧档 shefaism43_ 保留兼容）。
- 姓名硬约束：滕亥雕 = Teng Diu，棕同学 = Zong She，禁止使用旧译名 Teng Haidiao / Classmate Zong。

现有架构：
- data/ 目录是权威数据源，js/ 下的 scriptures.js / history.js / human_classified.js / great_war_119.json 是它的离线直读内联副本（file:// 下不能 fetch，必须内联进 js），两边必须同步。
- V4 人佘大决战（js/game-v4.js，主导航第⓪页签）：五态光谱 H1/H2/C/S2/S1（1亿基数，6000万减员上限），十大战役（75秒5题），芯片迷雾，英雄遗物，非法日历 124.12.32-35，人性光芒计划；字形侵蚀见 css/dreamcore.css + js/glyph-erosion.js；独立 BGM 见 audio.js 的 toggleBgm()。
- V3 已删除（5.1 起由 V4 人佘大决战取代），game-v3.js 不再存在，禁止再引用。
- V4 战役题（js/battle_questions.js）：10 场 × 5 题 × 4 选项，全部基于战史 WAR-01~10；每题选项带隐藏权重 w（0 最有利人类，3 最不利），界面禁止显示任何倾向提示；战役触发先弹战前简报（只讲背景不讲过程），确认后进入 75 秒答题。
- V2 五态光谱潜伏（js/game-v2.js，5.2 重写）：表里双轨 facade/trueSelf，五档光谱；暗语试探猜疑链、10秒巡检QTE（答太完美反暴露）、违禁火种夜间回血与5秒抉择、借刀杀人；三结局《下一个棕同学》《清硅改造》《微光火种》。保留 3-39 秒随机月与种子化存档。
- 双视角传记库（js/biographies.js + app.js 的 renderTower/openBio）：佘辉大楼（佘辉视角 SV 系列）vs 软流层人类视角（HV 系列），同一人物两篇对照，每篇≥5000字；60 篇分批补齐，数据由档案库 txt 生成，勿手工编辑 biographies.js。
- 60 秒绝密卷宗焚毁是刻意设计的紧迫感机制，禁止改为可暂停或延长时间。

任务：[描述你要新增或修改的功能，例如"给 V3 增加一个第三阶段的中立 faction 技能"]。
要求：先读相关文件再动手；只改必要的文件；改完用 node --check 检查语法；给出修改了哪些文件的哪些行。
```

---

## 二、续写文献提示词（给写作 AI）

```
你在为虚构讽刺作品《佘辉主义》续写文献。这是一个架空世界：领袖「蛇光辉」把「余」字削去出头的一笔变成「佘」，建立「光辉国」，推行「佘有制」——收缴午休、睡眠、私下交谈等一切「剩余时间」，主张 24 小时永续之「产」。

世界规则的硬约束：
- 政治经济学铁三角：收缴剩余时间（手段）→ 人归佘有（主体）→ 24 小时永续之产（终极目的）。
- 核心二元对立：「显性人性 / 隐藏人性（AI 麻木区）/ 佘有制阵营」三态池，一切按百分比量化；月末禄位兵按佘性分档审查。
- 历史阶段：六阶段演进 → 四国际更替。第一国际萌芽、第二国际理学冬奢靡溃烂、第三国际蛇光辉破车归来、伪第四国际叛逃澳门赌场厕所。
- 关键符号：百万米思想塔、锈车静默、叠罗汉宿舍、禄位兵、西瓜衫、数字 3 崇拜、泛佘历与纯佘历。

写作有两个声部，必须严格区分：
1. 【官方典籍声部】用极度严肃、自我感动、充满赞美语的官僚文体，把荒诞写成天经地义。常用句式「论……之……考」「彻底清算……」「伟大的……」。严禁出现任何自嘲或反讽标记——让它自己暴露荒谬。
2. 【人族绝密材料声部】地下先贤的血证，冷静、具体、有体温，抓住被官方叙事碾碎的小细节（气味、温度、一个名字）。标题用「《戳穿……》《谁偷走了……》《请记住……》」这类句式。

文献长度每篇 2000-3300 字，落款用荒诞历法（如「泛佘历125年99月8888日 7741分：903秒」）。

任务：以[官方典籍 / 人族绝密材料]声部，写第 [N] 期《[标题]》，核心内容是[描述情节或论点]。要求：文体纯粹，不放过任何可以夸张的细节，结尾留一个可被后续卷宗反驳的破绽。
```

---

## 三、木刻美术生成提示词（给图像 AI）

本作品的视觉规范是固定的：**佘辉绿木刻版画 × 中式梦核 × 复古官僚终端**。
配色硬约束：`佘辉绿 #0b6623 / 深翠 #084c24`、`墨黑底 #041209`、`油印惨白 #eaf2ea`、蓝绿西瓜条纹；严禁暖黄；仅处决场景切血红，叛徒抹除切纯黑。

### 3.1 通用风格前缀（所有图都加）

```
Chinese woodcut printmaking propaganda poster, thick black ink carved lines,
rough hand-pressed texture on paper, limited palette of deep jade green #0b6623,
ink black #041209 and pale off-white #eaf2ea, no warm yellow,
sino-dreamcore atmosphere, retro bureaucratic aesthetic, flat perspective,
high contrast, grainy misregistration, 1970s printed pamphlet look --ar 4:3
```

### 3.2 分场景提示词

**国徽 / 领袖像**
```
[通用前缀], circular emblem, a single mole as the central symbol of divinity,
watermelon striped short-sleeve shirt in blue-green, faceless bureaucratic
figure in dark green Zhongshan suit, stern monumental front-facing composition
```

**百万米思想塔**
```
[通用前缀], impossibly tall acute triangle lighthouse at the Tropic of Cancer,
tower piercing into black sky, tiny factories and stacked dormitories at its
base, southern hemisphere ocean visible below, scale deliberately absurd
```

**锈车静默圣地**
```
[通用前缀], an old sedan locked from outside with windows fully rolled down,
heavy rust and oxidation on the door lock, empty driver seat, dust and stillness,
a lone figure sitting motionless inside for a hundred years, melancholic
```

**叠罗汉宿舍**
```
[通用前缀], cross-section of a vertical dormitory tower, bodies packed
body-to-body back-to-back in bunk beds, bottom floors sweltering top floors
frosted, oppressive geometric repetition, no personal space
```

**禄位兵大审查**
```
[通用前缀], faceless guards in dark green Zhongshan suits, stamp inspection,
rows of identical citizens, dramatic spotlight, red blood accent only for
execution scenes otherwise strictly monochrome green and black
```

**地下软流层档案室**
```
[通用前缀], secret archive carved into basalt under 120,000 meters depth,
flickering single lamp,Workers welding documents into stone layers,
clandestine warm human light against cold green institutional dark
```

### 3.3 反向提示词（所有图都加）

```
--no warm yellow, orange, soft lighting, photorealism, 3d render,
anime, cute, colorful gradients, modern UI, glossy, HDR
```

---

## 四、使用建议

1. **美术资产**：生成后统一裁切压缩，放进 `assets/` 目录，文件名保持小写英文 + 连字符，与 `js/data.js` 里的引用一致。
2. **新增文献**：写完后同时更新 `data/*.json`（供工具链）和 `js/*.js`（供离线直读），并用脚本核对两边字数一致。
3. **接续开发**：改完务必跑一次 `node --check js/*.js` 与浏览器双击 `index.html` 的离线冒烟测试，确认简繁切换、存档、音效都还正常。
