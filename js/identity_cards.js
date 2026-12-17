// ============================================================================
// Shefaism 5.22 · 证件系统：头像 / 身份证 / 佘康码 / 佘信度
// 与 identity.js 共用 localStorage 身份数据
// ============================================================================
window.IdentityCards = (function () {
  "use strict";

  const ID_KEY = "shefaism_identity";
  const HEALTH_KEY = "shefaism_health"; // {code, level, updated, lastActivity}
  let tickTimer = null;

  function getId() { try { return JSON.parse(ProfileStore.get(ID_KEY) || "null"); } catch (e) { return null; } }
  function saveId(id) { try { ProfileStore.set(ID_KEY, JSON.stringify(id)); } catch (e) {} }

  // ---------- 10 个 SVG 预设头像 ----------
  const AVATARS = [
    { id: "man1", name: "男 · 标准构件", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#0b4d28" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#9db59c"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#9db59c" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M31 30 Q33 12 50 12 Q67 12 69 30 L64 24 Q50 20 36 24 Z" fill="#1b1b1b"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<circle cx="61" cy="37" r="2.6" fill="#041209"/>
</svg>` },
    { id: "man2", name: "男 · 禄位兵", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#103a26" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#8fa394"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#8fa394" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M30 32 Q50 8 70 32 L66 22 Q50 14 34 22 Z" fill="#0b0b0b"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<rect x="30" y="36" width="40" height="6" fill="#02280f" opacity=".8"/>
</svg>` },
    { id: "man3", name: "男 · 硕学学者", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#0b4d28" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#a7bda6"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#a7bda6" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M32 28 Q50 10 68 28 L63 20 Q50 15 37 20 Z" fill="#2b2b2b"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<circle cx="61" cy="37" r="2.6" fill="#041209"/><circle cx="44" cy="37" r="7" fill="none" stroke="#0b4d28" stroke-width="1.5"/><circle cx="57" cy="37" r="7" fill="none" stroke="#0b4d28" stroke-width="1.5"/><path d="M51 37 h-1" stroke="#0b4d28" stroke-width="1.5"/>
</svg>` },
    { id: "man4", name: "男 · 号角值守", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#0b4d28" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#95ab95"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#95ab95" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M31 30 Q50 12 69 30 L64 22 Q50 16 36 22 Z" fill="#1b1b1b"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<circle cx="50" cy="47" r="4" fill="none" stroke="#041209" stroke-width="1.3"/>
</svg>` },
    { id: "man5", name: "男 · 工厂构件", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#103a26" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#8ea38f"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#8ea38f" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M30 31 Q50 9 70 31 L65 21 Q50 15 35 21 Z" fill="#111"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<circle cx="61" cy="37" r="2.6" fill="#041209"/><path d="M42 55 l8 6 8-6" stroke="#34d399" stroke-width="1.4" fill="none"/>
</svg>` },
    { id: "woman1", name: "女 · 标准构件", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#0b4d28" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#a9bfa6"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#a9bfa6" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M28 40 Q28 12 50 12 Q72 12 72 40 L66 30 Q50 22 34 30 Z" fill="#1b1b1b"/><path d="M30 42 Q28 60 34 66 L32 40 Z M70 42 Q72 60 66 66 L68 40 Z" fill="#1b1b1b"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<circle cx="61" cy="37" r="2.6" fill="#041209"/>
</svg>` },
    { id: "woman2", name: "女 · 宣教司", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#103a26" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#b0c4a9"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#b0c4a9" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M29 38 Q29 12 50 12 Q71 12 71 38 L65 26 Q50 20 35 26 Z" fill="#111"/><circle cx="50" cy="13" r="4" fill="#34d399"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<path d="M43 50 q7 3 14 0" stroke="#041209" stroke-width="1.3" fill="none"/>
</svg>` },
    { id: "woman3", name: "女 · 历法司", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#0b4d28" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#a5b9a3"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#a5b9a3" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M30 36 Q28 14 50 14 Q72 14 70 36 L64 24 Q50 18 36 24 Z" fill="#2b2b2b"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<circle cx="61" cy="37" r="2.6" fill="#041209"/><circle cx="44" cy="37" r="6.5" fill="none" stroke="#0b4d28" stroke-width="1.4"/><circle cx="57" cy="37" r="6.5" fill="none" stroke="#0b4d28" stroke-width="1.4"/>
</svg>` },
    { id: "woman4", name: "女 · 食堂构件", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#0b4d28" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#aabfa7"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#aabfa7" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M29 40 Q27 14 50 14 Q73 14 71 40 L64 28 L36 28 Z" fill="#1b1b1b"/><path d="M33 44 Q31 58 36 64 M67 44 Q69 58 64 64" stroke="#1b1b1b" stroke-width="5" fill="none"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>

</svg>` },
    { id: "woman5", name: "女 · 无面卫士", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<rect width="100" height="100" fill="#0a2416"/>
<path d="M18 100 Q18 66 50 62 Q82 66 82 100" fill="#103a26" stroke="#0b4d28" stroke-width="2"/>
<path d="M22 78 h56 M22 88 h56" stroke="#34d399" stroke-width="2" opacity=".55"/>
<rect x="43" y="54" width="14" height="12" fill="#93a794"/>
<ellipse cx="50" cy="38" rx="19" ry="23" fill="#93a794" stroke="#0b4d28" stroke-width="1.5"/>
<path d="M28 38 Q28 10 50 10 Q72 10 72 38 L66 24 Q50 16 34 24 Z" fill="#0b0b0b"/>
<path d="M41 34 q4-3 8 0 M53 34 q4-3 8 0" stroke="#041209" stroke-width="1.6" fill="none"/>
<circle cx="44" cy="37" r="1.7" fill="#041209"/><circle cx="57" cy="37" r="1.7" fill="#041209"/>
<path d="M46 48 q4 2 8 0" stroke="#041209" stroke-width="1.5" fill="none"/>
<circle cx="61" cy="37" r="2.6" fill="#041209"/><rect x="36" y="35" width="28" height="7" fill="#02280f" opacity=".85"/>
</svg>` }
  ];

  function avatarHTML(avatarId, size) {
    const s = size || 64;
    if (!avatarId) avatarId = "faceless";
    if (avatarId.indexOf("data:") === 0) return `<img src="${avatarId}" style="width:${s}px;height:${s}px;object-fit:cover;border-radius:6px" />`;
    const a = AVATARS.find(x => x.id === avatarId) || AVATARS[0];
    return `<span style="display:inline-block;width:${s}px;height:${s}px;overflow:hidden;border-radius:6px;vertical-align:middle">${a.svg}</span>`;
  }

  // 头像选择页（注册流程最后一步）
  function showAvatarPicker(onDone) {
    const id = getId();
    let html = `<div class="av-picker">
      <div class="av-title">选择您的法定头像 <span>10 预设 + 3 自定义</span></div>
      <div class="av-grid">`;
    AVATARS.forEach((a, i) => {
      html += `<div class="av-item" onclick="IdentityCards.pickAvatar('${a.id}',${i})" id="av-${i}">
        <div class="av-img">${a.svg}</div><div class="av-name">${a.name}</div></div>`;
    });
    html += `</div>
      <div class="av-custom">
        <div class="av-custom-title">自定义头像（最多 3 张，将压缩至 200×200 存于本机）</div>
        <input type="file" id="av-upload" accept="image/*" onchange="IdentityCards.uploadAvatar(event)" />
        <div id="av-custom-list" class="av-custom-list"></div>
      </div>
      <div style="text-align:right;margin-top:16px">
        <button class="btn btn-primary" onclick="IdentityCards.confirmAvatar()">确认头像并签发证件 ›</button>
      </div></div>`;
    if (window.ShefaApp) ShefaApp.showModal("🪪 选择法定头像", html);
    renderCustomList();
    window.__avatarDone = onDone;
  }

  let pendingAvatar = null;
  function pickAvatar(aid, idx) {
    pendingAvatar = aid;
    document.querySelectorAll(".av-item").forEach((el, i) => el.classList.toggle("av-selected", i === idx));
  }
  function uploadAvatar(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const id = getId(); if (!id) return;
    id.customAvatars = id.customAvatars || [];
    if (id.customAvatars.length >= 3) { if (window.ShefaApp) ShefaApp.showModal("⚠️ 已达上限", `<p style="line-height:1.9">自定义头像最多 3 张，请先删除一张。</p><div style="text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">返回</button></div>`); return; }
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        const c = document.createElement("canvas"); c.width = 200; c.height = 200;
        const ctx = c.getContext("2d");
        const s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 200, 200);
        const data = c.toDataURL("image/jpeg", 0.7);
        id.customAvatars.push(data);
        if (!id.avatar) id.avatar = data;
        saveId(id);
        pendingAvatar = data;
        renderCustomList();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
  function renderCustomList() {
    const box = document.getElementById("av-custom-list"); if (!box) return;
    const id = getId(); const arr = (id && id.customAvatars) || [];
    box.innerHTML = arr.map((d, i) => `<span class="av-custom-thumb" onclick="IdentityCards.pickCustom(${i})"><img src="${d}"/><b onclick="event.stopPropagation();IdentityCards.delCustom(${i})">✕</b></span>`).join("") || "<span style='font-size:11px;color:var(--ink-dim)'>尚未上传</span>";
  }
  function pickCustom(i) {
    const id = getId(); if (!id || !id.customAvatars[i]) return;
    pendingAvatar = id.customAvatars[i];
    Array.from(document.querySelectorAll(".av-item")).forEach(el => el.classList.remove("av-selected"));
  }
  function delCustom(i) {
    const id = getId(); if (!id || !id.customAvatars) return;
    id.customAvatars.splice(i, 1); saveId(id); renderCustomList();
  }
  function confirmAvatar() {
    const id = getId(); if (!id) return;
    id.avatar = pendingAvatar || "faceless";
    // 初始化佘康码与佘信度
    const purity = parseFloat(id.purity) || 40;
    id.credit = 500 + Math.round(purity * 4); // 300–900
    saveId(id);
    initHealth();
    if (window.ShefaApp) ShefaApp.closeModal();
    if (window.IdentityApp) { IdentityApp.applyAccessControl(); if (window.VPN) VPN.refreshButton(); }
    showIDCard();
    if (window.__avatarDone) { const f = window.__avatarDone; window.__avatarDone = null; f(); }
  }

  // ---------- 佘康码 ----------
  function healthState() {
    const id = getId();
    try { const h = JSON.parse(ProfileStore.get(HEALTH_KEY) || "null"); if (h) return h; } catch (e) {}
    return initHealth();
  }
  function initHealth() {
    const id = getId(); const purity = id ? parseFloat(id.purity) || 40 : 40;
    const score = purity; // 用浓度作健康分
    const h = { score: Math.round(score), delta: 0, lastTick: Date.now(), idle: 0, encryptedVisits: 0, archiveSeconds: 0 };
    try { ProfileStore.set(HEALTH_KEY, JSON.stringify(h)); } catch (e) {}
    return h;
  }
  function levelOf(score) {
    if (score >= 60) return { color: "green", label: "绿码 · 思想达标，全域通行", icon: "🟢" };
    if (score >= 40) return { color: "yellow", label: "黄码 · 思想波动，需校准学习", icon: "🟡" };
    return { color: "red", label: "红码 · 思想不稳，禄位兵面谈", icon: "🔴" };
  }
  // 信度口径乙：向满值(900)靠拢10%
  function creditUpTen() {
    const id = getId(); if (!id || id.guest) return;
    const cur = creditOf();
    const next = Math.round(cur + (900 - cur) * 0.1);
    id.credit = Math.min(900, Math.max(300, next));
    saveId(id);
  }
  // 掉血时按佘康档位给信度扣减倍率：康码越低，信度掉越快
  function creditDownWithHealth(loss) {
    const id = getId(); if (!id || id.guest) return;
    const h = healthState();
    const mult = h.score >= 80 ? 1 : h.score >= 60 ? 2 : h.score >= 40 ? 3 : 5;
    id.credit = Math.max(300, Math.min(900, creditOf() - loss * mult));
    saveId(id);
  }
  // 看档案一秒：佘康+1（学习正道），并带动信度向满靠拢
  function tickArchive() {
    const id = getId(); if (!id || id.guest) return;
    const h = healthState();
    h.score = Math.min(100, h.score + 1);
    h.archiveSeconds = (h.archiveSeconds || 0) + 1;
    h.delta = (h.delta || 0) + 1;
    try { ProfileStore.set(HEALTH_KEY, JSON.stringify(h)); } catch (e) {}
    // 学习是信度回升的正道：每秒向满值靠拢10%（口径乙）
    creditUpTen();
  }
  // 思维停滞（页面 30 秒无操作）：佘康-2，信度按档位扣
  function idleTick() {
    const id = getId(); if (!id || id.guest) return;
    const h = healthState();
    h.idle = (h.idle || 0) + 1;
    if (h.idle >= 30) { h.score = Math.max(0, h.score - 2); h.delta = (h.delta || 0) - 2; h.idle = 0; creditDownWithHealth(2); }
    try { ProfileStore.set(HEALTH_KEY, JSON.stringify(h)); } catch (e) {}
  }
  // 访问加密内容：佘康-5，信度按档位扣(更狠)
  function encryptedVisit() {
    const id = getId(); if (!id || id.guest) return;
    const h = healthState();
    h.encryptedVisits = (h.encryptedVisits || 0) + 1;
    h.score = Math.max(0, h.score - 5); h.delta = (h.delta || 0) - 5;
    try { ProfileStore.set(HEALTH_KEY, JSON.stringify(h)); } catch (e) {}
    creditDownWithHealth(5);
  }
  let tickCount = 0;
  function startTicks() {
    if (tickTimer) return;
    tickTimer = setInterval(() => {
      const active = document.querySelector(".tab-panel.active");
      const onArchive = active && /panel-(tower|history|scriptures|gallery|classified)/.test(active.id || "");
      if (onArchive) tickArchive(); else idleTick();
      updateBadges();
      if (++tickCount % 5 === 0) syncStatusDisplay(); // 每5秒兜底同步下拉显示（5.60，原60秒太长导致数值滞后）
      decayPuritySlowly(); // 纯度缓慢下降（每分钟0.01%）
    }, 1000);
  }

  // ---------- 佘信度 300–900 ----------
  function creditOf() {
    const id = getId(); if (!id || id.guest) return 0;
    return id.credit != null ? id.credit : (500 + Math.round((parseFloat(id.purity) || 40) * 4));
  }
  function creditLabel(sc) {
    if (sc < 500) return "待校准";
    if (sc < 650) return "合格构件";
    if (sc < 750) return "优秀构件";
    return "模范构件";
  }
  // 数值变动后统一刷新两处显示（5.60）：顶部栏 + 下拉菜单，杜绝不一致
  function syncAllNumbers() {
    syncStatusDisplay();
    if (window.ValueBoost && ValueBoost.refreshHeader) ValueBoost.refreshHeader();
  }
  function changeCredit(delta) {
    const id = getId(); if (!id || id.guest) return;
    id.credit = Math.max(300, Math.min(900, creditOf() + delta));
    saveId(id);
    updateBadges();
    syncAllNumbers();
  }

  // 39字《第一赞美语》：信度低迷时的常规恢复手段（口径乙向满靠拢10%）
  const PRAISE39 = "无限伟大无限光荣无限正确的领袖蛇光辉万岁万岁万万岁佘性光芒照天下产产产永恒不息";
  function praiseRecoverPanel() {
    const id = getId(); if (!id || id.guest) { showIDCard(); return; }
    const sc = creditOf();
    const chars = PRAISE39.split("").map((c,i)=>`<span class="praise-char" style="animation-delay:${i*0.05}s">${c}</span>`).join("");
    if (window.ShefaApp) ShefaApp.showModal(
      "📿 思想校准 · 诵读三十九字《第一赞美语》",
      `<div class="praise-panel">
        <div class="praise-hint">当前佘信度 <b style="color:var(--green-bright)">${sc}</b>。${sc < 650 ? "信度偏低，须诵读赞美语以正思想。" : "诵读可令信度向模范靠拢。"}</div>
        <div class="praise-text">${chars}</div>
        <div class="praise-note">一字不差诵读完，佘信度回升 10%（向 900 靠拢）。这是除学习档案外，唯一被允许的恢复方式。</div>
        <div style="text-align:right;margin-top:16px">
          <button class="btn" onclick="ShefaApp.closeModal()">放弃</button>
          <button class="btn btn-primary" onclick="IdentityCards.doPraiseRecover()">▶ 逐字诵读</button>
        </div>
      </div>`
    );
  }
  function doPraiseRecover() {
    creditUpTen();
    if (window.ShefaApp) ShefaApp.showModal("✅ 诵读完成",
      `<p style="line-height:1.9">三十九字赞美语已一字不差诵读完。佘信度回升至 <b style="color:var(--green-bright)">${creditOf()}</b>。</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">继续</button></div>`);
  }

  // ---------- 证件渲染 ----------
  function showIDCard() {
    const id = getId();
    if (!id || id.guest) { if (window.ShefaApp) ShefaApp.showModal("🔒 无身份证", `<p style="line-height:1.9">访客不签发身份证。请完成构件登记。</p><div style="text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">返回</button></div>`); return; }
    const h = healthState(); const lv = levelOf(h.score); const credit = creditOf();
    if (window.ShefaApp) ShefaApp.showModal(
      "🪪 光辉国构件身份证 · THE FLASH STATE ID",
      `<div class="idcard">
        <div class="idcard-head"><span>光辉国 · 构件身份证</span><span>IDENTIFICATION CARD</span></div>
        <div class="idcard-body">
          <div class="idcard-photo">${avatarHTML(id.avatar, 110)}</div>
          <div class="idcard-info">
            <div><span>姓名</span><b>${id.name}</b></div>
            <div><span>性别</span><b>${id.gender}</b></div>
            <div><span>出生</span><b>泛佘历 ${id.birth.y}年${id.birth.m}月${id.birth.d}日</b></div>
            <div><span>出生地</span><b>${id.birthplace}</b></div>
            <div><span>瞳色</span><b>${id.eyes}</b></div>
            <div><span>编号</span><b>${id.code}</b></div>
          </div>
        </div>
        <div class="idcard-strip">
          <div><span>佘性浓度</span><b>${id.purity}%</b></div>
          <div><span>佘信度</span><b>${credit} · ${creditLabel(credit)}</b></div>
          <div><span>佘康码</span><b style="color:${lv.color === 'green' ? 'var(--green-bright)' : lv.color === 'yellow' ? '#ffd54f' : '#ff6b6b'}">${lv.icon} ${h.score}</b></div>
        </div>
        <div class="idcard-foot">签发机关：光辉国中央身份校准局 ｜ 有效期：永久<br><b>此证不得转让、涂改、或用于逃避校准。</b></div>
      </div>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">收起证件</button></div>`
    );
  }

  function showHealth() {
    const id = getId(); if (!id || id.guest) { showIDCard(); return; }
    const h = healthState(); const lv = levelOf(h.score);
    if (window.ShefaApp) ShefaApp.showModal(
      "🩺 佘康码 · 思想健康状态",
      `<div class="health-card ${lv.color}">
        <div class="health-icon">${lv.icon}</div>
        <div class="health-level">${lv.label}</div>
        <div class="health-score">${h.score} <span>思想健康分</span></div>
        <div class="health-detail">
          较上次：${(h.delta || 0) >= 0 ? "+" : ""}${h.delta || 0}<br>
          累计阅读档案：${h.archiveSeconds || 0} 秒<br>
          访问加密内容：${h.encryptedVisits || 0} 次<br>
          停滞提醒：每 30 秒无操作，思想健康分 -2
        </div>
        <div class="health-note">每阅读一秒佘辉主义档案，佘康 +1。这是唯一被允许的回血方式。</div>
      </div>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`
    );
  }

  function showCredit() {
    const id = getId(); if (!id || id.guest) { showIDCard(); return; }
    const sc = creditOf();
    if (window.ShefaApp) ShefaApp.showModal(
      "📊 佘信度 · 构件信用评级",
      `<div class="credit-card">
        <div class="credit-num">${sc}</div>
        <div class="credit-label">${creditLabel(sc)}</div>
        <div class="credit-scale"><i style="width:${(sc - 300) / 6}%"></i></div>
        <div class="credit-range"><span>300 待校准</span><span>900 模范</span></div>
        <div class="credit-detail">
          起始分 = 500 + 佘性浓度 × 4（范围 300–900）<br>
          + 阅读佘辉主义档案学习（每秒向满值靠拢10%）<br>
          − 思维停滞 / 访问加密内容（佘康码越低，掉得越快）
        </div>
        ${sc < 650 ? `<div style="margin-top:10px;padding:8px;background:#1a0808;border:1px solid #ff6b6b;border-radius:6px;font-size:11.5px;color:#ff8a8a">⚠️ 信度偏低。可诵读三十九字《第一赞美语》恢复。</div>` : ""}
      </div>
      <div style="text-align:right;margin-top:14px">
        <button class="btn" onclick="IdentityCards.praiseRecoverPanel()">📿 诵读39字赞美语</button>
        <button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button>
      </div>`
    );
  }

  // 顶部身份栏下拉 + 首页证件卡片
  // 切换账号列表（读全局账号表）
  function accountSwitchList(currentCode) {
    let arr = [];
    try { arr = JSON.parse(ProfileStore.get("shefaism_accounts") || "[]"); } catch (e) {}
    if (!Array.isArray(arr) || !arr.length) return `<div class="id-dd-hint">暂无其他已登记构件</div>`;
    return arr.filter(a => a.code !== currentCode).map(a =>
      `<div class="id-dd-row id-dd-account" onclick="IdentityApp.switchAccount('${a.code}')">${avatarHTML(a.avatar, 20)} ${a.name} <span>${a.code}</span></div>`
    ).join("") || `<div class="id-dd-hint">暂无其他已登记构件</div>`;
  }
  function showRegisterNew() {
    if (window.ShefaApp) ShefaApp.closeModal();
    if (window.IdentityApp) IdentityApp.showRegister();
  }
  // ---------- 动态思想纯度（基准固定 + 任务增长 - 缓慢下降）----------
  function currentPurity() {
    const id = getId(); if (!id || id.guest) return 40;
    return id.purity != null ? parseFloat(id.purity) : (parseFloat(id.basePurity) || 40);
  }
  function basePurity() {
    const id = getId(); if (!id || id.guest) return 40;
    return id.basePurity != null ? parseFloat(id.basePurity) : (parseFloat(id.purity) || 40);
  }
  function healthMultiplier() {
    const sc = healthState().score;
    return sc >= 80 ? 1.5 : sc >= 60 ? 1.0 : 0.5;
  }
  // 任务增益（按佘康乘数放大）
  function gainPurity(amount) {
    const id = getId(); if (!id || id.guest) return;
    const mult = healthMultiplier();
    const add = amount * mult;
    id.basePurity = basePurity(); // 首次固定基准
    id.purity = Math.min(100, +(currentPurity() + add).toFixed(2));
    saveId(id); updateBadges(); syncAllNumbers();
  }
  // 每分钟缓慢下降 0.01%（下限为基准的50%，不跌破）
  function decayPuritySlowly() {
    const id = getId(); if (!id || id.guest) return;
    if (id.purity == null) { id.basePurity = parseFloat(id.purity0 || id.purity) || 40; id.purity = id.basePurity; }
    const floor = Math.max(30, basePurity() * 0.5);
    const cur = currentPurity();
    if (cur > floor) { id.purity = +(Math.max(floor, cur - 0.01)).toFixed(2); saveId(id); }
  }

  // 每分钟同步下拉里的佘康/佘信度显示（修快照不更新bug）
  function syncStatusDisplay() {
    const hEl = document.getElementById("dd-health"), cEl = document.getElementById("dd-credit");
    if (hEl) { const h = healthState(); hEl.textContent = levelOf(h.score).icon + " " + h.score; }
    if (cEl) cEl.textContent = creditOf();
  }

  function statusDropdownHTML() {
    const id = getId();
    if (!id || id.guest) return `<span class="id-status-code">${id && id.guest ? '访客' : ''}</span>`;
    const h = healthState(); const lv = levelOf(h.score); const credit = creditOf();
    return `<div class="id-dropdown">
      <button class="id-chip" onclick="IdentityCards.toggleDropdown()">${avatarHTML(id.avatar, 26)} <span>${id.code}</span> ▾</button>
      <div class="id-dd-menu" id="id-dd-menu">
        <div class="id-dd-avatar">${avatarHTML(id.avatar, 56)}<b>${id.name}</b></div>
        <div class="id-dd-row" onclick="IdentityCards.showIDCard()">🪪 身份证 <span>${creditLabel(credit)}</span></div>
        <div class="id-dd-row" onclick="IdentityApp.showPassport()">📕 护照 <span>${id.code}</span></div>
        <div class="id-dd-row" onclick="IdentityCards.showHealth()">🩺 佘康码 <span id="dd-health">${lv.icon} ${h.score}</span></div>
        <div class="id-dd-row" onclick="IdentityCards.showCredit()">📊 佘信度 <span id="dd-credit">${credit}</span></div>
        <div class="id-dd-section">🔄 切换账号</div>
        ${accountSwitchList(id.code)}
        <div class="id-dd-row" onclick="IdentityCards.showRegisterNew()">➕ 新构件登记 <span>›</span></div>
        <div class="id-dd-row" onclick="IdentityApp.logout()">🚪 登出 / 访客模式 <span>›</span></div>
      </div>
    </div>`;
  }
  function toggleDropdown() { const m = document.getElementById("id-dd-menu"); if (m) m.classList.toggle("open"); }
  function homeCardsHTML() {
    const id = getId(); if (!id || id.guest) return "";
    const h = healthState(); const lv = levelOf(h.score); const credit = creditOf();
    return `<div class="card home-section id-home-cards">
      <div class="card-title"><span>🪪 我的构件证件与状态</span><span class="tag">实时同步</span></div>
      <div class="id-home-grid">
        <div class="id-home-item" onclick="IdentityCards.showIDCard()">${avatarHTML(id.avatar, 44)}<div><b>身份证</b><span>${id.name} · ${id.code}</span></div></div>
        <div class="id-home-item" onclick="IdentityApp.showPassport()">📕<div><b>护照</b><span>构件身份凭证</span></div></div>
        <div class="id-home-item ${lv.color}" onclick="IdentityCards.showHealth()">${lv.icon}<div><b>佘康码</b><span>${h.score} 分 · ${lv.color === 'green' ? '通行' : lv.color === 'yellow' ? '校准' : '面谈'}</span></div></div>
        <div class="id-home-item" onclick="IdentityCards.showCredit()">📊<div><b>佘信度</b><span>${credit} · ${creditLabel(credit)}</span></div></div>
      </div>
    </div>`;
  }

  function updateBadges() { /* 顶部/首页徽章由 render 时重绘，此处留钩子 */ }

  return {
    AVATARS, avatarHTML, showAvatarPicker, pickAvatar, uploadAvatar, pickCustom, delCustom, confirmAvatar,
    showIDCard, showHealth, showCredit, statusDropdownHTML, toggleDropdown, homeCardsHTML,
    healthState, initHealth, currentPurity, basePurity, healthMultiplier, gainPurity, decayPuritySlowly,
    accountSwitchList, showRegisterNew, syncStatusDisplay, syncAllNumbers,
    tickArchive, idleTick, encryptedVisit, startTicks,
    creditOf, creditLabel, changeCredit, creditUpTen, praiseRecoverPanel, doPraiseRecover, getId, updateBadges
  };
})();
