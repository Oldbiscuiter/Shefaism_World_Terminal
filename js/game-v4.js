// ============================================================================
// Shefaism 5.0 · V4.0 人佘大决战引擎（泛佘历 119.01 – 124.12.35）
// 五态光谱 / 十大战役 / 芯片迷雾 / 英雄遗物 / 非法日历 / 人性光芒计划
// 配置源：data/great_war_119.json（离线内联，双击 index.html 即可运行）
// ============================================================================
window.GameV4 = (function () {
  "use strict";

  const CFG = {
    dlc_version: "5.0-GreatWar119-Ultimate",
    total: 100000000,
    initial: { H1: 20000000, H2: 25000000, C: 28000000, S2: 20000000, S1: 7000000 },
    maxCasualties: 60000000,
    chaosThreshold: 5000000,
    sheExitDate: "123.02",
    sheExitBuff: 1.35,
    humanWinThreshold: 0.90,
    sheWinThreshold: 0.90,
    // 5.68 玩家执掌佘阵营时的难度加成（玩家是人类时完全不生效，佘AI维持原难度）
    sheBoost: {
      S1: 12000000,        // 起手显性佘性 700万→1200万
      S2: 25000000,        // 起手隐性佘性 2000万→2500万
      erodeBase: 0.075,    // 出车前月末侵蚀 0.05→0.075
      erodeOut: 0.10,      // 出车后 0.07→0.10
      actionMult: 1.4,     // 佘方行动转化量 ×1.4
      winThreshold: 0.85,  // 胜利线 90%→85%
      earlyWinRatio: 0.60, // 出车前佘性≥60% 直接提前大捷
      aiWake: 5            // 人类AI「反AI戒断」回拉量 10→5 万/步
    },
    finalDate: "124.12.35",
    // 移植自 V3 的步数博弈：每月随机基础步数 × 态势倍率
    apBase: [2, 3, 4],
    apMultNear: 1, apMultFar: 1.5, apMultDominant: 2,
    apNearGap: 15, apDominantGap: 40,
    // 十大战役：月份序号（从119.01算起，0-based）+ 主题
    battles: [
      { id: "WAR-01", idx: 1, date: "119.02", theme: "AI 佘化与算力攻防战" },
      { id: "WAR-02", idx: 9, date: "119.10", theme: "生存意义之战" },
      { id: "WAR-03", idx: 15, date: "120.04", theme: "人心与佘心之战" },
      { id: "WAR-04", idx: 23, date: "120.12", theme: "人类的白色恐怖" },
      { id: "WAR-05", idx: 28, date: "121.05", theme: "读人心术与读佘心术" },
      { id: "WAR-06", idx: 36, date: "122.01", theme: "触与感之战" },
      { id: "WAR-07", idx: 47, date: "122.12", theme: "伪装之战" },
      { id: "WAR-08", idx: 55, date: "123.08", theme: "硕学与国学之战" },
      { id: "WAR-09", idx: 62, date: "124.03", theme: "感性、理性与佘性之战" },
      { id: "WAR-10", idx: 71, date: "124.12", theme: "人性的余晖对战永恒的佘辉" }
    ],
    nameFixes: {
      "BIO-S06": { zh: "棕同学", en: "Zong She" },
      "BIO-H13": { zh: "滕亥雕", en: "Teng Diu" }
    }
  };

  // ==================== 月度时局 · 随机事件池 ====================
  // 每月末按当前阵营抽取 1 个事件，直接改变份额/GDP/士气/锈蚀/迷雾。
  // 幅度刻意温和（份额 1–4%），保证人类 H1≥90% 在数学上仍可达。
  // w = 权重；apply() 返回一段 log 文案。
  const MONTHLY_EVENTS = {
    human: [
      { id: "ev_h_famine", name: "软流层粮荒", w: 10, apply() { const n = state.H2 * 0.03; const d = casualty(n); return `【时局·粮荒】地下配给中断，减员 ${(d / 10000).toFixed(0)} 万。`; } },
      { id: "ev_h_defect", name: "硕学叛逃潮", w: 9, apply() { const n = step("H2", "C", state.H2 * 0.025); return `【时局·叛逃】${(n / 10000).toFixed(0)} 万硕学者心灰意冷跌入混沌。`; } },
      { id: "ev_h_rally", name: "人之声全员大会", w: 11, apply() { state.morale = Math.min(120, state.morale + 10); const n = pullHuman(1200000, 1); return `【时局·全员大会】广播点燃人心，士气 +10，${(n / 10000).toFixed(0)} 万归位。`; } },
      { id: "ev_h_aid", name: "国际纵队密援", w: 9, apply() { state.gdp = Math.min(150, state.gdp + 18); const n = step("C", "H1", state.C * 0.012); return `【时局·密援】海外物资抵达，GDP+18，${(n / 10000).toFixed(0)} 万觉醒。`; } },
      { id: "ev_h_scandal", name: "高官资产曝光", w: 8, apply() { const n = step("H1", "H2", state.H1 * 0.02); return `【时局·丑闻】上层转移资产被揭，${(n / 10000).toFixed(0)} 万 H1 跌落 H2。`; } },
      { id: "ev_h_fog", name: "芯片迷雾加剧", w: 8, apply() { if (!state.chipFogCleared) state.fogRate = Math.min(0.3, state.fogRate + 0.04); return `【时局·迷雾】虚假报表泛滥，芯片虚报率升至 ${(state.fogRate * 100).toFixed(0)}%。`; } },
      { id: "ev_h_art", name: "艺术火种义演", w: 10, apply() { state.morale = Math.min(120, state.morale + 6); const n = step("C", "H2", state.C * 0.02); return `【时局·义演】鳌祖卡式的义演鼓舞人心，士气 +6，${(n / 10000).toFixed(0)} 万脱离麻木。`; } },
      { id: "ev_h_rust", name: "锈门加速腐朽", w: 8, apply() { state.rust = Math.min(100, (state.rust || 0) + 10); return `【时局·锈蚀】百年铁门锈迹蔓延，锈蚀 +10%。`; } }
    ],
    she: [
      { id: "ev_s_purge", name: "清硅整肃", w: 10, apply() { const n = step("S2", "S1", state.S2 * 0.03); return `【时局·整肃】清除思想杂质，${(n / 10000).toFixed(0)} 万隐性佘性转显性。`; } },
      { id: "ev_s_convert", name: "佘光计划扩员", w: 11, apply() { const n = pullShe(1400000, 1); return `【时局·扩员】佘光计划深入基层，${(n / 10000).toFixed(0)} 万被感化皈依。`; } },
      { id: "ev_s_faction", name: "佘心堂内讧", w: 8, apply() { const n = step("S1", "S2", state.S1 * 0.025); state.gdp = Math.max(0, state.gdp - 8); return `【时局·内讧】常委争权，${(n / 10000).toFixed(0)} 万退回隐性，GDP-8。`; } },
      { id: "ev_s_famine", name: "生产事故", w: 9, apply() { const d = casualty(state.S2 * 0.02); state.gdp = Math.max(0, state.gdp - 10); return `【时局·事故】车间事故减员 ${(d / 10000).toFixed(0)} 万，GDP-10。`; } },
      { id: "ev_s_defect", name: "无芯者渗透", w: 8, apply() { const n = step("S1", "C", state.S1 * 0.02); return `【时局·渗透】无芯者策反，${(n / 10000).toFixed(0)} 万显性佘性脱落为混沌。`; } },
      { id: "ev_s_language", name: "语言战捷报", w: 10, apply() { const n = step("C", "S2", state.C * 0.02); state.glyphBoost = (state.glyphBoost || 0) + 0.04; return `【时局·语言战】佘丽宣传奏效，${(n / 10000).toFixed(0)} 万归佘。`; } },
      { id: "ev_s_morale", name: "领袖讲话", w: 9, apply() { const n = pullShe(1100000, 1.1); return `【时局·讲话】蛇光辉演说震动全境，${(n / 10000).toFixed(0)} 万归心。`; } },
      { id: "ev_s_rust", name: "静默共振", w: 8, apply() { state.rust = Math.min(100, (state.rust || 0) + 8); return `【时局·共振】锈蚀共振加剧，锈蚀 +8%。`; } }
    ]
  };

  // 抽一个月度时局事件（种子化，可复现）
  function rollMonthlyEvent() {
    const pool = MONTHLY_EVENTS[state.side] || MONTHLY_EVENTS.human;
    const totalW = pool.reduce((s, e) => s + e.w, 0);
    let r = rnd() * totalW;
    let picked = pool[pool.length - 1];
    for (const e of pool) { r -= e.w; if (r <= 0) { picked = e; break; } }
    const msg = picked.apply();
    state.lastEvent = { id: picked.id, name: picked.name };
    log(`【月度时局】${picked.name}：${msg}`, true);
    return picked;
  }

  const SAVE_KEY = "shefaism50_v4_save";
  let state = null;

  // ---------- 工具 ----------
  function alive() {
    return Math.max(1, CFG.total - state.D);
  }
  function dateStr(idx, day) {
    const y = 119 + Math.floor(idx / 12);
    const m = (idx % 12) + 1;
    const d = day ? `日${day}` : "日";
    return `泛佘历 ${y}年${m}月${d}`;
  }
  function clampPop() {
    const keys = ["H1", "H2", "C", "S2", "S1"];
    keys.forEach(k => { state[k] = Math.max(0, Math.min(CFG.total, state[k])); });
    state.D = Math.max(0, Math.min(CFG.maxCasualties, state.D));
  }
  function reportH() {
    // 芯片迷雾：未剥离前 H1/H2 虚高
    if (state.chipFogCleared) return { H1: state.H1, H2: state.H2 };
    const rate = state.fogRate;
    return { H1: state.H1 * (1 + rate), H2: state.H2 * (1 + rate) };
  }
  function log(msg, important) {
    state.logs.unshift({ t: dateStr(state.idx, state.day), msg, important: !!important });
    if (state.logs.length > 100) state.logs.pop();
  }
  function pct(n) { return (100 * n / alive()).toFixed(1) + "%"; }

  // 种子化随机数：存档恢复后随机序列可复现（沿用 V3 mulberry32）
  function rnd() {
    state.seed = (state.seed + 0x6D2B79F5) | 0;
    let t = state.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // 移植自 V3 的每月动态步数：基础 2-4 步，按人性/佘性差距给优势方倍率
  function calcMonthlyAP() {
    const base = CFG.apBase[Math.floor(rnd() * CFG.apBase.length)];
    const diff = state.H1 / alive() * 100 - state.S1 / alive() * 100;
    const gap = Math.abs(diff);
    let mult = CFG.apMultNear;
    if (gap >= CFG.apDominantGap) mult = CFG.apMultDominant;
    else if (gap >= CFG.apNearGap) mult = CFG.apMultFar;
    let humanAP = base, sheAP = base;
    if (diff > 0) humanAP = Math.ceil(base * mult);
    else if (diff < 0) sheAP = Math.ceil(base * mult);
    if (state.rescued) humanAP += 1;
    state.baseAP = base;
    state.apMult = mult;
    state.humanAP = humanAP;
    state.sheAP = sheAP;
    state.ap = state.side === "human" ? humanAP : sheAP;
  }

  // ---------- 五态流转 ----------
  function step(from, to, amount) {
    const a = Math.min(state[from], Math.max(0, amount));
    state[from] -= a;
    state[to] += a;
    clampPop();
    return a;
  }
  function pullHuman(base, heroBuff) {
    const moraleMult = 0.5 + 0.5 * (state.morale / 100);
    const halve = state.humanHalved ? 0.5 : 1;
    const delta = base * (0.25 + 1.5 * (state.H1 / alive())) * (heroBuff || 1) * moraleMult * halve;
    state.humanHalved = false;
    let moved = step("C", "H2", delta) + step("H2", "H1", delta * 0.4);
    // 5.68 兜底：中间层枯竭时直接从显性佘性池强拉，避免操作完全无反应
    if (moved < delta * 0.15 && state.S1 > 0) moved += step("S1", "H1", Math.min(state.S1, delta * 0.6));
    return moved;
  }
  function pullShe(base, heroBuff) {
    const mult = state.sheOut ? CFG.sheExitBuff : 1;
    const boostMult = state.sheBoostOn ? CFG.sheBoost.actionMult : 1;
    const delta = base * (0.25 + 1.5 * (state.S1 / alive())) * (heroBuff || 1) * mult * boostMult;
    let moved = step("C", "S2", delta) + step("S2", "S1", delta * 0.4);
    // 5.68 兜底：中间层枯竭时直接从显性人性池强拉
    if (moved < delta * 0.15 && state.H1 > 0) moved += step("H1", "S2", Math.min(state.H1, delta * 0.6));
    return moved;
  }
  // 5.68 佘方玩家行动转化量：加成开启时 ×1.4（仅玩家执掌佘阵营时用）
  function sheAmt(n) { return state.sheBoostOn ? Math.round(n * CFG.sheBoost.actionMult) : n; }

  // 5.69 战役收割：直接从敌方阵营抽人——显性70% + 隐性30%，全部转入本方隐性池
  // amount>0 收割敌方（本方得人）；amount<0 反被收割（本方隐性池失血给敌方）
  // 返回 { moved, fromOpen, fromHidden }（绝对人数，供日志显示）
  function harvest(amount) {
    const isShe = state.side === "she";
    const foeOpen = isShe ? "H1" : "S1";   // 敌方显性
    const foeHidden = isShe ? "H2" : "S2"; // 敌方隐性
    const ownHidden = isShe ? "S2" : "H2"; // 本方隐性（全部转入这里）
    let moved = 0, fromOpen = 0, fromHidden = 0;
    if (amount >= 0) {
      const wantOpen = amount * 0.70, wantHidden = amount * 0.30;
      const a = step(foeOpen, ownHidden, wantOpen); fromOpen = a;
      let b = step(foeHidden, ownHidden, wantHidden); fromHidden = b;
      // 显性不足时从隐性补足，保证收割量足额
      if (a < wantOpen - 1) { const extra = step(foeHidden, ownHidden, wantOpen - a); fromHidden += extra; b += extra; }
      moved = fromOpen + fromHidden;
    } else {
      // 负收割：本方隐性池按 70/30 被敌方抽走（简化：全部从本方隐性出）
      moved = step(ownHidden, foeHidden, Math.abs(amount));
    }
    return { moved, fromOpen, fromHidden };
  }

  // 5.69 战绩→基础收割量（人）：大捷400-929万 / 中胜100-399万 / 胶着-99~99万 / 小败-100~-399万 / 大败-400~-929万
  const HARVEST_BASE = {
    "大捷": () => 4000000 + Math.floor(Math.random() * 5290001),
    "中胜": () => 1000000 + Math.floor(Math.random() * 2990001),
    "胶着": () => -990000 + Math.floor(Math.random() * 1980001),
    "小败": () => -3990000 + Math.floor(Math.random() * 2990001),
    "大败": () => -9290000 + Math.floor(Math.random() * 5290001)
  };
  // 系数 ×(0.5 + 战役序号×0.08)；结算时 battleNo 已 +=1，即第 N 战取值
  function harvestFactor() { return 0.5 + state.battleNo * 0.08; }

  function casualty(n) {
    const extra = state.C < CFG.chaosThreshold ? 1.5 : 1;
    const d = Math.min(n * extra, CFG.maxCasualties - state.D);
    // 按当前人口比例分摊减员
    const keys = ["H1", "H2", "C", "S2", "S1"];
    const totalPop = keys.reduce((s, k) => s + state[k], 0);
    if (totalPop <= 0) return 0;
    keys.forEach(k => { state[k] -= d * (state[k] / totalPop); });
    state.D += d;
    clampPop();
    return d;
  }

  // ---------- 存档 ----------
  function save() {
    if (!state || state.over) return;
    try { ProfileStore.set(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function load() {
    try {
      const raw = ProfileStore.get(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.over || !["human", "she"].includes(s.side)) return null;
      if (typeof s.idx !== "number" || typeof s.S1 !== "number") return null;
      // 兼容旧档：补齐种子与步数字段
      if (typeof s.seed !== "number") s.seed = (Math.random() * 0x7fffffff) | 0;
      if (typeof s.ap !== "number") s.ap = 3;
      if (typeof s.humanAP !== "number") s.humanAP = 3;
      if (typeof s.sheAP !== "number") s.sheAP = 3;
      if (typeof s.baseAP !== "number") s.baseAP = 3;
      if (typeof s.apMult !== "number") s.apMult = 1;
      if (typeof s.rust !== "number") s.rust = 0;
      if (typeof s.infiltrateCd !== "number") s.infiltrateCd = 0;
      if (typeof s.actionCd !== "object" || !s.actionCd) s.actionCd = {};
      if (typeof s.glyphBoost !== "number") s.glyphBoost = 0;
      if (typeof s.briefing !== "boolean") s.briefing = !!(s.holdingBattle && (!s.battleAnswers || !s.battleAnswers.some(x => x !== null)));
      return s;
    } catch (e) { return null; }
  }
  function hasSave() { return load() !== null; }
  function clearSave() { try { ProfileStore.remove(SAVE_KEY); } catch (e) {} }

  // ---------- 开场背景故事（进入决战前的叙事弹窗） ----------
  let introBoostMode = "strong"; // 5.68 佘阵营难度：strong(默认) / standard
  function setIntroBoost(mode, btn) {
    introBoostMode = mode;
    document.querySelectorAll(".v4-diff-btn").forEach(b => b.classList.remove("on"));
    if (btn) btn.classList.add("on");
  }
  function showIntro(sideChoice) {
    const side = sideChoice === "random" ? (Math.random() < 0.5 ? "human" : "佘") : (sideChoice === "human" ? "人类" : "佘");
    const isShe = sideChoice === "she";
    const diffBlock = isShe ? `<div style="margin-top:12px;padding:10px 12px;background:#031109;border:1px solid var(--green-border);border-radius:6px">
        <div style="font-size:12px;color:var(--green-bright);margin-bottom:8px">佘阵营难度（仅你执掌佘阵营时生效）</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm v4-diff-btn ${introBoostMode === "strong" ? "on" : ""}" onclick="GameV4.setIntroBoost('strong',this)">强势 · 推荐（起手更强、佘化加速、胜利线85%）</button>
          <button class="btn btn-sm v4-diff-btn ${introBoostMode === "standard" ? "on" : ""}" onclick="GameV4.setIntroBoost('standard',this)">标准 · 原难度（与人类局佘AI一致）</button>
        </div>
      </div>` : "";
    window.ShefaApp.showModal(
      "【序章 · 外交大厦的第一枪】泛佘历 118 年 12 月 31 日",
      `<div style="font-size:14px;line-height:2;color:var(--ink-white);max-height:56vh;overflow:auto;padding-right:8px">
        <p style="color:#ffd54f;font-weight:bold;margin-bottom:10px">那一夜，墨绿色的禄位兵踩着碎玻璃走进了外交大厦。</p>
        <p>海事特别行政区长官<strong>滕亥雕（Teng Diu）</strong>拒不下跪。他穿着那身深蓝礼服，站在大厦中庭，把最后一份人类主权声明念完，然后被当作"旧人类买办"祭了旗。</p>
        <p>枪声响起的那一刻，光辉国的宣传机括把它写成了"正义第一枪"；可在无数地下收音机前，那声枪响成了人类倒计时的起点。</p>
        <p>从泛佘历 119 年到 125 年，人佘两大阵营的推演塔与算力网全面对撞。硕学宗师、语言战魔女、无芯者、潜佘死士……六年间，双方把整颗星球当成棋盘，一寸一寸地争夺着"人心"这块最后的战场。</p>
        <p style="color:var(--green-bright);margin-top:12px">如今，轮到你执掌 <strong>${side}阵营</strong>。这一枪的回声，将在你手里结束，或者继续。</p>
        ${diffBlock}
      </div>
      <div style="margin-top:14px;text-align:right">
        <button class="btn" onclick="ShefaApp.closeModal()">再想想</button>
        <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV4.start('${sideChoice}',false,'${introBoostMode}')">接受命运 · 进入决战</button>
      </div>`
    );
  }

  // ---------- 开局 ----------
  function start(sideChoice, fromSave, boostMode) {
    if (fromSave) {
      const s = load();
      if (s) {
        state = s;
        log(`【续档恢复】战局还原至 ${dateStr(state.idx, state.day)}，第 ${state.battleNo}/10 战后。`, true);
        render();
        return;
      }
    }
    const side = sideChoice === "random" ? (Math.random() < 0.5 ? "human" : "she") : sideChoice;
    // 5.68 玩家执掌佘阵营时默认「强势」加成；「标准」关掉加成；玩家是人类时一律不加成
    const boosted = side === "she" && boostMode !== "standard";
    let S1 = CFG.initial.S1, S2 = CFG.initial.S2;
    if (boosted) { S1 = CFG.sheBoost.S1; S2 = CFG.sheBoost.S2; }
    state = {
      active: true, over: false, side, sheBoostOn: boosted,
      seed: (Math.random() * 0x7fffffff) | 0,
      idx: 0, day: 0, battleNo: 0,
      H1: CFG.initial.H1, H2: CFG.initial.H2, C: CFG.initial.C,
      S2: S2, S1: S1, D: 0,
      gdp: 100, morale: 100,
      baseAP: 3, apMult: 1, humanAP: 3, sheAP: 3, ap: 3, infiltrateCd: 0, actionCd: {}, lastEvent: null,
      sheOut: false, chipFogCleared: false, fogRate: 0.18,
      lockedButtons: 0, illegalPhase: false,
      relics: ["teng_diu"], // 滕亥雕《外交大厦残章》开局自带
      holdingBattle: null, battleClock: null, battleAnswers: [], briefing: false,
      logs: [], lastAction: ""
    };
    clearSave();
    calcMonthlyAP();
    log(`【人佘大决战开启】你执掌：${side === "human" ? "人类阵营" : "佘阵营"}。滕亥雕（Teng Diu）已于 118.12.31 外交大厦殉职，第一枪已响。`, true);
    if (boosted) log(`【佘帅加成·强势】起手显性佘性提升至 ${(S1/10000).toFixed(0)}万、隐性 ${(S2/10000).toFixed(0)}万；月末佘化加速、行动转化×1.4、胜利线放宽至85%、出车前60%可速胜。（玩家是人类时此加成不生效）`, true);
    log(`【步数博弈】本月基础步数 ${state.baseAP}，态势倍率 ${state.apMult}x（人 ${state.humanAP} 步 / 佘 ${state.sheAP} 步）——按双方显性占比动态裁定。`, true);
    log(`【芯片迷雾警告】人类面板 H1/H2 含芯片伪造虚高（虚报率 ${(state.fogRate * 100).toFixed(0)}%），须「无芯者剥离」或第 5 战读心揭穿。`);
    if (window.ShefaAudio) ShefaAudio.initHum();
    save();
    render();
  }

  // ---------- 行动指令池 ----------
  function actions(side) {
    const h = side === "human";
    const pool = h ? [
      { id: "memorial", name: "纪念滕亥雕（Teng Diu）", desc: "凝聚人心：C→H2→H1，士气+8", cost: 1, run() { const n = pullHuman(1800000, 1); state.morale = Math.min(120, state.morale + 8); log(`纪念滕亥雕（Teng Diu）：${(n/10000).toFixed(0)}万人心凝聚。`, true); } },
      { id: "detox", name: "反 AI 戒断与真实社交", desc: "唤醒 C→H2，减缓车锈/侵蚀", cost: 1, run() { const n = step("C", "H2", 2600000); log(`反 AI 戒断：${(n/10000).toFixed(0)}万人脱离麻木。`); } },
      { id: "persuade", name: "策反佘民 · 争取隐性佘性", desc: "常规夺回：S2→H1，GDP-5、士气-3（无冷却，人类翻盘基石）", cost: 2, run() { const cap = alive() * 0.90; const room = Math.max(0, cap - state.H1); const n = Math.min(room, state.S2 * 0.18, alive() * 0.10); step("S2", "H1", n); state.gdp = Math.max(0, state.gdp - 5); state.morale = Math.max(0, state.morale - 3); log(`【策反佘民】${(n/10000).toFixed(0)}万隐性佘性跨格归位人类（GDP-5，士气-3）。`, true); } },
      { id: "infiltrate", name: "无芯者渗透夺岛 · 直取显性佘性", desc: "常规夺回：S1→H1，GDP-10并附带少量减员，冷却1月（唯一稳定削减S1的常规手段）", cost: 3, avail: () => !state.infiltrateCd, run() { const cap = alive() * 0.90; const room = Math.max(0, cap - state.H1); const n = Math.min(room, state.S1 * 0.15, alive() * 0.08); step("S1", "H1", n); state.gdp = Math.max(0, state.gdp - 10); const d = casualty(n * 0.12); state.infiltrateCd = 1; log(`【渗透夺岛】${(n/10000).toFixed(0)}万显性佘性强攻归位，减员 ${(d/10000).toFixed(0)}万，冷却1月。`, true); } },
      { id: "wonder", name: "硕学物理奇观基建", desc: "GDP+20，微增混沌层", cost: 1, avail: () => state.battleNo < 8, run() { state.gdp = Math.min(150, state.gdp + 20); step("H2", "C", 800000); log("硕学奇观建成：GDP+20。"); } },
      { id: "antirust", name: "秘密防锈维保", desc: "GDP-5，压制门锁锈蚀", cost: 1, avail: () => !state.sheOut, run() { state.gdp = Math.max(0, state.gdp - 5); state.rust = Math.max(0, (state.rust||0) - 8); log("防锈维保：锈蚀度-8%。"); } },
      { id: "broadcast", name: "「人类之声」战时广播", desc: "按 H1 占比拉拢，抵消佘丽语言战", cost: 1, avail: () => state.battleNo < 9, run() { const n = pullHuman(2200000, 1); log(`人类之声广播：拉拢 ${(n/10000).toFixed(0)}万。`); } },
      { id: "volunteer", name: "国际纵队跨区驰援", desc: "月末佘侵蚀减半，降低己方减员", cost: 2, avail: () => state.battleNo >= 3 && state.battleNo <= 9, run() { state.volunteerShield = true; log("国际纵队驰援：本月末佘侵蚀减半。"); } },
      { id: "chip surgery", name: "「无芯者」强制剥离手术", desc: "永久降低芯片迷雾与转化率", cost: 2, avail: () => state.battleNo >= 6, run() { state.chipFogCleared = true; state.fogRate = 0; log("无芯者剥离完成：芯片迷雾彻底清除！", true); } },
      { id: "poetry", name: "「人之声」诗歌绘画动员", desc: "0 GDP，稳固道心防崩盘", cost: 0, run() { state.morale = Math.min(120, state.morale + 5); log("诗歌绘画动员：道心稳固，士气+5。"); } },
      { id: "martial", name: "丰志铭战时戒严令", desc: "强拉 H1，但大批 H2 跨格踹入 S2", cost: 2, avail: () => state.battleNo >= 4, run() { const n = step("H2", "H1", 3000000); step("H2", "S2", 5000000); log(`戒严令：${(n/10000).toFixed(0)}万归位，但5000万H2被踹入隐性佘性。`, true); } },
      { id: "gamble", name: "歪歪猪伪装渗透（赌博）", desc: "押注H1的10%-40%，赢抢回S1，输全额赔并减员", cost: 2, avail: () => state.battleNo >= 7, run() { const stake = Math.floor(state.H1 * (0.1 + Math.random() * 0.3)); if (Math.random() < 0.5) { step("S1", "H1", stake); log(`渗透成功：抢回 ${(stake/10000).toFixed(0)}万！`, true); } else { step("H1", "S1", stake); const d = casualty(stake * 0.2); log(`渗透失败：折损 ${(stake/10000).toFixed(0)}万并减员 ${(d/10000).toFixed(0)}万。`, true); } } },
      { id: "counteroffensive", name: "「余字」全境决死总反攻", desc: "出车后专属：累计反推≤45%，H1占比封顶60%", cost: 3, avail: () => state.sheOut, run() { const cap = alive() * 0.60; const room = Math.max(0, cap - state.H1); const n = Math.min(room, alive() * 0.12); step("S1", "H1", n); step("S2", "H1", n * 0.5); log(`余字总反攻：${((n+n*0.5)/10000).toFixed(0)}万归位（H1封顶60%）。`, true); } },
      { id: "audit", name: "忠诚度审计（揭穿芯片迷雾）", desc: "即时揭穿虚假报表，看到真实底牌", cost: 1, run() { state.chipFogCleared = true; state.fogRate = 0; log("【读心审计】800万「显性人类」秘密转移资产，200万早转隐性佘性——虚高水分被戳穿！", true); } },
      { id: "directGrab", name: "【减员满】强攻显性佘性", desc: "减员达6000万上限时的保底：直接从S1抢200万转入H2", cost: 2, avail: () => state.D >= CFG.maxCasualties, run() { const n = step("S1", "H2", 2000000); log(`【强攻】越过减员上限，直接从显性佘性强抢 ${(n/10000).toFixed(0)}万转入隐性人性！`, true); } }
    ] : [
      { id: "zong_defense", name: "Zong She · 24小时工作制辩护", desc: "激活Zong She Buff：C→S2→S1", cost: 1, run() { state.zongBuff = true; const n = pullShe(2400000, 1.2); log(`Zong She 辩护：${(n/10000).toFixed(0)}万被感化皈依。`, true); } },
      { id: "ai_chip", name: "芯片底层 AI 佘化", desc: "污染 H2→C→S2，加大芯片迷雾", cost: 1, run() { step("H2", "C", sheAmt(2000000)); step("C", "S2", sheAmt(1500000)); if (!state.chipFogCleared) state.fogRate = Math.min(0.25, state.fogRate + 0.03); log("芯片底层佘化：迷雾虚报率上升。"); } },
      { id: "language", name: "佘丽语言宣传战", desc: "S2→S1，加速字形侵蚀", cost: 1, run() { const n = step("S2", "S1", sheAmt(2200000)); state.glyphBoost = (state.glyphBoost||0) + 0.05; log(`佘丽语言战：${(n/10000).toFixed(0)}万转显性佘性。`, true); } },
      { id: "kaifu", name: "白开复 GDP 财政放血", desc: "抽干人类GDP并拉拢", cost: 2, avail: () => !state.sheOut, run() { state.gdp = Math.max(0, state.gdp - 20); const n = pullShe(1500000, 1); log(`白开复放血：GDP-20，拉拢 ${(n/10000).toFixed(0)}万。`); } },
      { id: "mindread", name: "读佘心术曝光资产外逃", desc: "第5战后：大批H1跌落H2/C", cost: 2, avail: () => state.battleNo >= 5, run() { step("H1", "H2", sheAmt(4000000)); step("H2", "C", sheAmt(2000000)); log("读佘心术：800万高官资产外逃曝光，人类阵营动摇！", true); } },
      { id: "rust", name: "百年静默锈蚀共振", desc: "加速门锁锈蚀", cost: 2, avail: () => !state.sheOut, run() { state.rust = Math.min(100, (state.rust||0) + 15); log("静默共振：锈蚀+15%。"); } },
      { id: "kimpin", name: "佘金鹏无痛高压清剿", desc: "强行收割人口并制造高减员", cost: 2, run() { const n = pullShe(3000000, 1); const d = casualty(2000000); log(`高压清剿：收割 ${(n/10000).toFixed(0)}万，减员 ${(d/10000).toFixed(0)}万。`, true); } },
      { id: "hu_kim", name: "葡金挑动内乱与屠戮", desc: "削减人类下回合步数", cost: 2, run() { state.humanNextPenalty = 1; const d = casualty(1500000); log(`葡金内乱：人类下回合-1步，减员 ${(d/10000).toFixed(0)}万。`); } },
      { id: "shedolf", name: "佘头老 1.1亿梦魇威慑", desc: "人类本回合拉拢效率腰斩", cost: 3, run() { state.humanHalved = true; log("佘头老梦魇威慑：人类拉拢效率腰斩！", true); } },
      { id: "trap", name: "【0步陷阱】翻窗而出", desc: "点击即哲学破产判负", cost: 0, trap: true, avail: () => !state.sheOut, run() { endGame(false, "哲学根基崩塌：你沾染了人类的投机与变通，佘辉主义本体论当场破产！"); } },
      { id: "sheyou", name: "全面推行佘有制与佘光计划", desc: "出车后专属：加速推进至124.12.35", cost: 3, avail: () => state.sheOut, run() { const n = pullShe(3500000, 1.3); log(`佘有制全面推行：${(n/10000).toFixed(0)}万归佘。`, true); } },
      { id: "tower_radiation", name: "百万米思想塔辐射", desc: "佘帅专属：耗GDP20，大范围 C→S2→S1", cost: 2, avail: () => state.sheBoostOn, run() { state.gdp = Math.max(0, state.gdp - 20); const n = step("C", "S2", sheAmt(4000000)); const m = step("S2", "S1", sheAmt(2000000)); log(`思想塔辐射：${((n+m)/10000).toFixed(0)}万归佘（GDP-20）。`, true); } },
      { id: "directGrab", name: "【减员满】强攻显性人性", desc: "减员达6000万上限时的保底：直接从H1抢200万转入S2", cost: 2, avail: () => state.D >= CFG.maxCasualties, run() { const n = step("H1", "S2", 2000000); log(`【强攻】越过减员上限，直接从显性人性强抢 ${(n/10000).toFixed(0)}万转入隐性佘性！`, true); } }
    ];
    return pool.filter(a => !a.avail || a.avail());
  }

  // 夺血指令：跨阵营直取份额，用完须冷却（1个月=1，2个月=2）
  const BLOOD_CD = {
    persuade: 1, infiltrate: 2, gamble: 2, counteroffensive: 1,
    zong_defense: 1, ai_chip: 1, language: 1, kaifu: 2,
    mindread: 2, kimpin: 2, sheyou: 1, tower_radiation: 2, directGrab: 2
  };
  function cdLeft(id) { return (state && state.actionCd && state.actionCd[id]) || 0; }

  function doAction(id) {
    if (!state || state.over || state.holdingBattle) return;
    if (state.lockedButtons > 0) { log("【非法日历】按钮被历法委员会强行锁死！", true); return; }
    if (cdLeft(id) > 0) { log(`【冷却中】${id} 尚需 ${cdLeft(id)} 个月才能再次执行。`, true); return; }
    const a = actions(state.side).find(x => x.id === id);
    if (!a || state.ap <= 0) return;
    state.ap -= a.cost;
    a.run();
    if (BLOOD_CD[id] && !a.trap) {
      if (!state.actionCd) state.actionCd = {};
      state.actionCd[id] = BLOOD_CD[id];
      log(`【夺血冷却】${a.name} 进入 ${BLOOD_CD[id]} 个月冷却。`);
    }
    checkWin();
    save();
    render();
  }

  // 敌方 AI 回合：按自己的步数预算行动（移植自 V3 的博弈节奏）
  function runAIOpponent() {
    const foeSide = state.side === "human" ? "she" : "human";
    let ap = foeSide === "she" ? state.sheAP : state.humanAP;
    const acts = [];
    while (ap > 0) {
      if (foeSide === "she") {
        // 蛇光辉阵营 AI：车内静默 / 锈蚀共振 / AI佘化 / 出车后强攻
        if (!state.sheOut && rnd() < 0.30) { ap -= 1; acts.push("车内静默静观"); continue; }
        if (!state.sheOut) {
          if (ap >= 2 && state.rust < 95 && rnd() < 0.45) {
            ap -= 2;
            state.rust = Math.min(100, (state.rust || 0) + Math.max(4.5, state.hidden * 0.14));
            acts.push("静默氧化共振");
          } else { ap -= 1; step("H2", "S2", 2600000); acts.push("AI 算法佘化"); }
        } else {
          if (ap >= 3 && state.idx >= 37 && rnd() < 0.45) {
            ap -= 3; step("H1", "S1", 5500000); step("S2", "S1", 4500000); acts.push("点亮百万米思想塔");
          } else if (ap >= 2) {
            ap -= 2; step("S2", "S1", state.S2 * 0.25); acts.push("禄位兵大审查");
          } else { ap -= 1; step("H2", "S2", 3000000); acts.push("推行佘有制"); }
        }
      } else {
        // 人类阵营 AI：科研回血 / 营救 / 戒断 / 防锈
        if (state.gdp < 25) { ap -= 1; state.gdp = Math.min(150, state.gdp + 20); step("H2", "C", 800000); acts.push("硕学奇观回血"); }
        else if (state.S2 >= 2000000 && state.gdp >= 6) {
          ap -= 1; state.gdp -= 6;
          let wake = state.lostLeader ? 5 : 10;
          if (state.sheBoostOn) wake = CFG.sheBoost.aiWake; // 5.68 玩家执掌佘时，人类AI戒断回拉减半
          step("S2", "H1", Math.min(state.S2, wake * 100000));
          acts.push("反 AI 戒断");
        } else { ap -= 1; state.gdp = Math.min(150, state.gdp + 15); acts.push("维持第二国际运转"); }
      }
    }
    if (acts.length) log(`【敌方回合 · ${foeSide === "she" ? "蛇光辉" : "理学冬"}】执行：${acts.join(" → ")}。`);
  }

  function endMonth() {
    if (!state || state.over || state.holdingBattle) return;
    const prevBattle = state.battleNo;
    // 敌方按自己步数先行行动
    runAIOpponent();
    // 月末自然演化（玩家执掌佘阵营且开强势加成时加速佘化）
    let erode = state.sheOut ? 0.07 : 0.05;
    if (state.sheBoostOn) erode = state.sheOut ? CFG.sheBoost.erodeOut : CFG.sheBoost.erodeBase;
    if (state.rescued) erode *= 0.5;
    if (state.volunteerShield) { erode *= 0.5; state.volunteerShield = false; }
    const conv = step("H2", "S2", state.H2 * erode) + step("C", "S2", state.C * erode * 0.3);
    // 5.68 混沌层再生：人口长期沉淀在 H1/S1 两端会让中间层(C/H2/S2)枯竭，
    // 导致所有 step("C"...) 动作归零、数值看似冻结。每月从两端按比例回补混沌层，
    // 保证争夺链永远有活水（世界观：未定型者持续产生）。
    const cFloor = alive() * 0.04;
    if (state.C < cFloor) {
      const need = cFloor - state.C;
      const donors = state.H1 + state.S1;
      if (donors > 0) {
        step("H1", "C", need * (state.H1 / donors));
        step("S1", "C", need * (state.S1 / donors));
      }
    }
    state.gdp = Math.min(150, state.gdp + (state.relics.includes("lixuedong") ? 0 : 5));
    state.morale = Math.max(0, state.morale - (state.relics.includes("maimang") ? 0.7 : 1));
    if (state.infiltrateCd > 0) state.infiltrateCd -= 1;
    // 夺血指令冷却递减
    if (state.actionCd) for (const k in state.actionCd) { if (state.actionCd[k] > 0) state.actionCd[k] -= 1; }

    // 月度时局：每月抽一个影响本方阵营的随机事件
    rollMonthlyEvent();

    state.idx += 1;
    state.day = 0;
    calcMonthlyAP();
    if (state.humanNextPenalty && state.side === "human") state.ap = Math.max(1, state.ap - 1);
    state.humanNextPenalty = 0;

    log(`【月末结算】隐性佘性侵蚀 ${(conv/10000).toFixed(0)}万，士气 ${state.morale.toFixed(0)}%。`);
    log(`【步数裁定】基础 ${state.baseAP} × 态势 ${state.apMult}x → 人 ${state.humanAP} 步 / 佘 ${state.sheAP} 步。`, true);

    // 出车判定：最晚 123.02（idx 14）
    if (!state.sheOut && state.idx >= 14) {
      state.sheOut = true;
      log("【蛇光辉破车而出】三位一体归位！S2→S1 跨格雪崩，佘阵营增幅 1.35x！", true);
      // S2 直接激活为 S1
      step("S2", "S1", state.S2 * 0.5);
      if (window.ShefaAudio) ShefaAudio.sheExit && ShefaAudio.sheExit();
    }

    // 战役触发：到达或越过该月份即触发，避免错过
    const bt = CFG.battles[state.battleNo];
    if (bt && state.idx >= bt.idx) { openBattle(bt); return; }
    // 非法日历阶段
    if (state.idx >= 71) { handleIllegalCalendar(); return; }

    checkWin();
    save();
    render();
  }

  // ---------- 十大战役 ----------
  function battleContent(id) {
    // 5.68 按玩家阵营取题：人类视角 / 佘阵营视角，权重语义均为「对本方有利程度」
    const side = state && state.side === "she" ? "she" : "human";
    return (window.BATTLE_CONTENT && window.BATTLE_CONTENT.get(id, side)) || null;
  }

  // 战役触发：先弹出「战役故事」弹窗，讲这场战役为何爆发、谁在其中
  function openBattle(bt) {
    if (state.battleTimer) { clearInterval(state.battleTimer); state.battleTimer = null; }
    state.holdingBattle = bt;
    state.briefing = true;
    state.battleAnswers = Array(5).fill(null);
    state.battleClock = 15;
    log(`【第 ${bt.id} 战 · ${bt.date}】${bt.theme}——战史故事已送达，等待统帅阅毕。`, true);
    save();
    const content = battleContent(bt.id) || {};
    const story = content.brief || "战史档案缺失。";
    const sideNote = state.side === "she"
      ? "你现在执掌佘阵营。以下决策题以佘方立场展开——历史由胜利者书写，这一次由你执笔。"
      : "你现在执掌人类阵营。以下决策题以人类防卫立场展开——守住人性，或彻底归顺。";
    if (window.ShefaApp) window.ShefaApp.showModal(
      `📖 【第 ${bt.id} 战 · ${bt.date}】${bt.theme}`,
      `<div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:10px;letter-spacing:1px">━━ 战史纪事 · 泛佘历 ${bt.date} ━━</div>
       <div style="font-size:14.5px;line-height:2.1;color:var(--ink-white);white-space:pre-wrap">${story}</div>
       <div style="margin-top:12px;padding:10px 12px;background:#031109;border-left:3px solid #ffd54f;font-size:12px;color:#ffd54f;line-height:1.8">${sideNote}</div>
       <div style="margin-top:16px;padding:12px 14px;background:#031109;border-left:3px solid var(--green-bright);font-size:12.5px;color:var(--ink-muted);line-height:1.9">
         此役为十大战役之第 ${state.battleNo} 战。史实已载入档案，但战局走向仍在你手——阅毕请进入战前简报，做出你的抉择。
       </div>
       <div style="margin-top:16px;text-align:right">
         <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV4.showBattleBriefing()">阅毕 · 进入战前简报 ▶</button>
       </div>`
    );
    render();
  }

  // 故事阅毕后，重显战前简报面板（简报内容在 render 的 briefing 分支里）
  function showBattleBriefing() {
    render();
  }

  // 从简报进入实际答题，启动 15 秒/题计时
  function beginBattle() {
    if (!state || !state.holdingBattle || !state.briefing) return;
    state.briefing = false;
    if (window.ShefaAudio) ShefaAudio.battleMode && ShefaAudio.battleMode(true);
    log(`【第 ${state.holdingBattle.id} 战】75 秒决策开始——5 题连答，每题 15 秒。`, true);
    save();
    render();
    if (state.battleTimer) clearInterval(state.battleTimer);
    state.battleTimer = setInterval(() => {
      if (!state || state.over || !state.holdingBattle || state.briefing) { clearInterval(state.battleTimer); return; }
      state.battleClock -= 1;
      const el = document.getElementById("v4-battle-clock");
      if (el) el.textContent = state.battleClock + "s";
      if (state.battleClock <= 0) {
        // 超时视为最不利选项
        const i = state.battleAnswers.findIndex(x => x === null);
        if (i >= 0) state.battleAnswers[i] = 3;
        state.battleClock = 15;
        if (state.battleAnswers.every(x => x !== null)) resolveBattle();
        else render();
      }
    }, 1000);
  }

  function answerBattle(q, opt) {
    if (!state || !state.holdingBattle || state.briefing) return;
    state.battleAnswers[q] = opt;
    if (state.battleAnswers.every(x => x !== null)) resolveBattle();
    else { state.battleClock = 15; render(); }
  }

  function resolveBattle() {
    if (state.battleTimer) { clearInterval(state.battleTimer); state.battleTimer = null; }
    const bt = state.holdingBattle;
    const content = battleContent(bt.id);
    // 5.68 按每题选项权重求和：0=对本方最有利，3=对本方最不利（题库已按阵营取，玩家不可见）
    let score = 0;
    state.battleAnswers.forEach((ansIdx, i) => {
      const opt = content && content.qs[i] && content.qs[i].o[ansIdx];
      score += opt ? opt.w : 3; // 超时或异常按最不利计
    });
    state.lastBattleScore = score;
    // 5.69 五档战绩（score 0-15，越小越有利本方）
    const outcome = score <= 3 ? "大捷" : score <= 6 ? "中胜" : score <= 9 ? "胶着" : score <= 12 ? "小败" : "大败";
    state.battleNo += 1;
    state.holdingBattle = null;
    state.briefing = false;
    if (window.ShefaAudio) ShefaAudio.battleMode && ShefaAudio.battleMode(false);

    // 5.69 战役收割：直接从敌方显性(70%)+隐性(30%)抽人，全部转入本方隐性
    const base = HARVEST_BASE[outcome]();
    const amount = Math.round(base * harvestFactor());
    const sideName = state.side === "she" ? "佘方" : "人类";
    const hr = harvest(amount);
    if (amount > 0) {
      log(`【${sideName}${outcome}】${bt.theme}：收割敌方 ${(hr.moved/10000).toFixed(0)}万（显性 ${(hr.fromOpen/10000).toFixed(0)}万 + 隐性 ${(hr.fromHidden/10000).toFixed(0)}万），全部转入本方隐性。`, true);
    } else if (amount < 0) {
      log(`【${sideName}${outcome}】${bt.theme}：本方隐性被反收割 ${(hr.moved/10000).toFixed(0)}万！`, true);
    } else {
      log(`【${sideName}${outcome}】${bt.theme}：双方胶着，人口无实质变化。`);
    }

    // 英雄陨落 → 遗物
    if (bt.id === "WAR-05") log("【剧情】班玄穹、寮宇第五战后彻底觉醒放弃绥靖；姚薇外逃澳门建伪第四国际。", true);
    if (bt.id === "WAR-08") { state.relics.push("lixuedong"); log("【理学冬陨落】第八战道心崩碎呕血，化作遗物《断裂的游标卡尺》——无芯者剥离代价减半。", true); }
    if (bt.id === "WAR-09") {
      state.relics.push("maimang"); state.relics.push("halenyu");
      log("【第九战】麦芒殉职→《滚烫的红色推杆》；海兰余失踪→《最后一笔出头》，免疫字形侵蚀。", true);
    }
    if (bt.id === "WAR-10") log("【第十战】班玄穹、寮宇殉国；七号五最后播报后失踪；棕同学（Zong She）接管历法。", true);

    // 芯片迷雾揭穿
    if (bt.id === "WAR-05" && !state.chipFogCleared) { state.chipFogCleared = true; state.fogRate = 0; log("【读心术】芯片迷雾被彻底揭穿，真实人口底牌显现！", true); }

    checkWin();
    save();
    render();
  }

  // ---------- 非法日历 ----------
  function handleIllegalCalendar() {
    if (!state.illegalPhase) state.day = 31;
    state.illegalPhase = true;
    if (state.day >= 35) { endGame(false, "佘光普照：人类被集体吞噬", "124年12月35日，棕同学（Zong She）按下执行键，墨绿强光吞噬最后抵抗。"); return; }
    if (state.day === 31) { log("【历法异常】124年12月31日之后，日历诡异跳出了 32 日——棕同学（Zong She）已接管历法校准委员会！", true); }
    if (state.day >= 32 && state.day <= 34) {
      state.lockedButtons = 2;
      log(`【非法日历 12月${state.day}日】每天强行锁死 2 个人类行动按钮！`, true);
      if (window.ShefaAudio) ShefaAudio.illegalCalendar && ShefaAudio.illegalCalendar();
    }
    if (checkWin()) return;
    save();
    render();
  }

  function nextDay() {
    if (!state || state.over || !state.illegalPhase) return;
    state.day += 1;
    state.lockedButtons = state.day >= 32 && state.day <= 34 ? 2 : 0;
    if (state.day >= 35) { endGame(false, "佘光普照：人类被集体吞噬", "124年12月35日，全屏仅剩「接受佘光普照」，人类文明被彻底吞噬。"); return; }
    handleIllegalCalendar();
  }

  function finalAccept() {
    endGame(false, "佘光普照：人类被集体吞噬", "你按下「接受佘光普照」，泛佘历在 124.12.35 永恒定格。");
  }

  // ---------- 胜负 ----------
  function checkWin() {
    if (!state || state.over) return false;
    const s1Ratio = state.S1 / alive();
    const boost = !!state.sheBoostOn;
    const sheWinLine = boost ? CFG.sheBoost.winThreshold : CFG.sheWinThreshold;
    const pctLabel = Math.round(sheWinLine * 100) + "%";
    if (state.side === "she" && !state.sheOut) {
      // 强势加成：出车前佘性≥60% 即可速胜
      if (boost && s1Ratio >= CFG.sheBoost.earlyWinRatio) {
        endGame(true, "佘阵营提前大捷", "出车前佘性已突破60%，全球瞬间佘化！"); return true;
      }
      if (!boost && s1Ratio >= CFG.sheWinThreshold) {
        endGame(true, "佘阵营提前大捷", "出车前佘性已突破90%，全球瞬间佘化！"); return true;
      }
    }
    if (state.side === "human" && state.sheOut && state.H1 / alive() >= CFG.humanWinThreshold && state.idx <= 71) {
      endGame(true, "人性光芒计划成功", "H1/存活突破90%，彻底摒除佘辉主义，人类文明重见曙光！"); return true;
    }
    if (state.side === "she" && state.sheOut && s1Ratio >= sheWinLine) {
      endGame(true, "佘光计划全面胜利", `全球佘性突破${pctLabel}，纯佘纪元降临！`); return true;
    }
    return false;
  }

  // 回到开局选择界面（截图中的初始页）
  function resetToIntro() {
    if (state && state.battleTimer) { clearInterval(state.battleTimer); state.battleTimer = null; }
    state = null;
    clearSave();
    if (window.GlyphErosion) GlyphErosion.reset();
    render();
  }

  function endGame(win, title, detail) {
    if (!state) return;
    state.over = true;
    state.win = win;
    clearSave();
    if (state.battleTimer) { clearInterval(state.battleTimer); state.battleTimer = null; }
    if (window.ShefaAudio) win ? ShefaAudio.victory() : ShefaAudio.execRed();
    render();
    if (window.ShefaApp) ShefaApp.showModal(
      `${win ? "【胜利】" : "【败局】"} ${title}`,
      `<p>${detail}</p>
       <div class="card" style="background:#031109">
         <div>终局：${dateStr(state.idx, state.day)} ｜ 第 ${state.battleNo}/10 战</div>
         <div>H1 ${pct(state.H1)} ｜ H2 ${pct(state.H2)} ｜ C ${pct(state.C)} ｜ S2 ${pct(state.S2)} ｜ S1 ${pct(state.S1)}</div>
         <div>累计减员 ${(state.D/10000).toFixed(0)}万 / 上限 6000万 ｜ 蛇光辉出车：${state.sheOut ? "已出车" : "未出车"}</div>
         <div>遗物：${state.relics.join("、")}</div>
       </div>
       ${win && state.side === "human" ? `
       <div style="margin-top:12px;padding:12px 14px;background:#031109;border:1px solid var(--green-bright);border-radius:6px">
         <div style="color:#ffd54f;font-weight:bold;margin-bottom:6px">🔑 【软流层据点 · 前段密匙已发放】</div>
         <div style="font-size:13px;line-height:1.8">你为人类守住了理性的火种。理性三巨头将前段密匙交到你手上：</div>
         <div style="margin-top:8px">前半段密码：<code style="font-size:16px;padding:2px 8px;background:#000;color:#7fff9f;border:1px solid #2e7d32;letter-spacing:1px;">0929</code></div>
         <div style="font-size:12px;color:var(--ink-muted);margin-top:6px">请与 V2.0 基层人佘斗争《微光火种》结局发放的后段密码拼接，解锁「人类软流层据点」。</div>
       </div>` : ""}
       <div style="margin-top:14px;text-align:right">
         <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV4.resetToIntro()">返回开局界面</button>
       </div>`
    );
  }

  // ---------- 渲染 ----------
  function render() {
    const root = document.getElementById("panel-v4");
    if (!root) return;
    if (!state || state.over) {
      const saved = load();
      const resumeBtn = saved ? `<button class="btn btn-primary" onclick="GameV4.start(null,true)">▶ 续档：${dateStr(saved.idx, saved.day)}</button>` : "";
      root.innerHTML = `
        <div class="card" style="text-align:center;padding:32px 20px">
          <h2 style="color:var(--green-bright);margin-bottom:10px">泛佘历 119.01 – 124.12.35 · 人佘大决战（5.0 资料片）</h2>
          <p style="color:var(--ink-muted);max-width:780px;margin:0 auto 20px;font-size:14px;line-height:1.8">
            五态光谱人口池（1亿人）· 十大战役（75秒5题）· 芯片迷雾虚假报表 · 英雄遗物 · 字形侵蚀 UI · 人类之声电台 · 非法日历<br>
            <strong>人类唯一胜机</strong>：蛇光辉出车后，124.12.34 前令 H1/存活 ≥ 90%，启动「人性光芒计划」。<br>
            <strong>佘阵营</strong>：出车前绝不失败，S1/存活 ≥ 90% 随时获胜；拖到 124.12.35 则「佘光普照」。<br>
            姓名校准：滕亥雕 = Teng Diu ｜ 棕同学 = Zong She
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">
            ${resumeBtn}
            <button class="btn ${saved ? "" : "btn-primary"}" onclick="GameV4.showIntro('random')">🎲 随机阵营</button>
            <button class="btn" onclick="GameV4.showIntro('human')">扮演人类阵营</button>
            <button class="btn" onclick="GameV4.showIntro('she')">扮演佘阵营</button>
          </div>
        </div>`;
      return;
    }

    const r = reportH();
    const acts = actions(state.side);
    const buf = state.C < CFG.chaosThreshold;
    root.innerHTML = `
      <div class="card v4-header">
        <div class="card-title">
          <span>⚔️ ${dateStr(state.idx, state.day)} ｜ ${state.side === "human" ? "人类阵营" : "佘阵营"} ｜ 第 ${state.battleNo}/10 战</span>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="tag" style="border-color:var(--green-bright)">本月步数：你 ${state.ap} ｜ 人 ${state.humanAP} / 佘 ${state.sheAP}（基础${state.baseAP} × ${state.apMult}x）</span>
            ${state.sheOut ? '<span class="tag">蛇光辉已出车 · 佘方1.35x</span>' : '<span class="tag tag-muted">蛇光辉锈车静默中</span>'}
            ${state.illegalPhase ? `<span class="tag" style="border-color:#ef4444;color:#fecaca">非法日历 12月${state.day}日${state.day>=32?" · 锁死"+state.lockedButtons+"按钮":""}</span>` : ""}
            <button class="btn btn-sm" onclick="GameV4.resetToIntro()">返回开局界面</button>
          </div>
        </div>
        <div class="v4-spectrum">
          ${[
            ["H1 显性人性", state.H1, "v4-h1"], ["H2 隐性人性", state.H2, "v4-h2"],
            ["C 混沌性", state.C, "v4-c"], ["S2 隐性佘性", state.S2, "v4-s2"], ["S1 显性佘性", state.S1, "v4-s1"]
          ].map(([label, val, cls]) => `
            <div class="v4-seg ${cls}" style="width:${100*val/alive()}%">
              <span>${label} ${pct(val)}</span>
            </div>`).join("")}
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;font-size:12.5px;color:var(--ink-muted)">
          <span>累计减员 D：${(state.D/10000).toFixed(0)}万 / 6000万</span>
          <span>GDP：${state.gdp.toFixed(0)}%</span>
          <span>士气：${state.morale.toFixed(0)}%</span>
          <span>芯片迷雾：${state.chipFogCleared ? "已清除" : `虚报 ${(state.fogRate*100).toFixed(0)}%（H1显示 ${(r.H1/1e4).toFixed(0)}万，真实 ${(state.H1/1e4).toFixed(0)}万）`}</span>
          ${buf ? '<span style="color:#f87171">⚠ 混沌缓冲层枯竭，摩擦将产生高额减员</span>' : ""}
        </div>
        <div style="font-size:11.5px;color:var(--ink-dim);margin-top:8px">遗物：${state.relics.map(x=>({teng_diu:"滕亥雕《外交大厦残章》",lixuedong:"理学冬《断裂的游标卡尺》",maimang:"麦芒《滚烫的红色推杆》",halenyu:"海兰余《最后一笔出头》"}[x]||x)).join(" · ")}</div>
      </div>

      ${state.holdingBattle ? (state.briefing ? `
      <div class="card v4-battle" style="border-color:var(--border)">
        <div class="card-title"><span>📜 战情简报 · 第 ${state.holdingBattle.id} 战</span><span class="tag">${state.holdingBattle.date}</span></div>
        <h2 style="font-size:17px;color:var(--green-bright);margin:10px 0">${state.holdingBattle.theme}</h2>
        <p style="font-size:14px;line-height:1.9;color:var(--ink-white);margin-bottom:18px">${(battleContent(state.holdingBattle.id)||{}).brief || "战史档案缺失。"}</p>
        <div style="font-size:12px;color:var(--ink-muted);margin-bottom:14px;border-left:3px solid var(--green-border);padding-left:10px">
          以上为战前简报，仅述此战爆发的来龙去脉。具体战况与你的抉择，将在接下来的 5 道决策题中展开。
        </div>
        <button class="btn btn-primary" onclick="GameV4.beginBattle()">进入决战 · 开始 5 题决策 ▶</button>
      </div>` : `
      <div class="card v4-battle">
        <div class="card-title"><span>⚔️ 第 ${state.holdingBattle.id} 战 · ${state.holdingBattle.date} ${state.holdingBattle.theme}</span><span class="tag" id="v4-battle-clock">${state.battleClock}s</span></div>
        <p style="font-size:12.5px;color:var(--ink-muted);margin-bottom:12px">5 题 × 4 选项，每题 15 秒，超时按最不利计。选项后果在战后揭示，界面不提供任何倾向提示。</p>
        ${(battleContent(state.holdingBattle.id)||{qs:[]}).qs.map((item, q) => `
          <div class="v4-q" style="margin-bottom:14px">
            <div style="font-size:14px;margin-bottom:8px">第 ${q+1} 题 · ${item.q} ${state.battleAnswers[q]!==null?"（已决）":""}</div>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${item.o.map((o, oi) => `<button class="btn btn-sm ${state.battleAnswers[q]===oi?"btn-primary":""}" style="text-align:left;white-space:normal;line-height:1.5" ${state.battleAnswers[q]!==null?"disabled":""} onclick="GameV4.answerBattle(${q},${oi})">${"ABCD"[oi]}. ${o.t}</button>`).join("")}
            </div>
          </div>`).join("")}
      </div>`) : state.illegalPhase ? `
      <div class="card" style="text-align:center;padding:28px">
        <h2 style="color:#f87171;margin-bottom:12px">124 年 12 月 ${state.day} 日</h2>
        <p style="color:var(--ink-muted);margin-bottom:18px">${state.day>=35?"":`棕同学（Zong She）已接管历法。${state.day>=32?`每天锁死 2 个人类按钮，还剩 ${35-state.day} 天。`:""}`}</p>
        ${state.day>=35
          ? '<button class="btn btn-danger" style="font-size:20px;padding:18px 40px" onclick="GameV4.finalAccept()">接受佘光普照</button>'
          : `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${acts.slice(0, Math.max(1,acts.length-state.lockedButtons)).map(a=>`<button class="btn btn-sm" onclick="GameV4.doAction('${a.id}')" ${cdLeft(a.id)>0?"disabled":""}>${a.name}${cdLeft(a.id)>0?` ⏳${cdLeft(a.id)}月`:""}</button>`).join("")}</div>
             <button class="btn btn-primary" style="margin-top:18px" onclick="GameV4.nextDay()">进入下一日 ▶</button>`}
      </div>` : `
      <div class="grid-2">
        <div class="card">
          <div class="card-title"><span>📜 本月行动指令（${acts.length} 条）</span><button class="btn btn-primary" onclick="GameV4.endMonth()">结束本月 ⏭</button></div>
          <div class="skill-grid">
            ${acts.map(a => { const cd = cdLeft(a.id); return `<div class="skill-card" ${cd > 0 ? 'style="opacity:.55"' : ""}><div><div class="skill-head"><span>${a.name}</span><span class="skill-cost">${a.cost} 步</span></div><div class="skill-desc" style="margin-top:5px">${a.desc}</div>${cd > 0 ? `<div style="font-size:11.5px;color:#ffb74d;margin-top:5px">⏳ 夺血冷却中 · 还需 ${cd} 个月</div>` : ""}</div><button class="btn btn-sm ${a.trap?"btn-danger":""}" onclick="GameV4.doAction('${a.id}')" ${(state.ap<a.cost||cd>0)?"disabled":""}>${a.trap?"违背规程":(cd>0?"冷却":"执行")}</button></div>`; }).join("")}
          </div>
        </div>
        <div class="card">
          <div class="card-title"><span>📻 人类之声 · 实时短波电台</span></div>
          <div class="v4-radio">${radioText(state)}</div>
          <div class="card-title" style="margin-top:14px"><span>📟 战况电报</span></div>
          <div class="log-box">${state.logs.map(l=>`<div class="log-entry ${l.important?"important":""}">[${l.t}] ${l.msg}</div>`).join("")}</div>
        </div>
      </div>`}
    `;

    // 字形侵蚀 UI 污染
    if (window.GlyphErosion) {
      const s1 = state.S1 / alive() + (state.glyphBoost || 0);
      window.GlyphErosion.apply(state.side, s1, state.relics.includes("halenyu"));
    }
  }

  function radioText(s) {
    if (s.idx >= 71) return "▮▮▮ 七号五最后一次现场绝唱播报……随后信号永久中断。 ▮▮▮";
    if (s.idx >= 62) return "▓▓▓ 雪花噪点……死寂……麦芒台长的频率再无回应 ▓▓▓";
    if (s.idx >= 55) return "『人类之声』：第八战噩耗……佘丽低语夹杂电流滋滋声……鳌祖卡：『最后的诗，写在废墟上。』";
    if (s.idx >= 28) return "『人类之声』：读心术照出一切虚妄……七号五插播：旧时代那场决赛还记得吗？";
    return "『人类之声』：前线捷报传来！麦芒播报，七号五穿插旧时代竞技回忆，人心尚存。";
  }

  return {
    start, doAction, endMonth, answerBattle, beginBattle, nextDay, finalAccept, resetToIntro, showIntro, showBattleBriefing, setIntroBoost,
    render, hasSave
  };
})();
