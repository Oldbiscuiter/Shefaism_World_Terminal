// ============================================================================
// Shefaism 5.36 · 数值提升（佘信度 / 佘康码 / 佘性浓度 三途径）
// ============================================================================
window.ValueBoost = (function () {
  "use strict";
  const CD_KEY = "shefaism_boost_cd"; // 冷却记录（按身份隔离）
  function cd() { try { return JSON.parse(ProfileStore.get(CD_KEY) || "{}"); } catch (e) { return {}; } }
  function setCd(d) { try { ProfileStore.set(CD_KEY, JSON.stringify(d)); } catch (e) {} }
  function ready(kind, seconds) {
    const d = cd(); const last = d[kind] || 0;
    return Date.now() - last >= seconds * 1000;
  }
  function mark(kind) { const d = cd(); d[kind] = Date.now(); setCd(d); }

  // 三数值当前值
  function vals() {
    const id = (window.IdentityApp && IdentityApp.getIdentity && IdentityApp.getIdentity()) || {};
    const credit = (window.IdentityCards && IdentityCards.creditOf && IdentityCards.creditOf()) || 500;
    const health = (window.IdentityCards && IdentityCards.healthState && IdentityCards.healthState()) || { score: 100 };
    const purity = (window.IdentityCards && IdentityCards.currentPurity && IdentityCards.currentPurity()) || 40;
    return { credit, health: health.score, purity };
  }
  function refreshHeader() {
    const v = vals();
    const el = document.getElementById("header-stats");
    if (el) {
      el.innerHTML = `<span class="hs-item" title="佘信度">📊 ${v.credit}</span>
        <span class="hs-item" title="佘康码">🩺 ${v.health}</span>
        <span class="hs-item" title="思想纯度">🧬 ${v.purity.toFixed(1)}%</span>`;
    }
    // 顶部栏与身份下拉同步刷新（5.60）：同一数值同一时刻，杜绝两处显示不一致
    if (window.IdentityCards && IdentityCards.syncStatusDisplay) IdentityCards.syncStatusDisplay();
  }

  // 提升途径（按类型）
  const PATHS = {
    credit: [
      { id: "praise", name: "诵读三十九字《第一赞美语》", desc: "逐字诵读，思想向纯佘靠拢。", amount: 5, cd: 3, act: () => { if (window.IdentityCards && IdentityCards.doPraiseRecover) IdentityCards.doPraiseRecover(); } },
      { id: "resonate", name: "参加集体共振", desc: "与百万构件同频，感受佘的意志。", amount: 10, cd: 30, act: () => {} },
      { id: "donate", name: "捐出剩余时间", desc: "将无用的余暇交给国家。", amount: 15, cd: 60, act: () => {} },
      { id: "report", name: "检举一名思想不稳者", desc: "维护佘有制纯净。", amount: 20, cd: 120, act: () => { if (window.VPN && VPN.go) VPN.go("duty"); } },
      { id: "archive", name: "阅读佘辉主义档案", desc: "学习领袖思想，向满值靠拢。", amount: 15, cd: 60, act: () => { if (window.ShefaApp) ShefaApp.switchTab && ShefaApp.switchTab("tower"); } },
      { id: "she_deed", name: "完成一件「佘事」", desc: "摒弃余暇、交出名字、取消睡眠——皆属佘事。", amount: 25, cd: 180, act: () => {} }
    ],
    health: [
      { id: "praise_h", name: "诵读赞美语安神", desc: "39 字真言可平复思想波动。", amount: 3, cd: 5, act: () => {} },
      { id: "archive_h", name: "阅读档案回血", desc: "每读一秒佘辉主义档案，佘康+1。", amount: 10, cd: 30, act: () => {} },
      { id: "chip", name: "接受芯片校准", desc: "禄位兵总署免费提供的思想校准服务。", amount: 15, cd: 120, act: () => {} },
      { id: "sleep", name: "高效睡眠舱", desc: "39 分钟即可恢复一天的纯佘状态。", amount: 8, cd: 60, act: () => {} }
    ],
    purity: [
      { id: "praise_p", name: "诵真言固本", desc: "纯度向满值靠拢（按佘康乘数）。", amount: 0.5, cd: 5, act: () => {} },
      { id: "study_p", name: "档案深度学习", desc: "研读典籍，佘性增长更快。", amount: 1, cd: 30, act: () => {} },
      { id: "preach_p", name: "完成一次成功传教", desc: "在时空署传播佘辉主义。", amount: 3, cd: 0, act: () => { if (window.ShefaApp) ShefaApp.switchTab && ShefaApp.switchTab("time"); } },
      { id: "duty_p", name: "检举准确率≥80%", desc: "思想敏锐者，佘性亦纯。", amount: 2, cd: 60, act: () => { if (window.VPN && VPN.go) VPN.go("duty"); } }
    ]
  };
  const LABELS = { credit: "📊 佘信度", health: "🩺 佘康码", purity: "🧬 佘性浓度" };

  function openPanel(type) {
    type = type || "credit";
    const v = vals();
    const list = PATHS[type].map(p => {
      const ok = ready(p.id, p.cd);
      return `<div class="vb-item ${ok ? "" : "vb-cd"}">
        <div class="vb-info"><b>${p.name}</b><span>${p.desc}</span></div>
        <div class="vb-amount">+${p.amount}${type === "purity" ? "%" : ""}</div>
        <button class="btn btn-sm" ${ok ? "" : "disabled"} onclick="ValueBoost.do('${type}','${p.id}')">${ok ? "执行" : "冷却中"}</button>
      </div>`;
    }).join("");
    const tabs = Object.keys(PATHS).map(k => `<button class="${k === type ? "active" : ""}" onclick="ValueBoost.openPanel('${k}')">${LABELS[k]}</button>`).join("");
    if (window.ShefaApp) ShefaApp.showModal(
      "📈 提升数值",
      `<div class="vb-panel">
        <div class="vb-tabs">${tabs}</div>
        <div class="vb-cur">当前：${LABELS[type]} = <b>${type === "credit" ? v.credit : type === "health" ? v.health : v.purity.toFixed(1) + "%"}</b></div>
        <div class="vb-list">${list}</div>
        <div class="vb-note">数值提升有冷却时间，防止机械刷取。若需快速调整，请使用管理员调试通道。</div>
      </div>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`
    );
  }
  function doBoost(type, id) {
    const p = PATHS[type].find(x => x.id === id); if (!p || !ready(id, p.cd)) return;
    if (p.act) p.act();
    if (type === "credit") { if (window.IdentityCards) IdentityCards.changeCredit(p.amount); }
    else if (type === "health") {
      const h = (window.IdentityCards && IdentityCards.healthState && IdentityCards.healthState()) || { score: 100 };
      h.score = Math.min(100, h.score + p.amount); ProfileStore.set("shefaism_health", JSON.stringify(h));
    } else if (type === "purity") { if (window.IdentityCards && IdentityCards.gainPurity) IdentityCards.gainPurity(p.amount); }
    mark(id); refreshHeader();
    if (window.Achievements) Achievements.unlock(type === "credit" && id === "praise" ? "praise10" : id);
    openPanel(type);
  }
  // 兼容顶部按钮与面板内 onclick 的调用名
  const open = () => openPanel("credit");
  const doIt = (type, id) => doBoost(type, id);
  return { vals, refreshHeader, openPanel, open, doBoost, do: doIt, PATHS };
})();
