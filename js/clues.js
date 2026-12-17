// ============================================================================
// Shefaism 5.42 · 已解锁线索图鉴（放在「我的成就」旁，显示玩家已破解的秘密）
// 判定各隐藏密码/URL/密钥是否已发现，按身份命名空间隔离
// ============================================================================
window.Clues = (function () {
  "use strict";
  const FOUND_KEY = "shefaism_clues_found"; // {clueId: timestamp}
  function loadFound() { try { return JSON.parse(ProfileStore.get(FOUND_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function mark(id) {
    const f = loadFound(); if (f[id]) return false;
    f[id] = Date.now(); ProfileStore.set(FOUND_KEY, JSON.stringify(f));
    refreshBadge();
    return true;
  }
  function vpnState() { try { return JSON.parse(ProfileStore.get("shefaism_vpn_state") || "{}") || {}; } catch (e) { return {}; } }

  // 线索定义：name 名称 / secret 已解锁时揭示的内容 / hint 未解锁提示 / found() 判定
  const LIST = [
    { id: "vpn_access", cat: "网络", name: "VPN 接入密钥", secret: "anti-she.flash.gov", hint: "一段藏在缴获清单里的站点地址。",
      found: () => ProfileStore.get("shefaism_vpn_activated") === "1" },
    { id: "key_anti", cat: "密钥", name: "密钥碎片 · Anti", secret: "Anti", hint: "藏在 VPN 芯片广告页的霓虹布告里。",
      found: () => (vpnState().keys || []).indexOf("Anti") >= 0 },
    { id: "key_she", cat: "密钥", name: "密钥碎片 · She", secret: "She", hint: "藏在 VPN 议会页的宣誓词里。",
      found: () => (vpnState().keys || []).indexOf("She") >= 0 },
    { id: "key_antishe", cat: "密钥", name: "完整密钥 · AntiShe", secret: "Anti + She = AntiShe", hint: "拼齐两段碎片方可显形。",
      found: () => { const k = vpnState().keys || []; return k.indexOf("Anti") >= 0 && k.indexOf("She") >= 0; } },
    { id: "vault_pass", cat: "密码", name: "软流层绝密卷宗密匙", secret: "0929rain", hint: "前段来自人佘大决战，后段来自微光火种。",
      found: () => !!loadFound().vault_pass },
    { id: "admin_pass", cat: "密码", name: "管理员调试密钥", secret: "sheguangmingforever", hint: "数字 1 左侧反引号键所启之门的密钥。",
      found: () => !!loadFound().admin_pass },
    { id: "h13_url", cat: "网址", name: "H13 逃生卷宗网址", secret: "anti-she.flash.gov", hint: "第13篇任务道具卷中可复制的地址。",
      found: () => !!loadFound().h13_url }
  ];

  function status() { return LIST.map(c => ({ ...c, unlocked: !!c.found() })); }
  function unlockedCount() { return status().filter(c => c.unlocked).length; }

  function open() {
    const list = status();
    const cats = {};
    list.forEach(c => { (cats[c.cat] = cats[c.cat] || []).push(c); });
    const html = Object.keys(cats).map(cat => `<div class="clue-cat">
      <h3>${cat}</h3>
      ${cats[cat].map(c => `<div class="clue-row ${c.unlocked ? "got" : "locked"}" ${c.unlocked ? `onclick="Clues.reveal('${c.id}')" title="点击查看"` : ""}>
        <div class="clue-name">${c.unlocked ? "🔓" : "🔒"} ${c.name}</div>
        <div class="clue-val">${c.unlocked ? `<code>${c.secret}</code>` : `<span class="clue-hint">${c.hint}</span>`}</div>
        <div class="clue-state">${c.unlocked ? "✅ 已解锁" : "未发现"}</div>
      </div>`).join("")}
    </div>`).join("");
    if (window.ShefaApp) ShefaApp.showModal(
      `🔑 已解锁线索（${unlockedCount()}/${LIST.length}）`,
      `<div class="clue-panel"><div class="clue-summary">你在光辉国的探索中已破解 <b>${unlockedCount()}</b> / ${LIST.length} 条隐秘线索。已解锁者可点击查看原文。</div>${html}</div>
       <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`
    );
  }
  function reveal(id) {
    const c = LIST.find(x => x.id === id);
    if (!c || !c.found()) return;
    if (window.ShefaApp) ShefaApp.showModal("🔓 " + c.name,
      `<p style="font-size:11px;color:var(--ink-muted)">你已破解此线索，原文如下：</p>
       <div class="clue-reveal"><code>${c.secret}</code></div>
       <button class="btn btn-sm" onclick="ShefaApp.copyText('${c.secret.replace(/'/g, "\\'")}',this)">📋 复制</button>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();Clues.open()">返回线索图鉴</button></div>`);
  }
  function refreshBadge() {
    const el = document.getElementById("clue-badge");
    if (!el) return;
    const n = unlockedCount();
    el.textContent = `🔑 线索 ${n}/${LIST.length}`;
    el.classList.toggle("has-clue", n > 0);
  }
  return { LIST, status, unlockedCount, open, reveal, mark, refreshBadge };
})();
