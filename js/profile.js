// ============================================================================
// Shefaism 5.32 · 身份隔离存储（每个构件身份 = 全新独立游戏世界）
// 切换身份时所有状态按命名空间隔离，互不共享（全新空白，不复制进度）
// ============================================================================
window.ProfileStore = (function () {
  "use strict";
  const ACTIVE_KEY = "shefaism_active_profile";
  // 全局共享键（跨身份）：账号列表、语言、全局素材、当前身份标记
  const GLOBAL_KEYS = [
    "shefaism_accounts", "shefaism41_lang",
    "shefaism31_custom_assets", "shefaism31_custom_assets.json",
    ACTIVE_KEY
  ];

  function current() {
    try { return localStorage.getItem(ACTIVE_KEY) || "guest"; } catch (e) { return "guest"; }
  }
  function setProfile(code) {
    try { localStorage.setItem(ACTIVE_KEY, code || "guest"); } catch (e) {}
  }
  function scoped(key) {
    return GLOBAL_KEYS.indexOf(key) >= 0 ? key : ("shefaism_p_" + current() + "_" + key);
  }
  function get(key) { try { return localStorage.getItem(scoped(key)); } catch (e) { return null; } }
  function set(key, v) { try { localStorage.setItem(scoped(key), String(v)); } catch (e) {} }
  function remove(key) { try { localStorage.removeItem(scoped(key)); } catch (e) {} }
  function resetCurrent() {
    // 清空当前身份的所有隔离键（全新空白）
    try {
      const prefix = "shefaism_p_" + current() + "_";
      const doomed = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(prefix) === 0) doomed.push(k);
      }
      doomed.forEach(k => localStorage.removeItem(k));
    } catch (e) {}
  }

  return { current, setProfile, scoped, get, set, remove, resetCurrent, GLOBAL_KEYS, ACTIVE_KEY };
})();
