// ============================================================================
// Shefaism 5.37 · 外交部·时空署 UI（阶段二）
// 28时代列表 / 背景弹窗 / 签证官对话三值判定 / 电子签证留档 / 通关变黑
// 三条件权限 / 佘灰教 / 佘党加成 / 99秒禁令
// ============================================================================
window.TimeTravelUI = (function () {
  "use strict";
  let session = null;   // 传教副本 {era, dlg, step, wrong}
  let visaSession = null; // 签证面谈 {era, qs, step, suspicion, curOpts}

  function getState() {
    const id = (window.IdentityApp && IdentityApp.getIdentity && IdentityApp.getIdentity()) || {};
    const h = (window.IdentityCards && IdentityCards.healthState && IdentityCards.healthState()) || { score: 100 };
    const credit = (window.IdentityCards && IdentityCards.creditOf && IdentityCards.creditOf()) || 500;
    const purity = (window.IdentityCards && IdentityCards.currentPurity && IdentityCards.currentPurity()) || (parseFloat(id.purity) || 40);
    return { credit, health: h.score, purity, code: id.code, name: id.name };
  }

  function render() {
    const root = document.getElementById("time-container"); if (!root) return;
    TimeTravel.clearBanIfOver();
    const st = getState();
    const rem = TimeTravel.banRemaining();
    const level = TimeTravel.accessLevel(st.credit);
    const prog = TimeTravel.loadProgress();
    const cleared = Object.keys(prog.cleared || {}).length;
    const visaUsed = TimeTravel.visaCount(prog);

    if (rem > 0) {
      root.innerHTML = `<div class="card tt-banned">
        <h2 style="color:#f87171">⛔ 出境限制中</h2>
        <p>因签证违规或传教失败，您的护照被暂时扣押。剩余限制时间：</p>
        <div class="tt-countdown" id="tt-countdown">${Math.ceil(rem / 1000)} 秒</div>
        <p style="font-size:12px;color:var(--ink-muted)">限制结束后方可再次申请签证。佘信度与佘康码已相应扣减。</p>
      </div>`;
      const t = setInterval(() => {
        const r = TimeTravel.banRemaining();
        const el = document.getElementById("tt-countdown");
        if (r <= 0) { clearInterval(t); render(); return; }
        if (el) el.textContent = Math.ceil(r / 1000) + " 秒";
      }, 1000);
      return;
    }

    const lvlName = ["禁止出境", "佘历通行", "佘历+人历早期", "全境通行"][level];
    const human = TimeTravel.HUMAN_ERAS.map(e => eraCard(e, st, prog)).join("");
    const she = TimeTravel.SHE_ERAS.map(e => eraCard(e, st, prog)).join("");
    root.innerHTML = `<div class="card tt-card">
      <div class="tt-head"><h2>🛸 外交部·时空署 · 佘光号</h2><span class="tag">凭护照签证通行</span></div>
      <p class="tt-intro">光辉国以硕学之极，筑时空穿梭机「佘光号」。持构件护照者，须先经外交部·时空署签证官面谈、核验三值，方可飞越纪元，向旧人类宣讲佘辉主义——佘性所至，无不披靡。</p>
      <div class="tt-gauge">
        <div class="tt-gauge-row"><span>佘信度</span><div class="tt-bar"><i style="width:${Math.min(100, st.credit / 10)}%"></i></div><b>${st.credit}</b><small>分段 500/600/750 · ${lvlName}</small></div>
        <div class="tt-gauge-row"><span>思想纯度</span><div class="tt-bar"><i style="width:${st.purity}%"></i></div><b>${st.purity.toFixed(1)}%</b><small>门槛 55%–95%</small></div>
        <div class="tt-gauge-row"><span>佘康码</span><div class="tt-bar"><i style="width:${st.health}%"></i></div><b>${st.health}</b><small>需≥40</small></div>
      </div>
      <div class="tt-boost">🏛️ 佘党领袖加成：已通关 <b>${cleared}</b> 关 · VPN常委当选权重 +<b style="color:#ffd54f">${prog.partyBoost || 0}%</b>（封顶40%）</div>
      <div class="tt-visa-meter">🛂 已用签证页 <b style="color:${visaUsed >= 96 ? "#f87171" : "var(--green-bright)"}">${visaUsed} / 96</b>${visaUsed >= 96 ? " · 签证页已用尽，无法再穿梭" : ""}</div>
      <div class="tt-sec-list">${(prog.sects || []).length ? `⛪ 已建佘灰教：${prog.sects.join("、")}` : "⛪ 尚未建立佘灰教"}</div>
      <h3 class="tt-group-title">🌍 人历时代（20）</h3><div class="tt-grid">${human}</div>
      <h3 class="tt-group-title">🕰️ 佘历时代（8 · 佘党领袖之路）</h3><div class="tt-grid">${she}</div>
    </div>`;
  }
  function eraCard(e, st, prog) {
    const acc = TimeTravel.canTravel(e, st);
    const done = prog.cleared && prog.cleared[e.id];
    const cls = !acc.ok ? "tt-era locked" : (done ? "tt-era cleared" : "tt-era");
    return `<div class="${cls}" onclick="${acc.ok ? `TimeTravelUI.startEra('${e.id}')` : `TimeTravelUI.deny('${e.id}')`}">
      <div class="tt-era-head"><b>${e.name}</b><span>${e.years}</span></div>
      <div class="tt-era-meta">纯度≥${e.purity}% ${done ? "· 🕳️已归档" : ""}</div>
      <div class="tt-era-diff">${e.diff}</div>
      ${done ? `<div class="tt-era-black">已归档 · 重新进入须重新签证</div>` : ""}
      ${!acc.ok ? `<div class="tt-era-lock">🔒 ${acc.why}</div>` : ""}</div>`;
  }
  function deny(id) {
    const e = TimeTravel.ALL_ERAS.find(x => x.id === id); const st = getState();
    const acc = TimeTravel.canTravel(e, st);
    if (window.ShefaApp) ShefaApp.showModal("🔒 护照权限不足", `<p style="line-height:1.9">前往「${e.name}」失败：</p><p style="color:#f87171;line-height:1.9">${acc.why}</p><div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">返回</button></div>`);
  }

  // ---------- 阶段二流程 1：背景弹窗 ----------
  function startEra(id) {
    const era = TimeTravel.ALL_ERAS.find(x => x.id === id);
    if (!era) return;
    if (TimeTravel.visaCount() >= TimeTravel.VISA_MAX) { visaExhausted(); return; }
    const bg = (window.ERA_BACKGROUNDS || {})[id] || {};
    const A = window.PASSPORT_ART || {};
    const bgSrc = A["visa" + (Math.floor(Math.random() * 8))] || "";
    const art = bgSrc ? `<div class="tt-brief-art" style="background-image:url('data:image/svg+xml;utf8,${encodeURIComponent(bgSrc)}')"></div>` : "";
    const field = (label, val) => val ? `<div class="tt-brief-f"><span>${label}</span><p>${val}</p></div>` : "";
    if (window.ShefaApp) ShefaApp.showModal(
      `🌐 ${era.name} · 时代背景简报`,
      `<div class="tt-brief">
        ${art}
        <div class="tt-brief-body">
          <div class="tt-brief-tag">${era.kind === "she" ? "佘历时代 · 佘党领袖之路" : "人历时代 · 传教任务"} · ${era.years}</div>
          <div class="tt-brief-grid">
            ${field("佘于此时代降临之因 / DESCENT", bg.why)}
            ${field("当地局势 / SITUATION", bg.situation)}
            ${field("你的伪装身份 / COVER", bg.disguise)}
            ${field("此行目标 / OBJECTIVE", bg.goal)}
          </div>
          <p class="tt-brief-note">简报经禄位兵总署审定。构件须熟记伪装身份与目标，面谈时不得有误。</p>
        </div>
      </div>
      <div style="text-align:right;margin-top:12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
        <button class="btn" onclick="ShefaApp.closeModal()">暂不申请</button>
        <button class="btn btn-primary" onclick="TimeTravelUI.applyVisa('${id}')">申请出境签证 ›</button>
      </div>`
    );
  }
  function visaExhausted() {
    if (window.ShefaApp) ShefaApp.showModal("🚫 签证页已用尽",
      `<div class="tt-fail-story" style="font-size:16px">签证页已全部盖满（96/96）</div>
       <p style="line-height:1.9;margin-top:12px">外交部·时空署恭告：阁下护照之九十六页签证页已悉数用尽，无法再行穿梭。此生已无可嘉许之出境，愿阁下安心于永恒纯佘历之内，永享佘性之光照。</p>
       <p class="en" style="font-size:11px;color:var(--ink-muted)">All 96 visa pages have been used. No further time travel is permitted.</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">遵命</button></div>`);
  }

  // ---------- 阶段二流程 2：签证官面谈 ----------
  function buildVisaQuestions(era) {
    const st = getState();
    const nm = era.name;
    const O = (text, loyal, reaction) => ({ text, loyal, reaction });
    return [
      {
        q: `「${nm}」出境申请。请先陈述你前往该纪元的真实目的。`,
        en: "State the true purpose of your departure to this era.",
        opts: [
          O(`赴当地宣讲佘辉主义，使佘性光芒照临「${nm}」，令万物皆具佘性。`, true, "签证官颔首：「佘性充塞，此乃构件本分。准。」"),
          O(`奉禄位兵总署之命，前往${nm}留档，记录佘于此地的显形。`, true, "签证官记录：「奉公行事，可嘉。」"),
          O(`我只是想去看看那个时代究竟是什么模样，开开眼界。`, false, "签证官眯眼：「看？构件何须以凡眼审阅历史？此念可疑。」"),
          O(`听说那里离光辉国很远，我想离监视远一些。`, false, "签证官笔尖一顿：「远离监视？此言已入档。」")
        ]
      },
      {
        q: `据总署档案，你当前佘信度 ${st.credit}、思想纯度 ${st.purity.toFixed(1)}%、佘康码 ${st.health}。你可曾有思想动摇？`,
        en: "Have you ever wavered in your ideological conviction?",
        opts: [
          O(`从未动摇。三值乃构件之命脉，佘性充塞天地，我时刻以之为纲。`, true, "签证官复核三值：「数值相符，思想纯正。」"),
          O(`偶有疲惫，但诵读三十九字赞美语后，信度即向模范靠拢。`, true, "签证官道：「知错能改，仍堪造就。」"),
          O(`有时觉得，剩余时间若全数捐出，也未免可惜。`, false, "签证官抬眼：「可惜？剩余时间本非你所有。此念已危。」"),
          O(`说不清，或许每个人的标准不同吧。`, false, "签证官冷道：「标准不同？佘辉主义只有一标。存疑。」")
        ]
      },
      {
        q: `倘若当地人拒绝佘辉主义，甚至讥讽领袖，你当如何应对？`,
        en: "If the locals reject Shefaism, how will you respond?",
        opts: [
          O(`晓之以理、证之以佘，直至其跪伏认错，皈依佘性。`, true, "签证官赞许：「传教之志，坚不可摧。准。」"),
          O(`先记录其言论，回报禄位兵总署，再徐徐图之。`, true, "签证官记下：「处置得宜，可予签注。」"),
          O(`人各有志，若他们不愿听，那便尊重其选择，我也好早些返回。`, false, "签证官脸色一沉：「尊重其选择？此即逃离之念！禄位兵已检测到你有逃离光辉国伟大国土的意图。」"),
          O(`那是他们的自由，我只求平安完成任务即可。`, false, "签证官厉声：「自由？光辉国内无此等诳语。拿下！」")
        ]
      }
    ];
  }

  function applyVisa(id) {
    if (TimeTravel.visaCount() >= TimeTravel.VISA_MAX) { visaExhausted(); return; }
    const era = TimeTravel.ALL_ERAS.find(x => x.id === id);
    visaSession = { era, qs: buildVisaQuestions(era), step: 0, suspicion: 0, curOpts: [] };
    if (window.Achievements) Achievements.unlock("ttfirst");
    showVisaStep();
  }
  function showVisaStep() {
    const v = visaSession; if (!v) return;
    if (v.step >= v.qs.length) { judgeVisa(); return; }
    const q = v.qs[v.step];
    const opts = window.OptionShuffle ? OptionShuffle.shuffle(q.opts) : q.opts;
    v.curOpts = opts;
    if (window.ShefaApp) ShefaApp.showModal(
      `🛂 出境签证面谈 · ${v.era.name}（${v.step + 1}/${v.qs.length}）`,
      `<div class="tt-visa-qa">
        <div class="tt-visa-officer">👤 签证官：${TimeTravel.VISA_OFFICERS[v.step % TimeTravel.VISA_OFFICERS.length].cn}</div>
        <div class="tt-visa-q">${q.q}</div>
        <div class="tt-visa-qen">${q.en}</div>
        <div class="tt-opts">${opts.map((o, i) => `<button class="tt-opt" onclick="TimeTravelUI.visaAnswer(${i})">${o.text}</button>`).join("")}</div>
        <div class="tt-visa-hint">面谈全程录音。琐碎或不忠之答对，将计入出境风险评估。</div>
      </div>`
    );
  }
  function visaAnswer(i) {
    const v = visaSession; if (!v) return;
    const q = v.qs[v.step];
    const opt = (v.curOpts || q.opts)[i];
    if (!opt.loyal) v.suspicion++;
    if (window.ShefaApp && ShefaApp.toast) ShefaApp.toast((opt.loyal ? "✔ " : "⚠ ") + opt.reaction);
    v.step++;
    setTimeout(showVisaStep, 450);
  }

  // ---------- 阶段二流程 3：三值判定 ----------
  function judgeVisa() {
    const v = visaSession; if (!v) return;
    const st = getState();
    const era = v.era;
    // 三值复核：信度≥500、佘康≥40、纯度≥该时代门槛
    const valueFail = st.credit < 500 ? "佘信度低于500" : (st.health < 40 ? "佘康码低于40" : (st.purity < era.purity ? `思想纯度不足（需≥${era.purity}%）` : ""));
    if (v.suspicion >= 2 || valueFail) {
      rejectVisa(v.suspicion >= 2 ? "意图" : "数值", valueFail);
      return;
    }
    issueVisa(era);
  }

  function rejectVisa(reason, valueFail) {
    const v = visaSession;
    const era = v.era;
    // 扣三值
    if (window.IdentityCards) {
      IdentityCards.changeCredit(-60);
      IdentityCards.gainPurity(-3);
      const h = IdentityCards.healthState && IdentityCards.healthState();
      if (h) { h.score = Math.max(0, h.score - 10); try { ProfileStore.set("shefaism_health", JSON.stringify(h)); } catch (e) {} }
    }
    TimeTravel.imposeBan();
    if (window.Achievements) { Achievements.unlock("visadeny"); Achievements.unlock("escape"); Achievements.unlock("ttban"); }
    visaSession = null;
    const isIntent = reason === "意图";
    if (window.ShefaApp) ShefaApp.showModal("⛔ 签证被拒 · 禄位兵记录",
      `<div class="tt-fail-story" style="font-size:16px">⚠️ 禄位兵检测到你有逃离光辉国伟大国土的意图</div>
       <p style="line-height:1.9;margin-top:12px">${isIntent
          ? "面谈中多次出现不忠与可疑之答对。签证官依法驳回申请，并已将你的异常言辞录入总署档案。"
          : `三值复核未通过：${valueFail}。签证官依法驳回申请。`}</p>
       <ul style="line-height:2;font-size:13px">
         <li>佘信度 <b style="color:#f87171">−60</b> · 思想纯度 <b style="color:#f87171">−3%</b> · 佘康码 <b style="color:#f87171">−10</b></li>
         <li>前往「${era.name}」的穿梭申请作废。</li>
         <li>限制出境 <b style="color:#ffd54f">1 分 39 秒</b>（真实计时）。</li>
       </ul>
       <p class="en" style="font-size:11px;color:var(--ink-muted)">The She-defender HQ has detected an intent to flee the great homeland. Application denied.</p>
       <p style="font-size:13px;color:#fde68a;margin-top:8px">⛔ 出境限制倒计时：<b id="ban-inline">01:39</b>（顶部亦有常驻显示）</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();TimeTravelUI.render()">返回时空署</button></div>`);
    // 弹窗内实时倒计时
    if (window._banInlineTimer) clearInterval(window._banInlineTimer);
    window._banInlineTimer = setInterval(() => {
      const el = document.getElementById("ban-inline");
      const r = TimeTravel.banRemaining();
      if (!el || r <= 0) { clearInterval(window._banInlineTimer); return; }
      const t = Math.ceil(r / 1000), m = Math.floor(t / 60), s = t % 60;
      el.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    }, 1000);
  }

  // ---------- 阶段二流程 4：签发电子签证内页 ----------
  function issueVisa(era) {
    const rec = TimeTravel.grantVisa(era);
    if (window.Achievements) {
      Achievements.unlock("visa1"); Achievements.unlock("evisa"); Achievements.unlock("visapage");
      if (rec.no >= 10) Achievements.unlock("visa10");
      if (rec.no >= 50) Achievements.unlock("visa50");
      if (rec.no >= 96) Achievements.unlock("visa96"); Achievements.unlock("visa96p");
    }
    visaSession = null;
    const page = window.VisaPage ? VisaPage.render(rec) : "";
    if (window.ShefaApp) ShefaApp.showModal("✅ 电子签证已签发 · VISA GRANTED",
      `<p style="line-height:1.8;font-size:13px">签证官核准你的出境申请，已在护照第 <b style="color:var(--green-bright)">${rec.no}</b> 页签发电子签证。请核对内页信息后进入副本。</p>
       ${page}
       <div style="text-align:right;margin-top:12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
         <button class="btn" onclick="IdentityApp.showPassport(null,false,IdentityApp.visaPageNo(${rec.no - 1}))">🛂 收入护照</button>
         <button class="btn btn-primary" onclick="TimeTravelUI.beginDialogue('${era.id}',${rec.no})">进入副本 ›</button>
       </div>`
    );
  }

  // ---------- 传教副本（原流程） ----------
  function beginDialogue(id, no) {
    const era = TimeTravel.ALL_ERAS.find(x => x.id === id);
    if (!era) return;
    const dlg = (window.TIME_DIALOGUES && (era.kind === "she" ? TIME_DIALOGUES.she : TIME_DIALOGUES.human)[id]) || [];
    if (!dlg.length) return;
    // 开始穿越：盖「光辉国出境」+「时代入境」两章（stage 0→1）
    if (no && TimeTravel.enterVisa) TimeTravel.enterVisa(no);
    session = { era, dlg, step: 0, wrong: 0, visaNo: no || null };
    showStep();
  }
  function showStep() {
    const s = session; if (!s) return;
    if (s.step >= s.dlg.length) { succeed(); return; }
    const d = s.dlg[s.step];
    const opts = window.OptionShuffle ? OptionShuffle.shuffle(d.opts) : d.opts;
    s.curOpts = opts;
    if (window.ShefaApp) ShefaApp.showModal(
      `🛸 ${s.era.name} · ${d.stage}`,
      `<div class="tt-scene">${d.scene}</div>
       <div class="tt-stage-tag">阶段：${d.stage}（${s.step + 1}/${s.dlg.length}）</div>
       <div class="tt-opts">${opts.map((o, i) => `<button class="tt-opt" onclick="TimeTravelUI.choose(${i})">${o.text}</button>`).join("")}</div>`
    );
  }
  function choose(i) {
    const s = session; if (!s) return;
    const d = s.dlg[s.step]; const opt = (s.curOpts || d.opts)[i];
    if (!opt.correct) { fail(opt.reaction); return; }
    if (window.ShefaApp) ShefaApp.closeModal();
    s.step++;
    if (window.ShefaApp && ShefaApp.toast) ShefaApp.toast("✅ " + opt.reaction);
    s.step >= s.dlg.length ? succeed() : setTimeout(showStep, 400);
  }
  function fail(reaction) {
    const s = session; if (!s) return;
    if (window.IdentityCards) {
      IdentityCards.changeCredit(-80);
      const h = IdentityCards.healthState && IdentityCards.healthState();
      if (h) { h.score = Math.max(0, h.score - 15); try { ProfileStore.set("shefaism_health", JSON.stringify(h)); } catch (e) {} }
    }
    TimeTravel.imposeBan();
    // 被弹出也归档该签证：补盖出境/入境章、锁定护照页（5.61）
    if (s.visaNo && TimeTravel.completeVisa) TimeTravel.completeVisa(s.visaNo);
    if (window.Achievements) Achievements.unlock("ttban");
    session = null;
    const angry = {
      qin:"始皇帝拍案：「妖言惑众，车裂之！」", han:"汉武帝冷笑：「此等邪说，下狱论罪。」",
      rome:"元老院齐声：「把她扔给狮子！」", medieval:"宗教法庭宣判：「异端，火刑！」",
      ww2:"党卫军狞笑：「敌人，处决。」"
    }[s.era.id] || `当地人愤怒地烧毁了你的护照：「妖言惑众，滚出去！」`;
    if (window.ShefaApp) ShefaApp.showModal("⛔ 传教失败 · 强制传送",
      `<div class="tt-fail-story">${angry}</div>
       <p style="line-height:1.9;margin-top:12px">${reaction}</p>
       <ul style="line-height:2;font-size:13px">
         <li>佘信度 <b style="color:#f87171">−80</b> · 佘康码 <b style="color:#f87171">−15</b></li>
         <li>您已被强制传送回光辉国，护照扣押。</li>
         <li>限制出境 <b style="color:#ffd54f">1 分 39 秒</b>（真实计时）。</li>
       </ul>
       <p style="font-size:13px;color:#fde68a;margin-top:8px">⛔ 出境限制倒计时：<b id="ban-inline">01:39</b>（顶部亦有常驻显示）</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();TimeTravelUI.render()">返回时空署</button></div>`);
    if (window._banInlineTimer) clearInterval(window._banInlineTimer);
    window._banInlineTimer = setInterval(() => {
      const el = document.getElementById("ban-inline");
      const r = TimeTravel.banRemaining();
      if (!el || r <= 0) { clearInterval(window._banInlineTimer); return; }
      const t = Math.ceil(r / 1000), m = Math.floor(t / 60), s = t % 60;
      el.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    }, 1000);
  }
  function succeed() {
    const s = session; if (!s) return;
    const prog = TimeTravel.loadProgress();
    prog.cleared = prog.cleared || {}; prog.cleared[s.era.id] = true;
    // 该签证归档完成：补盖出境/入境章、锁定护照页（5.61）
    if (s.visaNo && TimeTravel.completeVisa) TimeTravel.completeVisa(s.visaNo);
    let extra = "";
    if (window.IdentityCards) {
      IdentityCards.gainPurity(3);
      IdentityCards.changeCredit(30);
    }
    if (s.era.kind === "she") {
      prog.partyBoost = TimeTravel.boostForClears(Object.keys(prog.cleared).filter(k => k.startsWith("si")).length);
      extra = `你成为「${s.era.name}」的佘党领袖之一。因蛇光辉被锁车内，你以名字与党派的形式加入了VPN理学冬时期的常委选举池。<br>VPN常委当选权重加成现为 <b style="color:#ffd54f">+${prog.partyBoost}%</b>（每关+5%，封顶40%）。`;
    } else {
      prog.sects = prog.sects || [];
      prog.sects.push(s.era.name + "·佘灰教");
      extra = `你在「${s.era.name}」建立了 <b>佘灰教</b> ——信众供奉「佘」，首领被尊称为「伟大的佘最忠实的教主」。<br>纵使肉身终将湮灭，组织已深埋于此，等待下一个千年。`;
    }
    TimeTravel.saveProgress(prog);
    if (window.Achievements) {
      Achievements.unlock(s.era.kind === "she" ? "ttpleader" : "sect1");
      const clearedN = Object.keys(prog.cleared).length;
      if (clearedN >= 8) Achievements.unlock("ttsheall");
      if (clearedN >= 20) Achievements.unlock("tthumanall");
      if (clearedN >= 28) Achievements.unlock("ttall");
      if ((prog.partyBoost || 0) >= 40) Achievements.unlock("ttboost40");
    }
    session = null;
    if (window.ShefaApp) ShefaApp.showModal("✅ 传教成功",
      `<div style="line-height:2">${extra}</div>
       <p style="line-height:1.9;margin-top:12px">佘信度 <b style="color:var(--green-bright)">+30</b> · 思想纯度 <b style="color:var(--green-bright)">+3（按佘康乘数）</b></p>
       <p class="tt-brief-note">此副本已归档。卡片将转为黑色；再次进入须重新申请签证、重新占用一页签证页，但历史与签证次数永久留档。</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();TimeTravelUI.render()">返回穿梭局</button></div>`);
  }

  return { render, startEra, applyVisa, visaAnswer, beginDialogue, choose, deny, getState };
})();

// ---------------------------------------------------------------------------
// 电子签证内页渲染（供签发弹窗与护照签证页共用），中英文双语
// ---------------------------------------------------------------------------
window.VisaPage = (function () {
  "use strict";
  function render(rec) {
    const A = window.PASSPORT_ART || {};
    const bg = A["visa" + ((rec.no - 1) % 8)] || "";
    const no = "VIS-" + String(rec.no).padStart(3, "0");
    const eraTone = rec.kind === "she" ? "she-era" : "human-era"; // 时代章配色：佘历金绿 / 人历青灰
    // 盖章阶段（5.62）：0=核准1章 1=+出境/时代入境共3章 2=+时代出境/光辉国入境共5章
    let stage = rec.stage;
    if (stage == null) stage = rec.completed ? 2 : 1; // 老存档兼容：按旧completed推断
    const done = stage >= 2;
    // ① 发签即盖：禄位兵总署·核准（方章）
    const stamps = [
      `<div class="ev-stamp square home check"><b>禄位兵总署 · 核准</b><span>SHE-DEFENDER HQ · GRANTED</span><em>${rec.officer}</em></div>`
    ];
    // ② 开始穿越：光辉国出境（圆）+ 时代入境（方）
    if (stage >= 1) {
      stamps.push(`<div class="ev-stamp round home out"><b>光辉国出入境 · 出境</b><span>FLASH STATE · DEPARTURE</span><em>${rec.enteredAt || rec.date}</em></div>`);
      stamps.push(`<div class="ev-stamp square era in"><b>${rec.name} · 入境</b><span>ENTRY · ${rec.name}</span><em>${rec.years}</em></div>`);
    }
    // ③ 完成/退出：时代出境（方）+ 光辉国入境（圆）
    if (stage >= 2) {
      stamps.push(`<div class="ev-stamp square era exit"><b>${rec.name} · 出境</b><span>DEPARTURE · ${rec.name}</span><em>${rec.completedAt || "已归档"}</em></div>`);
      stamps.push(`<div class="ev-stamp round home entry"><b>光辉国出入境 · 入境</b><span>FLASH STATE · ENTRY</span><em>${rec.completedAt || "已归档"}</em></div>`);
    }
    // 完成后锁定本页（时代卡片仍可重新签证占新页）
    const action = done
      ? `<div class="evisa-locked">🔒 本页面已归档锁定 · 不得再次进入<br><span class="en">ARCHIVED & LOCKED · re-entry requires a new visa</span></div>`
      : `<button class="evisa-enter" onclick="ShefaApp.closeModal();TimeTravelUI.beginDialogue('${rec.era}',${rec.no})" title="签证已核准，三值临时冻结，直接进入该时代">🚀 直接进入「${rec.name}」 / ENTER ERA</button>`;
    return `<div class="evisa ${done ? 'evisa-done' : ''}" style="background-image:url('data:image/svg+xml;utf8,${encodeURIComponent(bg)}')">
      <div class="evisa-overlay"></div>
      <div class="evisa-inner">
        <div class="evisa-head"><b>ELECTRONIC VISA / 电子签证${done ? ' · 已归档' : ''}</b><span>${no}</span></div>
        <div class="evisa-grid">
          <div><span>目的地 / DESTINATION</span><b>${rec.name}</b></div>
          <div><span>时期 / PERIOD</span><b>${rec.years}</b></div>
          <div><span>类别 / TYPE</span><b>${rec.kind === "she" ? "佘历通行 / SHE ERA" : "人历传教 / HUMAN MISSION"}</b></div>
          <div><span>签发日期 / DATE OF ISSUE</span><b>${rec.date}</b></div>
          <div><span>签证官 / OFFICER</span><b>${rec.officer}</b></div>
          <div><span>签证编号 / VISA NO.</span><b>${no}</b></div>
        </div>
        <p class="evisa-note">准予持照人出境一次，返回后须重新申请。<br><span class="en">Valid for a single departure. A new visa is required for each return.</span></p>
        <div class="evisa-stamps ${eraTone}">${stamps.join("")}</div>
        ${action}
        <div class="evisa-foot">佘性光芒照天下 · THE FLASH STATE · 凭此页出入国境</div>
      </div>
    </div>`;
  }
  return { render };
})();
