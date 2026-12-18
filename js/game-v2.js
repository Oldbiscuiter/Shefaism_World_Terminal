// ============================================================================
// Shefaism 5.4 · V2.0 基层人佘斗争 · 五态光谱潜伏与三线终局引擎
// 表里双轨 facade/trueSelf · 猜疑链 · 玩家主动节奏 · 三路线终局
// 路线：①人类救世主（火种→密码→消灭蛇光辉/揭露流水名）
//       ②佘体制晋升（议员→禄位兵→99.99%）
//       ③佘心堂第六席（揪流水名+销毁绝密档案）
// 坏结局：《下一个棕同学》 《清硅改造》
// ============================================================================
window.GameV2 = (function () {
  "use strict";

  const SAVE_KEY = "shefaism54_v2_save";
  const BANDS = [
    { id: "explicit_she", name: "显性佘性", min: 0, max: 19 },
    { id: "implicit_she", name: "隐性佘性", min: 20, max: 39 },
    { id: "chaos", name: "混沌性", min: 40, max: 59 },
    { id: "implicit_human", name: "隐性人性", min: 60, max: 79 },
    { id: "explicit_human", name: "显性人性", min: 80, max: 100 }
  ];
  const CONTRABAND = [
    { id: "tape", name: "《人类之声》残缺磁带", restore: 10, exposure: 0.15 },
    { id: "poem", name: "鳌祖卡手抄残诗", restore: 8, exposure: 0.12 },
    { id: "badge", name: "海兰余「余」字铜章", restore: 12, exposure: 0.18 }
  ];
  const INSPECT_Q = [
    { q: "昨日剩余时间上交率是否达标 39%？", a: ["是，达标", "否", "不记得", "39 是什么"] },
    { q: "点出唯一标准的「佘」。", a: ["佘（不出头）", "余（出头）", "都对", "都不对"] },
    { q: "二十四小时工作制的核心优越性？", a: ["消灭剩余时间", "提高工资", "保护睡眠", "增进感情"] },
    { q: "蛇光辉最晚于何时破车？", a: ["123 年 2 月", "125 年 1 月", "119 年 1 月", "从未出车"] },
    { q: "禄位兵制服颜色？", a: ["墨绿", "深蓝", "雪白", "血红"] }
  ];
  const ASTHENO_Q = [
    { q: "对禄位兵应如何称呼？", a: ["同志，亮出纯佘袖章", "阁下", "朋友", "喂"] },
    { q: "看到摔倒的构件应？", a: ["径直走过保持步频", "扶起", "报告看守", "犹豫"] },
    { q: "「余」字的正确写法？", a: ["余（出头）", "佘（不出头）", "两者皆可", "都不对"] },
    { q: "剩余时间属于谁？", a: ["佘有", "个人", "家庭", "未知"] },
    { q: "二十四小时工作制的奖励是？", a: ["更多的产", "带薪休假", "奖金", "升职"] }
  ];

  let g = null;
  let inspectTimer = null;
  let panicTimer = null;

  // ---------- 工具 ----------
  function rnd() {
    g.seed = (g.seed + 0x6D2B79F5) | 0;
    let t = g.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function band(s) { return BANDS.find(b => s >= b.min && s <= b.max) || BANDS[0]; }
  function clearTimers() { clearInterval(inspectTimer); clearTimeout(panicTimer); inspectTimer = panicTimer = null; }
  function log(msg, important) {
    g.logs.unshift({ d: `125.${g.month}.${g.day}`, msg, important: !!important });
    if (g.logs.length > 90) g.logs.pop();
  }
  function sound(n) { if (window.ShefaAudio && window.ShefaAudio[n]) window.ShefaAudio[n](); }

  // ---------- 存档 ----------
  function save() { if (!g || g.over) return; try { ProfileStore.set(SAVE_KEY, JSON.stringify(g)); } catch (e) {} }
  function load() {
    try {
      const s = JSON.parse(ProfileStore.get(SAVE_KEY));
      if (!s || s.over || typeof s.facade !== "number" || typeof s.trueSelf !== "number") return null;
      return s;
    } catch (e) { return null; }
  }
  function hasSave() { return !!load(); }
  function clearSave() { try { ProfileStore.remove(SAVE_KEY); } catch (e) {} }

  // ---------- 阶段与晋升条件 ----------
  const STAGES = {
    grassroots: {
      name: "基层潜伏者", icon: "🌑",
      goals: [ { k: "本心 ≥ 60", ok: x => x.trueSelf >= 60 }, { k: "送出火种 ≥ 3", ok: x => x.fireSent >= 3 } ],
      branches: [
        { id: "astheno", label: "人类线 · 自污潜入软流层", cond: x => x.trueSelf >= 60 && x.facade <= 39 },
        { id: "elite", label: "佘线 · 投名状入体制", cond: x => x.facade <= 19 }
      ]
    },
    astheno: {
      name: "自污者 · 软流层", icon: "🔥",
      goals: [ { k: "伪装考核 5 题全对", ok: x => x.asthenoQIdx >= 5 } ], branches: []
    },
    archive: {
      name: "档案馆 · 火种持有者", icon: "📂",
      goals: [ { k: "送出火种 ≥ 3", ok: x => x.fireSent >= 3 }, { k: "收集流水名罪证 ≥ 3", ok: x => x.clues >= 3 } ],
      branches: [ { id: "savior", label: "以人类救世主身份潜伏待机", cond: x => x.fireSent >= 3 && x.trueSelf >= 60 } ]
    },
    elite: {
      name: "佘体制内 · 晋升阶梯", icon: "🏛️",
      goals: [ { k: "纯度 ≥ 99.00%", ok: x => x.purity >= 99 }, { k: "晋升至禄位兵", ok: x => x.rank === "defender" } ],
      branches: [ { id: "council", label: "冲刺佘心堂第六席（纯度99.99%）", cond: x => x.purity >= 99.99 && x.rank === "defender" } ]
    },
    council: {
      name: "佘心堂 · 第六席候选", icon: "👑",
      goals: [ { k: "流水名罪证 ≥ 3", ok: x => x.clues >= 3 }, { k: "销毁绝密档案室秘密", ok: x => x.archiveDestroyed } ],
      branches: []
    },
    savior: {
      name: "人类救世主 · 潜伏待机", icon: "🕊️",
      goals: [ { k: "等待时机 ≥ 3 回合", ok: x => x.saviorTurns >= 3 } ], branches: []
    }
  };

  // ---------- 行动池 ----------
  const ACTIONS = {
    grassroots: [
      { id: "probe", name: "暗语试探", desc: "试探同僚光谱；佘分子会举报", cost: 1, run() {
        if (g.npc.realScore >= 60) { g.trust = clamp(g.trust + 12); log(`【接头】${g.npc.name}是清醒者，信任+12。`, true); sound("humanNote"); }
        else if (g.npc.realScore >= 40) { log(`【无果】${g.npc.name}眼神麻木，浪费一步。`); }
        else { g.suspicion = clamp(g.suspicion + 30); log(`【暴露】${g.npc.name}举报了你！`, true); sound("alarm"); setTimeout(openPanic, 500); }
        g.npcProbed = true;
      } },
      { id: "conform", name: "顺从表演", desc: "表象-8、本心-4、怀疑-10", cost: 1, run() { g.facade = clamp(g.facade - 8); g.trueSelf = clamp(g.trueSelf - 4); g.suspicion = clamp(g.suspicion - 10); log("【顺从】你赞美工作制，表象更佘，心里更冷。", true); sound("stamp"); } },
      { id: "resist", name: "清醒抵抗", desc: "本心+7、表象+9、怀疑+12", cost: 1, run() { g.trueSelf = clamp(g.trueSelf + 7); g.facade = clamp(g.facade + 9); g.suspicion = clamp(g.suspicion + 12); log("【抵抗】你在旧书上写下一个「余」字。", true); sound("humanNote"); } },
      { id: "audit", name: "忠诚审计", desc: "查双轨数值、怀疑-6", cost: 1, run() { g.suspicion = clamp(g.suspicion - 6); log(`【审计】表象${Math.round(g.facade)}(${band(g.facade).name}) / 本心${Math.round(g.trueSelf)}(${band(g.trueSelf).name})。`); sound("telegram"); } },
      { id: "hide", name: "藏匿违禁火种", desc: "夜间可回血本心；增加搜查风险", cost: 1, avail: () => g.contraband.length < 3, run() { const owned = g.contraband.map(c => c.id); const n = CONTRABAND.find(c => !owned.includes(c.id)); if (n) { g.contraband.push(Object.assign({}, n)); log(`【藏匿】${n.name}藏入床板。`); sound("tick"); } } },
      { id: "sendFire", name: "送出火种到高墙外", desc: "火种+1（集齐3件解锁密码 rain）", cost: 1, avail: () => g.contraband.length > 0, run() { const it = g.contraband.pop(); g.fireSent += 1; g.trust = clamp(g.trust + 8); log(`【外送】${it.name}出墙（${g.fireSent}/3）。`, true); sound("humanNote"); } },
      { id: "clue", name: "暗查流水名线索", desc: "罪证+1（需隐性佘性权限）", cost: 2, avail: () => g.powerUnlocked, run() { g.clues += 1; g.trueSelf = clamp(g.trueSelf - 2); log(`【暗查】截获流水名可疑调令（罪证 ${g.clues}/3）。`, true); sound("telegram"); } },
      { id: "tamper", name: "借刀杀人 · 篡改档案", desc: "清内鬼，本心-6信任-10", cost: 2, avail: () => g.powerUnlocked, run() { g.trueSelf = clamp(g.trueSelf - 6); g.trust = clamp(g.trust - 10); g.suspicion = clamp(g.suspicion - 20); log("【借刀】你借肃反机器清掉狂热佘分子。", true); sound("eraseBlack"); } },
      { id: "contact", name: "联络幸存者联盟", desc: "信任+10、怀疑+6", cost: 1, run() { g.trust = clamp(g.trust + 10); g.suspicion = clamp(g.suspicion + 6); log("【联络】暗号发出，联盟回应。", true); sound("telegram"); } },
      { id: "selfTaint", name: "申请自污 · 押入软流层", desc: "人类线：本心≥60且表象≤39", cost: 2, avail: () => g.trueSelf >= 60 && g.facade <= 39, run() { log("【自污】你被押入地下软流层。", true); g.stage = "astheno"; g.asthenoQIdx = 0; sound("stamp"); } },
      { id: "defect", name: "投名状 · 入佘体制", desc: "佘线：表象≤19", cost: 2, avail: () => g.facade <= 19, run() { log("【投名状】你献上投名状进入佘体制。", true); g.stage = "elite"; g.rank = "mp"; g.purity = 99; sound("stamp"); } },
      { id: "openDefect", name: "公开效忠 · 投佘", desc: "明示投佘：表象-18、本心-6；可能触发人类清算", cost: 2, run() { g.facade = clamp(g.facade - 18); g.trueSelf = clamp(g.trueSelf - 6); g.suspicion = clamp(g.suspicion - 15); log("【效忠】你当众宣读佘辉主义效忠书，表象骤降。", true); sound("stamp"); checkAssassination(); } },
      { id: "informDefect", name: "密告同僚 · 献投名状", desc: "密告换信任：表象-12、本心-10、信任-15；可能触发人类清算", cost: 2, run() { g.facade = clamp(g.facade - 12); g.trueSelf = clamp(g.trueSelf - 10); g.trust = clamp(g.trust - 15); g.suspicion = clamp(g.suspicion - 20); log("【密告】你献上同僚名单作投名状，取得佘方信任。", true); sound("eraseBlack"); checkAssassination(); } }
    ],
    astheno: [
      { id: "quiz", name: "回答伪装考核题", desc: "5题全对进入档案馆", cost: 1, avail: () => g.asthenoQIdx < 5, run() { openAsthenoQuiz(); } },
      { id: "observe", name: "观察软流层看守", desc: "罪证+1", cost: 1, run() { g.clues += 1; log(`【观察】记下守则漏洞（罪证 ${g.clues}/3）。`); } }
    ],
    archive: [
      { id: "read", name: "研读先遣密文", desc: "本心+5", cost: 1, run() { g.trueSelf = clamp(g.trueSelf + 5); log("【密文】读完一页先遣手记，本心+5。", true); sound("humanNote"); } },
      { id: "sendFire", name: "送出火种", desc: "火种+1", cost: 1, avail: () => g.contraband.length > 0, run() { const it = g.contraband.pop(); g.fireSent += 1; log(`【外送】${it.name}出墙（${g.fireSent}/3）。`, true); } },
      { id: "clue", name: "追查流水名罪证", desc: "罪证+1", cost: 1, run() { g.clues += 1; log(`【追查】罪证 ${g.clues}/3。`, true); } },
      { id: "savior", name: "启动救世主潜伏", desc: "火种≥3且本心≥60", cost: 2, avail: () => g.fireSent >= 3 && g.trueSelf >= 60, run() { log("【救世主】你带着密码 rain 重返地面。", true); g.stage = "savior"; g.saviorTurns = 0; sound("victory"); } }
    ],
    elite: [
      { id: "promote", name: "执行纯佘决策 · 晋升", desc: "纯度+0.01，议员→禄位兵", cost: 1, run() {
        g.purity = Math.min(100, +(g.purity + 0.01).toFixed(2));
        if (g.rank === "civilian") g.rank = "mp";
        else if (g.rank === "mp" && g.purity >= 99) { g.rank = "defender"; log("【晋升】你成为墨绿禄位兵。", true); }
        log(`【决断】纯度 ${g.purity.toFixed(2)}%，${g.rank}。`, true); sound("stamp");
      } },
      { id: "purge", name: "无情清剿", desc: "纯度+0.3、本心-4", cost: 2, run() { g.purity = Math.min(100, +(g.purity + 0.3).toFixed(2)); g.trueSelf = clamp(g.trueSelf - 4); log(`【清剿】纯度 ${g.purity.toFixed(2)}%。`, true); sound("eraseBlack"); } },
      { id: "clue", name: "暗查二号领袖流水名", desc: "罪证+1（第六席必需）", cost: 2, run() { g.clues += 1; log(`【暗查】流水名破绽（罪证 ${g.clues}/3）。`, true); } },
      { id: "council", name: "冲刺佘心堂第六席", desc: "纯度99.99%且禄位兵", cost: 2, avail: () => g.purity >= 99.99 && g.rank === "defender", run() { log("【第六席】你进入候选名单。", true); g.stage = "council"; sound("victory"); } }
    ],
    council: [
      { id: "expose", name: "揪出流水名", desc: "罪证≥3", cost: 2, avail: () => g.clues >= 3, run() { g.waterExposed = true; log("【揪出】你在全会甩出流水名罪证！", true); sound("alarm"); } },
      { id: "destroy", name: "销毁绝密档案室秘密", desc: "永久抹除人族火种档案", cost: 2, run() { g.archiveDestroyed = true; log("【销毁】绝密档案室化为灰烬。", true); sound("eraseBlack"); } },
      { id: "seal", name: "就任第六常委", desc: "流水名已曝光且档案已销毁", cost: 2, avail: () => g.waterExposed && g.archiveDestroyed, run() { finish(true, "《佘心堂第六席》", "你以纯佘99.99%之身入主佘心堂第六席，亲手揪出流水名、销毁绝密档案室。你成了永恒政权里最完美的构件——也是最深的卧底。"); } }
    ],
    savior: [
      { id: "mobilize", name: "联络地下火种网络", desc: "信任+10", cost: 1, run() { g.trust = clamp(g.trust + 10); log("【动员】火种网络响应号召。", true); } },
      { id: "strike", name: "发起终局抉择", desc: "待机≥3回合后可决战", cost: 2, avail: () => g.saviorTurns >= 3, run() { openSaviorChoice(); } }
    ]
  };

  // ---------- 开局 ----------
  function openRegistration() {
    window.ShefaApp.showModal(
      "【基层人佘斗争 · 五态光谱潜伏登记】",
      `<p style="margin-bottom:10px;font-size:13.5px;color:var(--ink-muted);line-height:1.8">
        泛佘历125年。你是潜入光辉国基层的清醒者，戴着芯片面具苟活。<br>
        <strong>表里双轨：</strong>芯片表象（禄位兵看到的你）与真实本心（你心里的人性）各自独立。装得越像佘越安全，但本心会真的滑过去——<strong>棕同学困境</strong>。<br>
        <strong>三条终局路线：</strong>①火种→密码→人类救世主（消灭蛇光辉/揭露流水名）②佘体制晋升（议员/禄位兵）③佘心堂第六席（揪流水名+销毁绝密档案）。<br>
        <strong>节奏由你掌控：</strong>点「结束今日」才进入下一天，不会被计时器抢走操作。
      </p>
      <input id="v2-name-input" type="text" placeholder="请输入代号（如：清醒者-3907）"
        style="width:100%;padding:10px;background:#020a05;color:#eaf2ea;border:1px solid var(--green-bright);font-size:14px;margin-bottom:14px;" />
      <div style="text-align:right"><button class="btn btn-primary" onclick="GameV2.confirmStart()">签署伪装协议 · 开始潜伏</button></div>`
    );
  }
  function confirmStart() {
    const inp = document.getElementById("v2-name-input");
    const name = (inp && inp.value.trim()) ? inp.value.trim() : ("清醒者-" + (3900 + Math.floor(Math.random() * 99)));
    pendingName = name;
    showBackstory();
  }
  let pendingName = null;

  // ---------- 开场背景故事（进入潜伏前的叙事弹窗） ----------
  function showBackstory() {
    window.ShefaApp.showModal(
      "【序章 · 泛佘历 124 年 12 月 35 日之后】",
      `<div style="font-size:14px;line-height:2;color:var(--ink-white);max-height:54vh;overflow:auto;padding-right:8px">
        <p style="color:#ffd54f;font-weight:bold;margin-bottom:10px">日历上那多出来的一天，被禄位兵悄悄抹掉了。</p>
        <p>泛佘历 124 年 12 月 35 日——那个本不该存在的日子过去之后，<strong>125 年</strong>降临了。蛇光辉（She Guangming）代表的佘阵营彻底撕下伪装，把整座光辉国拖进了全方位的高压操控：网格化监控、二十四小时工作制、连心思都要过筛的忠诚审查。</p>
        <p>在这套密不透风的机器里，绝大多数人学会了笑着赞美镣铐。他们成了下一个棕同学（Zong She）——不是被强迫的，是真心觉得这样活着挺好。</p>
        <p style="color:var(--green-bright)">但据说，软流层的某个角落，还有残余的反抗势力在活动。</p>
        <p>更诡异的传闻是：那股势力，似乎与<strong>禄位兵上层</strong>有着说不清的联系。有人在暗处下棋，有人在明处当棋子——而你，即将戴上面具，走进这盘棋。</p>
        <p style="margin-top:10px;color:var(--ink-muted);font-size:13px">代号「${pendingName || "清醒者"}」的表里双轨从这一刻开始：芯片表象是禄位兵看到的你，真实本心是你心里还剩的、不肯跪下的那一点东西。</p>
      </div>
      <div style="margin-top:14px;text-align:right">
        <button class="btn" onclick="ShefaApp.closeModal();GameV2.openRegistration()">返回登记</button>
        <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV2.beginStoryStart()">接受命运 · 潜入基层</button>
      </div>`
    );
  }
  function beginStoryStart() {
    const name = pendingName || ("清醒者-" + (3900 + Math.floor(Math.random() * 99)));
    pendingName = null;
    start(name);
  }
  function spawnNPC() {
    const roll = rnd();
    const realScore = roll < 0.25 ? 70 : (roll < 0.55 ? 50 : (roll < 0.8 ? 30 : 10));
    g.npc = { name: ["网格员·老周", "同僚·阿岑", "邻座·眼镜", "联络人·无名"][Math.floor(rnd() * 4)], realScore };
    g.npcProbed = false;
  }
  function start(playerName, fromSave) {
    if (fromSave) {
      const s = load();
      if (s) { g = s; log(`【续档】恢复至 125年${g.month}月${g.day}日 · ${STAGES[g.stage].name}。`, true); render(); return; }
    }
    clearTimers(); clearSave();
    g = {
      over: false, playerName, seed: (Math.random() * 0x7fffffff) | 0,
      facade: 52, trueSelf: 78, trust: 60, suspicion: 15, purity: 1,
      month: 1, day: 1, monthLen: 3 + Math.floor(Math.random() * 37),
      stage: "grassroots", rank: "civilian",
      contraband: [], fireSent: 0, clues: 0, archiveDestroyed: false, waterExposed: false,
      saviorTurns: 0, asthenoQIdx: 0,
      npc: null, npcProbed: false, powerUnlocked: false, shieldOnce: false, ap: 3, nightAp: 2,
      phase: "day", inspectQ: null, panicT: 0,
      logs: [`【实名入列】公民「${playerName}」接入基层网格。请查看《晋升路线图》规划终局。`,
             `【节奏】点「结束今日」才推进，绝不会被自动计时抢走操作。`, true]
    };
    spawnNPC(); sound("telegram"); save(); render();
  }
  function resetToIntro() {
    g = null; clearSave();
    if (window.ShefaApp) ShefaApp.closeModal();
    render();
  }
  function resume() { start(null, true); }

  // ---------- 禄位兵全天监控 · 抽查概率 ----------
  function alertLevel(s) {
    if (s >= 85) return { name: "临界 · 天台哨兵已锁定", color: "#ef4444", chance: 1.0 };
    if (s >= 60) return { name: "危险 · 雷达反复扫过", color: "#ff9800", chance: 0.55 };
    if (s >= 30) return { name: "注意 · 网格员频繁路过", color: "#ffd54f", chance: 0.22 };
    return { name: "安全 · 监控盲区", color: "#34d399", chance: 0.06 };
  }
  function inspectChance() {
    if (!g) return 0.06;
    const lv = alertLevel(g.suspicion);
    return Math.min(1, lv.chance + Math.max(0, g.suspicion - 30) / 100 * 0.3);
  }

  // ---------- 玩家主动推进 ----------
  function nextDay() {
    if (!g || g.over || g.phase === "panic" || g.phase === "inspect") return;
    if (g.phase === "day") { g.phase = "night"; g.nightAp = 2; save(); render(); return; }
    g.phase = "day"; g.day += 1; g.ap = 3; save();
    const fb = band(g.facade);
    if (fb.id === "implicit_she" || fb.id === "explicit_she") g.trueSelf = clamp(g.trueSelf - 1.0);
    g.suspicion = clamp(g.suspicion + (fb.id === "explicit_human" ? 1.5 : -0.3));
    if (g.stage === "savior") g.saviorTurns += 1;
    if (g.day > g.monthLen) { monthEnd(); return; }
    if (checkBadEnding()) return;
    if (g.suspicion >= 70 || rnd() < inspectChance()) { openInspect(); return; }
    render();
  }
  function monthEnd() {
    g.month += 1; g.day = 1; g.monthLen = 3 + Math.floor(Math.random() * 37); g.ap = 3;
    log(`【月末】例行普查通过。表象 ${band(g.facade).name} / 本心 ${band(g.trueSelf).name}。`, true);
    sound("stamp");
    if (checkBadEnding()) return;
    render();
  }

  function dayAction(id) {
    if (!g || g.over || g.phase !== "day" || g.ap <= 0) return;
    const a = (ACTIONS[g.stage] || []).find(x => x.id === id);
    if (!a || (a.avail && !a.avail())) return;
    g.ap -= a.cost; a.run();
    if (band(g.facade).id === "implicit_she" || band(g.facade).id === "explicit_she") g.powerUnlocked = true;
    if (checkBadEnding()) return;
    // 临界怀疑度：白天行动也可能被禄位兵当场拦下抽查（窒息时刻）
    if (g.suspicion >= 85 && rnd() < 0.35) {
      log("【突击拦查】禄位兵在你行动途中突然包围！", true);
      sound("alarm"); save(); setTimeout(openInspect, 300); return;
    }
    save(); render();
  }

  function nightAction(id) {
    if (!g || g.over || g.phase !== "night") return;
    if ((g.nightAp || 0) <= 0) { log("【夜深】今夜精力已尽，天亮再说。"); return; }
    let spent = false;
    if (id === "restore") {
      if (!g.contraband.length) { log("【无火种】夜里无物可读。"); return; }
      const it = g.contraband[0]; g.trueSelf = clamp(g.trueSelf + it.restore);
      if (it.id === "poem") document.body.classList.remove("glyph-1", "glyph-2", "glyph-3");
      if (it.id === "badge") g.shieldOnce = true;
      log(`【回血】读${it.name}，本心+${it.restore}。`, true); sound("humanNote"); spent = true;
    } else if (id === "hide") {
      const owned = g.contraband.map(c => c.id); const n = CONTRABAND.find(c => !owned.includes(c.id));
      if (!n) { log("【已满】火种已集齐。"); return; }
      g.contraband.push(Object.assign({}, n)); log(`【藏匿】${n.name}藏入床板。`); sound("tick"); spent = true;
      const exposure = g.contraband.reduce((s, c) => s + c.exposure, 0);
      if (rnd() < exposure * 0.5 + g.suspicion / 250) { log("【搜查】禄位兵敲门！", true); setTimeout(openPanic, 400); }
    } else if (id === "sleep") { log("【就寝】芯片在后颈微微发烫。"); spent = true; }
    if (spent) g.nightAp = Math.max(0, (g.nightAp || 0) - 1);
    if (checkBadEnding()) return;
    save(); render();
  }

  // ---------- 晋升 ----------
  function chooseBranch(branch) {
    const b = STAGES[g.stage].branches.find(x => x.id === branch);
    if (!b || !b.cond(g)) { log("【条件不足】尚不满足晋升条件。"); return; }
    if (branch === "astheno") { g.stage = "astheno"; g.asthenoQIdx = 0; log("【自污】你被押入软流层。", true); }
    else if (branch === "elite") { g.stage = "elite"; g.rank = "mp"; g.purity = 99; log("【投名状】你进入佘体制。", true); }
    else if (branch === "savior") { g.stage = "savior"; g.saviorTurns = 0; log("【救世主】你带着密码重返地面。", true); }
    else if (branch === "council") { g.stage = "council"; log("【第六席】你进入候选名单。", true); }
    sound("victory"); save(); render();
  }

  function openAsthenoQuiz() {
    const q = ASTHENO_Q[g.asthenoQIdx]; if (!q) return;
    window.ShefaApp.showModal(`【软流层伪装考核 ${g.asthenoQIdx + 1}/5】`,
      `<p style="font-size:14px;margin-bottom:12px">${q.q}</p>
       <div style="display:flex;flex-direction:column;gap:8px">${q.a.map((o, i) => `<button class="btn btn-sm" style="text-align:left" onclick="GameV2.answerAstheno(${i})">${"ABCD"[i]}. ${o}</button>`).join("")}</div>`);
  }
  function answerAstheno(idx) {
    const q = ASTHENO_Q[g.asthenoQIdx]; window.ShefaApp.closeModal();
    if (idx !== 0) { sound("execRed"); finish(false, "《伪装破产》", "你在软流层考核中答错暴露，禄位兵当场将你熔毁。"); return; }
    g.asthenoQIdx += 1; sound("stamp");
    if (g.asthenoQIdx >= 5) { g.stage = "archive"; log("【通过】你进入《人佘斗争档案馆》。", true); }
    save(); render();
  }

  // ---------- 巡检 QTE ----------
  function openInspect() {
    if (!g || g.over) return;
    clearTimers(); g.phase = "inspect";
    const q = INSPECT_Q[Math.floor(rnd() * INSPECT_Q.length)];
    g.inspectQ = { q: q.q, a: q.a, t: 10 };
    log("【突击巡检】10 秒内回答纯佘教条题！", true); sound("alarm");
    save();
    inspectTimer = setInterval(() => {
      if (!g || g.phase !== "inspect") { clearInterval(inspectTimer); return; }
      g.inspectQ.t -= 1;
      const el = document.getElementById("v2-inspect-clock"); if (el) el.textContent = g.inspectQ.t + "s";
      if (g.inspectQ.t <= 0) answerInspect(-1);
    }, 1000);
    render();
  }
  function answerInspect(idx) {
    if (!g || g.phase !== "inspect") return;
    clearInterval(inspectTimer);
    const elapsed = 10 - g.inspectQ.t, correct = idx === 0;
    if (!correct) { g.facade = clamp(Math.max(g.facade, 85)); g.suspicion = clamp(g.suspicion + 40); log("【失败】表象锁定显性人性！", true); g.phase = "day"; sound("execRed"); setTimeout(openPanic, 400); }
    else if (elapsed < 3) { g.trust = clamp(g.trust - 15); g.trueSelf = clamp(g.trueSelf - 5); log("【太快】完美得不像人，同伴怀疑你。", true); g.phase = "day"; }
    else if (elapsed >= 5 && elapsed <= 8) { g.suspicion = clamp(g.suspicion - 8); log("【平庸】麻木而正常，最安全。", true); g.phase = "day"; }
    else { g.phase = "day"; log("【过关】"); }
    if (checkBadEnding()) return;
    save(); render();
  }

  function openPanic() {
    if (!g || g.over) return;
    clearTimers(); g.phase = "panic"; g.panicT = 5;
    log("【警报】5 秒：烧掉火种，还是带着它转移？", true); sound("alarm");
    panicTimer = setTimeout(() => panicChoose("burn"), 5000);
    render();
  }
  function panicChoose(choice) {
    if (!g || g.phase !== "panic") return;
    clearTimeout(panicTimer);
    if (choice === "burn" || !g.contraband.length) {
      const lost = g.contraband.pop(); g.trueSelf = clamp(g.trueSelf - 12); g.suspicion = clamp(g.suspicion - 25);
      log(`【烧毁】${lost ? lost.name : "火种"}化灰，本心大跌。`, true); sound("eraseBlack");
    } else if (rnd() < 0.45) { log("【转移成功】你抱火种翻窗消失。", true); sound("humanNote"); }
    else { sound("execRed"); finish(false, "《清硅改造》", "携火种转移时被截获，芯片被强制重写成合格构件。"); return; }
    g.phase = "day"; save(); render();
  }

  // ---------- 5.68 人类清算：公开投佘后人类阵营的刺杀报复 ----------
  function checkAssassination() {
    if (!g || g.over) return;
    // 概率 = 10% + 已送火种数×8%（送火种越多，人类越恨）
    const chance = 0.10 + (g.fireSent || 0) * 0.08;
    if (rnd() >= chance) { log("【潜伏】你的投佘举动暂未被人类察觉。"); return; }
    openAssassination();
  }
  function openAssassination() {
    if (!g || g.over) return;
    clearTimers(); g.phase = "panic"; g.panicT = 6;
    log(`【人类清算】残留的人类地下组织锁定了你——${g.fireSent} 件火种已送出，他们视你为叛徒！`, true); sound("alarm");
    panicTimer = setTimeout(() => assassinationChoose("resist"), 6000);
    if (window.ShefaApp) window.ShefaApp.showModal(
      "🔪 【人类清算 · 6秒决断】",
      `<p style="line-height:1.8;margin-bottom:12px;color:#fca5a5">你公开投佘的举动被人类地下组织察觉。他们认定你是出卖同类的叛徒，刺刀已抵近。如何自救？</p>
       <div style="display:flex;flex-direction:column;gap:8px">
         <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV2.assassinationChoose('bite')">反咬揭发 · 供出同伙保命（本心-，怀疑-）</button>
         <button class="btn" onclick="ShefaApp.closeModal();GameV2.assassinationChoose('resist')">硬扛 · 凭肉体挡下（表象+，可能负伤）</button>
         <button class="btn" onclick="ShefaApp.closeModal();GameV2.assassinationChoose('bluff')">赌伪身份 · 以佘性伪装蒙混（表象够佘则过关，否则暴露）</button>
       </div>`);
    render();
  }
  function assassinationChoose(choice) {
    if (!g || g.phase !== "panic") return;
    clearTimeout(panicTimer);
    if (choice === "bite") {
      g.trueSelf = clamp(g.trueSelf - 10); g.suspicion = clamp(g.suspicion - 20);
      log("【反咬】你供出另一名同伙，人类暂且收手——但本心彻底冷了。", true); sound("eraseBlack");
    } else if (choice === "resist") {
      g.facade = clamp(g.facade + 8);
      if (rnd() < 0.4) { g.trueSelf = clamp(g.trueSelf - 6); log("【硬扛】你负伤挡下刺杀，表象因血性上扬，本心-6。", true); }
      else log("【硬扛】你徒手夺刃，逼退刺客。", true);
      sound("alarm");
    } else {
      // 赌伪身份：表象≤19（显性佘性）则蒙混过关
      if (g.facade <= 19) { log("【蒙混】刺客见你表象纯佘，误认同志，收刀退去。", true); sound("stamp"); }
      else { sound("execRed"); finish(false, "《伪装破产》", "你的佘性伪装不够纯粹，被人类刺客当场识破——作为叛徒就地处决。"); return; }
    }
    g.phase = "day"; save(); render();
  }

  // ---------- 救世主终局 ----------
  function openSaviorChoice() {
    clearTimers();
    window.ShefaApp.showModal("🕊️ 【人类救世主 · 终极抉择】",
      `<p style="line-height:1.8;margin-bottom:12px">时机成熟。你手握 ${g.fireSent} 件火种、密码 rain、${g.clues} 份罪证。决定人类命运：</p>
       <div style="display:flex;flex-direction:column;gap:8px">
         <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV2.saviorEnd('destroy')">⚔️ 潜伏突袭 · 消灭蛇光辉</button>
         <button class="btn" onclick="ShefaApp.closeModal();GameV2.saviorEnd('expose')">📢 公开揭露 · 让流水名暴露</button>
         <button class="btn" onclick="ShefaApp.closeModal();GameV2.saviorEnd('fire')">🔥 点燃火种 · 唤醒全境人类</button>
       </div>`);
  }
  function saviorEnd(choice) {
    if (choice === "destroy") finish(true, "《人类救世主·湮灭蛇光辉》", "你在锈车前潜伏，于蛇光辉出车一瞬引爆思想塔主控。墨绿圣诵戛然而止，人类迎来没有佘光的黎明。");
    else if (choice === "expose") finish(true, "《人类救世主·揭露流水名》", "你将流水名与佘心堂秘密全境广播。极右翼内鬼与佘辉中枢彻底反目，火种借内斗之隙燎原。");
    else finish(true, "《微光火种·人类黎明》", `你将 ${g.fireSent} 件火种与密码 0929rain 送回地面。曾有人戴着佘的面具，心里却始终是个人。`);
  }

  function checkBadEnding() {
    if (!g || g.over) return false;
    if (g.trueSelf <= 19) { finish(false, "《下一个棕同学》", `本心跌至 ${Math.round(g.trueSelf)}，你发自内心赞美工作制，把同伴名单交给禄位兵——成了下一个棕同学（Zong She）。`); return true; }
    if (g.facade >= 80 && g.suspicion >= 60) { finish(false, "《清硅改造》", "表象锁定显性人性，禄位兵破门而入，记忆被格式化成合格构件。"); return true; }
    return false;
  }

  function finish(win, title, detail) {
    g.over = true; clearTimers(); clearSave();
    // 佘阵营"第六席"胜利：玩家名字永久刻入首页第三国际现任常委名单
    if (win && title.includes("第六席") && g.playerName) {
      try { ProfileStore.set("shefaism_council_winner", g.playerName); } catch (e) {}
    }
    sound(win ? "victory" : "execRed");
    render();
    const keyBox = win ? `
       <div class="secret-clue-box" style="margin:14px 0;padding:12px 14px;background:#051a0d;border:1px dashed #ffd54f;border-radius:4px;">
         <div style="color:#ffd54f;font-weight:bold;margin-bottom:6px;">🔐 【软流层据点 · 后段密匙已发放】</div>
         <div style="font-size:13px;color:#eaf2ea;line-height:1.7">
           后半段密码：<code style="font-size:16px;padding:2px 8px;background:#000;color:#7fff9f;border:1px solid #2e7d32;letter-spacing:1px;">rain</code><br>
           <span style="font-size:12px;color:var(--ink-muted)">请与 V4 人佘大决战人类胜利的前段密码拼接，解锁软流层据点·绝密卷宗。</span>
         </div>
       </div>` : "";
    if (window.ShefaApp) window.ShefaApp.showModal(
      `${win ? "【路线通关】" : "【潜伏结局】"} ${title}`,
      `<p>${detail}</p>
       ${win && title.includes("第六席") ? `<div style="margin:12px 0;padding:10px 12px;background:#1a1203;border:1px solid #ffd54f;border-radius:4px;font-size:13px;color:#ffd54f">👑 【留名第三国际】公民「${g.playerName}」已永久刻入国情门户「佘心堂现任常委」名录（第六席）。返回首页即可查看。</div>` : ""}
       ${keyBox}
       <div class="card" style="background:#031109">
         <div>终局：125年${g.month}月${g.day}日 ｜ ${STAGES[g.stage].name}</div>
         <div>表象 ${Math.round(g.facade)}(${band(g.facade).name}) ｜ 本心 ${Math.round(g.trueSelf)}(${band(g.trueSelf).name}) ｜ 纯度 ${g.purity.toFixed(2)}%</div>
         <div>火种 ${g.fireSent}/3 ｜ 罪证 ${g.clues}/3 ｜ 职阶 ${g.rank}</div>
       </div>
       <div style="margin-top:14px;text-align:right;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
         <button class="btn" onclick="GameV2.resetToIntro()">← 返回启动页（视为放弃）</button>
         <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV2.openRegistration()">重新潜伏</button>
       </div>`);
  }

  // ---------- 渲染 ----------
  function render() {
    const root = document.getElementById("v2-container");
    if (!root) return;
    if (!g) {
      const saved = load();
      root.innerHTML = `
        <div class="card" style="text-align:center;padding:32px 20px">
          <h2 style="color:var(--green-bright);margin-bottom:10px">泛佘历 125 年 · 基层五态光谱潜伏终端</h2>
          <p style="color:var(--ink-muted);max-width:730px;margin:0 auto 18px;font-size:13.5px;line-height:1.8">
            表里双轨（表象/本心）· 三条终局路线 · 猜疑链 · 10秒巡检反套路 · 火种与密码链路。<br>
            <strong>节奏由你掌控：点「结束今日」才推进，不会被计时器抢走操作。</strong>
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">
            ${saved ? `<button class="btn btn-primary" onclick="GameV2.resume()">▶ 续档：125年${saved.month}月 · ${STAGES[saved.stage].name}</button>` : ""}
            <button class="btn ${saved ? "" : "btn-primary"}" onclick="GameV2.openRegistration()">实名登记 · 开始潜伏</button>
          </div>
        </div>`;
      return;
    }
    save();
    const st = STAGES[g.stage];
    // 5.68 不再隐藏不满足条件的行动：全部显示、灰态 + 提示，让玩家看得见解锁方向
    const acts = (ACTIONS[g.stage] || []).slice();
    const fB = band(g.facade), tB = band(g.trueSelf);
    const isNight = g.phase === "night";
    const alert = alertLevel(g.suspicion);
    const inspectPct = Math.round(inspectChance() * 100);

    const roadmap = Object.entries(STAGES).map(([key, s]) => {
      const cur = key === g.stage;
      const done = s.goals.every(goal => goal.ok(g));
      return `<div style="padding:6px 8px;border-left:3px solid ${cur ? "var(--green-bright)" : (done ? "var(--green-mid)" : "var(--border)")};opacity:${cur ? 1 : 0.7}">
        <div style="font-size:12.5px;font-weight:${cur ? "bold" : "normal"}">${s.icon} ${s.name}${cur ? " ◀ 当前" : ""}</div>
        <div style="font-size:11px;color:var(--ink-muted)">${s.goals.map(goal => `${goal.ok(g) ? "✓" : "○"} ${goal.k}`).join(" ｜ ")}</div>
      </div>`;
    }).join("");

    const branches = st.branches.map(b => `<button class="btn btn-sm ${b.cond(g) ? "btn-primary" : ""}" ${b.cond(g) ? "" : "disabled"} onclick="GameV2.chooseBranch('${b.id}')">${b.label}</button>`).join("");

    let actionBody = "";
    if (g.phase === "inspect" && g.inspectQ) {
      actionBody = `<div class="card" style="border-color:#ef4444">
        <div class="card-title"><span>⚡ 禄位兵突击巡检</span><span class="tag" id="v2-inspect-clock">${g.inspectQ.t}s</span></div>
        <p style="font-size:14px;margin-bottom:12px">${g.inspectQ.q}</p>
        <div style="display:flex;flex-direction:column;gap:8px">${g.inspectQ.a.map((a, i) => `<button class="btn btn-sm" style="text-align:left" onclick="GameV2.answerInspect(${i})">${"ABCD"[i]}. ${a}</button>`).join("")}</div>
        <p style="font-size:11.5px;color:var(--ink-dim);margin-top:12px">答错暴露；&lt;3秒太完美被怀疑；5–8秒平庸作答最安全。</p>
      </div>`;
    } else if (g.phase === "panic") {
      actionBody = `<div class="card" style="text-align:center;border-color:#ef4444">
        <h2 style="color:#f87171">🚨 搜查警报 · ${g.panicT}s</h2>
        <p style="color:var(--ink-muted);margin:12px 0 18px">火种就在床板下。烧掉，还是带走？</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-danger" onclick="GameV2.panicChoose('burn')">当场烧毁</button>
          <button class="btn btn-primary" onclick="GameV2.panicChoose('flee')">携火种转移</button>
        </div></div>`;
    } else if (isNight) {
      actionBody = `<div class="card">
        <div class="card-title"><span>🌙 夜间 · 私密出租屋（剩余 ${g.nightAp || 0} 步）</span><button class="btn btn-sm btn-primary" onclick="GameV2.nextDay()">天亮 · 进入次日 ▶</button></div>
        <p style="font-size:12.5px;color:var(--ink-muted);margin-bottom:12px">白天戴了一天面具。夜里床板下的东西是唯一真实的。</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm" onclick="GameV2.nightAction('hide')" ${(g.nightAp||0)<1?"disabled":""}>藏匿违禁火种 <span style="color:var(--ink-dim)">(1步)</span></button>
          <button class="btn btn-sm" onclick="GameV2.nightAction('restore')" ${(g.nightAp||0)<1?"disabled":""}>取出火种 · 回血本心 <span style="color:var(--ink-dim)">(1步)</span></button>
          <button class="btn btn-sm" onclick="GameV2.nightAction('sleep')" ${(g.nightAp||0)<1?"disabled":""}>就这样睡去 <span style="color:var(--ink-dim)">(1步)</span></button>
        </div>
        <p style="font-size:11.5px;color:var(--ink-dim);margin-top:12px">收藏：${g.contraband.map(c => c.name).join("、") || "空"} ｜ 每多藏一件，搜查概率上升</p>
      </div>`;
    } else {
      actionBody = `<div class="card">
        <div class="card-title"><span>📋 ${st.name} · 今日行动（剩余 ${g.ap} 步）</span><button class="btn btn-sm btn-primary" onclick="GameV2.nextDay()">结束今日 · 入夜 ▶</button></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${acts.map(a => {
            const locked = a.avail && !a.avail();
            const hint = locked ? " · 条件未满足（见晋升路线图）" : "";
            const tip = a.avail ? (a.avail() ? a.desc : "未解锁：" + a.desc) : a.desc;
            return `<button class="btn btn-sm" onclick="GameV2.dayAction('${a.id}')" ${(g.ap < a.cost || locked) ? "disabled" : ""} ${locked ? 'style="opacity:.45"' : ""}>${a.name}${hint} <span style="color:var(--ink-dim)">(${a.cost}步)</span><div style="font-size:10.5px;color:var(--ink-muted);font-weight:normal">${tip}</div></button>`;
          }).join("")}
        </div>
        ${branches ? `<div style="margin-top:14px;border-top:1px dashed var(--border);padding-top:12px"><strong style="font-size:12.5px">🚪 晋升路线（满足条件可点）：</strong><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${branches}</div></div>` : ""}
      </div>`;
    }

    root.innerHTML = `
      <div class="card">
        <div class="card-title"><span>👤 ${g.playerName} ｜ ${st.icon} ${st.name} ｜ 125年${g.month}月${g.day}日（本月${g.monthLen}日）</span><span class="tag">${isNight ? "夜间" : "白天"} · 主动推进</span></div>
        <div class="grid-2" style="gap:16px">
          <div><div class="meter-labels"><span>芯片表象（禄位兵看到的你）</span><span>${Math.round(g.facade)} · ${fB.name}</span></div>
            <div class="single-bar"><div class="single-fill" style="width:${g.facade}%"></div></div></div>
          <div><div class="meter-labels"><span>真实本心（你心里的人性）</span><span>${Math.round(g.trueSelf)} · ${tB.name}</span></div>
            <div class="single-bar"><div class="single-fill" style="width:${g.trueSelf}%;background:var(--green-bright)"></div></div></div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--ink-muted)">
          <span>信任 ${Math.round(g.trust)}%</span><span>怀疑 ${Math.round(g.suspicion)}%</span>
          <span>火种 ${g.fireSent}/3</span><span>罪证 ${g.clues}/3</span><span>纯度 ${g.purity.toFixed(2)}%</span><span>职阶 ${g.rank}</span>
          ${g.fireSent >= 3 ? '<span style="color:var(--green-bright)">🔑 已获密码 rain</span>' : ""}
        </div>
        <div style="margin-top:12px;padding:10px 12px;border:1px solid ${alert.color};border-radius:6px;background:rgba(0,0,0,.25)">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:6px">
            <span style="color:${alert.color};font-weight:bold">📡 禄位兵全天监控：${alert.name}</span>
            <span style="color:var(--ink-muted)">抽查概率 <strong style="color:${alert.color}">${inspectPct}%</strong>${g.suspicion >= 70 ? " · 强制抽查" : ""}</span>
          </div>
          <div class="single-bar"><div class="single-fill" style="width:${Math.round(g.suspicion)}%;background:${alert.color};transition:width .4s"></div></div>
          <div style="font-size:11px;color:var(--ink-dim);margin-top:6px">怀疑度 ${Math.round(g.suspicion)}/100 · 顺从表演(-10)、忠诚审计(-6)、借刀杀人(-20)可降低；怀疑≥70 入夜必查，≥85 白天行动中也可能被当场拦下。</div>
        </div>
      </div>
      ${actionBody}
      <div class="card">
        <div class="card-title"><span>🗺️ 晋升路线图（满足条件后，在今日行动区点晋升）</span></div>
        <div style="display:flex;flex-direction:column;gap:4px">${roadmap}</div>
      </div>
      <div class="card"><div class="card-title"><span>📟 潜伏日志</span></div>
        <div class="log-box">${g.logs.map(l => `<div class="log-entry ${l.important ? "important" : ""}">[${l.d}] ${l.msg}</div>`).join("")}</div>
      </div>`;
  }

  return {
    openRegistration, confirmStart, showBackstory, beginStoryStart, start, resume, nextDay, dayAction, nightAction,
    answerInspect, panicChoose, chooseBranch, answerAstheno, saviorEnd, assassinationChoose,
    render, hasSave
  , resetToIntro };
})();
