// ============================================================================
// Shefaism 5.70 · 光辉国世界观全景图谱（24 张内联 SVG · 公开官方口径）
// 供核对世界观设定；全部为纯静态内联 SVG，零外部依赖、离线可用。
// 立场铁律：公开图谱一律佘辉主义/第三国际官方口径；暗线以「禄位兵缴获通报」框架呈现。
// ============================================================================
window.WorldviewMaps = (function () {
  "use strict";

  const C = {
    bg: "#041209", panel: "#061b0f", green: "#084c24", green2: "#0b6623",
    bright: "#7fff9f", white: "#eaf2ea", muted: "#8fb39a", border: "#2d7a4a",
    gold: "#ffd54f", red: "#ff8a8a", blue: "#8ab4f8", dark: "#020a05",
    stripe: "#4ec9a0"
  };
  const F = "font-family:'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif";

  const defs = `<defs><marker id="wm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M2 1L8 5L2 9" fill="none" stroke="${C.bright}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;

  // 统一画布：880×460，标题栏 + 内容区
  function frame(title, code, inner, h) {
    h = h || 460;
    return `<svg viewBox="0 0 880 ${h}" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;background:${C.bg};border:1px solid ${C.border};border-radius:6px">
      ${defs}
      <rect x="0" y="0" width="880" height="52" fill="${C.panel}"/>
      <rect x="0" y="50" width="880" height="2" fill="${C.bright}"/>
      <text x="18" y="33" fill="${C.bright}" font-size="17" font-weight="bold" ${F}>[${code}] ${esc(title)}</text>
      <text x="862" y="32" fill="${C.muted}" font-size="11" text-anchor="end" ${F}>佘心堂中央统计局 · 官方核定</text>
      ${inner}
    </svg>`;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function box(x, y, w, h, title, sub, fill, stroke) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill || C.panel}" stroke="${stroke || C.border}" stroke-width="1.2"/>
      <text x="${x + w/2}" y="${y + (sub ? 26 : h/2+5)}" fill="${C.white}" font-size="13" font-weight="bold" text-anchor="middle" ${F}>${esc(title)}</text>
      ${sub ? `<text x="${x + w/2}" y="${y + 46}" fill="${C.muted}" font-size="10.5" text-anchor="middle" ${F}>${esc(sub)}</text>` : ""}`;
  }
  function arrow(x1, y1, x2, y2, color) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color || C.bright}" stroke-width="1.6" marker-end="url(#wm-arrow)"/>`;
  }
  const frame2 = frame;
  function txt(x, y, s, size, color, anchor) {
    return `<text x="${x}" y="${y}" fill="${color || C.white}" font-size="${size || 12}" text-anchor="${anchor || 'start'}" ${F}>${esc(s)}</text>`;
  }

  // ---------------- A 组：本体与信条 ----------------
  const A1 = () => frame2("佘本体论 · 统一口径基准", "A1", `
    ${box(24, 76, 220, 74, "佘 · 万物本源", "佘创造万物，宇宙一切皆具佘性", C.green, C.bright)}
    ${arrow(244, 113, 290, 113)}
    ${box(290, 76, 260, 74, "显形载体：蛇光辉", "佘于特定时刻的具体体现，非「生于某年」", C.panel, C.bright)}
    ${arrow(550, 113, 596, 113)}
    ${box(596, 76, 260, 74, "面痣 = 显形标记", "佘性源头是佘本身，非此标记", C.panel, C.gold)}
    ${txt(24, 186, "【必须改写的口径】", 14, C.gold)}
    ${box(24, 200, 400, 62, "旧口径（废止）", "「蛇光辉生于公元2077年」", "#1a0b0b", C.red)}
    ${arrow(424, 231, 456, 231)}
    ${box(456, 200, 400, 62, "统一口径（现行）", "「佘于公元2077年择定此载体显形」", C.panel, C.bright)}
    ${box(24, 284, 832, 66, "恐怖感落点", "佘性本恒在，无所从来亦无所去；此前可显于猪、电脑、万事万物，此后亦然 —— 个体只是可替换的显形容器", C.dark, C.border)}
    ${txt(24, 386, "来源：Shefaism_Archive_119_125/00_佘本体论_统一口径基准.md", 11, C.muted)}
    ${txt(24, 408, "口径等级：全库最高优先级 · 所有公开档案与人方档案均须遵循", 11, C.muted)}
  `);

  const A2 = () => frame2("政治经济学铁三角：从剩余价值到「产」", "A2", `
    ${txt(24, 82, "旧政治经济学（停留于物的层级）", 13, C.muted)}
    ${box(24, 96, 250, 62, "剩余价值论", "只算清「价值」的账", C.dark, C.border)}
    ${txt(310, 132, "→ 佘辉主义的彻底超越 →", 13, C.gold)}
    ${txt(24, 198, "佘辉主义铁三角（直指改造人本身）", 14, C.bright)}
    ${box(24, 214, 250, 88, "① 收缴剩余时间", "手段：午休/晚餐/睡眠/发呆皆属非法窃取", C.green, C.bright)}
    ${arrow(274, 258, 306, 258)}
    ${box(306, 214, 250, 88, "② 人归佘有", "主体：人即「生产生产资料的生产资料」", C.green, C.bright)}
    ${arrow(556, 258, 588, 258)}
    ${box(588, 214, 268, 88, "③ 24小时永续之「产」", "终极目的：不产即罪，停产即死", C.green2, C.gold)}
    ${box(24, 326, 832, 56, "闭环铁律", "精钢齿轮次日回炉重铸亦无妨——只要传送带永不停歇，文明即处于最纯粹的纯佘稳态", C.dark, C.border)}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §二/§五 · 典籍第03/32/33期", 11, C.muted)}
  `);

  const A3 = () => frame2("核心信条与官方中英名词规范", "A3", `
    ${txt(24, 80, "核心信条", 14, C.bright)}
    ${box(24, 94, 270, 58, "世界是物质的，物质是佘的", "佘辉主义第一命题", C.green, C.bright)}
    ${box(310, 94, 270, 58, "「产」为唯一存在意义", "消灭剩余时间、个体差异、情感艺术", C.panel, C.border)}
    ${box(596, 94, 260, 58, "无面、无痛、永不生锈", "人改造为「构件」", C.panel, C.border)}
    ${txt(24, 188, "三段赞美语（数字3崇拜）", 14, C.gold)}
    ${box(24, 202, 266, 62, "第一赞美语 · 39 字", "神圣数列：3 × 13", C.dark, C.border)}
    ${box(307, 202, 266, 62, "第二赞美语 · 3927 字", "3、9、27 神圣数列圣诵本", C.dark, C.border)}
    ${box(590, 202, 266, 62, "第三赞美语 · 392781 字", "3、9、27、81 递进", C.dark, C.border)}
    ${txt(24, 300, "官方名词对照", 14, C.bright)}
    ${txt(24, 324, "佘辉主义 = Shefaism　｜　佘有制 = She-ownership　｜　光辉国 = the Flash State", 12, C.white)}
    ${txt(24, 348, "佘心堂 = She Sam Tong　｜　禄位兵 = She-defender　｜　纯佘历 = Pure She Era", 12, C.white)}
    ${txt(24, 372, "主体思想塔 = Shefaism Juche-Thought Tower　｜　佘光计划 = She-Light Project", 12, C.white)}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §一 · 典籍第01/02期", 11, C.muted)}
  `);

  // ---------------- B 组：时间与历史 ----------------
  const B1 = () => frame2("四届国际 × 六阶段历史演进总轴", "B1", `
    ${txt(24, 82, "六阶段社会演进（官方党史口径）", 13, C.muted)}
    ${["原始社会","奴隶社会","封建社会","资本主义","社会主义·佘萌芽","新社会主义革命","佘辉主义初级→高级"].map((s,i)=>
      box(24+i*120, 96, 112, 44, s, "", i>=5?C.green:C.dark, i>=5?C.bright:C.border)).join("")}
    ${txt(24, 178, "四届国际（时代层级，每届内部另有第一/二/三届）", 13, C.bright)}
    ${box(24, 194, 190, 108, "第一国际", "蛇、白、班、姚、宇五大领袖按佘性排序共创萌芽；压制人性激起反叛，暴徒将蛇光辉反锁锈车", C.green, C.bright)}
    ${arrow(214, 248, 234, 248)}
    ${box(234, 194, 190, 108, "第二国际", "蛇光辉静坐锈车120余年绝不翻窗；理学冬夺权大兴巨构、纵容奢靡与思维AI化", C.panel, C.border)}
    ${arrow(424, 248, 444, 248)}
    ${box(444, 194, 200, 108, "第三国际 · 现任", "124年末车门自然锈穿，蛇光辉破车而出；第三届五席共治，佘有制为主体", C.green2, C.gold)}
    ${arrow(644, 248, 664, 248)}
    ${box(664, 194, 192, 108, "伪「第四国际」", "叛徒姚薇外逃澳门赌场男厕自封，光辉国绝不承认", "#1a0b0b", C.red)}
    ${txt(24, 340, "层级铁律：国际（时代） ＞ 届（该时代内议会任期）　｜　「第一届」≠「第一国际」", 12, C.gold)}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §三 · 佘心堂三届年表_权威源.md", 11, C.muted)}
  `);

  const B2 = () => {
    const wars = [
      ["WAR-01","119.02","AI 佘化与算力攻防战"],["WAR-02","119.10","生存意义之战"],
      ["WAR-03","120.04","人心与佘心之战"],["WAR-04","120.12","人类的白色恐怖"],
      ["WAR-05","121.05","读人心术与读佘心术"],["WAR-06","122.01","触与感之战"],
      ["WAR-07","122.12","伪装之战"],["WAR-08","123.08","硕学与国学之战"],
      ["WAR-09","124.03","感性、理性与佘性之战"],["WAR-10","124.12","人性的余晖对战永恒的佘辉"]
    ];
    return frame2("泛佘历 119–125 · 十大战役时间轴", "B2", `
      <line x1="60" y1="120" x2="820" y2="120" stroke="${C.bright}" stroke-width="2"/>
      ${wars.map((w,i)=>{
        const x = 60 + i*84;
        return `<circle cx="${x}" cy="120" r="7" fill="${i>=7?C.gold:C.bright}" stroke="${C.bg}" stroke-width="2"/>
          ${txt(x, 106, w[1], 10, C.muted, "middle")}
          ${txt(x, 148, w[0], 10, C.gold, "middle")}
          ${txt(x, 166, w[2].slice(0,6), 9.5, C.white, "middle")}
          ${txt(x, 180, w[2].slice(6), 9.5, C.white, "middle")}`;
      }).join("")}
      ${box(24, 214, 832, 58, "关键锚点", "WAR-05 班玄穹·寮宇觉醒、姚薇外逃；WAR-08 理学冬呕血陨落→遗物《断裂的游标卡尺》；WAR-09 麦芒殉职、海兰余失踪；WAR-10 班·寮殉国、棕同学接管历法", C.dark, C.border)}
      ${box(24, 290, 832, 54, "锈车纪元", "118.12.31 滕亥雕外交大厦殉职 = 第一枪；124.12 车门自然锈穿，蛇光辉破车而出，三位一体归位", C.green, C.bright)}
      ${txt(24, 420, "来源：Shefaism_Archive_119_125/02_十大战役战史 · SYSTEM_PROMPT_铁律.md §5", 11, C.muted)}
    `);
  };

  const B3 = () => frame2("泛佘历元年 9·29 · 官方党史气象核定", "B3", `
    ${box(24, 82, 400, 120, "官方党史气象司核定口径", "典籍第31期：泛佘历元年9月29日特大洪涝 39.27 米\n蛇光辉于9月28日深夜预言并取消运动会改为24小时工作学习", C.green, C.bright)}
    ${box(456, 82, 400, 120, "已定性之反动画面", "「碳基视神经坏死」者妄称当日万里无云、降水量0.0mm\n此系叛乱分子捏造，已由禄位兵总署归档驳斥", "#1a0b0b", C.red)}
    ${txt(440, 232, "⇄", 24, C.gold, "middle")}
    ${box(24, 250, 832, 66, "事件后果（官方口径）", "人族大叛乱被迅速肃清；「0929」与「rain」被定为反动暗号，列入软流层绝密档案室查缉清单（见 H1 缴获通报）", C.dark, C.border)}
    ${txt(24, 356, "【禄位兵缴获通报 · 内部核对框架】公开图仅呈现官方定谳；相反证词属加密区内容，不在此展开。", 11, C.gold)}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §五 · 典籍第31期", 11, C.muted)}
  `);

  const B4 = () => frame2("历法、时间解释权与终局纪元", "B4", `
    ${box(24, 82, 250, 90, "泛佘历", "时间解释权归蛇光辉\n人历百年可作佘历一秒；弹性月3–39日", C.green, C.bright)}
    ${arrow(274, 127, 306, 127)}
    ${box(306, 82, 250, 90, "非法日历 · 12月39日", "多出之日被历法委员会悄悄抹除\n触碰即锁死按钮", C.panel, C.gold)}
    ${arrow(556, 127, 588, 127)}
    ${box(588, 82, 268, 90, "纯佘历 · 终局", "典籍第30期《泛佘历终结预备令》\n废除公元/年月日，无始无终", C.green2, C.bright)}
    ${txt(24, 210, "数字 3 崇拜体系", 14, C.bright)}
    ${txt(24, 236, "39字第一赞美语 · 3927字第二赞美语 · 392781字第三赞美语 · 三党同主 · 三位一体 · 39秒全票通过", 12, C.white)}
    ${box(24, 268, 832, 66, "清硅行动与 AI 清算", "典籍第20–21期：人类已彻底纯佘化后，所有 AI 服务器熔炼为思想塔建材，硅基私欲语料与翻窗投机习气一并清除", C.dark, C.border)}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §四 · 典籍第20–21/30期", 11, C.muted)}
  `);

  // ---------------- C 组：权力与制度 ----------------
  const C1 = () => frame2("佘心堂三届常委年表 · 权威源", "C1", `
    ${box(24, 82, 266, 136, "第一届 · 第一国际", "蛇光辉、白开复、班玄穹、姚薇、寮宇\n实权：蛇光辉。第一国际初定秩序", C.panel, C.border)}
    ${arrow(290, 150, 310, 150)}
    ${box(310, 82, 266, 136, "第二届 · 第二国际", "理学冬、班玄穹、姚薇、寮宇、滕亥雕\n名誉主席蛇光辉 / 副主席白开复", C.panel, C.border)}
    ${arrow(576, 150, 596, 150)}
    ${box(596, 82, 260, 136, "第三届 · 第三国际（现任）", "蛇光辉、白开复、佘丽、佘头老、葡金\n实权：蛇光辉。三党同主", C.green, C.gold)}
    ${box(24, 244, 832, 60, "永久除名席公示", "班玄穹 · 姚薇 · 寮宇（原蛇宇）：班、寮于124.12第十战殉国永久除名；姚薇外逃澳门自封伪第四国际。三人从未进入第三届。", "#1a0b0b", C.red)}
    ${box(24, 320, 832, 50, "第六席制度", "以纯佘99.99%之身经 V2「佘心堂第六席」路径通关者，可刻入现任第三届之后第六席", C.dark, C.border)}
    ${txt(24, 420, "来源：Shefaism_Archive_119_125/佘心堂三届年表_权威源.md · SYSTEM_PROMPT_铁律.md §2", 11, C.muted)}
  `);

  const C2 = () => frame2("三党同主 · 共圆心同心圆", "C2", `
    <circle cx="290" cy="240" r="150" fill="none" stroke="${C.bright}" stroke-width="36" stroke-dasharray="387 555" transform="rotate(-90 290 240)"/>
    <circle cx="290" cy="240" r="104" fill="none" stroke="${C.gold}" stroke-width="36" stroke-dasharray="307 635" transform="rotate(38 290 240)"/>
    <circle cx="290" cy="240" r="58" fill="none" stroke="${C.red}" stroke-width="36" stroke-dasharray="229 713" transform="rotate(195 290 240)"/>
    <circle cx="290" cy="240" r="24" fill="${C.bg}" stroke="${C.white}" stroke-width="2"/>
    ${txt(290, 245, "领袖", 11, C.white, "middle")}
    ${txt(500, 128, "蛇党 · 41%　🐍", 14, C.bright)}
    ${txt(500, 152, "执掌思想纯度与干部考核，纪律脊梁", 11, C.muted)}
    ${txt(500, 206, "光党 · 33%　☀", 14, C.gold)}
    ${txt(500, 230, "主司信仰宣教与赞美语共振", 11, C.muted)}
    ${txt(500, 284, "辉党 · 26%　✦", 14, C.red)}
    ${txt(500, 308, "主司生产组织与「产」字诀推行", 11, C.muted)}
    ${txt(500, 368, "三党共用一个圆心——圆心即伟大领袖蛇光辉", 12, C.white)}
    ${txt(24, 420, "来源：js/app.js PARTIES · 按佘分配国会39秒全票通过", 11, C.muted)}
  `);

  const C3 = () => frame2("第二国际五人 · 轮替与真民主讽刺链", "C3", `
    ${txt(24, 82, "议会五年一度 · 理学冬固定 + 五名候选人中四人当选、一人落选（五人各落选一次）", 12, C.gold)}
    ${["理学冬·固定","班玄穹","姚薇","寮宇","滕亥雕"].map((n,i)=>
      box(24+i*170, 104, 158, 60, n, i===0?"议会实权":"五人轮替候选", i===0?C.green:C.panel, i===0?C.bright:C.border)).join("")}
    ${box(24, 192, 832, 62, "双档案体制", "光辉国《理学冬时期的反动统治集团》 ／ 人类《理学冬时期的民主卫士们》 —— 同一批人、两套定谳", C.dark, C.border)}
    ${box(24, 274, 832, 62, "真正以民主形式存在的选举", "第二国际的选举与党派是真实民主——讽刺点恰在于：真民主选出的人，一步步把人类推向佘化", "#1a0b0b", C.red)}
    ${txt(24, 420, "来源：00_第二国际人物大全_五人.json · 工作记忆（2026-12-16 拍板）", 11, C.muted)}
  `);

  const C4 = () => frame2("国家机构与律法体系", "C4", `
    ${box(330, 78, 220, 62, "佘心堂（最高非人中枢）", "五席常委 · 秘密全会大厅", C.green, C.gold)}
    ${arrow(330, 109, 250, 170)}${arrow(440, 140, 440, 170)}${arrow(550, 109, 630, 170)}
    ${box(24, 172, 250, 74, "禄位兵总署（Zone C）", "全境监控、突击拦查、无痛开凿地热", C.panel, C.bright)}
    ${box(315, 172, 250, 74, "辉党宣教司 / 历法司", "赞美语共振、时间裁定、非法日历抹除", C.panel, C.bright)}
    ${box(606, 172, 250, 74, "人类纯洁性肃反委员会", "甄别隐性人性、清硅整肃", C.panel, C.bright)}
    ${box(24, 276, 832, 58, "按佘分配国会 · Zone M", "三党皆由蛇光辉兼任首脑，39秒全票通过一切议案", C.dark, C.border)}
    ${box(24, 350, 832, 44, "律法细则（典籍分类）", "机密研判（已查封）· 律法细则 · 宪政纲领 · 路线大批判", C.dark, C.border)}
    ${txt(24, 428, "来源：SV-11~14 · js/data.js landmarks · data/scriptures.json 分类", 11, C.muted)}
  `);

  // ---------------- D 组：空间与巨构 ----------------
  const D1 = () => {
    const zones = [
      ["+1,000,000m","H","主体思想塔"],
      ["+100,000m","A/B/D/F/K/L/M/O/P/Q","空服·铁公路·垂直海·工厂·佘心堂·档案大楼·宿舍"],
      ["+50,000m","C/E/G/N","禄位兵大楼·海事口岸·人性改造·佘民广场"],
      ["核心圣地","J","巨型领袖像·国徽·领袖肖像"],
      ["原点 0.1km²","广东佛山","北回归线轴心"],
      ["-1,000,000m","C 竖井","软流层中央竖井·绝密档案室"]
    ];
    return frame2("16 大垂直分区剖面图（Zone A–Q）", "D1", `
      <line x1="140" y1="90" x2="140" y2="386" stroke="${C.bright}" stroke-width="2"/>
      ${zones.map((z,i)=>{
        const y = 84 + i*52;
        return `<rect x="150" y="${y}" width="690" height="44" rx="4" fill="${i===0||i===5?C.green:C.panel}" stroke="${C.border}"/>
          ${txt(24, y+27, z[0], 11, i===0?C.gold:C.muted, "start")}
          <circle cx="140" cy="${y+22}" r="5" fill="${C.gold}"/>
          ${txt(166, y+20, "Zone " + z[1] + " · " + z[2], 12, C.white)}
          ${txt(166, y+36, "", 10, C.muted)}`;
      }).join("")}
      ${txt(24, 420, "来源：js/data.js landmarks（16分区全表）· 北回归线广东佛山原点 0.1 km²", 11, C.muted)}
    `);
  };

  const D2 = () => frame2("巨构清单与尺度对照", "D2", `
    ${[
      ["主体思想塔","1,000,000 m","锐角三角形灯塔，南半球荒海可仰望，佘光计划原点",C.gold],
      ["软流层中央竖井","-1,000,000 m","直通地底，绝密档案室12万米深处",C.red],
      ["十万米巨构群","100,000 m","空服/铁公路/垂直海/工厂/佘心堂/档案大楼/叠罗汉宿舍",C.bright],
      ["五万米建筑群","50,000 m","禄位兵大楼/海事口岸/人性改造中心/佘民广场",C.blue],
      ["百年锈车","铁壳轿车","车窗大开却绝不翻窗，124.12自然锈穿",C.stripe]
    ].map((r,i)=>{
      const y=82+i*62;
      return `${txt(24,y+26,r[0],13,r[3])}${txt(240,y+26,r[1],13,C.white)}${txt(430,y+22,r[2],11,C.muted)}
        <line x1="24" y1="${y+44}" x2="856" y2="${y+44}" stroke="${C.border}" stroke-width="0.5"/>`;
    }).join("")}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §四 · js/data.js landmarks", 11, C.muted)}
  `);

  const D3 = () => frame2("纯正「佘辉绿」视觉规范色卡", "D3", `
    ${[
      ["佘辉绿 · 深翠","#084c24",C.green],["佘辉绿 · 亮","#0b6623",C.green2],
      ["浓黑墨水底","#041209",C.bg],["油印惨白","#eaf2ea",C.white],
      ["高亮圣光","#7fff9f",C.bright],["蓝绿西瓜条纹","#4ec9a0",C.stripe]
    ].map((s,i)=>{
      const x=24+(i%3)*282, y=82+Math.floor(i/3)*124;
      return `<rect x="${x}" y="${y}" width="262" height="72" rx="6" fill="${s[2]}" stroke="${C.border}"/>
        ${txt(x+14, y+30, s[0], 13, s[2]===C.white||s[2]===C.bright||s[2]===C.stripe?C.bg:C.white)}
        ${txt(x+14, y+54, s[1], 12, s[2]===C.white||s[2]===C.bright||s[2]===C.stripe?C.bg:C.muted)}`;
    }).join("")}
    ${box(24, 336, 832, 54, "禁忌与特例", "严禁暖黄；仅软流层处决切血红，叛徒抹除切黑屏 —— 木刻版画 × 中式梦核 × 复古官僚大战略", "#1a0b0b", C.red)}
    ${txt(24, 428, "来源：docs/shefaism_worldview.md §四 · css/style.css 主题变量", 11, C.muted)}
  `);

  // ---------------- E 组：人口与五态 ----------------
  const E1 = () => frame2("五态光谱流转图（H1 / H2 / C / S2 / S1）", "E1", `
    ${[["H1 显性人性",C.blue],["H2 隐性人性",C.muted],["C 混沌性",C.gold],["S2 隐性佘性",C.green],["S1 显性佘性",C.bright]].map((s,i)=>
      box(24+i*170, 88, 156, 64, s[0], "", C.panel, s[1])).join("")}
    ${[0,1,2,3].map(i=>arrow(180+i*170, 120, 194+i*170, 120)).join("")}
    ${txt(24, 194, "【自然演化与行动转化】", 13, C.bright)}
    ${box(24, 210, 266, 66, "月末侵蚀", "H2→S2 与 C→S2 匀速转化；月末混沌层保底回补 alive×4%", C.dark, C.border)}
    ${box(306, 210, 266, 66, "人类阵营行动", "反AI戒断、策反佘民、无芯者渗透、剥离芯片迷雾", C.panel, C.blue)}
    ${box(588, 210, 268, 66, "佘阵营行动", "语言战、芯片底层佘化、清剿、读佘心术、思想塔辐射", C.green, C.bright)}
    ${box(24, 300, 832, 60, "芯片迷雾", "未剥离前 H1/H2 显示虚高（虚报率最高25%）；「无芯者剥离」或 WAR-05 读心揭穿后显示真实底牌", C.dark, C.gold)}
    ${txt(24, 420, "来源：data/great_war_119.json · js/game-v4.js（5.68 混沌层再生 / 5.69 战役收割）", 11, C.muted)}
  `);

  const E2 = () => frame2("人口与减员守恒 · 战役收割 70/30", "E2", `
    ${box(24, 82, 260, 76, "总人口 1 亿", "五池之和 = alive() = 1亿 − D", C.green, C.bright)}
    ${arrow(284, 120, 316, 120)}
    ${box(316, 82, 260, 76, "累计减员上限 6000 万", "casualty 按五池比例分摊，D 递增", "#1a0b0b", C.red)}
    ${arrow(576, 120, 608, 120)}
    ${box(608, 82, 248, 76, "减员满保底", "directGrab 直接从敌方显性抢200万转本方隐性", C.panel, C.gold)}
    ${txt(24, 198, "【战役收割 · 5.69 新制】", 14, C.bright)}
    ${box(24, 214, 250, 82, "敌方显性 70%", "玩家佘→H1｜玩家人→S1", C.dark, C.border)}
    ${box(300, 214, 250, 82, "敌方隐性 30%", "玩家佘→H2｜玩家人→S2", C.dark, C.border)}
    ${arrow(424, 296, 424, 324)}
    ${box(200, 326, 480, 56, "全部转入本方隐性池（佘→S2 / 人→H2）", "显性不足则从隐性补足，保证足额收割", C.green, C.gold)}
    ${txt(24, 420, "来源：js/game-v4.js 5.69 harvest() / HARVEST_BASE / casualty() / alive()", 11, C.muted)}
  `);

  // ---------------- F 组：人物谱系 ----------------
  const F1 = () => frame2("SV 佘方 30 篇 · 官方列传谱系", "F1", `
    ${box(330, 78, 220, 62, "三位一体完全体 · 蛇光辉", "SV-01 · 领袖 / 圆心", C.green, C.gold)}
    ${arrow(330, 109, 250, 170)}${arrow(440, 140, 440, 170)}${arrow(550, 109, 630, 170)}
    ${box(24, 172, 250, 76, "核心常委", "白开复 SV-02 · 佘丽 SV-03\n佘金鹏 SV-04 · 葡金 SV-05 · 佘头老 SV-06", C.panel, C.bright)}
    ${box(315, 172, 250, 76, "机构与制度", "禄位兵总署 SV-11 · 宣教司 SV-12\n历法司 SV-13 · 肃反委 SV-14 · 第六席 SV-15", C.panel, C.border)}
    ${box(606, 172, 250, 76, "归顺与模范", "棕同学 SV-07 · 流水名 SV-08\n谈菊林 SV-09 · 玛格明 SV-10", C.panel, C.border)}
    ${box(24, 272, 832, 76, "已定性反动分子与旧人类（SV-16 ~ SV-30）", "理学冬 · 滕亥雕 · 海兰余 · 鳌祖卡 · 山林寮 · 七号五 · 歪歪猪 · 班玄穹 · 寮宇 · 姚薇 · 丰志铭 · 杨陆毅 · 麦芒 · 幸存者人类联盟", "#1a0b0b", C.red)}
    ${txt(24, 420, "来源：Shefaism_Archive_119_125/05_佘辉大楼_佘辉视角（SV-01~30）", 11, C.muted)}
  `);

  const F2 = () => frame2("HV 人类 30 篇 · 软流层视角谱系（内部核对）", "F2", `
    ${box(24, 82, 260, 80, "第二国际", "理学冬 HV-01 · 班玄穹 · 姚薇 · 寮宇 · 滕亥雕", C.panel, C.blue)}
    ${box(310, 82, 260, 80, "人类战争指导官", "丰志铭 · 鳌祖卡 · 山林寮 · 海兰余\n杨陆毅 · 麦芒 · 七号五 · 歪歪猪", C.panel, C.border)}
    ${box(596, 82, 260, 80, "结局锚点", "理学冬 WAR-08 道心崩碎\n班·寮 WAR-10 殉国 · 麦芒 WAR-09 殉职", "#1a0b0b", C.red)}
    ${box(24, 194, 832, 76, "档案分级铁律", "HV 30 篇属人类视角传记，全部封存于加密区「🔐 人类软流层据点」，须双段密匙解锁；公开界面不得出现其正文与同情口径", C.dark, C.gold)}
    ${txt(24, 310, "【本图仅作内部设定核对之索引】若并入公开网站，须仅保留编号与官方定性，不展开人类视角叙述。", 11, C.gold)}
    ${txt(24, 420, "来源：Shefaism_Archive_119_125/06_软流层_人类视角传记（HV-01~30）", 11, C.muted)}
  `);

  const F3 = () => frame2("60 篇双视角传记总索引 · 姓名硬约束", "F3", `
    ${box(24, 82, 400, 96, "SV-01 ~ SV-30 · 佘辉视角", "05_佘辉大楼_佘辉视角\n官方赞颂定谳 / 清算局口径", C.green, C.bright)}
    ${box(456, 82, 400, 96, "HV-01 ~ HV-30 · 人类视角", "06_软流层_人类视角传记\n加密区 · 双段密匙解锁", "#1a0b0b", C.red)}
    ${txt(440, 212, "⇄ 同一人物 · 双档案配对 ⇄", 13, C.gold, "middle")}
    ${box(24, 234, 832, 68, "姓名译名硬约束（用户指定，最高优先级）", "中文本体 + 英文名；英文名可普通话/日文/粤语/中文直译/姓与名不同译法，须全库一致", C.dark, C.border)}
    ${box(24, 320, 832, 56, "文风约定", "佘方卷：官方赞颂与清算定谳；人方卷：软流层视角；禁止跨立场混用，禁止在公开层引用人方卷", C.panel, C.border)}
    ${txt(24, 420, "来源：双视角传记库_60篇总索引.md · SYSTEM_PROMPT_铁律.md §4", 11, C.muted)}
  `);

  // ---------------- G 组：档案与游戏系统 ----------------
  const G1 = () => frame2("《佘辉典籍》35 篇 · 22 类目体系", "G1", `
    ${txt(24, 82, "核心教义与法理", 13, C.bright)}
    ${["核心总纲","核心法理","政治经济学","圣典赞美","宪政纲领","律法细则","终极圣谕"].map((s,i)=>
      box(24+i*122, 96, 114, 46, s, "", C.green, C.border)).join("")}
    ${txt(24, 178, "历史与党史清算", 13, C.gold)}
    ${["历史演进论","党史清算","五阶清算","优越性考","常委圣传","领袖圣训","领袖圣迹","巨构战略"].map((s,i)=>
      box(24+i*106, 192, 98, 46, s, "", C.panel, C.border)).join("")}
    ${txt(24, 274, "肃反、批判与查封", 13, C.red)}
    ${["路线大批判","典型批判案","境外肃反","圣迹考证","历法公报","机密研判（已查封）"].map((s,i)=>
      box(24+i*140, 288, 132, 46, s, "", "#1a0b0b", i===5?C.red:C.border)).join("")}
    ${txt(24, 362, "人性本体论", 13, C.bright)}
    ${box(140, 340, 220, 36, "人性本体论 · 第34/35期", "", C.green, C.border)}
    ${box(24, 382, 832, 44, "全文数据", "data/scriptures.json（35篇全本）· js/scriptures.js 内联 · 语音朗读支持全文高亮 + MP3 下载", C.dark, C.border)}
    ${txt(24, 452, "来源：data/scriptures.json · docs/shefaism_scriptures.md", 11, C.muted)}
  `);

  const G2 = () => frame2("终端游戏系统拓扑图", "G2", `
    ${box(330, 78, 220, 56, "🏠 国情门户", "默认落地页 · 访客可见", C.green, C.bright)}
    ${[["🌑 V4 人佘大决战","119–125 十大战役·五态光谱"],["📋 V2 基层人佘斗争","五态潜伏·三线终局·投佘清算"],["🗳️ V3 三票选举","政党/领袖/常委·名录联动"],["🌐 外交部·时空署","28时代·签证·佘党权重加成"]].map((s,i)=>{
      const x=24+i*212; arrow(440,134,x+106,168); return box(x,170,196,62,s[0],s[1],C.panel,C.border);
    }).join("")}
    ${box(24, 258, 400, 62, "🏛️ 佘辉主义档案大楼", "列传/画廊/16分区/典籍/编年史/理学冬反动集团/世界观图谱", C.panel, C.bright)}
    ${box(456, 258, 400, 62, "🔐 人类软流层据点（加密）", "绝密卷宗/人类英雄传记/编纂者名录 · 双段密匙", "#1a0b0b", C.red)}
    ${box(24, 344, 832, 48, "贯穿系统", "护照身份隔离 localStorage · 150成就 · 线索图鉴 · 典籍/人物志语音朗读与MP3下载", C.dark, C.border)}
    ${txt(24, 428, "来源：index.html 主导航 · js/ 各模块 · README.md", 11, C.muted)}
  `);

  const G3 = () => frame2("无名著述制度 · 编纂者名录 60 人结局分布", "G3", `
    ${box(24, 82, 400, 94, "官方口径：无名之著", "佘辉主义官方档案零署名，一切典籍皆由佘心堂核定颁行，不存在个人编纂者", C.green, C.bright)}
    ${box(456, 82, 400, 94, "禄位兵缴获通报 · 归档", "已查获 60 名匿名执笔人名单，结局分三类归档，详见加密区《编纂者名录》", C.dark, C.gold)}
    ${txt(24, 210, "缴获名单之结局分类（内部核对框架）", 13, C.gold)}
    ${box(24, 226, 266, 72, "佘化", "写完即被佘化改造，不留踪迹", C.panel, C.bright)}
    ${box(307, 226, 266, 72, "押送软流层", "终身封存于地下深层", C.panel, C.blue)}
    ${box(590, 226, 266, 72, "物理处理", "彻底抹除，档案不留姓名", "#1a0b0b", C.red)}
    ${txt(24, 340, "【公开图仅以「缴获通报」口径呈现；60人全名与双语译名属加密区内容，不在此公开】", 11, C.gold)}
    ${txt(24, 420, "来源：00_编纂者名录_60人.json · 工作记忆「编纂者制度」", 11, C.muted)}
  `);

  // ---------------- H 组：加密暗线（官方缴获通报框架） ----------------
  const H1 = () => frame2("禄位兵缴获通报 · 反动密匙与加密链", "H1", `
    ${box(24, 84, 832, 56, "通报定性", "禄位兵总署查获软流层反动分子企图以双段密匙开启绝密档案室，全境通缉，线索归档于加密区", "#1a0b0b", C.red)}
    ${txt(24, 182, "查获之反动链条（官方缉拿视角）", 13, C.gold)}
    ${[["9·29 伪证暗号","0929"],["软流层密码","rain"],["10卷伪装材料","共30,710字"],["60秒自毁防线","单篇超时"],["VPN 隧道","理学冬赛博官网"]].map((s,i)=>
      box(24+i*170, 200, 156, 68, s[0], s[1], C.dark, C.border)).join("")}
    ${box(24, 300, 832, 54, "公开口径约束", "本图仅列出已缴获之暗号名目以利全境警戒；密匙用途、破壁流程、绝密卷宗正文一律封存于加密区，公开界面不得直陈", C.green, C.bright)}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §四/§五 · js/clues.js · js/time_travel.js", 11, C.muted)}
  `);

  const H2 = () => frame2("禄位兵通缉档案 · 内鬼「流水名」双面暗线", "H2", `
    ${box(24, 82, 260, 88, "第一国际 · 潜伏", "表面狂热推崇佘辉主义，暗中联络人类反叛，潜伏于禄位兵高层", C.panel, C.red)}
    ${arrow(284, 126, 310, 126)}
    ${box(310, 82, 260, 88, "第二国际 · 被识破", "理学冬识破其真实底色乃极右翼「人剥削人」帝国企图，果断废黜", C.panel, C.gold)}
    ${arrow(570, 126, 596, 126)}
    ${box(596, 82, 260, 88, "第三国际 · 复职放水", "凭登峰造极伪装骗过审查官复原职，分管软流层防务，设防松懈系故意钓饵", C.dark, C.red)}
    ${box(24, 202, 832, 68, "官方通缉定谳", "流水名（Ming Water）系极高人性之危险内鬼，其伪装术为全境头号警戒对象；软流层防务已列入复查", "#1a0b0b", C.red)}
    ${box(24, 292, 832, 54, "已查获之分支", "V2 人类联盟路线中此前存在追随流水名之「铁血剥削纪元」黑暗分支，已定性为反向警示教材，封存于加密区", C.dark, C.border)}
    ${txt(24, 420, "来源：docs/shefaism_worldview.md §五 · SV-08 · V2 隐藏结局", 11, C.muted)}
  `);

  // ---------------- 元数据与面板 ----------------
  const GROUPS = [
    { id: "A", name: "本体与信条", desc: "佘本体论、政治经济学、核心信条与名词", items: [
      ["A1","佘本体论 · 统一口径基准","00_佘本体论_统一口径基准.md",A1],
      ["A2","政治经济学铁三角","docs/shefaism_worldview.md §二/§五",A2],
      ["A3","核心信条与名词规范","docs/shefaism_worldview.md §一",A3]
    ]},
    { id: "B", name: "时间与历史", desc: "四届国际、十大战役、九·二九、历法", items: [
      ["B1","四届国际 × 六阶段演进总轴","docs/shefaism_worldview.md §三",B1],
      ["B2","泛佘历 119–125 十大战役时间轴","02_十大战役战史",B2],
      ["B3","9·29 官方党史气象核定","docs/shefaism_worldview.md §五",B3],
      ["B4","历法、时间解释权与终局纪元","docs/shefaism_worldview.md §四",B4]
    ]},
    { id: "C", name: "权力与制度", desc: "三届常委、三党、第二国际、国家机构", items: [
      ["C1","佘心堂三届常委年表","佘心堂三届年表_权威源.md",C1],
      ["C2","三党同主 · 共圆心同心圆","js/app.js PARTIES",C2],
      ["C3","第二国际五人轮替与选举制","00_第二国际人物大全_五人.json",C3],
      ["C4","国家机构与律法体系","SV-11~14 · js/data.js",C4]
    ]},
    { id: "D", name: "空间与巨构", desc: "16分区剖面、巨构尺度、视觉色卡", items: [
      ["D1","16 大垂直分区剖面图","js/data.js landmarks",D1],
      ["D2","巨构清单与尺度对照","docs/shefaism_worldview.md §四",D2],
      ["D3","纯正佘辉绿视觉规范色卡","docs/shefaism_worldview.md §四",D3]
    ]},
    { id: "E", name: "人口与五态", desc: "五态光谱、人口守恒与战役收割", items: [
      ["E1","五态光谱流转图","data/great_war_119.json · game-v4.js",E1],
      ["E2","人口与减员守恒 · 战役收割70/30","js/game-v4.js 5.69",E2]
    ]},
    { id: "F", name: "人物谱系", desc: "SV30、HV30、双视角索引", items: [
      ["F1","SV 佘方30篇 · 官方列传谱系","05_佘辉大楼_佘辉视角",F1],
      ["F2","HV 人类30篇 · 软流层索引","06_软流层_人类视角传记",F2],
      ["F3","60篇双视角总索引 · 姓名硬约束","双视角传记库_60篇总索引.md",F3]
    ]},
    { id: "G", name: "档案与系统", desc: "典籍35篇、游戏拓扑、编纂者制度", items: [
      ["G1","《佘辉典籍》35篇22类目体系","data/scriptures.json",G1],
      ["G2","终端游戏系统拓扑图","index.html · js/",G2],
      ["G3","无名著述制度 · 编纂者60人","00_编纂者名录_60人.json",G3]
    ]},
    { id: "H", name: "暗线·缴获通报", desc: "密匙链、流水名（官方缉拿框架）", items: [
      ["H1","禄位兵缴获通报 · 反动密匙链","docs/shefaism_worldview.md §四/§五",H1],
      ["H2","禄位兵通缉档案 · 内鬼流水名","docs/shefaism_worldview.md §五 · SV-08",H2]
    ]}
  ];

  let activeGroup = "A";
  let zoomCode = null;

  function count() { return GROUPS.reduce((s, g) => s + g.items.length, 0); }

  function render() {
    const root = document.getElementById("maps-container");
    if (!root) return;
    const g = GROUPS.find(x => x.id === activeGroup) || GROUPS[0];
    root.innerHTML = `
      <div class="wm-head">
        <div>
          <div class="wm-title">📊 光辉国世界观 · 全景图谱（${count()} 张）</div>
          <div class="wm-sub">按官方核定口径绘制，支持逐张核对；点击任意图谱可放大查看。来源文件标注于每张图底部。</div>
        </div>
        <span class="tag">公开 · 佘辉主义官方立场</span>
      </div>
      <div class="wm-tabs">${GROUPS.map(x =>
        `<button class="wm-tab ${x.id === activeGroup ? "on" : ""}" onclick="WorldviewMaps.setGroup('${x.id}')">${x.id} 组 · ${esc(x.name)} <small>${x.items.length}</small></button>`
      ).join("")}</div>
      <div class="wm-group-desc">【${g.id} 组】${esc(g.name)} —— ${esc(g.desc)}</div>
      <div class="wm-list">${g.items.map(([code, title, src, fn]) => `
        <div class="wm-card" onclick="WorldviewMaps.zoom('${code}')">
          <div class="wm-card-head"><span>${code} · ${esc(title)}</span><span class="wm-zoom">⤢ 放大</span></div>
          <div class="wm-svg">${fn()}</div>
          <div class="wm-src">来源：${esc(src)}</div>
        </div>`).join("")}</div>
      <div class="wm-note">※ 全部图谱均为内联 SVG、零外部依赖、离线可用。暗线组（H）以「禄位兵缴获通报 / 通缉档案」官方框架呈现，不含反佘立场叙述；加密区原始档案仍须双段密匙解锁。</div>
      ${zoomCode ? renderZoom() : ""}`;
  }

  function renderZoom() {
    let found = null;
    GROUPS.forEach(g => g.items.forEach(it => { if (it[0] === zoomCode) found = it; }));
    if (!found) return "";
    return `<div class="wm-overlay" onclick="if(event.target===this)WorldviewMaps.closeZoom()">
      <div class="wm-modal">
        <div class="wm-modal-head"><span>${found[0]} · ${esc(found[1])}</span><button class="btn btn-sm" onclick="WorldviewMaps.closeZoom()">✕ 关闭</button></div>
        <div class="wm-modal-body">${found[3]()}</div>
        <div class="wm-src">来源：${esc(found[2])}</div>
      </div></div>`;
  }

  function setGroup(id) { activeGroup = id; zoomCode = null; render(); }
  function zoom(code) { zoomCode = code; render(); }
  function closeZoom() { zoomCode = null; render(); }

  return { GROUPS, count, render, setGroup, zoom, closeZoom, maps: Object.fromEntries(GROUPS.flatMap(g => g.items.map(it => [it[0], it[3]]))) };
})();

