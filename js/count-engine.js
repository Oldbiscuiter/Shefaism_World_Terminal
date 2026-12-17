// ============================================================================
// Shefaism 5.31 · 通用唱票引擎（理学冬时期 / 三票选举 共用）
// 交替领先：分段随机累积曲线 + 末段收敛到目标票数
// 已开票数字(个位) / 每5秒领先快讯 / 联盟色块 / 当选落选动画 / 三段快进
// ============================================================================
window.CountEngine = (function () {
  "use strict";
  let timer = null;
  let state = null;
  let pendingDone = null;

  const PRESETS = {
    hoktung: {
      title: "理学冬时期 · 第二国际议会大唱票",
      population: 2705364819, turnout: [0.88, 0.98], perSecWan: 1000,
      perSecRangeWan: [780, 1900], // 每秒在 780万~1900万 间随机（模拟大小选区陆续开票）
      note: "光辉国人口 27 亿（后被屠至 1.1 亿）· 为显示方便按 x1万 计", noticeKey: "hoktung"
    },
    third: {
      title: "第三国际 · 国民大会三票大唱票",
      population: 111985632, turnout: [0.998, 0.99999], perSecWan: 100,
      perSecRangeWan: [75, 125], // 每秒在 75万~125万 间随机
      note: "第三国际余 1.1 亿人 · 为显示方便按 x1万 计", noticeKey: "third"
    }
  };
  // 每秒重掷开票速度（单位：票/秒）；无区间时回退到固定值
  function rollPerSec(preset) {
    if (preset.perSecRangeWan) {
      const [lo, hi] = preset.perSecRangeWan;
      return Math.round((lo + Math.random() * (hi - lo)) * 10000);
    }
    return preset.perSecWan * 10000;
  }

  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function wan(n) { return Math.round(n / 10000); }

  // 事件驱动唱票曲线（5.47 修正）：每段按权重分配「本段实际开票量」
  // 铁律：任意时刻 各党票数之和 = 已开票总数 → 条长 = 票数/(已开票×50%) 精确反映真实占比
  // 保留：5.43 每轮随机票数(tick 内 rollPerSec)、5.44 开局激烈差距/多次翻转/末段收敛
  function buildCurve(target, keys, segs) {
    const curves = {}; keys.forEach(k => curves[k] = []);
    const events = [];
    const cum = {}; keys.forEach(k => cum[k] = 0);
    const remaining = {}; keys.forEach(k => remaining[k] = target[k]);
    const grandTotal = keys.reduce((s, k) => s + (target[k] || 0), 0) || 1;
    const segVotes = grandTotal / segs;
    const phases = {}; keys.forEach(k => phases[k] = Math.random() * Math.PI * 2);
    // 开局领跑集团：约1/3~1/2的党/人一起领先（真实感+戏剧性），非单一领跑
    const sortedByTarget = keys.slice().sort((a, b) => target[b] - target[a]);
    const frontCount = Math.max(1, Math.round(keys.length * (0.4 + Math.random() * 0.12))); // 40%-52%
    const frontRunners = sortedByTarget.slice(0, frontCount);
    const isFront = {}; frontRunners.forEach(k => isFront[k] = true);
    // 事件段：避开开局3段与末段
    const candidates = []; for (let i = 3; i < segs - 1; i++) candidates.push(i);
    for (let i = candidates.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [candidates[i], candidates[j]] = [candidates[j], candidates[i]]; }
    const nSurge = 2 + Math.floor(Math.random() * 2); // 2~3次票仓暴涨
    const nFlip = 3 + Math.floor(Math.random() * 2);  // 3~4次翻转
    const surgeSegs = {}; const flipSegs = {};
    candidates.slice(0, nSurge).forEach((sg, i) => surgeSegs[sg] = keys[(i + 1) % keys.length]);
    candidates.slice(nSurge, nSurge + nFlip).forEach(sg => flipSegs[sg] = true);

    // 权重分配：本段票数按权重分，任一党不超过其 remaining，溢出回流给未满者
    // 保证每段分出去的总量 = segVotes（除非全部到达 target）
    const allocate = (weights) => {
      const out = {}; let left = segVotes; let active = keys.slice();
      for (let round = 0; round < keys.length && left > 0.5 && active.length; round++) {
        const wsum = active.reduce((a, k) => a + (weights[k] || 0), 0) || 1;
        let used = 0; const next = [];
        active.forEach(k => {
          const give = Math.min(left * (weights[k] || 0) / wsum, remaining[k]);
          out[k] = (out[k] || 0) + give; remaining[k] -= give; used += give;
          if (remaining[k] > 0.5) next.push(k);
        });
        left -= used; active = next;
      }
      return out;
    };

    for (let seg = 0; seg < segs; seg++) {
      const isLast = seg === segs - 1;
      const w = {};
      if (isLast) {
        // 末段：强制收敛到各自 target
        keys.forEach(k => cum[k] = target[k]);
      } else if (seg <= 2) {
        // 开局：领跑集团(约1/2)一起领先，内部接近(小梯度)；落后者也有参差，不再全员相同
        const frontShare = 0.62 + Math.random() * 0.08; // 领跑集团共拿62%-70%
        // 领跑集团内部权重接近：1.0~1.3之间小幅浮动，避免断层式一人独大
        const frontW = frontRunners.map((k, i) => 1.0 + (frontRunners.length - i - 1) * 0.1 + Math.random() * 0.2);
        const frontSum = frontW.reduce((a, b) => a + b, 0) || 1;
        frontRunners.forEach((k, i) => w[k] = frontShare * frontW[i] / frontSum);
        // 落后者：正弦+随机，彼此不同
        const backW = keys.filter(k => !isFront[k]).map((k, i) => 0.5 + Math.random() * 0.9 + 0.3 * Math.sin(seg + i));
        const backSum = backW.reduce((a, b) => a + b, 0) || 1;
        keys.filter(k => !isFront[k]).forEach((k, i) => w[k] = (1 - frontShare) * backW[i] / backSum);
      } else if (surgeSegs[seg]) {
        const sk = surgeSegs[seg], ratio = 0.6 + Math.random() * 0.2;
        keys.forEach(k => w[k] = k === sk ? ratio : (1 - ratio) / (keys.length - 1));
        events.push({ seg, key: sk, type: "surge", ratio, amount: Math.round(segVotes * ratio) });
      } else if (flipSegs[seg]) {
        const sorted = keys.slice().sort((a, b) => cum[a] - cum[b]);
        const underdog = sorted[0], leader = sorted[sorted.length - 1];
        keys.forEach(k => w[k] = k === underdog ? 0.65 + Math.random() * 0.15 : (0.2 - Math.random() * 0.1) / (keys.length - 1));
        events.push({ seg, key: underdog, type: "flip", amount: Math.round(segVotes * 0.7), from: leader });
      } else {
        // 交替领先：正弦波动（权重为正，allocate 保证总量守恒）
        keys.forEach(k => w[k] = Math.max(0.01, 0.08 + 0.06 * Math.sin(seg * 0.85 + phases[k])));
      }
      if (!isLast) { const inc = allocate(w); keys.forEach(k => cum[k] += inc[k]); }
      keys.forEach(k => curves[k].push(Math.round(cum[k])));
      if (events.length && events[events.length - 1].seg === seg) {
        const leader = keys.slice().sort((a, b) => curves[b][seg] - curves[a][seg])[0];
        events[events.length - 1].leaderAfter = leader;
      }
    }
    keys.forEach(k => curves[k][segs - 1] = target[k]);
    return { curves, events };
  }

  // 目标票数分配（最终收敛值）
  function distribute(total, keys, fixed, weights) {
    if (fixed) {
      let used = 0; const o = {};
      keys.forEach((k, i) => { const v = i === keys.length - 1 ? total - used : Math.round(total * fixed[k]); o[k] = v; used += v; });
      return o;
    }
    const w = keys.map((k, i) => (0.5 + Math.random()) * ((weights && weights[k]) || 1));
    const sum = w.reduce((a, b) => a + b, 0);
    const out = {}; let used = 0;
    keys.forEach((k, i) => { const v = i === keys.length - 1 ? total - used : Math.round(total * w[i] / sum); out[k] = v; used += v; });
    return out;
  }

  function start(container, cfg, onDone) {
    stop();
    const preset = PRESETS[cfg.preset] || PRESETS.third;
    const turnout = preset.turnout[0] + Math.random() * (preset.turnout[1] - preset.turnout[0]);
    const totalVotes = Math.round(preset.population * turnout);
    const displayTotal = totalVotes / 10000;
    const perSecActual = rollPerSec(preset); // 开局首帧也用随机值
    const partyKeys = (cfg.parties || []).map(p => p.id);
    const councilKeys = (cfg.council || []).map(c => c.id);
    const partyTarget = distribute(totalVotes, partyKeys, cfg.fixedPartyVotes);
    const councilTarget = distribute(totalVotes, councilKeys, null, cfg.councilWeights);
    const SEGS = 14;
    const partyBuild = buildCurve(partyTarget, partyKeys, SEGS);
    const councilBuild = buildCurve(councilTarget, councilKeys, SEGS);
    const partyCurve = partyBuild.curves, councilCurve = councilBuild.curves;
    pendingDone = onDone || null;
    state = {
      container, cfg, preset, turnout, totalVotes, displayTotal, perSecActual,
      partyKeys, councilKeys, partyTarget, councilTarget, partyCurve, councilCurve,
      partyEvents: partyBuild.events, councilEvents: councilBuild.events, firedEvents: {},
      segs: SEGS, segIdx: 0, counted: 0, done: false, paused: false,
      warmup: 3, // 前3秒保持全0，让用户看清从0开始
      detailMode: true, // 弹窗模式：true详细 / false简约
      lastNoticeAt: 0, noticeIdx: 0, lastLeadAt: 0, leadText: ""
    };
    drawShell(); updateNumbers(); // 先渲染全0
    setTimeout(tick, 1000); // 1秒后才开始第一帧（warmup 3秒内 counted 保持0）
  }

  function drawShell() {
    const s = state; const p = s.preset;
    const showCoalition = !!s.cfg.coalition; // 理学冬多党制才显示联盟色块
    s.container.innerHTML = `
      <div class="ce-wrap">
        <div id="ce-toast-layer" class="ce-toast-layer"></div>
        <div class="ce-head">
          <div class="ce-title">📢 ${p.title}</div>
          <div class="ce-meta">${p.note}</div>
          <div class="ce-total">总票数 <b id="ce-total-num">${fmt(s.totalVotes)}</b> 张 · 显示单位 <b>(x1万)</b> · 已开票 <b id="ce-counted-num" style="color:#ffd54f">0</b> 张</div>
          <div class="ce-progress"><div id="ce-progress-fill"></div></div>
          ${showCoalition ? `<div class="ce-coalition-legend"><span>■ 执政联盟 90%</span><span>■ 参议联盟 10%</span><span>■ 落选</span></div>` : ""}
          <div id="ce-lead" class="ce-lead">📊 当前领先：等待开票…</div>
          <div class="ce-controls">
            <button class="btn btn-sm" id="ce-detail-btn" onclick="CountEngine.toggleDetail()">🔔 弹窗：详细</button>
            <button class="btn btn-sm" onclick="CountEngine.jump(0.5)">⏩ 快进到中段</button>
            <button class="btn btn-sm" onclick="CountEngine.jump(1)">⏭ 快进到结束</button>
            <button class="btn btn-sm" id="ce-pause-btn" onclick="CountEngine.togglePause()">⏸ 暂停</button>
            <button class="btn btn-sm" onclick="CountEngine.stop()">⏹ 停止</button>
          </div>
        </div>
        <div class="ce-cols">
          <div class="ce-col">
            <div class="ce-col-title">🗳️ 政党票（左）</div>
            ${s.cfg.parties.map(x => `<div class="ce-row" id="ce-prow-${x.id}">
              <span style="color:${x.color}">${x.name}</span>
              <div class="ce-bar"><i id="ce-pbar-${x.id}" style="background:${x.color};width:0%"></i></div>
              <b id="ce-pnum-${x.id}">0</b><small>万</small></div>`).join("")}
          </div>
          <div class="ce-col">
            <div class="ce-col-title">🏛️ 常委票（右）</div>
            ${s.cfg.council.map(x => `<div class="ce-row" id="ce-crow-${x.id}">
              <span style="color:${x.color || 'var(--ink-white)'}">${x.name}</span>
              <div class="ce-bar"><i id="ce-cbar-${x.id}" style="background:${x.color || 'var(--green-bright)'};width:0%"></i></div>
              <b id="ce-cnum-${x.id}">0</b><small>万</small></div>`).join("")}
          </div>
        </div>
        <div class="ce-notice">
          <div class="ce-notice-title">📡 选举快讯（实时）</div>
          <div id="ce-notice-list"></div>
        </div>
        <div id="ce-result" class="ce-result" style="display:none"></div>
      </div>`;
  }

  function tick() {
    if (!state || state.done || state.paused) return;
    const s = state;
    if (s.warmup > 0) { s.warmup--; updateNumbers(); timer = setTimeout(tick, 1000); return; } // 前3秒全0
    s.perSecActual = rollPerSec(s.preset); // A1：每一秒重新掷开票速度
    s.counted = Math.min(s.totalVotes, s.counted + s.perSecActual);
    s.segIdx = Math.min(s.segs - 1, Math.floor(s.counted / s.totalVotes * s.segs));
    updateNumbers();
    fireSegmentEvents();
    maybeNotice();
    maybeLead();
    if (s.counted >= s.totalVotes) { finish(); return; }
    timer = setTimeout(tick, 1000);
  }

  // 取当前段的累计票数（线性插值段内，让数字平滑增长且领先可交替）
  function valueAt(curve, key, s) {
    const raw = s.counted / s.totalVotes * s.segs; // 0..segs
    const i = Math.min(s.segs - 1, Math.floor(raw));
    const frac = raw - i;
    const prev = i === 0 ? 0 : curve[key][i - 1];
    const cur = curve[key][i];
    return prev + (cur - prev) * frac;
  }

  function updateNumbers() {
    const s = state; if (!s) return;
    const ratio = s.counted / s.totalVotes;
    const pf = document.getElementById("ce-progress-fill");
    if (pf) pf.style.width = (ratio * 100) + "%";
    const countedEl = document.getElementById("ce-counted-num");
    if (countedEl) countedEl.textContent = fmt(s.counted);
    const pVals = {}; s.partyKeys.forEach(k => pVals[k] = valueAt(s.partyCurve, k, s));
    const cVals = {}; s.councilKeys.forEach(k => cVals[k] = valueAt(s.councilCurve, k, s));
    // 满格线 = 当前已开票总数的50%；票数/满格线 定条长；破50%才显示数字并闪烁
    const half = (s.counted / 2) || 1;
    const leadP = s.partyKeys.slice().sort((a, b) => pVals[b] - pVals[a])[0];
    const leadC = s.councilKeys.slice().sort((a, b) => cVals[b] - cVals[a])[0];
    const renderRow = (k, v, prefix, lead) => {
      const over = v >= half; // 破50%
      const pct = Math.min(100, v / half * 100); // 300万/500万=60%
      const bar = document.getElementById(prefix + "bar-" + k);
      const row = document.getElementById(prefix + "row-" + k);
      const num = document.getElementById(prefix + "num-" + k);
      if (s.done) {
        // 结束：条旁显示占比 + 精确人数（个位）
        if (num) { num.textContent = fmt(v) + " / " + (s.totalVotes ? (v / s.totalVotes * 100).toFixed(1) : "0") + "%"; num.style.fontSize = "10px"; }
        const sm = row && row.querySelector ? row.querySelector("small") : null; if (sm) sm.style.display = "none";
      } else {
        // 唱票中：所有人都显示人数（万位显示）；破50%的额外加粗/闪烁
        if (num) { num.textContent = fmt(wan(v)); num.style.fontSize = over ? "14px" : ""; }
      }
      if (bar) {
        bar.style.width = pct + "%";
        bar.classList.toggle("bar-lead", over && k === lead);
        bar.classList.toggle("bar-over", over);
      }
      if (row) row.classList.toggle("row-lead", over && k === lead);
    };
    s.partyKeys.forEach(k => renderRow(k, pVals[k], "ce-p", leadP));
    s.councilKeys.forEach(k => renderRow(k, cVals[k], "ce-c", leadC));
  }

  // 每5秒：领先快讯（谁/哪个党领先）
  function maybeLead() {
    const s = state; if (!s) return;
    const now = Date.now();
    if (now - s.lastLeadAt < 5000) return;
    s.lastLeadAt = now;
    const pLeader = s.partyKeys.slice().sort((a, b) => valueAt(s.partyCurve, b, s) - valueAt(s.partyCurve, a, s))[0];
    const cLeader = s.councilKeys.slice().sort((a, b) => valueAt(s.councilCurve, b, s) - valueAt(s.councilCurve, a, s))[0];
    const pn = (s.cfg.parties.find(x => x.id === pLeader) || {}).name || pLeader;
    const cn = (s.cfg.council.find(x => x.id === cLeader) || {}).name || cLeader;
    const pv = fmt(wan(valueAt(s.partyCurve, pLeader, s)));
    const cv = fmt(wan(valueAt(s.councilCurve, cLeader, s)));
    s.leadText = s.detailMode
      ? `📊 政党票：<b>${pn}</b> 以 ${pv} 万票领先 ｜ 常委票：<b>${cn}</b> 以 ${cv} 万票领先`
      : `📊 ${pn} / ${cn} 领先`;
    const leadEl = document.getElementById("ce-lead");
    if (leadEl) leadEl.innerHTML = s.leadText;
    // 开票中弹窗：双模式浮层（与事件浮层并列的实时领先提示）
    if (s.detailMode) {
      fireToast("lead", "📊 开票中", `<b>${pn}</b> ${pv} 万票领跑政党榜 · <b>${cn}</b> ${cv} 万票领跑常委榜<br><span class="ce-toast-sub">已开 ${fmt(wan(s.counted))} 万张 · 开票率 ${(s.counted / s.totalVotes * 100).toFixed(1)}%</span>`);
    } else {
      fireToast("lead", "📊 开票中", `${pn} / ${cn} 暂领先`);
    }
    // 同时推一条快讯到列表
    pushNotice(`📊 开票过半速报：<b>${pn}</b> 与 <b>${cn}</b> 暂居两榜首位。`);
  }

  // 本段刚进入时，若该段有票仓/反转事件 → 弹浮层
  function fireSegmentEvents() {
    const s = state; if (!s) return;
    [["party", s.partyEvents], ["council", s.councilEvents]].forEach(([kind, events]) => {
      (events || []).forEach(ev => {
        const tag = kind + "-" + ev.seg + "-" + ev.key;
        if (ev.seg !== s.segIdx || s.firedEvents[tag]) return;
        s.firedEvents[tag] = true;
        const nm = kind === "party"
          ? ((s.cfg.parties.find(x => x.id === ev.key) || {}).name || ev.key)
          : ((s.cfg.council.find(x => x.id === ev.key) || {}).name || ev.key);
        const fromNm = ((s.cfg.parties.find(x => x.id === ev.from) || s.cfg.council.find(x => x.id === ev.from) || {}).name || ev.from);
        if (ev.type === "surge") {
          const zone = "Zone " + String.fromCharCode(65 + Math.floor(Math.random() * 16));
          const html = s.detailMode
            ? `<b>${zone}</b> 基本盘开票 —— <b>${nm}</b> 一举拿下本轮 <b>${Math.round(ev.ratio * 100)}%</b> 选票（${fmt(wan(ev.amount))} 万张）！<br><span class="ce-toast-sub">禄位兵总署核定：该票仓得票已计入，属正常之佘性涌现。</span>`
            : `<b>${nm}</b> 票仓开票，拿下本轮 ${Math.round(ev.ratio * 100)}%`;
          fireToast("surge", "📦 铁票仓结算", html);
        } else if (ev.type === "flip") {
          const html = s.detailMode
            ? `大城市票仓涌入，<b>${nm}</b> 反超 <b>${fromNm}</b>，领先格局骤变！<br><span class="ce-toast-sub">已开票 <b>${fmt(wan(s.counted))}</b> 万张 · 第 ${ev.seg + 1}/${s.segs} 段 · 原领先者 ${fromNm} 退居次席。</span>`
            : `⚡ <b>${nm}</b> 反超 ${fromNm}`;
          fireToast("flip", "⚡ 开票反转", html);
        }
      });
    });
  }
  function fireToast(cls, tag, html) {
    const layer = document.getElementById("ce-toast-layer");
    if (!layer || !layer.appendChild) return;
    const div = document.createElement("div");
    div.className = "ce-toast " + cls;
    div.innerHTML = `<span class="ce-toast-tag">${tag}</span>${html}`;
    layer.appendChild(div);
    setTimeout(() => { if (div.remove) div.remove(); else div.style.display = "none"; }, 3800);
  }

  function maybeNotice() {
    const s = state; if (!s) return;
    const pool = window.COUNT_NOTICES && window.COUNT_NOTICES[s.preset.noticeKey] || [];
    if (!pool.length) return;
    const now = Date.now();
    const gap = (3 + Math.floor(Math.random() * 2) * 6) * 1000;
    if (now - s.lastNoticeAt < gap) return;
    s.lastNoticeAt = now;
    pushNotice(pool[s.noticeIdx % pool.length]); s.noticeIdx++;
  }
  function pushNotice(txt) {
    const s = state; if (!s) return;
    const list = document.getElementById("ce-notice-list");
    if (list && typeof list.insertBefore === "function") {
      const div = document.createElement("div");
      div.className = "ce-notice-item";
      div.innerHTML = `<span class="ce-notice-time">已开 ${fmt(wan(s.counted))} 万张</span> ${txt}`;
      list.insertBefore(div, list.firstChild);
      while (list.children.length > 6) list.removeChild(list.lastChild);
    }
  }

  function jump(frac) {
    if (!state || state.done) return;
    if (timer) clearTimeout(timer);
    state.counted = Math.min(state.totalVotes, Math.floor(state.totalVotes * frac));
    state.segIdx = Math.min(state.segs - 1, Math.floor(frac * state.segs));
    updateNumbers();
    if (frac >= 1) { finish(); return; }
    timer = setTimeout(tick, 300);
  }

  function finish() {
    if (!state || state.done) return;
    const s = state; s.done = true;
    s.counted = s.totalVotes; updateNumbers();
    // 最终结果浮层
    const pWin = s.partyKeys.slice().sort((a, b) => s.partyTarget[b] - s.partyTarget[a])[0];
    const pWinName = (s.cfg.parties.find(x => x.id === pWin) || {}).name || pWin;
    fireToast("surge", "🏁 开票结束", `全部选票唱毕！<b>${pWinName}</b> 得票最多，投票率 <b>${(s.turnout * 100).toFixed(3)}%</b>。本次选举回顾已生成。`);
    // 生成选举回顾数据（供本次选举回顾界面动态讲述）
    if (window.ElectionRecap) {
      window.LAST_ELECTION_RECAP = ElectionRecap.build({
        preset: s.cfg.preset, parties: s.cfg.parties, council: s.cfg.council,
        partyTarget: s.partyTarget, councilTarget: s.councilTarget, totalVotes: s.totalVotes,
        turnout: s.turnout, events: { party: s.partyEvents, council: s.councilEvents },
        segs: s.segs
      });
    }
    const resultEl = document.getElementById("ce-result");
    if (resultEl) {
      // 联盟结果（理学冬多党制）
      let coalitionHTML = "";
      if (s.cfg.coalition && window.ElectionData) {
        const parties = s.cfg.parties.map(p => ({ id: p.id, name: p.name, color: p.color, votes: s.partyTarget[p.id] }));
        const res = ElectionData.allocateCoalition(parties);
        coalitionHTML = `<div class="ce-coalition-result">
          <div>🏛️ 执政联盟（90%）：${res.ruling.map(id => { const p = s.cfg.parties.find(x => x.id === id); return `<b style="color:${p.color}">${p.name} ${res.seats[id]}%</b>`; }).join(" · ")}</div>
          <div>🗳️ 参议联盟（各5%）：${res.senate.map(id => { const p = s.cfg.parties.find(x => x.id === id); return p ? `<b>${p.name}</b>` : ""; }).join(" · ") || "无"}</div>
          <div>落选：${res.out.length ? res.out.map(id => { const p = s.cfg.parties.find(x => x.id === id); return p ? p.name : ""; }).join(" · ") : "无"}</div>
        </div>`;
      }
      // 常委当选/落选（前4当选）
      let councilHTML = "";
      const cSorted = s.councilKeys.slice().sort((a, b) => s.councilTarget[b] - s.councilTarget[a]);
      const topN = s.cfg.councilElect != null ? s.cfg.councilElect : 4;
      councilHTML = `<div class="ce-elect-result"><div class="ce-elect-title">常委选举结果（前 ${topN} 当选）</div>
        ${cSorted.map((k, i) => { const c = s.cfg.council.find(x => x.id === k); const win = i < topN;
          return `<div class="ce-elect-row ${win ? 'won' : 'lost'}"><span>${c ? c.name : k}</span><b>${win ? "✅ 当选" : "⬜ 落选"}</b></div>`; }).join("")}
      </div>`;
      const winner = s.partyKeys.slice().sort((a, b) => s.partyTarget[b] - s.partyTarget[a])[0];
      const wp = s.cfg.parties.find(p => p.id === winner);
      resultEl.style.display = "";
      resultEl.innerHTML = `
        <div class="ce-result-title">✅ 唱票完毕 · 结果揭晓</div>
        <div class="ce-result-line">本次投票率：<b>${(s.turnout * 100).toFixed(3)}%</b> · 实际总票数 <b>${fmt(s.totalVotes)}</b> 张</div>
        ${coalitionHTML}
        ${councilHTML}
        ${s.cfg.showWinner !== false ? `<div class="ce-result-verdict">得票最多：<b style="color:${wp ? wp.color : 'var(--green-bright)'}">${wp ? wp.name : winner}</b></div>` : ""}
        <div style="text-align:center;margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          ${window.LAST_ELECTION_RECAP ? `<button class="btn" onclick="ElectionRecap.open()">📖 本次选举回顾</button>` : ""}
          <button class="btn btn-primary" onclick="CountEngine.done()">${s.cfg.doneLabel || '继续 ›'}</button>
        </div>`;
    }
    if (timer) { clearTimeout(timer); timer = null; }
  }

  function done() { const cb = pendingDone; pendingDone = null; stop(); if (typeof cb === "function") cb(); }
  function stop() { if (timer) { clearTimeout(timer); timer = null; } state = null; }
  function pause() {
    const s = state; if (!s || s.done || s.paused) return;
    s.paused = true;
    if (timer) { clearTimeout(timer); timer = null; }
    const btn = document.getElementById("ce-pause-btn");
    if (btn) btn.textContent = "▶ 继续";
  }
  function resume() {
    const s = state; if (!s || s.done || !s.paused) return;
    s.paused = false;
    const btn = document.getElementById("ce-pause-btn");
    if (btn) btn.textContent = "⏸ 暂停";
    timer = setTimeout(tick, 300);
  }
  function togglePause() { const s = state; if (!s || s.done) return; if (s.paused) resume(); else pause(); }
  function toggleDetail() {
    const s = state; if (!s) return;
    s.detailMode = !s.detailMode;
    const btn = document.getElementById("ce-detail-btn");
    if (btn) btn.textContent = s.detailMode ? "🔔 弹窗：详细" : "🔕 弹窗：简约";
  }

  return { PRESETS, start, stop, pause, resume, togglePause, jump, finish, done, toggleDetail, fmt, wan, buildCurve, distribute };
})();
