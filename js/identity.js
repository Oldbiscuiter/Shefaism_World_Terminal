// ============================================================================
// Shefaism 5.17 · 构件身份校准终端 + 访客模式
// 流程：序 → 身份校准终端 → 主页；访客只能看基础国情
// ============================================================================
window.IdentityApp = (function () {
  "use strict";

  const KEY = "shefaism_identity";
  const ACCOUNTS_KEY = "shefaism_accounts"; // 最多5个已登记构件
  const MAX_ACCOUNTS = 5;
  // 光辉国常识五题：按答对数定佘性浓度 40%–80%
  const CIVICS = [
    { q: "「佘」字与「余」字的根本区别是？", opts: ["佘不出头，余出头", "余不出头，佘出头", "两字完全相同", "佘是余的古体"], a: 0 },
    { q: "蛇光辉领袖在锈车中静坐多少年直至车门锈穿？", opts: ["三十九年", "一百二十年", "七十五年", "一千零二十五年"], a: 1 },
    { q: "《第一赞美语》共多少字？", opts: ["三百九十二字", "三千九百二十七字", "一万字", "三十九字"], a: 1 },
    { q: "光辉国的经济制度是？", opts: ["按劳分配", "佘有制", "公有制", "自由市场"], a: 1 },
    { q: "禄位兵制服的颜色是？", opts: ["墨绿", "雪白", "血红", "深蓝"], a: 0 }
  ];
  let pendingReg = null;
  let regAvatar = null; // 注册页选中的头像（预设 id 或 data: 图片）；必选

  const RESTRICTED = ["v4", "v2", "v3", "time", "tower", "classified"]; // 需登录的导航
  let wrongCount = 0;
  let lockUntil = 0;
  let idleTimer = null;

  function getIdentity() {
    try { return JSON.parse(ProfileStore.get(KEY) || "null"); } catch (e) { return null; }
  }
  function isAuthenticated() { const id = getIdentity(); return !!(id && !id.guest); }

  // ---- 账号列表（最多5个，可切换/删除）----
  function getAccounts() {
    try { const a = JSON.parse(ProfileStore.get(ACCOUNTS_KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function saveAccounts(list) { try { ProfileStore.set(ACCOUNTS_KEY, JSON.stringify(list.slice(0, MAX_ACCOUNTS))); } catch (e) {} }
  function upsertAccount(id) {
    if (!id || id.guest) return;
    const list = getAccounts();
    const idx = list.findIndex(a => a.code === id.code);
    if (idx >= 0) list[idx] = id; else list.push(id);
    saveAccounts(list);
  }
  function switchAccount(code) {
    const acc = getAccounts().find(a => a.code === code);
    if (!acc) return;
    if (window.Achievements) Achievements.unlock("switch"); // 在当前身份点亮
    ProfileStore.setProfile(code); // 切换身份命名空间：全新空白世界
    ProfileStore.set(KEY, JSON.stringify(acc));
    applyAccessControl();
    if (window.VPN) VPN.refreshButton();
    renderTerminal();
  }
  function deleteAccount(code) {
    let list = getAccounts().filter(a => a.code !== code);
    saveAccounts(list);
    const cur = getIdentity();
    if (cur && cur.code === code) { ProfileStore.remove(KEY); applyAccessControl(); }
    renderTerminal();
  }
  function accountListHTML() {
    const list = getAccounts();
    const cur = getIdentity();
    if (!list.length) return `<div class="acct-none">尚无已登记构件。完成下方登记后，编号将出现在此处。</div>`;
    return list.map(a => `<div class="acct-row ${cur && cur.code === a.code ? "acct-current" : ""}">
      <div class="acct-info">
        <div class="acct-code">${a.code}</div>
        <div class="acct-sub">${a.name} · ${a.gender} · 佘性 ${a.purity}% · 密语 <b style="color:var(--green-bright)">${a.checkCode || a.code.replace(/[^0-9]/g, "").slice(-4)}</b></div>
      </div>
      <div class="acct-ops">
        <button class="btn btn-sm" onclick="IdentityApp.switchAccount('${a.code}')">登录</button>
        <button class="btn btn-sm acct-del" onclick="IdentityApp.passportOf('${a.code}')">护照</button>
        <button class="btn btn-sm acct-del" onclick="IdentityApp.deleteAccount('${a.code}')">删除</button>
      </div>
    </div>`).join("");
  }
  function passportOf(code) {
    const acc = getAccounts().find(a => a.code === code);
    if (!acc) return;
    showPassport(acc); // 直接传身份，不改当前登录态
  }

  function ensureTerminal() {
    let t = document.getElementById("identity-terminal");
    if (!t) {
      t = document.createElement("div");
      t.id = "identity-terminal";
      t.className = "id-term no-zh-convert";
      document.body.appendChild(t);
    }
    return t;
  }

  function closeTerminal() {
    const t = document.getElementById("identity-terminal");
    if (t) t.classList.remove("open");
  }

  function specialCheck(num) {
    const n = num.trim();
    if (n === "白开复" || n === "Kaifu Bak" || n === "蛇光辉" || n === "She Guangming") {
      return "该编号不存在——最高权限持有者无需登录。";
    }
    return null;
  }

  function renderTerminal() {
    const t = ensureTerminal();
    const id = getIdentity();
    if (id) {
      t.innerHTML = `<div class="id-term-scan"></div>
        <div class="id-term-box">
          <div class="id-term-head">光辉国中央身份校准系统 <span>v125</span></div>
          <div class="id-term-sub">GH-125 · CENTRAL IDENTITY CALIBRATION</div>
          <div class="id-term-body">
            <div class="acct-panel">
              <div class="acct-title">已登记构件（${getAccounts().length}/${MAX_ACCOUNTS}）· 点击登录或删除</div>
              ${accountListHTML()}
            </div>
            <p class="id-line">&gt; 已确认构件身份。</p>
            <p class="id-line">&gt; 构件编号：<b>${id.code}</b></p>
            <p class="id-line">&gt; 佘性浓度：<b>${id.purity}%</b></p>
            <p class="id-line">&gt; 当日剩余时间：<b>0</b></p>
            <p class="id-line id-dim">&gt; 欢迎回来，构件。请继续保持高效。</p>
            <div class="id-term-actions">
              <button class="btn btn-primary" onclick="IdentityApp.proceed()">进入国情终端 ›</button>
              <button class="btn" onclick="IdentityApp.logout()">登出</button>
            </div>
          </div>
        </div>`;
    } else {
      t.innerHTML = `<div class="id-term-scan"></div>
        <div class="id-term-box">
          <div class="id-term-head">光辉国中央身份校准系统 <span>v125</span></div>
          <div class="id-term-sub">GH-125 · CENTRAL IDENTITY CALIBRATION</div>
          <div class="id-term-body">
            <div class="acct-panel">
              <div class="acct-title">已登记构件（${getAccounts().length}/${MAX_ACCOUNTS}）· 点击登录或删除</div>
              ${accountListHTML()}
            </div>
            <p class="id-line">&gt; 请校准构件身份以访问完整终端。</p>
            <div class="id-field"><label>&gt; 构件编号：</label><input id="id-code" placeholder="GH-125-______" autocomplete="off" /></div>
            <div class="id-field"><label>&gt; 校验密语：</label><input id="id-pass" type="password" placeholder="编号末四位" autocomplete="off" /></div>
            <div id="id-error" class="id-error"></div>
            <div class="id-term-actions">
              <button class="btn btn-primary" onclick="IdentityApp.login()">登 录</button>
              <button class="btn" onclick="IdentityApp.showRegister()">新构件登记</button>
            </div>
            <div class="id-term-guest">
              <button class="btn btn-sm" onclick="IdentityApp.enterAsGuest()">以访客身份浏览（受限） ›</button>
            </div>
            <p class="id-foot" id="id-foot">本终端记录每一次登录、每一次犹豫、每一次迟疑。</p>
          </div>
        </div>`;
    }
    t.classList.add("open");
    // 迟疑计时：停留越久，提示越冷
    if (idleTimer) clearInterval(idleTimer);
    if (!id) {
      let s = 0;
      idleTimer = setInterval(() => {
        const foot = document.getElementById("id-foot");
        if (!foot) { clearInterval(idleTimer); return; }
        s += 1;
        if (s === 5) foot.textContent = `您已迟疑 ${s} 秒，本次迟疑已记录。`;
        if (s === 15) foot.textContent = `您已迟疑 ${s} 秒。禄位兵已注意到您的停滞。`;
        if (s === 39) foot.textContent = `您已迟疑 ${s} 秒。是否接受即时校准？`;
      }, 1000);
    }
  }

  function openTerminal() { renderTerminal(); }

  function showRegister() {
    const t = ensureTerminal();
    t.innerHTML = `<div class="id-term-scan"></div>
      <div class="id-term-box id-term-wide">
        <div class="id-term-head">新构件登记 · 护照签发 <span>v125</span></div>
        <div class="id-term-sub">NEW COMPONENT REGISTRATION / PASSPORT ISSUANCE</div>
        <div class="id-term-body">
          <p class="id-line">&gt; 登记即视为自愿交出剩余时间。以下信息将写入您的永久护照。</p>
          <div class="id-field"><label>&gt; 姓名：</label><input id="reg-name" placeholder="输入姓名" autocomplete="off" /></div>
          <div class="id-field"><label>&gt; 面部录入 / FACE（必选）：</label>
            <div class="reg-avatar-grid" id="reg-avatar-grid"></div>
            <div class="reg-avatar-upload"><label class="btn btn-sm" for="reg-avatar-file">📷 上传照片</label>
              <input type="file" id="reg-avatar-file" accept="image/*" style="display:none" onchange="IdentityApp.regUploadAvatar(event)" />
              <span id="reg-avatar-status" style="font-size:10px;color:var(--ink-dim);margin-left:8px">未选择 · 请选择预设或上传</span></div>
          </div>
          <div class="id-field"><label>&gt; 性别：</label>
            <select id="reg-gender" class="id-select" onchange="IdentityApp.onGenderChange()">
              <option value="男">男</option><option value="女">女</option><option value="佘">佘（已佘化 · 超越性别）</option>
              <option value="__custom">自定义…</option>
            </select>
            <input id="reg-gender-custom" class="id-input" placeholder="输入自定义性别" style="display:none;margin-top:6px" />
          </div>
          <div class="id-field"><label>&gt; 出生日期（历法）：</label>
            <select id="reg-calendar" class="id-select" onchange="IdentityApp.onCalendarChange()" style="margin-bottom:6px">
              <option value="human">人历（公元 1900–2077）</option>
              <option value="she" selected>泛佘历（1–125）</option>
            </select>
            <span class="id-date" id="reg-date-human" style="display:none">
              人历<select id="reg-h-y" class="id-select-sm"></select>年
              <select id="reg-h-m" class="id-select-sm" onchange="IdentityApp.fillHumanDays()"></select>月
              <select id="reg-h-d" class="id-select-sm"></select>日
            </span>
            <span class="id-date" id="reg-date-she">
              泛佘历<select id="reg-s-y" class="id-select-sm"></select>年
              <select id="reg-s-m" class="id-select-sm"></select>月
              <select id="reg-s-d" class="id-select-sm"></select>日
            </span>
          </div>
          <div class="id-field"><label>&gt; 出生地：</label><input id="reg-birth" placeholder="Zone A–Q 或旧地名" autocomplete="off" /></div>
          <div class="id-field"><label>&gt; 瞳色：</label>
            <select id="reg-eyes" class="id-select" onchange="IdentityApp.onEyesChange()">
              <option value="墨绿">墨绿</option><option value="惨白">惨白</option><option value="无面">无面</option>
              <option value="血红">血红</option><option value="琥珀">琥珀</option><option value="靛蓝">靛蓝</option>
              <option value="灰烬">灰烬</option><option value="虹膜异色">虹膜异色</option><option value="空洞">空洞</option>
              <option value="黑曜">黑曜</option><option value="翡翠">翡翠</option><option value="银白">银白</option>
              <option value="暗紫">暗紫</option><option value="赤金">赤金</option><option value="雾灰">雾灰</option>
              <option value="双瞳">双瞳</option><option value="无瞳">无瞳</option><option value="流光">流光</option>
              <option value="腐青">腐青</option><option value="杂色">杂色</option>
              <option value="__custom">自定义…</option>
            </select>
            <input id="reg-eyes-custom" class="id-input" placeholder="输入自定义瞳色" style="display:none;margin-top:6px" />
          </div>
          <div class="id-field"><label>&gt; 岗位 / OCCUPATION（必选）：</label>
            <select id="reg-job" class="id-select">
              <option value="">— 请选择岗位 —</option>
              <optgroup label="生产类">
                <option value="第三超级工厂·齿轮校准员">第三超级工厂·齿轮校准员</option>
                <option value="营养膏分发枢纽·配给员">营养膏分发枢纽·配给员</option>
                <option value="共振塔·波形监测员">共振塔·波形监测员</option>
                <option value="西瓜衫纺织厂·染色工">西瓜衫纺织厂·染色工</option>
                <option value="思想塔·结构巡检员">思想塔·结构巡检员</option>
              </optgroup>
              <optgroup label="治理类">
                <option value="禄位兵总署·档案誊抄员">禄位兵总署·档案誊抄员</option>
                <option value="Zone 网格管理员">Zone 网格管理员</option>
                <option value="思想纯度核验员">思想纯度核验员</option>
                <option value="赞美语诵读音准员">赞美语诵读音准员</option>
                <option value="公民检举站·受理员">公民检举站·受理员</option>
              </optgroup>
              <optgroup label="特殊类">
                <option value="思想净化日·督导员">思想净化日·督导员</option>
                <option value="共振号角值守员">共振号角值守员</option>
                <option value="软流层看护员">软流层看护员</option>
                <option value="无雨之灾·旱情记录员">无雨之灾·旱情记录员</option>
                <option value="按佘分配·计秒员">按佘分配·计秒员</option>
              </optgroup>
            </select>
          </div>
          <div id="reg-error" class="id-error"></div>
          <div class="id-term-actions">
            <button class="btn btn-primary" onclick="IdentityApp.register()">生成编号并签发护照</button>
            <button class="btn" onclick="IdentityApp.renderTerminal()">返回</button>
          </div>
          <p class="id-foot">姓名与出生信息仅用于生成编号，登记后个人身份即行注销。</p>
          <p class="id-foot" style="font-size:10px;opacity:.6;margin-top:6px">致正在登记的构件：您写下的每一个字，只会留在这台终端自己记得的地方，不会飞向任何远方——因为佘不需要收集，佘早已在场。</p>
        </div>
      </div>`;
    initRegFields();
    t.classList.add("open");
  }

  // 注册表单：历法/性别/瞳色辅助
  function initRegFields() {
    const setOpts = (id, arr, def) => { const e = document.getElementById(id); if (!e) return; e.innerHTML = arr.map(x => `<option value="${x}" ${x === def ? "selected" : ""}>${x}</option>`).join(""); };
    // 泛佘历 1-125 年 / 月 1-99 / 日 1-99
    setOpts("reg-s-y", Array.from({length:125},(_,i)=>String(i+1)), "125");
    setOpts("reg-s-m", Array.from({length:99},(_,i)=>String(i+1)), "1");
    setOpts("reg-s-d", Array.from({length:99},(_,i)=>String(i+1)), "1");
    // 人历 1900-2077 年 / 月 1-12
    setOpts("reg-h-y", Array.from({length:178},(_,i)=>String(i+1900)), "2077");
    setOpts("reg-h-m", Array.from({length:12},(_,i)=>String(i+1)), "1");
    fillHumanDays();
    // 面部录入：预设头像网格（必选）
    regAvatar = null;
    const grid = document.getElementById("reg-avatar-grid");
    const avatars = (window.IdentityCards && IdentityCards.AVATARS) || [];
    if (grid) {
      grid.innerHTML = avatars.map((a, i) => `<div class="reg-av-item" onclick="IdentityApp.regPickAvatar('${a.id}',${i})" id="regav-${i}" title="${a.name}">
        <div class="reg-av-img">${a.svg}</div><div class="reg-av-name">${a.name.replace(/^.* · /, "")}</div></div>`).join("");
    }
    const st = document.getElementById("reg-avatar-status");
    if (st) { st.textContent = "未选择 · 请选择预设或上传"; st.style.color = "var(--ink-dim)"; }
  }
  // 注册页：选预设头像
  function regPickAvatar(aid, idx) {
    regAvatar = aid;
    document.querySelectorAll(".reg-av-item").forEach((el, i) => el.classList.toggle("sel", i === idx));
    const st = document.getElementById("reg-avatar-status");
    if (st) { st.textContent = "✓ 已选择预设头像"; st.style.color = "var(--green-bright)"; }
  }
  // 注册页：上传照片（canvas 压缩到 200×200，存 data URL）
  function regUploadAvatar(ev) {
    const file = ev && ev.target && ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = 200; c.height = 200;
        const ctx = c.getContext("2d");
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 200, 200);
        regAvatar = c.toDataURL("image/jpeg", 0.82);
        document.querySelectorAll(".reg-av-item").forEach(el => el.classList.remove("sel"));
        const st = document.getElementById("reg-avatar-status");
        if (st) { st.textContent = "✓ 已上传照片（存于本机）"; st.style.color = "var(--green-bright)"; }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  function fillHumanDays() {
    const y = parseInt((document.getElementById("reg-h-y") || {}).value, 10) || 2077;
    const m = parseInt((document.getElementById("reg-h-m") || {}).value, 10) || 1;
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] || 31;
    setSel("reg-h-d", Array.from({length:days},(_,i)=>String(i+1)));
  }
  function setSel(id, arr) { const e = document.getElementById(id); if (e) e.innerHTML = arr.map(x => `<option value="${x}">${x}</option>`).join(""); }
  function onGenderChange() { const g = document.getElementById("reg-gender"), c = document.getElementById("reg-gender-custom"); if (g && c) c.style.display = g.value === "__custom" ? "" : "none"; }
  function onEyesChange() { const g = document.getElementById("reg-eyes"), c = document.getElementById("reg-eyes-custom"); if (g && c) c.style.display = g.value === "__custom" ? "" : "none"; }
  function onCalendarChange() {
    const cal = document.getElementById("reg-calendar");
    const h = document.getElementById("reg-date-human"), sh = document.getElementById("reg-date-she");
    if (h && sh) { h.style.display = cal && cal.value === "human" ? "" : "none"; sh.style.display = cal && cal.value === "she" ? "" : "none"; }
  }

  function val(id) { const e = document.getElementById(id); return e && e.value ? e.value.trim() : ""; }

  function register() {
    if (getAccounts().length >= MAX_ACCOUNTS) {
      if (window.ShefaApp) ShefaApp.showModal("⚠️ 构件名额已满", `<p style="line-height:1.9">本终端最多登记 ${MAX_ACCOUNTS} 名构件。已达上限，请先在账号列表中删除一个，再登记新构件。</p><div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();IdentityApp.renderTerminal()">返回终端</button></div>`);
      return;
    }
    const name = val("reg-name");
    if (!name) { const e = document.getElementById("reg-error"); if (e) e.textContent = "请填写姓名。"; return; }
    if (!regAvatar) { const e = document.getElementById("reg-error"); if (e) e.textContent = "请录入面部档案——无面者不得登记（选预设头像或上传照片）。"; return; }
    const job = val("reg-job");
    if (!job) { const e = document.getElementById("reg-error"); if (e) e.textContent = "请选择岗位——无岗位者不得登记。"; return; }
    let gender = val("reg-gender") || "佘";
    if (gender === "__custom") gender = val("reg-gender-custom") || "自定义";
    const cal = val("reg-calendar") || "she";
    const birth = cal === "human"
      ? { cal: "human", y: val("reg-h-y") || "2077", m: val("reg-h-m") || "1", d: val("reg-h-d") || "1" }
      : { cal: "she", y: val("reg-s-y") || "125", m: val("reg-s-m") || "1", d: val("reg-s-d") || "1" };
    const birthplace = val("reg-birth") || "未登记";
    let eyes = val("reg-eyes") || "墨绿";
    if (eyes === "__custom") eyes = val("reg-eyes-custom") || "杂色";
    // 暂存登记信息，进入常识测评
    pendingReg = { name, gender, birth, birthplace, eyes, job, avatar: regAvatar };
    showCivics();
  }

  // 光辉国常识测评（五题）
  let civAnswers = [];
  function showCivics() {
    const t = ensureTerminal();
    civAnswers = [];
    const qs = CIVICS.map((c, i) => {
      let opts = c.opts, ans = c.a;
      if (window.OptionShuffle) { const sh = OptionShuffle.shuffleCivics(c.opts, c.a); opts = sh.opts; ans = sh.a; }
      civAnswers[i] = ans;
      return `<div class="civ-q">
      <div class="civ-qt">${i + 1}. ${c.q}</div>
      <div class="civ-opts">${opts.map((o, j) => `<label class="civ-opt"><input type="radio" name="civ${i}" value="${j}" /> ${o}</label>`).join("")}</div>
    </div>`;
    }).join("");
    t.innerHTML = `<div class="id-term-scan"></div>
      <div class="id-term-box id-term-wide">
        <div class="id-term-head">思想纯度前置测评 <span>5 题</span></div>
        <div class="id-term-sub">CIVICS CALIBRATION · 佘性浓度 40%–80%</div>
        <div class="id-term-body">
          <p class="id-line">&gt; 签发护照前，须测定您的佘性浓度。请作答。<span style="font-size:10.5px;color:var(--ink-dim)">（向下滚动查看全部五题与提交按钮）</span></p>
          ${qs}
          <div id="civ-error" class="id-error"></div>
          <div class="id-civ-submit">
            <button class="btn btn-primary" onclick="IdentityApp.finishRegister()">提交测评并签发护照 ›</button>
            <div class="id-foot">答对越多，佘性浓度越高。全部答错者仍可登记，但需接受重点校准。</div>
          </div>
        </div>
      </div>`;
    t.classList.add("open");
  }

  function finishRegister() {
    if (!pendingReg) { renderTerminal(); return; }
    let correct = 0;
    CIVICS.forEach((c, i) => {
      const radios = document.querySelectorAll(`input[name="civ${i}"]`);
      let picked = -1;
      radios.forEach(r => { if (r.checked) picked = parseInt(r.value, 10); });
      if (picked === (civAnswers[i] != null ? civAnswers[i] : c.a)) correct++;
    });
    const purity = (40 + correct * 8).toFixed(2); // 40%–80%
    const name = pendingReg.name;
    let hash = 0; for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) & 0x7fffffff;
    const code = "GH-125-" + String(hash % 1000000).padStart(6, "0");
    const jobs = ["第三超级工厂·齿轮校准员", "Zone P 叠罗汉宿舍·网格管理员", "共振号角值守员", "禄位兵总署·档案誊抄员", "营养膏分发枢纽·配给员", "思想净化日·督导员"];
    const id = { code, purity, basePurity: parseFloat(purity), correct, name, gender: pendingReg.gender, birth: pendingReg.birth,
      birthplace: pendingReg.birthplace, eyes: pendingReg.eyes,
      job: pendingReg.job || jobs[hash % jobs.length], // 注册页所选岗位；老流程兜底
      avatar: pendingReg.avatar || "faceless",        // 注册页必选头像
      at: Date.now(), guest: false };
    ProfileStore.setProfile(id.code); // 新构件身份命名空间
    ProfileStore.set(KEY, JSON.stringify(id));
    pendingReg = null;
    applyAccessControl();
    if (window.VPN) VPN.refreshButton();
    // 一个流程走完：直接写入账号，护照弹窗内可选头像 + 直接进入主页
    upsertAccount(id);
    if (window.Achievements) { Achievements.unlock("reg"); Achievements.unlock("passport"); Achievements.unlock("civics"); }
    showPassport(null, true);
  }

  // 护照页（与登录共用同一份身份数据）
  function login() {
    const now = Date.now();
    if (now < lockUntil) { const e = document.getElementById("id-error"); if (e) e.textContent = `编号已锁定，请等待 ${Math.ceil((lockUntil - now) / 1000)} 秒。`; return; }
    const code = val("id-code"), pass = val("id-pass");
    if (!code) { const e = document.getElementById("id-error"); if (e) e.textContent = "请填写构件编号。"; return; }
    const special = specialCheck(code);
    if (special) { const e = document.getElementById("id-error"); if (e) e.textContent = special; return; }
    const norm = code.toUpperCase().startsWith("GH-") ? code.toUpperCase() : "GH-125-" + code.replace(/\D/g, "").slice(0, 6).padStart(6, "0");
    const acc = getAccounts().find(a => a.code === norm);
    if (!acc) { wrongCount++; const e = document.getElementById("id-error"); if (e) e.textContent = "编号未登记。本终端仅接受已完成登记之构件——请先办理「新构件登记」。" + (wrongCount >= 3 ? " 连接件已暂锁。" : ""); if (wrongCount >= 3) lockUntil = now + 39000; return; }
    const expect = acc.checkCode || acc.code.replace(/[^0-9]/g, "").slice(-4);
    if (!pass || pass !== expect) { wrongCount++; const e = document.getElementById("id-error"); if (e) e.textContent = "校验密语不符。密语为构件编号末四位。" + (wrongCount >= 3 ? " 连接件已暂锁。" : ""); if (wrongCount >= 3) lockUntil = now + 39000; return; }
    ProfileStore.setProfile(norm);
    ProfileStore.set(KEY, JSON.stringify(acc));
    wrongCount = 0; applyAccessControl();
    if (window.VPN) VPN.refreshButton();
    if (window.ValueBoost) ValueBoost.refreshHeader();
    if (window.Achievements) Achievements.checkAll();
    renderTerminal();
  }
  function enterAsGuest() {
    ProfileStore.setProfile("guest");
    ProfileStore.set(KEY, JSON.stringify({ code: "GUEST", purity: "0.0000", at: Date.now(), guest: true }));
    applyAccessControl(); if (window.VPN) VPN.refreshButton(); closeTerminal();
  }
  function logout() {
    if (window.Achievements) Achievements.unlock("logout"); // 切guest前点亮当前身份
    if (window.VPN && VPN.exit) VPN.exit();
    ProfileStore.remove(KEY);
    ProfileStore.setProfile("guest");
    applyAccessControl(); renderTerminal();
  }
  function proceed() { closeTerminal(); }

  let passportPage = 1;
  const PP = { COVER:0, INFO:1, AUTHORITY:2, EMERGENCY:3, INSTRUCTION:4, REMARK:5, STAMP:6, VISA_START:7, VISA_END:102 };
  const VISA_ART_KEY = "shefaism_visa_art"; // 9套签证/封面自定义图 {cover,visa0..visa7}
  function visaArt() { try { return JSON.parse(ProfileStore.get(VISA_ART_KEY) || "{}"); } catch (e) { return {}; } }
  // 取签证背景图：优先自定义 png/jpg（data URL），否则内置 SVG
  function visaBg(idx) {
    const custom = visaArt()["visa" + (idx % 8)];
    if (custom) return custom; // data:image/... 直接可用于 css url
    const svg = (window.PASSPORT_ART || {})["visa" + (idx % 8)] || "";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  function coverArt() {
    const custom = visaArt().cover;
    // 官方成品封面（墨绿皮革压纹 + 金色佘徽 + 光輝國/FLASH STATE/TUNG PING/護照）
    if (custom) return `<img class="pp-cover-img" src="${custom}" alt="cover">`;
    return `<img class="pp-cover-img" src="assets/passport-cover-ref.jpg" alt="光辉国护照封面">`;
  }
  // 打开签证图样工坊：9个槽位上传自定义 png/jpg
  function openVisaArtWorkshop() {
    const art = visaArt();
    const slots = [["cover", "护照封面"], ...Array.from({length:8},(_,i)=>["visa"+i, "签证背景 " + (i+1)])];
    if (!window.ShefaApp) return;
    ShefaApp.showModal("🎨 签证图样工坊 · 自定义封面与9套背景",
      `<div class="visa-workshop">
        <p style="font-size:12px;line-height:1.8;color:var(--ink-muted);margin-bottom:12px">可上传 PNG/JPG 替换护照封面与 8 套签证背景（自动压缩存于本机）。所有图样均叠加网站墨绿+扫描线滤镜处理。留空则恢复内置木刻 SVG。</p>
        <div class="vw-grid">${slots.map(([k,n]) => `
          <div class="vw-item">
            <div class="vw-thumb" id="vw-thumb-${k}"></div>
            <b>${n}</b>
            <input type="file" accept="image/*" id="vw-file-${k}" onchange="IdentityApp.uploadVisaArt('${k}',this)" style="font-size:11px;max-width:100%">
            <button class="btn btn-sm" onclick="IdentityApp.resetVisaArt('${k}')">恢复默认</button>
          </div>`).join("")}</div>
      </div>
      <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="IdentityApp.showPassport()">完成 · 返回护照</button></div>`
    );
    // 异步渲染缩略图
    slots.forEach(([k]) => renderVisaThumb(k));
  }
  function renderVisaThumb(k) {
    const el = document.getElementById("vw-thumb-" + k); if (!el) return;
    const custom = visaArt()[k];
    if (custom) { el.innerHTML = `<img src="${custom}">`; return; }
    const svg = (window.PASSPORT_ART || {})[k] || "";
    el.innerHTML = `<div class="vw-svg" style="background-image:url('data:image/svg+xml;utf8,${encodeURIComponent(svg)}')"></div>`;
  }
  function uploadVisaArt(k, input) {
    const f = input.files && input.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const max = 640, scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const art = visaArt(); art[k] = c.toDataURL("image/jpeg", 0.82);
        ProfileStore.set(VISA_ART_KEY, JSON.stringify(art));
        renderVisaThumb(k);
        if (window.Achievements) Achievements.unlock("visacustom");
        if (window.ShefaApp && ShefaApp.toast) ShefaApp.toast("✅ 图样已更新 / Artwork updated");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(f);
  }
  function resetVisaArt(k) {
    const art = visaArt(); delete art[k];
    ProfileStore.set(VISA_ART_KEY, JSON.stringify(art));
    renderVisaThumb(k);
  }
  function showPassport(forced, justIssued, page) {
    const id = forced || getIdentity();
    if (!id || id.guest) { if (window.ShefaApp) ShefaApp.showModal("🔒 无护照", `<p style="line-height:1.9">访客不签发护照。请完成构件登记。</p>`); return; }
    if (page != null) passportPage = page;
    const A = window.PASSPORT_ART || {};
    const prog = (window.TimeTravel && TimeTravel.loadProgress && TimeTravel.loadProgress()) || {};
    const visas = prog.visas || 0;
    const totalPages = PP.VISA_END + 1; // 103页
    const health = window.IdentityCards ? IdentityCards.healthState().score : 100;
    const credit = window.IdentityCards ? IdentityCards.creditOf() : 500;
    const purity = window.IdentityCards ? IdentityCards.currentPurity() : id.purity;
    let body = "";
    if (passportPage === PP.COVER) {
      body = `<div class="pp-cover">${coverArt()}</div>`;
    } else if (passportPage === PP.INFO) {
      const bcal = id.birth && id.birth.cal === "human" ? "人历" : "泛佘历";
      const bdate = id.birth ? `${bcal} ${id.birth.y}-${id.birth.m}-${id.birth.d}` : "—";
      body = `<div class="pp-idpage">
        <div class="pp-id-head">
          <div class="pp-id-title"><b>光 輝 國</b><span>THE FLASH STATE (TUNG PING)</span></div>
          <img class="pp-id-flag" src="assets/flag.png" alt="国旗">
        </div>
        <div class="pp-id-subhead">
          <div class="pp-id-label">護 照<br><small>PASSPORT</small></div>
          <div><span>類 型 / Type</span><b>S</b></div>
          <div><span>國家碼 / Country Code</span><b>FS3</b></div>
          <div><span>護照號碼 / Passport No.</span><b>${id.code}</b></div>
        </div>
        <div class="pp-id-main">
          <div class="pp-id-photo">${window.IdentityCards ? IdentityCards.avatarHTML(id.avatar, 130) : ""}</div>
          <div class="pp-id-fields">
            <div><span>姓名 / Name</span><b>${id.name}</b></div>
            <div><span>性別 / Sex</span><b>${id.gender}</b></div>
            <div><span>國籍 / Nationality</span><b>THE FLASH STATE</b></div>
            <div><span>出生日期 / Date of birth</span><b>${bdate}<br><small>PAN-SHE CALENDAR ${id.birth ? id.birth.y + "-" + id.birth.m + "-" + id.birth.d : "—"}</small></b></div>
            <div><span>出生地點 / Place of birth</span><b>${id.birthplace || "Zone A"}</b></div>
            <div><span>瞳色 / Eyes</span><b>${id.eyes}</b></div>
            <div><span>崗位 / Occupation</span><b>${id.job || "其他 / OTHER"}</b></div>
          </div>
        </div>
        <div class="pp-id-bottom">
          <div><span>簽發日期 / Date of issue</span><b>泛佘歷125年</b></div>
          <div><span>有效期至 / Date of expiry</span><b>永久 / PERMANENT</b></div>
          <div class="pp-id-authority"><span>簽發機關 / Authority</span><b>光輝國入境事務處<br><small>Immigration Department of the Flash State</small></b></div>
        </div>
      </div>`;
    } else if (passportPage === PP.AUTHORITY) {
      body = `<div class="pp-page"><div class="pp-page-head">AUTHORITIES / 请各国军政机关 <span>2 / 103</span></div>
        <p class="pp-text">兹证明持照人为光辉国合法登记之构件，请各国军政机关予以必要之便利与协助。</p>
        <p class="pp-text en">The bearer is a duly registered component of The Flash State. All civil and military authorities are requested to afford necessary facilities and assistance.</p>
        <p class="pp-text">持照人享有永恒纯佘历境内之永久通行权。任何机关不得无故扣留、查验或质疑其身份。</p>
        <p class="pp-text en">The bearer enjoys permanent passage within the Eternal She Calendar. No authority shall detain, inspect, or question their identity without just cause.</p>
        <div class="pp-quote">「佘性光芒照天下，产字永续照人心。」<br><span>She's light shines beneath heaven; the word "Chan" endures forever.</span></div>
      </div>`;
    } else if (passportPage === PP.EMERGENCY) {
      let em = {}; try { em = JSON.parse(ProfileStore.get("shefaism_emergency") || "{}"); } catch (e) {}
      body = `<div class="pp-page"><div class="pp-page-head">EMERGENCY DATA / 应急资料 <span>3 / 103</span></div>
        <p class="pp-note">以下内容由持照人自行填写，仅存于本机。 INSTRUCTION: Fill in by bearer; stored locally only.</p>
        <div class="pp-form">
          <label>血型 / BLOOD <input id="em-blood" value="${em.blood || ""}" placeholder="A/B/O/AB" /></label>
          <label>过敏 / ALLERGY <input id="em-allergy" value="${em.allergy || ""}" /></label>
          <label>紧急联系人 / CONTACT <input id="em-contact" value="${em.contact || ""}" /></label>
          <label>联系电话 / PHONE <input id="em-phone" value="${em.phone || ""}" /></label>
        </div>
        <button class="btn btn-sm btn-primary" onclick="IdentityApp.saveEmergency()">保存 / SAVE</button>
      </div>`;
    } else if (passportPage === PP.INSTRUCTION) {
      body = `<div class="pp-page"><div class="pp-page-head">INSTRUCTIONS / 护照说明 <span>4 / 103</span></div>
        <p class="pp-text">一、本护照为光辉国构件之法定身份凭证，仅限本人使用。</p>
        <p class="pp-text en">I. This passport is the legal identity document of a Flash State component and is non-transferable.</p>
        <p class="pp-text">二、持照人须妥善保管，如有遗失，须立即向禄位兵总署报告。</p>
        <p class="pp-text en">II. The bearer shall keep this document safe and report any loss to the She-defender HQ immediately.</p>
        <p class="pp-text">三、本护照有效期永久，因为历史已终结。</p>
        <p class="pp-text en">III. This passport is valid permanently, for history has ended.</p>
        <p class="pp-text">四、持照人已于登记当日自愿放弃剩余时间。</p>
        <p class="pp-text en">IV. The bearer voluntarily surrendered all remaining time on the day of registration.</p>
        <p class="pp-text">五、凡持照人出境，须经时空署签证审核。</p>
        <p class="pp-text en">V. Any departure requires a visa from the Ministry of Foreign Affairs · Time Bureau.</p>
      </div>`;
    } else if (passportPage === PP.REMARK) {
      body = `<div class="pp-page"><div class="pp-page-head">REMARKS / 备注 <span>5 / 103</span></div>
        <div class="pp-remark"><div><span>佘信度 / CREDIT</span><b style="color:var(--green-bright)">${credit}</b></div>
          <div><span>佘康码 / HEALTH</span><b style="color:var(--green-bright)">${health}</b></div>
          <div><span>佘性浓度 / PURITY</span><b style="color:var(--green-bright)">${(+purity).toFixed(1)}%</b></div></div>
        <p class="pp-text">持照人思想状态经禄位兵总署实时鉴定。三值达标者方可获得出境签证；任一值异常，护照将被限制行动。</p>
        <p class="pp-text en">The bearer's ideological status is appraised in real time by the She-defender HQ. Exit visas are granted only when all three values meet the standards; any abnormality restricts movement.</p>
        <p class="pp-note">禄位兵总署敬告：逃离伟大国土之意图，必被检测。 ANY INTENT TO LEAVE THE GREAT HOMELAND WILL BE DETECTED.</p>
      </div>`;
    } else if (passportPage === PP.STAMP) {
      body = `<div class="pp-page"><div class="pp-page-head">ISSUANCE / 签发盖章 <span>6 / 103</span></div>
        <p class="pp-text">签发机关 / ISSUING AUTHORITY：光辉国禄位兵总署 · 证件司</p>
        <p class="pp-text en">Issuing Authority: The Flash State · She-defender HQ · Document Department</p>
        <p class="pp-text">签发日期 / DATE OF ISSUE：泛佘历125年 · 永恒纯佘历</p>
        <p class="pp-text en">Date of Issue: She Calendar Year 125 · Eternal Pure She Calendar</p>
        <div class="pp-stamp"><div class="pp-stamp-circle">禄位兵总署<br><span>SHE-DEFENDER HQ</span><br>✅ 签发 / ISSUED</div></div>
        <p class="pp-text">有效期 / VALIDITY：永久 / PERMANENT</p>
      </div>`;
    } else {
      // 签证页 7..102：已签发页显示电子签证内页，空白页显示占位
      const idx = passportPage - PP.VISA_START; // 0..95
      const log = (prog.visaLog || []);
      const rec = log[idx];
      if (rec && window.VisaPage) {
        body = VisaPage.render(rec);
      } else {
        const bg = visaBg(idx);
        body = `<div class="pp-visa" style="background-image:url('${bg}')">
          <div class="pp-visa-head">VISA / 签证页 ${idx + 1} <span>VIS-${String(idx + 1).padStart(3, "0")}</span></div>
          ${idx < visas ? `<div class="pp-visa-used"><b>已使用 / USED</b><p>签证记录详见电子签证档案。</p><p class="en">See e-visa archive for details.</p></div>`
                        : `<div class="pp-visa-empty">空白签证页 · BLANK VISA PAGE<br><small>本页须经外交部·时空署签证后生效</small></div>`}
          <div class="pp-visa-foot">佘性光芒照天下 · THE FLASH STATE</div>
        </div>`;
      }
    }
    const toc = `<div class="pp-toc">
      <div class="pp-toc-title">目录 / CONTENTS</div>
      ${[["封面",0],["个人资料",1],["军政机关",2],["应急资料",3],["护照说明",4],["备注",5],["签发盖章",6]].map(([n,p])=>`<button class="${passportPage===p?"on":""}" onclick="IdentityApp.turnPage(${p})">${n}</button>`).join("")}
      <div class="pp-toc-label">签证页 / VISAS</div>
      <div class="pp-toc-visas">${Array.from({length:96},(_,i)=>`<button class="${passportPage===PP.VISA_START+i?"on":""} ${i<visas?"used":""}" onclick="IdentityApp.turnPage(${PP.VISA_START+i})" title="VIS-${String(i+1).padStart(3,"0")}">${i+1}</button>`).join("")}</div>
    </div>`;
    if (window.ShefaApp) window.ShefaApp.showModal(
      "🛂 光辉国构件护照 · THE FLASH STATE PASSPORT",
      `<div class="pp-wrap"><div class="pp-book">${toc}<div class="pp-main">
        ${body}
        <div class="pp-nav"><button class="btn btn-sm" onclick="IdentityApp.turnPage(${Math.max(0,passportPage-1)})" ${passportPage===0?"disabled":""}>‹ 上一页</button>
          <span>${passportPage} / ${totalPages}</span>
          <button class="btn btn-sm" onclick="IdentityApp.turnPage(${Math.min(totalPages,passportPage+1)})" ${passportPage>=totalPages?"disabled":""}>下一页 ›</button></div>
      </div></div>
      <div style="text-align:right;margin-top:12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
        <button class="btn" onclick="IdentityApp.openVisaArtWorkshop()">🎨 签证图样工坊</button>
        ${justIssued && window.IdentityCards ? `<button class="btn" onclick="IdentityApp.pickAvatarInline()">🖼️ 选择头像</button>` : ""}
        <button class="btn btn-primary" onclick="IdentityApp.enterFromPassport()">${justIssued ? "进入光辉国 ›" : "收起护照"}</button>
      </div></div>`
    );
  }
  function turnPage(p) {
    passportPage = p; showPassport(null, false, p);
    if (window.Achievements) {
      // 目录跳转累计3次点亮"目录通"
      let uses = 0; try { uses = parseInt(ProfileStore.get("shefaism_toc_uses") || "0", 10) || 0; } catch (e) {}
      uses++; try { ProfileStore.set("shefaism_toc_uses", String(uses)); } catch (e) {}
      if (uses >= 3) Achievements.unlock("toc");
      // 浏览特定页解锁对应成就
      if (p === PP.AUTHORITY) Achievements.unlock("authority");
      if (p === PP.INSTRUCTION) Achievements.unlock("instruction");
      if (p === PP.REMARK) Achievements.unlock("remark");
      if (p === PP.STAMP) Achievements.unlock("stamp");
      if (p === PP.INFO) Achievements.unlock("photo");
      if (p >= PP.VISA_START) Achievements.unlock("visapage");
    }
  }
  function saveEmergency() {
    const get = id => { const e = document.getElementById(id); return e ? e.value.trim() : ""; };
    ProfileStore.set("shefaism_emergency", JSON.stringify({ blood: get("em-blood"), allergy: get("em-allergy"), contact: get("em-contact"), phone: get("em-phone") }));
    if (window.Achievements) Achievements.unlock("emergency");
    if (window.ShefaApp && ShefaApp.toast) ShefaApp.toast("✅ 应急资料已保存 / Emergency data saved");
  }

  function enterFromPassport() {
    closeTerminal();
    if (window.ShefaApp) ShefaApp.closeModal();
    // 直接进入主页：切到首页 tab
    const home = document.querySelector('.main-nav .nav-tab[data-tab="home"]') || document.querySelector('[data-tab="home"]');
    if (home && home.click) home.click();
    if (window.ShefaApp && ShefaApp.renderHome) ShefaApp.renderHome();
  }
  function pickAvatarInline() {
    if (window.IdentityCards) IdentityCards.showAvatarPicker(function () {
      upsertAccount(getIdentity());
      if (window.ShefaApp) ShefaApp.closeModal();
      showPassport(null, true);
    });
  }

  function applyAccessControl() {
    const authed = isAuthenticated();
    document.body.classList.toggle("guest-mode", !authed);
    document.querySelectorAll(".main-nav .nav-tab").forEach(btn => {
      const tab = (btn.getAttribute("data-tab") || "");
      const restricted = RESTRICTED.indexOf(tab) >= 0;
      btn.classList.toggle("nav-locked", restricted && !authed);
      if (restricted && !authed) {
        if (!btn.dataset.origOnclick) btn.dataset.origOnclick = btn.getAttribute("onclick") || "";
        btn.setAttribute("onclick", "IdentityApp.denied()");
        btn.title = "需完成身份校准";
      } else if (btn.dataset.origOnclick) {
        btn.setAttribute("onclick", btn.dataset.origOnclick);
        btn.removeAttribute("title");
      }
    });
    // 顶部登出按钮
    const hdr = document.getElementById("identity-status");
    if (hdr) {
      const id = getIdentity();
      if (id && !id.guest) {
        hdr.innerHTML = window.IdentityCards ? IdentityCards.statusDropdownHTML()
          : `<span class="id-status-code">${id.code}</span> <button class="btn btn-sm" onclick="IdentityApp.logout()">登出</button>`;
        if (window.IdentityCards) IdentityCards.startTicks();
      } else if (id && id.guest) {
        hdr.innerHTML = `<span class="id-status-code">访客</span> <button class="btn btn-sm" onclick="IdentityApp.openTerminal()">登录</button>`;
      } else {
        hdr.innerHTML = `<button class="btn btn-sm" onclick="IdentityApp.openTerminal()">身份校准</button>`;
      }
    }
  }

  function denied() {
    if (window.ShefaApp) window.ShefaApp.showModal(
      "🔒 权限不足",
      `<p style="line-height:1.9;font-size:14px">该模块需完成构件身份校准后方可访问。</p>
       <div style="font-size:12px;color:var(--ink-muted);line-height:1.8;margin-top:8px">访客仅可浏览基础国情信息。如需进入，请前往身份校准终端登记。</div>
       <div style="margin-top:16px;text-align:right">
         <button class="btn" onclick="ShefaApp.closeModal()">返回</button>
         <button class="btn btn-primary" onclick="ShefaApp.closeModal();IdentityApp.openTerminal()">前往身份校准</button>
       </div>`
    );
  }

  function visaPageNo(idx) { return PP.VISA_START + Math.max(0, Math.min(95, idx)); }
  return {
    getIdentity, isAuthenticated, openTerminal, renderTerminal, closeTerminal,
    showRegister, register, initRegFields, fillHumanDays, onGenderChange, onEyesChange, onCalendarChange, regPickAvatar, regUploadAvatar, showCivics, finishRegister, showPassport, getAccounts, turnPage, saveEmergency, enterFromPassport, pickAvatarInline, switchAccount, deleteAccount, passportOf, login, enterAsGuest, logout, proceed, applyAccessControl, denied,
    visaPageNo, openVisaArtWorkshop, uploadVisaArt, resetVisaArt
  };
})();
