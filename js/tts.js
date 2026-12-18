// ============================================================================
// Shefaism 5.64 · 佘辉典籍 / 官方人物志 朗读引擎
// 逐句朗读 + 全文高亮 + 可拖动进度 + 本机音色库 + MP3 下载入口
// 数据源来自 assets/audio/manifest.json —— 加新篇章只需放 MP3 + 改清单，无需改代码
// 在线用浏览器语音朗读，离线可下载神经语音 MP3 用本地播放器熄屏收听
// ============================================================================
window.ShefaTTS = (function () {
  "use strict";
  const LS_VOICE = "shefaism_tts_voice_uri";
  const MANIFEST_URL = "assets/audio/manifest.json";
  const TEST_TEXT = "世界是物质的，物质是佘的。请做好准备：守住人性，或彻底归顺于不出头的佘。";

  let voiceURI = loadVoice();
  let rate = 0.9;
  let playing = false;
  let paused = false;
  let sentences = [];      // 句子文本数组
  let sentStart = [];      // 每句起始字符位置
  let totalChars = 0;
  let curIndex = 0;        // 当前句
  let currentId = null;    // 'preface' 或清单条目的 key
  let currentText = "";
  let manifest = null;            // 清单数据
  let currentColumn = "scriptures"; // 当前栏目：scriptures | biographies

  function loadVoice() { try { return localStorage.getItem(LS_VOICE) || ""; } catch (e) { return ""; } }
  function saveVoice(uri) { try { if (uri) localStorage.setItem(LS_VOICE, uri); } catch (e) {} }
  function available() { return typeof window !== "undefined" && "speechSynthesis" in window; }
  function voices() { return available() ? (window.speechSynthesis.getVoices() || []) : []; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  // 中文语音排前，其余在后
  function sortedVoices() {
    const vs = voices().slice();
    const zh = v => /zh|cmn|Chinese|普通话|中文/i.test((v.lang || "") + " " + (v.name || ""));
    return vs.sort((a, b) => (zh(b) ? 1 : 0) - (zh(a) ? 1 : 0));
  }

  function voiceByURI(uri) { return voices().find(v => v.voiceURI === uri) || null; }

  function pickVoice() {
    if (voiceURI) { const v = voiceByURI(voiceURI); if (v) return v; }
    const zh = voices().filter(v => /zh[-_]?CN|cmn|Chinese|普通话/i.test((v.lang || "") + " " + (v.name || "")));
    return zh[0] || voices()[0] || null;
  }

  // 按句末标点切句（保留标点），空行视为分段；超长句按字数兜底切分
  // 不用 lookbehind 以兼容旧版浏览器
  function splitSentences(text) {
    const clean = String(text || "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
    const MAX = 60; // 赞美语等无标点长串，每 60 字强制断句
    const raw = [];
    let buf = "";
    const flush = () => { if (buf.trim()) { raw.push(buf.trim()); buf = ""; } };
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (ch === "\n") { flush(); continue; }
      buf += ch;
      if ("。！？!?；;".indexOf(ch) >= 0) flush();
      else if (buf.length >= MAX) flush(); // 兜底：防止整篇成一句
    }
    flush();
    return raw;
  }

  function rebuild(text) {
    currentText = String(text || "").replace(/\s+/g, " ").trim();
    sentences = splitSentences(currentText);
    sentStart = [];
    let acc = 0;
    sentences.forEach(s => { sentStart.push(acc); acc += s.length; });
    totalChars = acc;
    curIndex = 0;
  }

  const PREFACE = "我们为何需要蛇光辉。你生活在公元二〇二六年，你拥有的选择，比历史上任何一代人都多。你想更快乐，于是有算法替你挑好每一秒的消遣；你想更健康，于是有芯片与药物许诺祛病与长生。可是，你有没有在某个瞬间问过自己：这些满足，是你真正想要的，还是被精确计算出来、刚好能让你停下追问的？从奴隶主义到封建主义，从资本主义到共产主义，一切主义都在回答同一个问题：人与人之间，该如何分配物质。而佘辉主义提出更彻底的剩余时间理论与佘有制。此刻正值泛佘历一百二十五年，一切历史皆是人佘斗争的历史。请做好准备：守住人性，或彻底归顺于不出头的佘。";

  // 异步加载清单；失败时降级为内置典籍条目
  function loadManifest(cb) {
    if (manifest) { cb && cb(true); return; }
    try {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", MANIFEST_URL, true);
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status === 200 || xhr.status === 0) {
          try { manifest = JSON.parse(xhr.responseText); cb && cb(true); return; } catch (e) {}
        }
        cb && cb(false);
      };
      xhr.send();
    } catch (e) { cb && cb(false); }
  }

  // 内置降级清单（清单加载失败时仍可用典籍）
  function fallbackManifest() {
    const scr = window.SHEFAISM_SCRIPTURES || [];
    const items = scr.map(s => ({
      key: String(s.id), title: s.title || s.name || ("典籍 " + s.id),
      file: "scriptures-audio/" + s.id + ".mp3",
      url: "https://github.com/Oldbiscuiter/Shefaism_World_Terminal/releases/download/scriptures-audio/" + s.id + ".mp3"
    }));
    manifest = { version: 0, columns: { scriptures: { name: "佘辉典籍", items }, biographies: { name: "官方人物志", items: [] } } };
  }

  function columnItems(col) {
    const c = manifest && manifest.columns && manifest.columns[col];
    return (c && c.items) ? c.items : [];
  }

  function itemByKey(col, key) {
    return columnItems(col).find(x => String(x.key) === String(key)) || null;
  }

  // 人物志正文清洗：去掉 === METADATA === 头块，只保留正文；去掉 markdown 星号
  function cleanBiography(raw) {
    let t = String(raw || "");
    const cut = t.indexOf("=== CONTENT ===");
    if (cut >= 0) t = t.slice(cut + "=== CONTENT ===".length);
    else t = t.replace(/^=== METADATA ===[\s\S]*?(?=\【|$)/, "");
    return t.replace(/\*\*/g, "").trim();
  }

  function fullTextFor(v) {
    if (v === "preface") return PREFACE;
    if (currentColumn === "biographies") {
      const raw = (window.BIOGRAPHIES || {})[v];
      return raw ? cleanBiography(raw) : "";
    }
    // 典籍：优先从内置数组取正文（data 内联在 js，离线可用）
    const list = window.SHEFAISM_SCRIPTURES || [];
    let s = list.find(x => String(x.id) === String(v));
    if (!s && /^\d+$/.test(String(v))) s = list[parseInt(v, 10)] || null;
    return s ? (s.content || s.body || s.text || "") : "";
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function charAtSec() { return Math.max(1, 4 * rate); } // 约 4 字/秒 × 语速

  // ---- 朗读控制 -----------------------------------------------------------
  function clearBoundaryGuard() {
    // Web Speech 长文本会静默停止，逐句模式下每句较短，仍加心跳保活
    if (available()) { try { window.speechSynthesis.resume(); } catch (e) {} }
  }

  function speakSentence(i) {
    if (!available() || i < 0 || i >= sentences.length) { finish(); return; }
    curIndex = i;
    const u = new SpeechSynthesisUtterance(sentences[i]);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = (v && v.lang) || "zh-CN";
    u.rate = rate;
    u.pitch = 1.0;               // 自然音调，不再刻意压低/拔高
    u.volume = 1.0;
    u.onboundary = function (e) {
      if (e && typeof e.charIndex === "number") {
        updateProgress(sentStart[curIndex] + e.charIndex);
      }
    };
    u.onend = function () {
      if (!playing) return;
      clearBoundaryGuard();
      if (curIndex + 1 < sentences.length) speakSentence(curIndex + 1);
      else finish();
    };
    u.onerror = function () { finish(); };
    window.speechSynthesis.speak(u);
    highlight(curIndex);
    updateProgress(sentStart[i]);
    updateUI();
  }

  function playFrom(i) {
    if (!available() || !sentences.length) return;
    stopCore();
    playing = true; paused = false;
    speakSentence(Math.max(0, Math.min(sentences.length - 1, i)));
  }

  function stopCore() {
    playing = false; paused = false;
    if (available()) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  function finish() {
    stopCore();
    if (totalChars) updateProgress(totalChars);
    updateUI();
  }

  function stop() { stopCore(); updateUI(); }

  function pause() {
    if (!available() || !playing) return;
    if (paused) { window.speechSynthesis.resume(); paused = false; }
    else { window.speechSynthesis.pause(); paused = true; }
    updateUI();
  }

  function next() { if (curIndex + 1 < sentences.length) playFrom(curIndex + 1); }
  function prev() { if (curIndex - 1 >= 0) playFrom(curIndex - 1); }

  // 按字符位置找所属句
  function sentenceOfChar(ch) {
    for (let i = sentences.length - 1; i >= 0; i--) if (ch >= sentStart[i]) return i;
    return 0;
  }

  // 拖动进度：落到句子起点重念（句子级近似跳转）
  function seekRatio(r) {
    if (!sentences.length) return;
    const ch = Math.max(0, Math.min(totalChars - 1, Math.round(r * totalChars)));
    playFrom(sentenceOfChar(ch));
  }

  // ---- UI -----------------------------------------------------------------
  function highlight(i) {
    const box = document.getElementById("tts-text");
    if (!box) return;
    box.querySelectorAll(".tts-sent").forEach(el => el.classList.toggle("active", Number(el.dataset.i) === i));
    const cur = box.querySelector('.tts-sent[data-i="' + i + '"]');
    if (cur && cur.scrollIntoView) { try { cur.scrollIntoView({ block: "nearest" }); } catch (e) {} }
  }

  function updateProgress(ch) {
    const pct = totalChars ? Math.max(0, Math.min(1, ch / totalChars)) : 0;
    const bar = document.getElementById("tts-progress");
    if (bar) bar.value = Math.round(pct * 1000);
    const lab = document.getElementById("tts-time");
    if (lab) lab.textContent = fmtTime(ch / charAtSec()) + " / 约 " + fmtTime(totalChars / charAtSec());
    const cur = document.getElementById("tts-cursor");
    if (cur) cur.textContent = "第 " + (curIndex + 1) + " / " + sentences.length + " 句";
  }

  function updateUI() {
    const st = document.getElementById("tts-status");
    if (st) st.textContent = !available() ? "当前浏览器不支持语音朗读"
      : (playing ? (paused ? "⏸ 已暂停" : "🔊 朗读中…") : (sentences.length ? "⏹ 已停止" : "待命"));
    const pb = document.getElementById("tts-play");
    if (pb) pb.textContent = playing && !paused ? "⏸ 暂停" : (paused ? "▶ 继续" : "▶ 朗读");
  }

  function chooseVoice(uri) {
    voiceURI = uri; saveVoice(uri);
    if (playing) playFrom(curIndex); else refreshVoiceList();
  }

  function previewVoice(uri) {
    if (!available()) return;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    const v = voiceByURI(uri);
    const u = new SpeechSynthesisUtterance(TEST_TEXT);
    if (v) u.voice = v;
    u.lang = (v && v.lang) || "zh-CN";
    u.rate = rate; u.pitch = 1.0;
    window.speechSynthesis.speak(u);
  }

  function refreshVoiceList() {
    const box = document.getElementById("tts-voice-list");
    if (!box) return;
    const vs = sortedVoices();
    if (!vs.length) { box.innerHTML = '<div class="tts-voice-empty">尚未检测到语音。首次使用请稍候，或点「刷新语音列表」。</div>'; return; }
    box.innerHTML = vs.map(v => {
      const sel = voiceURI ? v.voiceURI === voiceURI : false;
      return '<div class="tts-voice-item' + (sel ? ' active' : '') + '">'
        + '<span class="tts-voice-name">' + esc(v.name) + ' <small>' + esc(v.lang) + '</small></span>'
        + '<span class="tts-voice-acts">'
        + '<button class="tts-mini" onclick="ShefaTTS.previewVoice(\'' + esc(v.voiceURI).replace(/'/g, "\\'") + '\')">试听</button>'
        + '<button class="tts-mini' + (sel ? ' on' : '') + '" onclick="ShefaTTS.chooseVoice(\'' + esc(v.voiceURI).replace(/'/g, "\\'") + '\')">' + (sel ? "使用中" : "选用") + '</button>'
        + '</span></div>';
    }).join("");
  }

  function renderTextHTML() {
    if (!sentences.length) return '<div class="tts-text-empty">尚未载入正文。</div>';
    return sentences.map((s, i) => '<span class="tts-sent" data-i="' + i + '">' + esc(s) + '</span>').join("");
  }

  // 本地预览 / 离线双击：下载指向本机音频文件；线上才用 Releases 地址
  function isLocalEnv() {
    if (typeof location === "undefined" || !location) return false;
    const h = location.hostname || "", p = location.protocol || "";
    return p === "file:" || h === "localhost" || h === "127.0.0.1";
  }

  function refreshDownload() {
    const a = document.getElementById("tts-download");
    if (!a) return;
    if (currentId && currentId !== "preface") {
      if (isLocalEnv()) {
        const dir = currentColumn === "biographies" ? "assets/audio/biographies/" : "assets/audio/scriptures/";
        a.href = dir + currentId + ".mp3";
        a.style.display = "inline-flex";
        return;
      }
      const item = itemByKey(currentColumn, currentId);
      if (item && item.url) { a.href = item.url; a.style.display = "inline-flex"; return; }
    }
    a.href = "#"; a.style.display = "none";
  }

  // 生成当前栏目的下拉选项
  function optionsHTML() {
    const items = columnItems(currentColumn);
    if (!items.length) return '<option value="">（清单未加载，暂无条目）</option>';
    let html = "";
    if (currentColumn === "scriptures") html += '<option value="preface">《序 · 我们为何需要蛇光辉》</option>';
    items.forEach(it => { html += '<option value="' + esc(String(it.key)) + '">' + esc(it.title) + '</option>'; });
    return html;
  }

  function columnName() {
    const c = manifest && manifest.columns && manifest.columns[currentColumn];
    return (c && c.name) || (currentColumn === "biographies" ? "官方人物志" : "佘辉典籍");
  }

  // ---- 面板 ---------------------------------------------------------------
  function openPanel() {
    const body =
      '<div class="tts-panel">'
      + '<div class="tts-row"><label>栏目：</label>'
      + '<div class="tts-col-tabs">'
      + '<button id="tts-tab-s" class="' + (currentColumn === "scriptures" ? "on" : "") + '" onclick="ShefaTTS.switchColumn(\'scriptures\')">📜 佘辉典籍</button>'
      + '<button id="tts-tab-b" class="' + (currentColumn === "biographies" ? "on" : "") + '" onclick="ShefaTTS.switchColumn(\'biographies\')">🏛️ 官方人物志</button>'
      + '</div></div>'
      + '<div class="tts-row"><label>选择篇章：</label>'
      + '<select id="tts-select" class="tts-select" onchange="ShefaTTS.loadSelected()">' + optionsHTML() + '</select></div>'

      + '<div class="tts-section-title">本机音色库 <span>（点「试听」挑选，选中后自动记住）</span></div>'
      + '<div id="tts-voice-list" class="tts-voice-list"></div>'
      + '<div class="tts-row tts-row-tight">'
      + '<button class="tts-mini" onclick="ShefaTTS.refreshVoiceList()">刷新语音列表</button>'
      + '<button class="tts-mini" onclick="ShefaTTS.setVoice(\'male\')">♂ 男声优先</button>'
      + '<button class="tts-mini" onclick="ShefaTTS.setVoice(\'female\')">♀ 女声优先</button>'
      + '</div>'

      + '<div class="tts-section-title">正文 <span id="tts-cursor">第 1 / 1 句</span></div>'
      + '<div id="tts-text" class="tts-fulltext">' + renderTextHTML() + '</div>'

      + '<div class="tts-progress-row"><input type="range" id="tts-progress" min="0" max="1000" value="0" '
      + 'oninput="document.getElementById(\'tts-time\').textContent=Math.round(this.value/10)+\'% · \'+document.getElementById(\'tts-time\').dataset.dur" '
      + 'onchange="ShefaTTS.seekRatio(this.value/1000)" />'
      + '<span id="tts-time" data-dur="约 --:--">00:00 / 约 --:--</span></div>'

      + '<div class="tts-controls">'
      + '<button class="btn" onclick="ShefaTTS.prev()">⏮ 上一段</button>'
      + '<button class="btn btn-primary" id="tts-play" onclick="ShefaTTS.togglePlay()">▶ 朗读</button>'
      + '<button class="btn" onclick="ShefaTTS.next()">⏭ 下一段</button>'
      + '<button class="btn" onclick="ShefaTTS.stop()">⏹ 停止</button>'
      + '</div>'

      + '<div class="tts-row tts-row-tight"><label>语速：</label>'
      + '<input type="range" id="tts-rate" min="0.5" max="1.5" step="0.05" value="' + rate + '" onchange="ShefaTTS.setRate(this.value)" />'
      + '<span class="tts-rate-val">' + rate.toFixed(2) + '×</span></div>'

      + '<div class="tts-status-line">状态：<b id="tts-status">待命</b></div>'
      + '<div class="tts-download-row">'
      + '<a id="tts-download" class="btn tts-dl" href="#" target="_blank" rel="noopener">⬇ 下载本篇章 MP3（离线熄屏收听）</a>'
      + '<span class="tts-dl-tip">下载后用手机/电脑自带播放器播放，可熄屏、可后台</span></div>'
      + '<div class="tts-note">在线朗读使用本机浏览器语音引擎，音色随你的设备而变。想要自然神经语音、熄屏播放，请下载 MP3 到本机收听。</div>'
      + '</div>'
      + '<div style="text-align:right;margin-top:14px"><button class="btn" onclick="ShefaTTS.stop();ShefaApp.closeModal()">关闭</button></div>';

    if (window.ShefaApp) window.ShefaApp.showModal("🔊 典籍与人物志 · 语音朗读", body);

    // 异步加载清单后重建下拉；加载期间先用内置降级
    loadManifest(function (ok) {
      if (!ok) fallbackManifest();
      const sel = document.getElementById("tts-select");
      if (sel) sel.innerHTML = optionsHTML();
      loadSelected();
    });
    // 先用内置典籍数据立即填充，避免等待时空白
    if (!manifest) { const sel = document.getElementById("tts-select"); if (sel) sel.innerHTML = optionsHTML(); }
    loadSelected();
    refreshVoiceList();
    updateUI();

    // 部分浏览器首次 voices 为空，等事件后再刷新
    if (available() && voices().length === 0) {
      const onvc = function () { refreshVoiceList(); window.speechSynthesis.onvoiceschanged = null; };
      window.speechSynthesis.onvoiceschanged = onvc;
    }
  }

  // 切换栏目：重建下拉、切到该栏目第一篇
  function switchColumn(col) {
    if (col !== "scriptures" && col !== "biographies") return;
    stopCore();
    currentColumn = col;
    const ts = document.getElementById("tts-tab-s"), tb = document.getElementById("tts-tab-b");
    if (ts) ts.className = col === "scriptures" ? "on" : "";
    if (tb) tb.className = col === "biographies" ? "on" : "";
    const sel = document.getElementById("tts-select");
    if (sel) sel.innerHTML = optionsHTML();
    loadSelected();
  }

  function loadSelected() {
    const sel = document.getElementById("tts-select");
    if (!sel) return;
    stopCore();
    currentId = sel.value;
    rebuild(fullTextFor(currentId));
    const box = document.getElementById("tts-text");
    if (box) box.innerHTML = renderTextHTML();
    const cur = document.getElementById("tts-cursor");
    if (cur) cur.textContent = "第 1 / " + sentences.length + " 句";
    const time = document.getElementById("tts-time");
    if (time) { time.dataset.dur = "约 " + fmtTime(totalChars / charAtSec()); time.textContent = "00:00 / " + time.dataset.dur; }
    const bar = document.getElementById("tts-progress");
    if (bar) bar.value = 0;
    refreshDownload();
    updateUI();
  }

  function togglePlay() {
    if (playing) { pause(); return; }
    playFrom(paused ? curIndex : 0);
  }

  function setRate(r) {
    rate = Math.max(0.5, Math.min(1.5, parseFloat(r) || 0.9));
    const lab = document.querySelector(".tts-rate-val");
    if (lab) lab.textContent = rate.toFixed(2) + "×";
    const time = document.getElementById("tts-time");
    if (time) { time.dataset.dur = "约 " + fmtTime(totalChars / charAtSec()); time.textContent = "00:00 / " + time.dataset.dur; }
    if (playing) playFrom(curIndex);
  }

  // 男/女声优先：从音色库里挑第一个匹配项
  function setVoice(kind) {
    const re = kind === "female" ? /female|女|xiaoxiao|huihui|tingting|yaoyao|samantha|victoria/i : /male|男|yunxi|kangkang|daniel|george|alex/i;
    const zh = voices().filter(v => /zh|cmn|Chinese|普通话/i.test((v.lang || "") + " " + (v.name || "")));
    const pool = zh.length ? zh : voices();
    const hit = pool.find(v => re.test(v.name || ""));
    if (hit) chooseVoice(hit.voiceURI);
  }

  // 兼容旧接口
  function speak(text) { rebuild(text); playFrom(0); }
  function playSelected() { openPanel(); playFrom(0); }

  return {
    available, voices, speak, stop, pause, togglePlay, next, prev,
    seekRatio, setRate, setVoice, chooseVoice, previewVoice, refreshVoiceList,
    loadSelected, openPanel, playSelected, switchColumn, loadManifest,
    getColumn: () => currentColumn,
    getVoice: () => voiceURI,
    isPlaying: () => playing
  };
})();
