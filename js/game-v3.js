// ============================================================================
// Shefaism 5.14 · V3.0 国民大会 · 三票选举模拟器
// 时代设定：泛佘历125年 · 永恒纯佘历启用前最后一场三票选举（旧历即将消失）
// 三票：①政党票（蛇/光/辉三党随便投）②领袖票（三党领袖+白开复[仅领袖可投·玩家不可点]）
//       ③常委票（现任五席+虚位，选项固定）
// 流程：背景弹窗 → 10轮投票（每轮记随机佘历时间）→ 开票彩蛋 → 随机3议题表决 → 评级
// ============================================================================
window.GameV3 = (function () {
  "use strict";

  const SAVE_KEY = "shefaism514_v3_save";
  const PARTIES = [
    { id: "snake", name: "蛇党", icon: "🐍", color: "#7fff9f" },
    { id: "light", name: "光党", icon: "☀️", color: "#ffd54f" },
    { id: "glory", name: "辉党", icon: "✦", color: "#ff8a8a" }
  ];
  // 领袖票：蛇光辉为终身领袖不参与选举，仅选4位佘方（来自ElectionData）
  const LEADERS = (window.ElectionData && ElectionData.LEADERS_3) || [
    { id: "bak", name: "白开复", en: "Kaifu Bak", claim: "二百年的等待，只为把信任交还给信任。", who: "二号领袖" },
    { id: "li", name: "佘丽", en: "She Li", claim: "佘性光芒，照彻每一个角落。", who: "佘方元老" },
    { id: "tou", name: "佘头老", en: "She Toulao", claim: "不出头，是最高的团结。", who: "佘方元老" },
    { id: "jin", name: "葡金", en: "Pu Jin", claim: "金玉其外，纯佘其中。", who: "佘方元老" }
  ];
  // 10 轮配置：3 政党 / 4 领袖 / 3 常委
  const ROUNDS = [
    { type: "party", title: "第一票 · 政党票：三党预算案" },
    { type: "party", title: "第二票 · 政党票：党章修订案" },
    { type: "party", title: "第三票 · 政党票：席位分配案" },
    { type: "leader", title: "第四票 · 领袖票：最高统帅确认案" },
    { type: "leader", title: "第五票 · 领袖票：思想路线案" },
    { type: "leader", title: "第六票 · 领袖票：佘光计划案" },
    { type: "leader", title: "第七票 · 领袖票：永恒历启用案" },
    { type: "council", title: "第八票 · 常委票：第一席改选" },
    { type: "council", title: "第九票 · 常委票：第二席改选" },
    { type: "council", title: "第十票 · 常委票：虚位递补案" }
  ];
  const BACKSTORY = `泛佘历125年，铁门锈穿已逾三载，永恒纯佘历的启用进入最后三十九日倒计时。

按《佘辉主义宪法》过渡条款，旧历终结前须完成最后一轮三票选举，选票永久封存于新历基石之下——但所有票箱的钥匙，早在124年冬已被禄位兵总署统一收缴。

投票照常进行。蛇党、光党、辉党的票箱并排而立；领袖票上印着四位候选人的名字，第四位的名字覆着墨绿封印，唯持最高权限者可启；常委票的选项已于125年春核定，不再增删。

你手中的选笔没有墨水。但没关系——在这个国家，投票从来不需要你写下什么。`;

  let state = null;

  function r4() { return String(Math.floor(Math.random() * 1001)).padStart(4, "0"); }
  function save() { try { ProfileStore.set(SAVE_KEY, JSON.stringify(state)); } catch (e) {} }
  function load() { try { return JSON.parse(ProfileStore.get(SAVE_KEY) || "null"); } catch (e) { return null; } }
  const POOL_VER = 3; // 3=英雄5+喽啰3共8人(通关+玩家=9人)，玩家weight保留
  function fresh() {
    let pool = (window.ElectionData && ElectionData.pickCouncilPool(8)) || [];
    if (window.ElectionData) pool = ElectionData.withSixth(pool); // 通关玩家进池(第9人)
    return {
      started: false, round: 0, votes: [], motions: [], motionIdx: -1,
      motionResults: [], finished: false, eggShown: false, poolVer: POOL_VER,
      councilPool: pool.map(x => ({ id: x.id, name: x.name, en: x.en, claim: x.claim, color: x.color, weight: x.weight || 1 }))
    };
  }
  // 老存档候选池版本不符 → 重新生成候选池（保留投票进度）
  function refreshPoolIfNeeded(s) {
    if (!s) return s;
    if (s.poolVer === POOL_VER && Array.isArray(s.councilPool)) return s;
    let pool = (window.ElectionData && ElectionData.pickCouncilPool(8)) || [];
    if (window.ElectionData) pool = ElectionData.withSixth(pool);
    s.poolVer = POOL_VER;
    s.councilPool = pool.map(x => ({ id: x.id, name: x.name, en: x.en, claim: x.claim, color: x.color, weight: x.weight || 1 }));
    return s;
  }

  function showBackstory() {
    if (window.ShefaApp) window.ShefaApp.showModal(
      "🗳️ 投票站末日记事 · 泛佘历125年",
      `<div style="font-size:13.5px;line-height:2.05;white-space:pre-wrap;color:var(--ink-white)">${BACKSTORY}</div>
       <div style="margin-top:16px;padding:10px 12px;background:#031109;border-left:3px solid var(--green-bright);font-size:12px;color:var(--ink-muted);line-height:1.8">
         本投票站随时开放。每一次投票都将被记录一个随机裁定的泛佘历时刻——因为在此地，时间本身并不稳定。
       </div>
       <div style="margin-top:16px;text-align:right">
         <button class="btn btn-primary" onclick="GameV3.startVote()">领取选票 · 进入投票站</button>
       </div>`
    );
  }

  function startVote() {
    if (window.Achievements) Achievements.unlock("v3vote");
    if (window.ShefaApp) ShefaApp.closeModal(); // 领票后弹窗自动消失
    state = fresh();
    state.started = true;
    state.round = 1;
    save();
    render();
  }

  function vote(choice) {
    if (!state || !state.started || state.finished) return;
    const r = ROUNDS[state.round - 1];
    if (!r) return;
    // 白开复票：玩家永远不可投（防御性检查）
    if (r.type === "leader" && choice === "l_bak") return;
    state.votes.push({
      round: state.round,
      type: r.type,
      choice: choice,
      time: `泛佘历 125年${r4()}月${r4()}日 ${r4()}:${r4()}`
    });
    state.round += 1;
    if (state.round > ROUNDS.length) {
      state.round = ROUNDS.length;
      finishVoting();
    } else {
      save();
      render();
    }
  }

  function finishVoting() {
    state.eggShown = true;
    save();
    // 三票选举唱票：政党票(左) + 常委票(右) 同时唱；领袖票不唱，直接显示
    const council = (state.councilPool && state.councilPool.length ? state.councilPool : [
      { id: "bak", name: "白开复", color: "#aaa", claim: "" },
      { id: "li", name: "佘丽", color: "#ffd54f", claim: "" }
    ]);
    // 三党比例（唱票引擎用；最终席位/当选在唱票结束后按真实票数结算——5.58）
    const w = PARTIES.map(() => 0.6 + Math.random());
    const wsum = w.reduce((a, b) => a + b, 0);
    const fixedVotes = {};
    PARTIES.forEach((p, i) => { fixedVotes[p.id] = w[i] / wsum; });
    const panel = document.getElementById("panel-v3");
    panel.innerHTML = `<div id="ce-mount" style="padding:8px"></div>`;
    const mount = document.getElementById("ce-mount");
    if (window.CountEngine) {
      CountEngine.start(mount, {
        preset: "third", parties: PARTIES, council,
        fixedPartyVotes: fixedVotes, councilElect: 4,
        councilWeights: Object.fromEntries(council.map(c => [c.id, c.weight || 1])),
        showWinner: false, doneLabel: "开票揭晓 ›"
      }, showOpeningEgg);
    } else { showOpeningEgg(); }
  }

  // 唱票结束后用真实票数结算（5.58）：席位/当选与唱票显示一致
  function settleFromCount() {
    const data = (window.LAST_ELECTION_RECAP && window.LAST_ELECTION_RECAP.data) || null;
    const pt = data && data.partyTarget ? data.partyTarget : null;
    const ct = data && data.councilTarget ? data.councilTarget : null;
    // 席位：按唱票最终票数，整数席位和=100
    const pVotes = PARTIES.map(p => (pt ? (pt[p.id] || 0) : (0.6 + Math.random())));
    const psum = pVotes.reduce((a, b) => a + b, 0) || 1;
    const seatMap = (window.ElectionData ? ElectionData.integerSeats(
      PARTIES.map((p, i) => ({ id: p.id, votes: pVotes[i], exact: 100 * pVotes[i] / psum })), 100
    ) : null);
    const seats = PARTIES.map((p, i) => ({ id: p.id, name: p.name, color: p.color,
      share: seatMap ? seatMap[p.id] : Math.round(100 * pVotes[i] / psum) }));
    // 常委前4：按唱票最终票数排序（与唱票一致）
    const council = (state && state.councilPool) || [];
    const elected = council.slice().sort((a, b) => (ct ? (ct[b.id] || 0) - (ct[a.id] || 0) : (b.weight || 1) - (a.weight || 1)))
      .slice(0, 4).map(x => x.name);
    if (window.ElectionHistory) ElectionHistory.record("v3", { seats, elected });
    // 存一份结果供结果页展示
    if (state) { state.v3Result = { seats, elected }; save(); }
    // 三票改选后即时刷新首页「现任常委名录」（领袖固定顶席 + 本届当选者）
    if (window.ShefaApp && typeof ShefaApp.renderHome === "function") {
      try { ShefaApp.renderHome(); } catch (e) {}
    }
  }

  function showOpeningEgg() {
    settleFromCount();
    if (window.Achievements) { Achievements.unlock("v3first"); Achievements.unlock("v3ten"); Achievements.unlock("v3count"); }
    if (window.ShefaApp) window.ShefaApp.showModal(
      "🗳️ 第十票 · 开票揭晓",
      `<div style="font-size:13.5px;line-height:2;color:var(--ink-white)">
        十轮选票已全部投入票箱。按例，开票官当众唱票——<br><br>
        政党票：蛇党、光党、辉党各得其一，三党同主，无一遗漏。<br>
        常委票：现任五席各安其位，虚位无人递补。<br>
        领袖票：三位党魁各投自身，理固宜然……<br><br>
        <strong style="color:#ffd54f">然而——最高权限持有者、伟大领袖蛇光辉同志，将他的那一张票，投给了白开复。</strong>
       </div>
       <div style="margin-top:16px;text-align:center;font-size:26px;font-weight:bold;color:#ffd54f;letter-spacing:4px">感 动 ！！！</div>
       <div style="margin-top:10px;text-align:center;font-size:12px;color:var(--ink-muted);line-height:1.8">
        一百二十年零工资对眼等待，一处麦乐鸡，一张无字的票。<br>
        这是永恒政权里，唯一一次，领袖将信任交付他人。
       </div>
       <div style="margin-top:18px;text-align:right">
         <button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV3.beginDeliberation()">进入国民大会 · 议题表决</button>
       </div>`
    );
    render();
  }

  function beginDeliberation() {
    const all = window.SHEFAISM_AGENDA || [];
    if (!all.length) {
      state.finished = true; save(); render(); return;
    }
    // 随机抽 3 条（不重复）
    const pool = all.slice();
    const picked = [];
    for (let i = 0; i < 3 && pool.length; i++) {
      picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    state.motions = picked.map(a => a.no);
    state.motionTitles = picked.map(a => a.title);
    state.motionIdx = 0;
    state.motionResults = [];
    save();
    render();
  }

  function voteMotion(choice) {
    if (!state || state.motionIdx < 0 || state.motionIdx >= state.motions.length) return;
    state.motionResults.push({ no: state.motions[state.motionIdx], choice: choice, time: `泛佘历 125年${r4()}月${r4()}日` });
    state.motionIdx += 1;
    if (state.motionIdx >= state.motions.length) {
      state.finished = true;
      save();
      if (window.ShefaApp) window.ShefaApp.showModal(
        "🏛️ 国民大会 · 表决完成",
        `<div style="font-size:14px;line-height:2;color:var(--ink-white)">
          三案已毕，皆全票通过。<br>一致通过率：<strong style="color:#ffd54f">${grade().rate}%</strong><br>
          评定：<strong style="color:var(--green-bright)">${grade().label}</strong>
        </div>
        <div style="margin-top:14px;text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeModal();GameV3.render()">查看决议录</button></div>`
      );
    } else {
      save();
    }
    render();
  }

  function grade() {
    const voted = state && state.motionResults ? state.motionResults.length : 0;
    const unified = state && state.motionResults ? state.motionResults.filter(r => r.choice === "approve").length : 0;
    const rate = voted ? ((unified / voted) * 100).toFixed(2) : "0.00";
    let label = "待评定";
    if (state && state.finished) {
      if (rate === "100.00") label = "虫神嘉奖 · 完美共振";
      else if (parseFloat(rate) >= 95) label = "合格构件";
      else label = "需再校准";
    }
    return { rate, label };
  }

  function render() {
    const panel = document.getElementById("panel-v3");
    if (!panel) return;
    if (!state || !state.started) {
      panel.innerHTML = `<div class="card" style="text-align:center;padding:48px 20px">
        <div style="font-size:46px;margin-bottom:12px">🗳️</div>
        <h2 style="color:var(--green-bright);margin-bottom:10px">国民大会 · 三票投票站</h2>
        <p style="font-size:13px;color:var(--ink-muted);line-height:1.9;max-width:560px;margin:0 auto 20px">
          泛佘历125年 · 永恒纯佘历启用前最后一场三票选举。投票站随时开放，每一票都记入不稳定的时光。<br>
          三票：政党票 · 领袖票 · 常委票。
        </p>
        <button class="btn btn-primary" onclick="GameV3.showBackstory()">📜 阅读《投票站末日记事》并投票</button>
      </div>`;
      return;
    }

    const g = grade();
    if (state.finished) {
      panel.innerHTML = `<div class="v3-wrap">
        <div class="card"><div class="card-title"><span>🏛️ 决议录 · 投票与表决全程</span><span class="tag">评定 ${g.label}</span></div>
          <div class="v3-log">
            <div style="font-size:12px;color:var(--ink-muted);margin-bottom:8px">投票记录（10 轮）</div>
            ${state.votes.map(v => `<div class="v3-log-row"><span>${v.time}</span><span>${v.type === "party" ? "政党票" : v.type === "leader" ? "领袖票" : "常委票"} · ${choiceName(v.type, v.choice)}</span></div>`).join("")}
            <div style="font-size:12px;color:var(--ink-muted);margin:14px 0 8px">议题表决（随机 3 案）</div>
            ${state.motionResults.map((m, i) => `<div class="v3-log-row"><span>${m.time}</span><span>第${m.no}案 · ${m.choice === "approve" ? "赞成" : "弃权（系统记为赞成）"}</span></div>`).join("")}
          </div>
          <div style="margin-top:14px;padding:12px;background:#031109;border-left:3px solid #ffd54f;font-size:13px;color:#ffd54f">
            开票彩蛋：领袖蛇光辉将票投给了白开复——「感动！！！」<br>
            <span style="font-size:11.5px;color:var(--ink-muted)">一致通过率 ${g.rate}% · ${g.label}</span>
          </div>
          <div style="margin-top:14px;text-align:right"><button class="btn" onclick="GameV3.restart()">重新投票</button></div>
        </div>
      </div>`;
      return;
    }

    if (state.motionIdx >= 0) {
      // 表决阶段
      const no = state.motions[state.motionIdx];
      panel.innerHTML = `<div class="v3-wrap">
        <div class="card"><div class="card-title"><span>🏛️ 国民大会 · 议题表决 ${state.motionIdx + 1}/3</span><span class="tag">第${no}案</span></div>
          <div style="font-size:16px;font-weight:bold;color:var(--green-bright);margin-bottom:12px">${state.motionTitles[state.motionIdx]}</div>
          <div style="font-size:12px;color:var(--ink-muted);line-height:1.8;margin-bottom:16px">按佘分配国会 · 审议时限十三秒 · 表决键仅设「赞成」一档。</div>
          <div class="v3-vote-actions">
            <button class="btn btn-primary" onclick="GameV3.voteMotion('approve')">👍 赞成</button>
            <button class="btn" onclick="GameV3.voteMotion('abstain')" title="弃权将被系统自动记为赞成">弃权（系统记为赞成）</button>
          </div>
        </div>
      </div>`;
      return;
    }

    // 投票阶段
    const r = ROUNDS[state.round - 1];
    const phase = state.round <= 3 ? "① 政党票" : state.round <= 7 ? "② 领袖票" : "③ 常委票";
    const pct = Math.round((state.votes.length / 10) * 100);
    panel.innerHTML = `<div class="v3-wrap">
      <div class="card v3-timeline"><div class="card-title"><span>🕐 选举进程 · 实时同步</span><span class="tag">泛佘历125年</span></div>
        <div class="v3-tl-bar"><div style="width:${pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-muted);margin-top:6px">
          <span>当前阶段：<b style="color:var(--green-bright)">${phase}</b></span>
          <span>已投 ${state.votes.length} / 10 票 · ${pct}%</span>
          <span>状态：<b style="color:#ffd54f">投票进行中</b></span>
        </div>
      </div>
      <div class="card"><div class="card-title"><span>🗳️ 第 ${state.round} / 10 轮 · ${r.title}</span><span class="tag">随时开放</span></div>
        <div style="font-size:12px;color:var(--ink-muted);margin-bottom:14px">每一票都将被记录一个随机裁定的泛佘历时刻。</div>
        <div class="v3-ballot">${ballotHTML(r)}</div>
      </div>
      <div class="card"><div class="card-title"><span>📜 投票日志</span><span class="tag">${state.votes.length} 票</span></div>
        <div class="v3-log">${state.votes.length ? state.votes.map(v => `<div class="v3-log-row"><span>${v.time}</span><span>${v.type === "party" ? "政党票" : v.type === "leader" ? "领袖票" : "常委票"} · ${choiceName(v.type, v.choice)}</span></div>`).join("") : `<div style="font-size:12px;color:var(--ink-muted)">尚无投票记录。</div>`}</div>
      </div>
    </div>`;
  }

  function ballotHTML(r) {
    if (r.type === "party") {
      return `<div class="v3-candidates">${PARTIES.map(p => `
        <button class="v3-cand" style="border-color:${p.color}" onclick="GameV3.vote('${p.id}')">
          <div style="font-size:22px">${p.icon}</div><div style="font-weight:bold;color:${p.color}">${p.name}</div>
          <div style="font-size:13px;color:var(--ink-white)">投此党一票</div>
        </button>`).join("")}</div>`;
    }
    if (r.type === "leader") {
      // 蛇光辉不参选：领袖为终身，无需选举。仅4位佘方可选。
      return `<div class="vpn-note" style="font-size:11px;margin-bottom:10px">最高领袖蛇光辉为终身统帅，不参与选举。本次仅选四位佘方领袖。</div>
        <div class="v3-candidates">${LEADERS.map(l => `
        <button class="v3-cand" style="border-color:${l.color || 'var(--green-bright)'}" onclick="GameV3.vote('${l.id}')">
          <div style="font-size:22px">👤</div><div style="font-weight:bold;color:${l.color || 'var(--ink-white)'}">${l.name}</div>
          <div style="font-size:11px;color:var(--ink-muted)">${l.who || ""}</div>
          <div class="vpn-claim">「${l.claim || ""}」</div>
        </button>`).join("")}</div>`;
    }
    // council：候选池8人（5英雄+3喽啰，通关+玩家=9），每届随机
    const pool = (state && state.councilPool) || [];
    return `<div class="vpn-note" style="font-size:11px;margin-bottom:10px">常委候选池共 ${pool.length} 人：佘方英雄与佘性喽啰随机组成，通关者另占一席，每届不同。</div>
      <div class="v3-candidates">${pool.map(c => `<button class="v3-cand v3-head" onclick="GameV3.vote('${c.id}')">
        <div class="v3-head-circle" style="border-color:${c.color};color:${c.color}">${c.name.slice(0, 1)}</div>
        <div style="font-size:12px;color:var(--ink-white)">${c.name}</div>
        <div class="vpn-claim">「${c.claim || ""}」</div>
      </button>`).join("")}
      </div>`;
  }

  function choiceName(type, choice) {
    if (type === "party") { const p = PARTIES.find(x => x.id === choice); return p ? p.name : choice; }
    if (type === "leader") { const l = LEADERS.find(x => x.id === choice); return l ? l.name : choice; }
    if (type === "council") { const c = (state && state.councilPool || []).find(x => x.id === choice); return c ? c.name : choice; }
    return choice;
  }

  function restart() { state = fresh(); save(); render(); }
  function resume() {
    const s = load();
    if (s) {
      // 仅当未投常委票时刷新候选池，避免旧投票记录里的候选 id 失效
      const votedCouncil = (s.votes || []).some(v => v.type === "council");
      state = votedCouncil ? s : refreshPoolIfNeeded(s);
      if (!votedCouncil) save();
    }
    render();
  }
  function hasSave() { return !!load(); }

  return { showOpeningEgg,
    showBackstory, startVote, vote, beginDeliberation, voteMotion,
    render, restart, resume, hasSave, grade
  };
})();
