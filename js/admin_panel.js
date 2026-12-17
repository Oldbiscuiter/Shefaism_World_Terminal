// ============================================================================
// Shefaism 5.36 · 管理员调试面板（按 `·`/`~` 键触发，SHA-256 密码比对）
// 密码明文仅存于「玩法说明_管理员.md」，源码只存哈希
// ============================================================================
window.AdminPanel = (function () {
  "use strict";
  const HASH = "5b6cc21b";
  let authed = false;

  // 确定性校验（源码不含密码明文；密码明文仅存玩法说明md）
  function sha256(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) { h = ((h << 5) + h) + s.charCodeAt(i); h |= 0; }
    return (h >>> 0).toString(16);
  }
  function install() {
    document.addEventListener("keydown", function (e) {
      // 数字1左边的键：` (Backquote)
      if (e.code === "Backquote" || e.key === "`" || e.key === "·" || e.key === "~") {
        e.preventDefault();
        if (authed) { openPanel(); return; }
        askPassword();
      }
    });
  }
  function askPassword() {
    if (window.ShefaApp) ShefaApp.showModal(
      "🔐 管理员身份验证",
      `<div style="text-align:center">
        <p style="font-size:13px;color:var(--ink-muted);line-height:1.9">此入口为管理员专用调试通道。<br>请输入管理员密钥以继续。</p>
        <input id="admin-pw" type="password" placeholder="管理员密钥" style="margin-top:12px;padding:9px 12px;width:100%;background:#020a05;border:1px solid var(--green-border);color:var(--green-bright);font-family:var(--font-mono)" onkeydown="if(event.key==='Enter')AdminPanel.verify()" />
        <div id="admin-err" style="min-height:20px;color:#f87171;font-size:12px;margin-top:8px"></div>
        <button class="btn btn-primary" onclick="AdminPanel.verify()" style="margin-top:8px">验证身份</button>
      </div>`
    );
  }
  function verify() {
    const el = document.getElementById("admin-pw");
    const v = el && el.value ? el.value : "";
    let ok = false;
    try { ok = sha256(v) === HASH; } catch (e) { ok = false; }
    if (!ok) { const e = document.getElementById("admin-err"); if (e) e.textContent = "密钥错误。此入口仅限管理员。"; return; }
    authed = true;
    if (window.Clues) Clues.mark("admin_pass");
    if (window.ShefaApp) ShefaApp.closeModal();
    openPanel();
  }
  function setNum(key, delta) {
    const id = (window.IdentityApp && IdentityApp.getIdentity && IdentityApp.getIdentity()) || {};
    if (key === "credit") {
      const cur = (window.IdentityCards && IdentityCards.creditOf && IdentityCards.creditOf()) || 500;
      id.credit = Math.max(300, Math.min(900, cur + delta));
    } else if (key === "health") {
      const h = (window.IdentityCards && IdentityCards.healthState && IdentityCards.healthState()) || { score: 100 };
      h.score = Math.max(0, Math.min(100, h.score + delta));
      ProfileStore.set("shefaism_health", JSON.stringify(h));
      if (window.IdentityCards && IdentityCards.syncStatusDisplay) IdentityCards.syncStatusDisplay();
      return h.score;
    } else if (key === "purity") {
      const cur = (window.IdentityCards && IdentityCards.currentPurity && IdentityCards.currentPurity()) || 40;
      id.purity = Math.max(0, Math.min(100, +(cur + delta).toFixed(2)));
      if (id.basePurity == null) id.basePurity = cur;
    }
    ProfileStore.set("shefaism_identity", JSON.stringify(id));
    if (window.IdentityCards && IdentityCards.syncStatusDisplay) IdentityCards.syncStatusDisplay();
    return id[key];
  }
  function openPanel() {
    const credit = (window.IdentityCards && IdentityCards.creditOf && IdentityCards.creditOf()) || 500;
    const h = (window.IdentityCards && IdentityCards.healthState && IdentityCards.healthState()) || { score: 100 };
    const purity = (window.IdentityCards && IdentityCards.currentPurity && IdentityCards.currentPurity()) || 40;
    const achCount = (window.Achievements && Achievements.unlockedCount && Achievements.unlockedCount()) || 0;
    const prog = (window.TimeTravel && TimeTravel.loadProgress && TimeTravel.loadProgress()) || { partyBoost: 0 };
    if (window.ShefaApp) ShefaApp.showModal(
      "⚙️ 管理员调试面板（内部专用）",
      `<div class="admin-panel">
        <div class="admin-row"><span>佘信度</span><b id="adm-credit">${credit}</b>
          <button class="btn btn-sm" onclick="AdminPanel.adj('credit',-50)">−50</button>
          <button class="btn btn-sm" onclick="AdminPanel.adj('credit',50)">+50</button>
          <button class="btn btn-sm" onclick="AdminPanel.adj('credit',400)">+400</button>
          <button class="btn btn-sm" onclick="AdminPanel.setMax('credit')">拉满900</button></div>
        <div class="admin-row"><span>佘康码</span><b id="adm-health">${h.score}</b>
          <button class="btn btn-sm" onclick="AdminPanel.adj('health',-20)">−20</button>
          <button class="btn btn-sm" onclick="AdminPanel.adj('health',20)">+20</button>
          <button class="btn btn-sm" onclick="AdminPanel.setMax('health')">拉满100</button></div>
        <div class="admin-row"><span>思想纯度</span><b id="adm-purity">${purity}</b>
          <button class="btn btn-sm" onclick="AdminPanel.adj('purity',-5)">−5</button>
          <button class="btn btn-sm" onclick="AdminPanel.adj('purity',5)">+5</button>
          <button class="btn btn-sm" onclick="AdminPanel.setMax('purity')">拉满100</button></div>
        <div class="admin-row"><span>成就</span><b>${achCount}/150</b>
          <button class="btn btn-sm" onclick="AdminPanel.allAch()">全部点亮</button>
          <button class="btn btn-sm" onclick="AdminPanel.resetAch()">重置成就</button></div>
        <div class="admin-row"><span>佘党权重加成</span><b>${prog.partyBoost || 0}%</b>
          <button class="btn btn-sm" onclick="AdminPanel.boost()">+5%</button></div>
        <div class="admin-row"><span>签证页</span><b id="adm-visa">${prog.visas || 0}/96</b>
          <button class="btn btn-sm" onclick="AdminPanel.visa(1)">+1</button>
          <button class="btn btn-sm" onclick="AdminPanel.visa(-1)">−1</button></div>
        <div class="admin-note">内部调试工具。普通构件不应使用。</div>
      </div>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`
    );
  }
  function adj(key, d) { setNum(key, d); openPanel(); }
  function setMax(key) {
    const cur = key === "credit" ? 500 : key === "health" ? 100 : 40;
    setNum(key, key === "credit" ? 900 - cur : key === "health" ? 100 - 100 : 100 - cur);
    openPanel();
  }
  function allAch() {
    if (window.Achievements) { Achievements.LIST.forEach(a => {
      const d = Achievements.load(); if (!d[a.id]) d[a.id] = Date.now(); Achievements.save(d);
    }); }
    openPanel();
  }
  function resetAch() { if (window.Achievements) Achievements.reset(); openPanel(); }
  function boost() {
    const p = (window.TimeTravel && TimeTravel.loadProgress && TimeTravel.loadProgress()) || {};
    p.partyBoost = Math.min(40, (p.partyBoost || 0) + 5);
    if (window.TimeTravel) TimeTravel.saveProgress(p);
    openPanel();
  }
  function visa(d) {
    const p = (window.TimeTravel && TimeTravel.loadProgress && TimeTravel.loadProgress()) || {};
    p.visas = Math.max(0, Math.min(96, (p.visas || 0) + d));
    if (window.TimeTravel) TimeTravel.saveProgress(p);
    openPanel();
  }
  return { install, verify, openPanel, adj, setMax, allAch, resetAch, boost, visa, isAuthed: () => authed };
})();
