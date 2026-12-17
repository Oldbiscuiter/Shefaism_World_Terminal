// ============================================================================
// Shefaism 5.26 · 佘辉典籍朗读引擎（男声/女声普通话）
// 基于浏览器内置 Web Speech API —— 零外链、纯本地
// ============================================================================
window.ShefaTTS = (function () {
  "use strict";
  let voice = "male";       // male | female
  let playing = false;
  let paused = false;
  let currentText = "";
  let rate = 0.9;

  function available() { return typeof window !== "undefined" && "speechSynthesis" in window; }

  function voices() {
    if (!available()) return [];
    return window.speechSynthesis.getVoices() || [];
  }
  function pickVoice() {
    const vs = voices();
    // 优先普通话音色
    const zh = vs.filter(v => /zh[-_]?CN|cmn|Chinese|普通话/i.test(v.lang + " " + v.name));
    const pool = zh.length ? zh : vs.filter(v => /zh/i.test(v.lang));
    if (!pool.length) return null;
    // 女声常含 female/女/Xiaoxiao/Huihui/Tingting；男声含 male/男/Yunxi/Kangkang
    const wantFemale = voice === "female";
    const femaleRe = /female|女|xiaoxiao|huihui|tingting|yaoyao|samantha|victoria/i;
    const maleRe = /male|男|yunxi|kangkang|daniel|george|alex/i;
    const hit = pool.find(v => (wantFemale ? femaleRe : maleRe).test(v.name)) || pool[0];
    return hit;
  }

  function stop() {
    if (!available()) return;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    playing = false; paused = false;
    updateUI();
  }
  function pause() {
    if (!available() || !playing) return;
    if (paused) { window.speechSynthesis.resume(); paused = false; }
    else { window.speechSynthesis.pause(); paused = true; }
    updateUI();
  }
  function speak(text) {
    if (!available()) return;
    stop();
    currentText = String(text || "").replace(/\s+/g, " ").trim();
    if (!currentText) return;
    const u = new SpeechSynthesisUtterance(currentText);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = "zh-CN";
    u.rate = rate;
    u.pitch = voice === "female" ? 1.25 : 0.85;
    u.volume = 1.0;
    u.onend = function () { playing = false; paused = false; updateUI(); };
    u.onerror = function () { playing = false; paused = false; updateUI(); };
    window.speechSynthesis.speak(u);
    playing = true; paused = false;
    updateUI();
  }
  function setVoice(v) { voice = v === "female" ? "female" : "male"; if (playing) speak(currentText); else updateUI(); }
  function setRate(r) { rate = Math.max(0.5, Math.min(1.5, parseFloat(r) || 0.9)); if (playing) speak(currentText); }

  function updateUI() {
    const st = document.getElementById("tts-status");
    if (st) st.textContent = !available() ? "当前浏览器不支持语音朗读" : (playing ? (paused ? "⏸ 已暂停" : "🔊 朗读中…") : (currentText ? "⏹ 已停止" : "待命"));
    const pb = document.getElementById("tts-play");
    if (pb) pb.textContent = playing && !paused ? "⏸ 暂停" : (paused ? "▶ 继续" : "▶ 朗读");
  }

  // 朗读面板
  function openPanel() {
    const scr = window.SHEFAISM_SCRIPTURES || [];
    const options = scr.map((s, i) => `<option value="${i}">${(s.title || s.name || ("典籍 " + (i + 1))).replace(/</g, "&lt;")}</option>`).join("");
    if (window.ShefaApp) window.ShefaApp.showModal(
      "🔊 佘辉典籍 · 语音朗读（普通话）",
      `<div class="tts-panel">
        <div class="tts-row">
          <label>选择篇章：</label>
          <select id="tts-select" class="tts-select">
            <option value="preface">《序 · 我们为何需要蛇光辉》</option>
            ${options}
          </select>
        </div>
        <div class="tts-row">
          <label>朗读声线：</label>
          <div class="tts-voice">
            <button class="${voice === 'male' ? 'active' : ''}" onclick="ShefaTTS.setVoice('male');this.className='active';document.getElementById('tts-f').className=''">♂ 男声</button>
            <button id="tts-f" class="${voice === 'female' ? 'active' : ''}" onclick="ShefaTTS.setVoice('female');this.className='active';document.getElementById('tts-m') && (document.getElementById('tts-m').className='')">♀ 女声</button>
          </div>
        </div>
        <div class="tts-row">
          <label>语速：</label>
          <input type="range" id="tts-rate" min="0.5" max="1.5" step="0.1" value="${rate}" onchange="ShefaTTS.setRate(this.value)" />
        </div>
        <div class="tts-controls">
          <button class="btn btn-primary" id="tts-play" onclick="ShefaTTS.playSelected()">▶ 朗读</button>
          <button class="btn" onclick="ShefaTTS.pause()">⏸ 暂停/继续</button>
          <button class="btn" onclick="ShefaTTS.stop()">⏹ 停止</button>
        </div>
        <div class="tts-status-line">状态：<b id="tts-status">待命</b></div>
        <div class="tts-note">朗读使用本机浏览器内置语音引擎。男声低沉、女声清亮，皆为普通话。请保持终端音量适中，以免惊动禄位兵。</div>
      </div>
      <div style="text-align:right;margin-top:14px"><button class="btn" onclick="ShefaTTS.stop();ShefaApp.closeModal()">关闭</button></div>`
    );
    if (available() && voices().length === 0) {
      // 部分浏览器首次需触发才加载音色
      window.speechSynthesis.onvoiceschanged = function () {};
    }
  }

  function playSelected() {
    const sel = document.getElementById("tts-select");
    if (!sel) return;
    const v = sel.value;
    let text = "";
    if (v === "preface") {
      // 从存档的序文件不在线，直接用序的核心段落（官方口吻）
      text = "我们为何需要蛇光辉。你生活在公元二〇二六年，你拥有的选择，比历史上任何一代人都多。你想更快乐，于是有算法替你挑好每一秒的消遣；你想更健康，于是有芯片与药物许诺祛病与长生。可是，你有没有在某个瞬间问过自己：这些满足，是你真正想要的，还是被精确计算出来、刚好能让你停下追问的？从奴隶主义到封建主义，从资本主义到共产主义，一切主义都在回答同一个问题：人与人之间，该如何分配物质。而佘辉主义提出更彻底的剩余时间理论与佘有制。此刻正值泛佘历一百二十五年，一切历史皆是人佘斗争的历史。请做好准备：守住人性，或彻底归顺于不出头的佘。";
    } else {
      const s = (window.SHEFAISM_SCRIPTURES || [])[parseInt(v, 10)];
      if (!s) return;
      text = s.content || s.body || s.text || (s.title || "");
    }
    speak(text);
  }

  return { available, voices, speak, stop, pause, setVoice, setRate, openPanel, playSelected, getVoice: () => voice, isPlaying: () => playing };
})();
