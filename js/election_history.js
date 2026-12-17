// ============================================================================
// Shefaism 5.30 · 选举结果同步（近10届历史）
// v3  = 第三国际三票选举 → 同步首页政党构成
// vpn = 理学冬时期议会选举 → 同步 VPN 首页五党比例
// ============================================================================
window.ElectionHistory = (function () {
  "use strict";
  const KEY = "shefaism_election_history";
  const MAX = 10;

  function load() {
    try {
      const d = JSON.parse(ProfileStore.get(KEY) || "null");
      if (d && typeof d === "object") return d;
    } catch (e) {}
    return { v3: { current: null, history: [] }, vpn: { current: null, history: [] } };
  }
  function save(d) { try { ProfileStore.set(KEY, JSON.stringify(d)); } catch (e) {} }

  // 记录一次选举：current -> history（最多10届），新结果 -> current
  function record(kind, result) {
    const d = load();
    const bucket = d[kind] || (d[kind] = { current: null, history: [] });
    if (bucket.current) {
      bucket.history.unshift(bucket.current);
      if (bucket.history.length > MAX) bucket.history = bucket.history.slice(0, MAX);
    }
    bucket.current = { ...result, at: Date.now(), term: (bucket.term || 0) + 1 };
    d[kind] = bucket;
    save(d);
    return bucket;
  }
  function get(kind) { const d = load(); return d[kind] || { current: null, history: [] }; }
  function current(kind) { return get(kind).current; }
  function history(kind) { return get(kind).history || []; }
  function clear(kind) { const d = load(); d[kind] = { current: null, history: [] }; save(d); }

  return { load, save, record, get, current, history, clear, MAX };
})();
