// ============================================================================
// Shefaism 5.36 · 选项打乱工具（Fisher-Yates + 长度均衡，杜绝"三短一长选最长"）
// ============================================================================
window.OptionShuffle = (function () {
  "use strict";
  // 长度均衡：给短选项补佘式修饰，使各选项长度接近（不暴露正确答案）
  const PREFIX = ["依愚之见，", "照实说，", "依佘有制之理，", "在下以为，", "按领袖教导，", "实事求是地讲，"];
  const SUFFIX = ["——此乃愚见。", "，愿闻阁下教诲。", "，还请明鉴。", "，不敢妄言。", "，聊备一说。", "，仅此而已。"];
  function pad(text, target, seed) {
    let t = text;
    let guard = 0;
    while (t.length < target - 4 && guard++ < 3) {
      if (seed % 2 === 0 && t.length < target - 8) t = PREFIX[(seed + guard) % PREFIX.length] + t;
      else t = t + SUFFIX[(seed + guard) % SUFFIX.length];
      seed++;
    }
    return t;
  }
  // opts: [{text, correct?, ...}]  返回打乱+均衡后的新数组（保留 correct 标记）
  function shuffle(opts) {
    if (!Array.isArray(opts) || opts.length < 2) return opts;
    const arr = opts.map(o => ({ ...o }));
    const target = Math.max(...arr.map(o => o.text.length));
    // 对明显短的选项补修饰（只补到接近目标，不超过）
    arr.forEach((o, i) => { if (o.text.length < target * 0.72) o.text = pad(o.text, Math.round(target * 0.82), i + o.text.length); });
    // Fisher-Yates
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  // 给 CIVICS 用：opts 是字符串数组，a 是正确索引 → 返回 {opts, a}
  function shuffleCivics(opts, a) {
    const objs = opts.map((t, i) => ({ text: t, correct: i === a }));
    const s = shuffle(objs);
    return { opts: s.map(x => x.text), a: s.findIndex(x => x.correct) };
  }
  return { shuffle, shuffleCivics, pad };
})();
