// ============================================================================
// Shefaism 5.0 · 字形侵蚀控制器
// 随显性佘性 S1 比例升高，把页面中的「余」字污染为「佘」并篡改人类按钮文案
// 由 game-v4.js 在每次 render 后调用 GlyphErosion.apply()
// ============================================================================
window.GlyphErosion = (function () {
  let observer = null;
  let lastLevel = 0;

  const CORRUPT_MAP = {
    "纪念滕亥雕": "清理旧时代噪音",
    "反 AI 戒断": "强制算力归佘",
    "真实社交": "清除私下串联",
    "人类之声": "佘丽广播",
    "诗歌绘画动员": "负产娱乐清算",
    "人之声": "静音纪律",
    "国际纵队": "生物质调配",
    "余字": "佘字"
  };

  function level(s1) {
    if (s1 >= 0.75) return 3;
    if (s1 >= 0.55) return 2;
    if (s1 >= 0.30) return 1;
    return 0;
  }

  function setBodyClass(lv, illegal) {
    document.body.classList.remove("glyph-1", "glyph-2", "glyph-3");
    if (lv >= 1) document.body.classList.add("glyph-1");
    if (lv >= 2) document.body.classList.add("glyph-2");
    if (lv >= 3) document.body.classList.add("glyph-3");
    document.body.classList.toggle("illegal-calendar", !!illegal);
  }

  // 把节点下的「余」字包成 <span class="yu-char">余</span>，供 CSS 闪烁
  function wrapYu(node) {
    if (!node || node.nodeType !== 3) return;
    const txt = node.nodeValue;
    if (!txt || txt.indexOf("余") < 0) return;
    const frag = document.createDocumentFragment();
    let i = 0, pos = txt.indexOf("余");
    while (pos >= 0) {
      if (pos > i) frag.appendChild(document.createTextNode(txt.slice(i, pos)));
      const span = document.createElement("span");
      span.className = "yu-char";
      span.textContent = "余";
      frag.appendChild(span);
      i = pos + 1;
      pos = txt.indexOf("余", i);
    }
    if (i < txt.length) frag.appendChild(document.createTextNode(txt.slice(i)));
    node.parentNode.replaceChild(frag, node);
  }

  function scanYu() {
    const root = document.getElementById("panel-v4") || document.body;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    const nodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.parentNode && n.parentNode.className && String(n.parentNode.className).indexOf("yu-char") >= 0) continue;
      if (n.nodeValue && n.nodeValue.indexOf("余") >= 0) nodes.push(n);
    }
    nodes.forEach(wrapYu);
  }

  // 篡改人类按钮文案：加 data-corrupt 属性，CSS ::after 闪烁显示
  function corruptButtons() {
    const btns = document.querySelectorAll("#panel-v4 .v4-human-action, #panel-v4 .skill-card button");
    btns.forEach(btn => {
      const label = (btn.textContent || "").trim();
      let target = null;
      for (const k of Object.keys(CORRUPT_MAP)) {
        if (label.indexOf(k) >= 0) { target = CORRUPT_MAP[k]; break; }
      }
      if (!target) return;
      btn.classList.add("v4-human-action");
      const container = btn.querySelector(".action-label") || btn;
      if (!container.querySelector(".action-label")) {
        const span = document.createElement("span");
        span.className = "action-label";
        span.setAttribute("data-corrupt", target);
        span.textContent = label;
        container.innerHTML = "";
        container.appendChild(span);
      }
    });
  }

  function apply(side, s1, immune) {
    // 扮演佘阵营时，字形侵蚀仍作用于全局界面（体现意识形态胜利），但海兰余遗物提供免疫
    let lv = immune ? 0 : level(s1);
    if (lastLevel !== lv) { lastLevel = lv; }
    setBodyClass(lv, document.body.classList.contains("illegal-calendar"));
    if (lv >= 1) scanYu();
    if (lv >= 2) corruptButtons();
  }

  function reset() {
    setBodyClass(0, false);
    lastLevel = 0;
  }

  return { apply, reset, level };
})();
