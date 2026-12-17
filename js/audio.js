// ============================================================================
// Shefaism 5.0 · 纯 Web Audio API 梦核恐怖音效引擎（零外部音频文件）
// 分层结构：① 日光灯嗡鸣 ② 通风管道闷响 ③ 事件音效 ④ 阶段次声压迫
//           ⑤ 独立 BGM：工业 Drone + 恐怖失谐八音盒旋律（可独立开关/音量）
// 5.0 新增：BGM 合成器 / 战役心跳脉冲 / 破车钟鸣 / 非法日历耳鸣渐强
// ============================================================================
window.ShefaAudio = (function () {
  let ctx = null;
  let muted = false;
  let masterGain = null;
  let humNode = null;
  let humGain = null;
  let droneSource = null;
  let droneGain = null;
  let noiseBuffer = null;
  let volume = 0.6;

  // ---- 5.0 BGM 状态 ----
  let bgmOn = false;
  let bgmGain = null;
  let bgmNodes = [];
  let bgmTimer = null;
  let bgmVolume = 0.5;
  let mode = "normal"; // normal | battle | sheExit | illegal
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0]; // 五声音阶

  // ---- 5.38 官方 BGM 音轨（4首真实录音，轮播；合成 drone 作可选底噪）----
  const BGM_TRACKS = [
    { file: "assets/bgm/01_uncanny_valley.mp3", name: "诡异谷 · 微失谐", en: "Uncanny Valley Muzak" },
    { file: "assets/bgm/02_industrial_techno.mp3", name: "暗工业 · 无尽节奏", en: "Dark Industrial Techno" },
    { file: "assets/bgm/03_dystopian_massive.mp3", name: "反乌托邦 · 恢弘", en: "Dystopian Massive" },
    { file: "assets/bgm/04_cold_ambient.mp3", name: "冷寂极简 · 失温", en: "Cold Minimal Ambient" }
  ];
  let bgmTrack = null;      // HTMLAudioElement
  let bgmTrackIdx = 0;
  let bgmTrackOn = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = volume;
      masterGain.connect(ctx.destination);
      buildNoiseBuffer();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function buildNoiseBuffer() {
    if (noiseBuffer || !ctx) return;
    const len = ctx.sampleRate * 2;
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function startHum() {
    const c = ensure();
    if (!c || humNode) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.value = 50; // 老式日光灯 50Hz 电流嗡鸣
      gain.gain.value = 0.015;
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      humNode = osc;
      humGain = gain;
    } catch (e) {}
  }

  function stopHum() {
    if (humNode) {
      try { humNode.stop(); } catch (e) {}
      humNode = null;
      humGain = null;
    }
  }

  // ② 通风管道闷响：粉噪经低通滤波，作为「工厂永不停转」的潜意识底噪
  function startDrone() {
    const c = ensure();
    if (!c || droneSource) return;
    try {
      buildNoiseBuffer();
      droneSource = c.createBufferSource();
      droneSource.buffer = noiseBuffer;
      droneSource.loop = true;
      const hp = c.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 40;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 220;
      droneGain = c.createGain();
      droneGain.gain.value = 0.0;
      droneSource.connect(hp);
      hp.connect(lp);
      lp.connect(droneGain);
      droneGain.connect(masterGain);
      droneSource.start();
      droneGain.gain.linearRampToValueAtTime(0.035, c.currentTime + 3);
    } catch (e) {}
  }

  function stopDrone() {
    if (droneSource && droneGain && ctx) {
      try {
        droneGain.gain.cancelScheduledValues(ctx.currentTime);
        droneGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
        droneSource.stop(ctx.currentTime + 0.6);
      } catch (e) {}
    }
    droneSource = null;
    droneGain = null;
  }

  function tone(freq, dur, type = "square", vol = 0.06, slideTo = null) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    }
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur);
  }

  // 失真的广播电流声：白噪经带通 + 波形整形
  function staticBurst(dur = 0.35, vol = 0.05) {
    const c = ensure();
    if (!c) return;
    try {
      buildNoiseBuffer();
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1800;
      bp.Q.value = 0.8;
      const shaper = c.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i / 128) - 1;
        curve[i] = Math.tanh(x * 5);
      }
      shaper.curve = curve;
      const g = c.createGain();
      const now = c.currentTime;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.03);
      g.gain.setValueAtTime(vol, now + dur - 0.06);
      g.gain.linearRampToValueAtTime(0, now + dur);
      src.connect(bp);
      bp.connect(shaper);
      shaper.connect(g);
      g.connect(masterGain);
      src.start(now);
      src.stop(now + dur);
    } catch (e) {}
  }

  // 突然抽走的静默 + 高频耳鸣：比爆炸更恐怖的存在级抹除
  function tinnitus(dur = 1.2) {
    const c = ensure();
    if (!c) return;
    tone(7200, dur, "sine", 0.035, 6800);
    setTimeout(() => tone(90, 0.5, "triangle", 0.06, 45), 120);
  }

  // ④ 阶段次声压迫：30-50Hz 缓慢包络，身体感到不安但说不清来源
  function subPressure(intensity = 1) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const dur = 2.4;
    [38, 46].forEach((f) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 0.82, now + dur);
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.09 * intensity, now + 0.7);
      g.gain.setValueAtTime(0.09 * intensity, now + dur - 0.6);
      g.gain.linearRampToValueAtTime(0, now + dur);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + dur);
    });
  }

  // ==================== 5.0 独立 BGM 合成器 ====================
  // 工业 Drone：50Hz 镇流器 + 极低频风声（独立于事件音效，可单独开关/音量）
  function startBgmDrone() {
    const c = ensure();
    if (!c || !bgmGain) return;
    // 镇流器 50Hz + 失谐 50.3Hz 产生拍频
    [50, 50.3].forEach(f => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      g.gain.value = 0.02;
      osc.connect(g); g.connect(bgmGain); osc.start();
      bgmNodes.push(osc);
    });
    // 通风井极低频风声
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 120;
    const g = c.createGain(); g.gain.value = 0.06;
    src.connect(lp); lp.connect(g); g.connect(bgmGain); src.start();
    bgmNodes.push(src);
  }

  // 恐怖失谐八音盒单音（-15 cents）
  function detunedNote(freq) {
    const c = ensure();
    if (!c || !bgmGain) return;
    const detuned = freq * Math.pow(2, -15 / 1200);
    [freq, detuned].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const now = c.currentTime;
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.05 : 0.025, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 1.6);
      osc.connect(g); g.connect(bgmGain);
      osc.start(now); osc.stop(now + 1.7);
    });
  }

  function scheduleMelody() {
    if (!bgmOn) return;
    const gap = mode === "battle" ? 600 : (1800 + Math.random() * 2600);
    bgmTimer = setTimeout(() => {
      if (bgmOn && !muted) {
        if (mode === "battle") {
          // 急促低频心跳脉冲
          tone(55, 0.12, "sine", 0.12, 40);
          setTimeout(() => tone(50, 0.1, "sine", 0.09, 36), 180);
          if (Math.random() < 0.4) staticBurst(0.08, 0.02);
        } else {
          detunedNote(PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)]);
        }
      }
      scheduleMelody();
    }, gap);
  }

  function loadTrack(i) {
    bgmTrackIdx = (i + BGM_TRACKS.length) % BGM_TRACKS.length;
    if (!bgmTrack) { bgmTrack = new Audio(); bgmTrack.loop = true; bgmTrack.preload = "auto"; }
    bgmTrack.src = BGM_TRACKS[bgmTrackIdx].file;
    bgmTrack.load();
    bgmTrack.volume = bgmVolume;
  }
  function playTrack() {
    if (!bgmTrack) loadTrack(bgmTrackIdx);
    bgmTrackOn = true;
    try {
      const p = bgmTrack.play();
      if (p && p.catch) p.catch(err => {
        // 浏览器自动播放策略：需用户手势后再试一次
        if (window.ShefaApp && ShefaApp.toast) ShefaApp.toast("🎵 若未出声，请再点一次「BGM：开启」以符合浏览器播放策略。");
      });
    } catch (e) {}
  }
  function startBgm() {
    // 官方音轨为主；Web Audio 合成 drone/旋律作为氛围底层叠加
    bgmTrackOn = true;
    loadTrack(bgmTrackIdx);
    playTrack();
    const c = ensure();
    if (c && !bgmOn) {
      bgmOn = true;
      bgmGain = c.createGain();
      bgmGain.gain.value = bgmVolume * 0.35;
      bgmGain.connect(masterGain);
      startBgmDrone();
      scheduleMelody();
    }
  }
  function stopBgm() {
    bgmTrackOn = false;
    if (bgmTrack) { try { bgmTrack.pause(); } catch (e) {} }
    bgmOn = false;
    if (bgmTimer) { clearTimeout(bgmTimer); bgmTimer = null; }
    bgmNodes.forEach(n => { try { n.stop(); } catch (e) {} });
    bgmNodes = [];
    bgmGain = null;
  }
  // 切歌即开播（选歌/上一曲/下一曲都是明确的用户手势）
  function nextBgm() { loadTrack(bgmTrackIdx + 1); playTrack(); return BGM_TRACKS[bgmTrackIdx]; }
  function prevBgm() { loadTrack(bgmTrackIdx - 1); playTrack(); return BGM_TRACKS[bgmTrackIdx]; }
  function selectBgm(i) { loadTrack(i); playTrack(); return BGM_TRACKS[bgmTrackIdx]; }
  function currentBgm() { return { ...BGM_TRACKS[bgmTrackIdx], index: bgmTrackIdx, total: BGM_TRACKS.length, on: bgmTrackOn }; }
  function bgmTrackList() { return BGM_TRACKS.map((t, i) => ({ ...t, index: i })); }

  // ===== 国歌《归佘纪元》：官方录音优先 + 失谐八音盒合成兜底（小恐怖）=====
  let anthemTimer = null;
  // 简谱式旋律（Hz），四小节循环，庄重上行；末音故意降半音制造不安
  const ANTHEM_MELODY = [
    [523.25, 0.42], [523.25, 0.22], [587.33, 0.42], [659.25, 0.62],
    [587.33, 0.42], [523.25, 0.42], [440.00, 0.62], [0, 0.2],
    [523.25, 0.42], [659.25, 0.42], [783.99, 0.62], [659.25, 0.42],
    [587.33, 0.42], [523.25, 0.42], [493.88, 0.82], [0, 0.3]
  ];
  let anthemAudio = null;
  function playAnthem() {
    // 优先播放官方录音《归佘纪元》；加载失败时回退到终端合成旋律
    try {
      if (!anthemAudio) { anthemAudio = new Audio("assets/anthem.mp3"); anthemAudio.preload = "auto"; }
      anthemAudio.currentTime = 0;
      const p = anthemAudio.play();
      if (p && p.catch) p.catch(() => playSynthAnthem());
      return;
    } catch (e) { /* fall through */ }
    playSynthAnthem();
  }
  function playSynthAnthem() {
    const c = ensure();
    if (!c) return;
    if (anthemTimer) clearInterval(anthemTimer);
    let i = 0;
    const playBar = () => {
      const [freq, dur] = ANTHEM_MELODY[i % ANTHEM_MELODY.length];
      if (freq > 0) {
        tone(freq, dur * 0.95, "triangle", 0.075);
        tone(freq * 1.006, dur * 0.95, "square", 0.018);
        if (i % 4 === 0) tone(130.81, 0.28, "sine", 0.09, 82.41);
        if (i === ANTHEM_MELODY.length - 2) tone(164.81, 1.2, "sawtooth", 0.03, 155.56);
      }
      i++;
    };
    playBar();
    anthemTimer = setInterval(playBar, 470);
  }
  function stopAnthemAudio() {
    try { if (anthemAudio) { anthemAudio.pause(); anthemAudio.currentTime = 0; } } catch (e) {}
  }
  function stopAnthem() {
    stopAnthemAudio();
    if (anthemTimer) { clearInterval(anthemTimer); anthemTimer = null; }
  }
  function anthemDuration() { try { return anthemAudio && isFinite(anthemAudio.duration) ? anthemAudio.duration : 0; } catch (e) { return 0; } }
  function anthemTime() { try { return anthemAudio ? anthemAudio.currentTime : 0; } catch (e) { return 0; } }

  return {
    playAnthem, stopAnthem, anthemDuration, anthemTime,
    toggleMute() {
      muted = !muted;
      if (muted) { stopHum(); stopDrone(); }
      else { startHum(); startDrone(); }
      return muted;
    },
    isMuted() { return muted; },
    initHum() { if (!muted) { startHum(); startDrone(); } },
    setVolume(v) {
      volume = Math.max(0, Math.min(1, v));
      if (masterGain && ctx) masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
      return volume;
    },
    getVolume() { return volume; },
    tick() { tone(1200, 0.025, "triangle", 0.02, 420); },
    telegram() { staticBurst(0.16, 0.035); },
    stamp() { tone(150, 0.12, "sawtooth", 0.08, 55); setTimeout(() => tone(95, 0.09, "square", 0.05), 60); },
    humanNote() {
      tone(523.25, 0.18, "sine", 0.05, 498);
      setTimeout(() => tone(659.25, 0.14, "sine", 0.04, 620), 140);
      setTimeout(() => tone(180, 0.07, "sawtooth", 0.04), 260);
    },
    alarm() { tone(320, 0.35, "sawtooth", 0.07, 260); setTimeout(() => tone(320, 0.35, "sawtooth", 0.07, 240), 380); },
    execRed() { tone(840, 0.7, "sawtooth", 0.08, 120); tone(65, 1.1, "triangle", 0.12, 38); staticBurst(0.6, 0.06); },
    eraseBlack() { staticBurst(0.25, 0.07); setTimeout(() => tinnitus(0.9), 120); },
    victory() { tone(440, 0.18, "triangle", 0.06); setTimeout(() => tone(554.37, 0.18, "triangle", 0.06), 160); setTimeout(() => tone(659.25, 0.32, "triangle", 0.07), 320); },
    phaseShift(phaseId) { subPressure(0.7 + phaseId * 0.15); },
    // ---- 5.0 BGM 控制 ----
    toggleBgm() { if (bgmTrackOn || bgmOn) stopBgm(); else startBgm(); return bgmTrackOn; },
    isBgmOn() { return bgmTrackOn || bgmOn; },
    startBgm, stopBgm, nextBgm, prevBgm, selectBgm, currentBgm, bgmTrackList,
    setBgmVolume(v) {
      bgmVolume = Math.max(0, Math.min(1, v));
      if (bgmTrack) bgmTrack.volume = bgmVolume;
      if (bgmGain && ctx) bgmGain.gain.setTargetAtTime(bgmVolume * 0.35, ctx.currentTime, 0.05);
      return bgmVolume;
    },
    getBgmVolume() { return bgmVolume; },
    battleMode(on) { mode = on ? "battle" : "normal"; if (on && bgmOn) staticBurst(0.3, 0.04); },
    sheExit() { mode = "normal"; tone(110, 2.4, "sine", 0.1, 95); tone(55, 3, "sawtooth", 0.06, 48); staticBurst(0.8, 0.05); },
    illegalCalendar() { mode = "illegal"; tinnitus(1.6); tone(9000, 1.8, "sine", 0.03, 8600); },
    staticBurst, tinnitus, subPressure
  };
})();
