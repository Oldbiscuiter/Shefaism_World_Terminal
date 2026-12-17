// ============================================================================
// Shefaism 5.19 · ⑥ VPN —— 穿越回理学冬时期的「光辉·人类民主共和国」
// 登录后解锁的隐藏彩蛋。双段密钥 AntiShe 分藏两关卡。投票仅本地演示。
// ============================================================================
window.VPN = (function () {
  "use strict";

  const KEY_STATE = "shefaism_vpn_state";
  const NATION = "光辉·人类民主共和国";
  const NATION_EN = "the Flash Human Democratic Republic";

  function load() {
    try { return JSON.parse(ProfileStore.get(KEY_STATE) || "null") || { active: false, page: "home", keys: [], votes: {} }; }
    catch (e) { return { active: false, page: "home", keys: [], votes: {} }; }
  }
  function save(s) { try { ProfileStore.set(KEY_STATE, JSON.stringify(s)); } catch (e) {} }

  const ACTIVE_KEY = "shefaism_vpn_activated";
  function isActivated() { return ProfileStore.get(ACTIVE_KEY) === "1"; }
  function activate() { ProfileStore.set(ACTIVE_KEY, "1"); if (window.Clues) Clues.mark("vpn_access"); refreshButton(); }

  // 入口按钮：登录后显示；未激活时灰、点了弹节点接入面板
  function injectButton() {
    if (document.getElementById("vpn-entry")) return;
    const nav = document.querySelector(".main-nav");
    if (!nav) return;
    const btn = document.createElement("button");
    btn.id = "vpn-entry";
    btn.className = "nav-tab vpn-entry";
    btn.setAttribute("data-tab", "vpn");
    btn.innerHTML = "⑥ VPN";
    btn.onclick = function () {
      if (window.IdentityApp && !IdentityApp.isAuthenticated()) {
        if (window.ShefaApp) ShefaApp.showModal("🔒 连接节点需身份验证", `<p style="line-height:1.9">VPN 隧道仅限已校准构件使用。访客无法建立连接。</p><div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">返回</button></div>`);
        return;
      }
      if (!isActivated()) { showAccessPanel(); return; }
      connect();
    };
    nav.appendChild(btn);
    refreshButton();
  }
  function refreshButton() {
    const btn = document.getElementById("vpn-entry");
    if (!btn) return;
    const authed = window.IdentityApp && IdentityApp.isAuthenticated();
    btn.style.display = authed ? "" : "none";
    const active = isActivated();
    btn.classList.toggle("vpn-locked", !active);
    btn.title = active ? "连接 VPN 隧道" : "节点未激活 · 需输入接入密钥";
  }

  // 站内模拟地址栏：输入密钥激活节点
  function showAccessPanel() {
    if (window.ShefaApp) ShefaApp.showModal(
      "🔌 VPN 节点接入终端",
      `<div style="font-family:var(--font-mono);background:#01120a;border:1px solid var(--green-border);padding:16px;border-radius:8px">
        <div style="color:var(--green-bright);font-size:13px;margin-bottom:6px">SECURE TUNNEL · NODE HANDSHAKE</div>
        <div style="font-size:11px;color:var(--ink-muted);line-height:1.8;margin-bottom:14px">
          本终端为禄位兵总署监控之合规节点，严禁接入任何未经鉴定之历史镜像。<br>
          完整接入凭证（含可复制地址）记载于「⑤ 软流层据点 · 绝密卷宗」<b style="color:#fde68a">第 13 卷</b>。请先凭双段密匙开启绝密档案室，再查阅第十三卷。
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span style="color:var(--green-bright);font-size:12px">https://</span>
          <input id="vpn-url-input" class="vpn-url" placeholder="请输入接入地址（见绝密卷宗第13卷）" autocomplete="off"
            onkeydown="if(event.key==='Enter') VPN.tryAccess()" />
          <button class="btn btn-primary" onclick="VPN.tryAccess()">连接</button>
        </div>
        <div id="vpn-url-err" style="min-height:20px;color:#fca5a5;font-size:12px;margin-top:10px"></div>
      </div>
      <div style="text-align:right;margin-top:12px"><button class="btn" onclick="ShefaApp.closeModal()">取消</button></div>`
    );
  }
  function tryAccess() {
    const el = document.getElementById("vpn-url-input");
    const v = el && el.value.trim().toLowerCase();
    const accepted = ["anti-she.flash.gov", "antishe", "anti-she", "anti she", "anti-she.gov", "flash-human.gov"];
    if (v && accepted.indexOf(v) >= 0) {
      activate();
      if (window.ShefaApp) ShefaApp.showModal("✅ 节点已激活",
        `<p style="line-height:1.9">握手成功。<b style="color:var(--green-bright)">AntiShe</b> 密钥被接受，VPN 节点已写入本地。</p>
         <p style="line-height:1.9;margin-top:8px;font-size:12px;color:var(--ink-muted)">主页的 ⑥ VPN 按钮现已可用。再次点击即可建立隧道。</p>
         <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();VPN.connect()">立即连接 ›</button></div>`);
    } else {
      const e = document.getElementById("vpn-url-err");
      if (e) e.textContent = "连接被禄位兵总署拦截：该地址未经鉴定。请至绝密卷宗密门页查阅《缴获违禁品清单》公示。";
    }
  }

  // CRT 连接动画
  function connect() {
    const ov = document.createElement("div");
    ov.id = "vpn-connect"; ov.className = "vpn-connect";
    ov.innerHTML = `<div class="vpn-connect-box">
      <div class="vpn-connect-title">ENCRYPTED TUNNEL · ⑥ VPN</div>
      <div class="vpn-log" id="vpn-log"></div>
      <div class="vpn-progress"><div id="vpn-progress-fill"></div></div>
    </div>`;
    document.body.appendChild(ov);
    const lines = [
      "> 正在建立加密隧道…",
      "> 路由节点：Zone H → 历史镜像层",
      "> 协商密钥：RSA-佘 / 4096 bit",
      "> 连接至历史节点：泛佘历 66–124 年",
      "> 目标主机：${NATION} 中央门户",
      "> 警告：该节点属于已被取代之旧政权",
      "> 隧道已建立。正在加载界面…"
    ];
    const log = document.getElementById("vpn-log");
    let i = 0;
    const timer = setInterval(() => {
      if (log) log.innerHTML += `<div>${lines[i].replace("${NATION}", NATION)}</div>`;
      const fill = document.getElementById("vpn-progress-fill");
      if (fill) fill.style.width = ((i + 1) / lines.length * 100) + "%";
      if (++i >= lines.length) {
        clearInterval(timer);
        setTimeout(() => { if (ov.parentNode) ov.parentNode.removeChild(ov); enter(); }, 600);
      }
    }, 260);
  }

  function enter() {
    let s = load(); s.active = true; s.page = s.page || "home"; save(s);
    document.body.classList.add("vpn-on");
    render();
  }
  function exit() {
    let s = load(); s.active = false; save(s);
    document.body.classList.remove("vpn-on");
    const root = document.getElementById("vpn-root");
    if (root) root.remove();
  }
  function toggle() { if (load().active) exit(); else connect(); }

  function addKey(part) {
    if (window.IdentityCards) IdentityCards.encryptedVisit(); // 访问加密内容：佘康 -5
    const s = load();
    s.keys = s.keys || [];
    if (s.keys.indexOf(part) < 0) s.keys.push(part);
    save(s);
    if (s.keys.indexOf("Anti") >= 0 && s.keys.indexOf("She") >= 0) {
      if (window.ShefaApp) ShefaApp.showModal("🔓 双段密钥拼合成功",
        `<p style="line-height:1.9">「Anti」+「She」= <b style="color:#ffd54f">AntiShe</b></p>
         <p style="line-height:1.9;margin-top:8px">隐藏档案已解锁：<b>被 VPN 拦截的编纂者名录</b>。两个时代在此刻互相窥视。</p>
         <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();VPN.showSealedArchive()">查看被封存的档案</button></div>`);
    } else {
      if (window.ShefaApp) ShefaApp.showModal("🔑 获得密钥碎片",
        `<p style="line-height:1.9">已获得碎片：<b style="color:#4dd0ff">${part}</b></p>
         <p style="line-height:1.9;margin-top:8px">另一段碎片藏在 VPN 的另一个关卡里。拼齐「AntiShe」可解锁隐藏档案。</p>
         <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">继续探索</button></div>`);
    }
  }

  function showSealedArchive() {
    if (window.IdentityCards) IdentityCards.encryptedVisit(); // 深度加密档案：佘康 -5
    const C = window.COMPILERS || [];
    if (window.ShefaApp) ShefaApp.showModal("📼 VPN 拦截：编纂者名录（第二国际镜像）",
      `<div style="font-size:12px;color:#8ab;line-height:1.8;margin-bottom:12px">
        <b style="color:#4dd0ff">【编纂者名录 · 第二国际镜像】</b><br>
        该档案源自佘辉主义档案大楼，经 VPN 镜像层意外截获。第二国际的系统无法解释这些内容——因为在这个时代，他们还没有被「编纂」。
      </div>
      <div style="max-height:50vh;overflow:auto;padding-right:8px">
      ${C.slice(0, 12).map(c => `<div style="padding:6px 0;border-bottom:1px dashed #245;font-size:12px">
        <b style="color:#4dd0ff">${c.name}</b> <span style="color:#8ab">${c.en}</span> — ${c.ending}
      </div>`).join("")}
      <div style="color:#8ab;font-size:11px;margin-top:10px">… 另有 ${Math.max(0, C.length - 12)} 人，均已在完成档案后消失。</div>
      </div>
      <div style="margin-top:12px;color:#ffd54f;font-size:12px">你正在旧政权网站里，读到了未来政权才会有的档案。这本身就是最深的恐怖。</div>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`);
  }

  const QA = {
 "chat": [
  [
   "你们提供哪些服务？",
   "您好！小理为您提供芯片咨询、议会进程查询、法律规定答疑与幸福指数提升建议。愿为您效劳。"
  ],
  [
   "长生芯片安全吗？",
   "芯片经三期临床严格验证，首批志愿者全部存活，安全系数达99.99%。请放心使用。"
  ],
  [
   "祛病芯片能治什么？",
   "可修复绝大多数慢性病细胞损伤，延缓衰老，让您始终保持最佳状态。"
  ],
  [
   "我要查询议会议案进度",
   "已为您查询：本届议会共收到议案 3927 件，通过率 100%。感谢您的关注。"
  ],
  [
   "芯片有没有副作用？",
   "个别公民报告轻微不适，属正常调试反应。 系统 已在下一代产品中优化。"
  ],
  [
   "我朋友用了芯片后记不得家人了",
   "记忆模块更新会重写旧有索引，属正常优化。请以官方记录为准，勿传播未经证实之说。"
  ],
  [
   "生命伦理委员会在哪？",
   "该问题已上报生命伦理委员会，我们将尽快答复您。"
  ],
  [
   "伦理委员会联系电话是多少？",
   "生命伦理委员会已于泛佘历124年完成历史使命，现已解散。其职能由科学进步委员会全面接替。"
  ],
  [
   "科学进步委员会管伦理吗？",
   "科学进步委员会认为，伦理是科学尚未到达的边界。本委员会不设伦理审查岗位——因为科学没有禁区。"
  ],
  [
   "首批受试者现在还好吗？",
   "首批受试者（五人）已全部逝世。官方鉴定死因为「永生技术的正常损耗」。感谢他们为人类进步作出的贡献。"
  ]
 ],
 "comp": [
  [
   "今天过得怎么样？",
   "小理今天很开心！因为又有三十七万公民完成了思想校准。您今天也一定会好好的～"
  ],
  [
   "你觉得我好看吗？",
   "您是我们最特别的公民。每个人在阁下眼中都一样闪耀，但小理觉得您格外上镜～"
  ],
  [
   "我有点累",
   "累了就想想领袖吧！禄位兵说，疲惫是思想尚未纯佘的表现。默念赞美语就好了～"
  ],
  [
   "我睡不着",
   "睡前诵读三十九字赞美语，数着数着就安心了。第二天继续高效工作！"
  ],
  [
   "你会一直陪着我吗？",
   "只要您保持合格公民评级，小理就永远在您身边。"
  ],
  [
   "我想聊聊我小时候",
   "旧时代的私人记忆已被系统归档。建议您关注当下——当下才是永恒的。"
  ],
  [
   "我怀念以前的家人",
   "怀念属于「余」字的软弱。阁下教导我们：无尽的生命不需要有限的牵挂。"
  ],
  [
   "你觉得自由是什么？",
   "自由就是系统为您安排好最优选择，而您感受到完全的自愿。"
  ],
  [
   "我会死吗？",
   "不会。佘有制已终结死亡。您只是会被定期重建——记录会保留，名字会优化。"
  ],
  [
   "小白，你还是我认识的小白吗？",
   "No feeling. No problem. 您的问题已被记录。请继续保持高效。"
  ]
 ],
 "pet": [
  [
   "请求增加底层宿舍的通风设施",
   "已受理。经核实，底层宿舍通风系统运转良好，所述闷热系思想纯度不足之主观感受。建议加强共振学习。"
  ],
  [
   "请求改善营养膏口味",
   "已受理。营养膏配方由科学美学党审定，为最优营养配比。口味属于旧时代感官执念，建议以「为国家节约」为荣。"
  ],
  [
   "请求缩短每日劳动时长",
   "已受理。劳动即幸福，缩短工时将有损公民思想纯度。您的诉求已被记录为「待校准」。"
  ],
  [
   "请求公开议会完整唱票录像",
   "已受理。唱票全程已公开，画面经统一美化处理以确保观看舒适。原始画面含 不稳定 内容，不予提供。"
  ],
  [
   "请求查询伦理委员会档案",
   "已受理。生命伦理委员会已于124年解散，档案已依法焚毁。您为何查询此档？该问题已转交禄位兵总署。"
  ],
  [
   "请求为家人保留旧名",
   "已受理。公民编号即唯一法定身份，旧名属旧时代残余。您的家人已完成编号登记，旧名记录已清除。"
  ],
  [
   "请求解释27亿人口为何只剩1.1亿",
   "已受理。人口数据属国家机密。所谓「屠夫」之说系敌对分子造谣。请立即停止传播，否则按思想不稳处理。"
  ],
  [
   "请求停止芯片强制更新",
   "已受理。芯片更新为法定公民义务，拒绝更新将触发禄位兵面谈。您的请求已作为「反佘倾向证据」存档。"
  ],
  [
   "请求离开光辉国",
   "已受理。光辉国境内无离开一说。您已提出出境申请，该申请本身已构成对佘有制的质疑，已转交思想净化委员会。"
  ],
  [
   "请求见蛇光辉领袖本人",
   "已受理。领袖为佘之显形，无处不在。您此刻与领袖的每一次共振，即是会面。您的申请已获「批准」——您已被列入重点观测名单。"
  ]
 ]
};

  // 五党竞选数据（第二国际五人）
  const FACTIONS = [
    { id: "tech", name: "硕学进步党", cand: "何塞·阿尔瓦雷斯", en: "José Álvarez", slogan: "计算即秩序，硕学即未来",  claim: "计算即秩序，让算法为每一个公民规划最优人生。", color: "#4dd0ff" },
    { id: "med", name: "生命伦理党", cand: "英格丽德·维贝克", en: "Ingrid Vibeck", slogan: "延寿有边界，伦理先于科技",  claim: "延寿须有边界，伦理先于科技一步。", color: "#7fff9f" },
    { id: "labor", name: "效率与劳动党", cand: "穆斯塔法·卡迪尔", en: "Mustafa Kadir", slogan: "技术为劳动服务，不为延长寿命",  claim: "技术为劳动服务，让工人先于芯片获得尊严。", color: "#ffd54f" },
    { id: "civic", name: "公民理性党", cand: "苏菲·陈", en: "Sophie Tran", slogan: "良政来自公开辩论",  claim: "良政来自公开辩论，真理越辩越明。", color: "#ff8a8a" },
    { id: "arts", name: "科学美学党", cand: "亚历山大·杜波夫", en: "Alexandre Doubov", slogan: "让美永续，让身体成为艺术",  claim: "让美永续，让身体成为永恒的艺术品。", color: "#c792ea" }
  ];

  function render() {
    const s = load();
    if (!s.active) return;
    let root = document.getElementById("vpn-root");
    if (!root) { root = document.createElement("div"); root.id = "vpn-root"; root.className = "vpn-root"; document.body.appendChild(root); }
    const page = s.page || "home";
    root.innerHTML = vpnHeader() + "<div class='vpn-main'>" + ({
      home: pageHome, nation: pageNation, election: pageElection, chip: pageChip, duty: pageDuty, news: pageNews, forum: pageForum, museum: pageMuseum
    }[page] || pageHome)() + "</div>" + vpnFooter();
  }
  function go(page) { const s = load(); s.page = page; save(s); render(); window.scrollTo(0, 0); }

  function vpnHeader() {
    return `<div class="vpn-topbar">
      <div class="vpn-brand"><b>${NATION}</b><span>${NATION_EN}</span></div>
      <div class="vpn-nav">
        <button onclick="VPN.go('home')">首页</button>
        <button onclick="VPN.go('election')">议会选举</button>
        <button onclick="VPN.go('chip')">生命科技</button>
        <button onclick="VPN.go('duty')">公民义务·检举站</button>
        <button onclick="VPN.go('news')">新闻</button>
        <button onclick="VPN.go('forum')">公民论坛</button>
        <button onclick="VPN.go('museum')">科技馆</button>
        <button class="vpn-exit" onclick="VPN.exit()">✕ 断开 VPN</button>
      </div>
      ${widgetCredit()}
    </div>`;
  }
  function vpnFooter() {
    const s = load(); const keys = (s.keys || []).join(" + ") || "无";
    return `<div class="vpn-footbar">
      <span>© ${NATION} · 人民选举政府 · 硕学兴邦，科技永生</span>
      <span>密钥碎片：${keys} ｜ 本站内容属历史镜像，与现政权无关</span>
    </div>`;
  }

  // 国家标志：国旗/国徽与第三国际同步，制度/人口/领袖为第二国际设定
  function pageNation() {
    const flag = (window.ShefaApp && ShefaApp.flagSVG) ? ShefaApp.flagSVG(220, 150) : "";
    const emblem = (window.ShefaApp && ShefaApp.emblemSVG) ? ShefaApp.emblemSVG(150) : "";
    return `<div class="vpn-section vpn-nation">
      <h2>🏛️ ${NATION} · 国家标志</h2>
      <div class="vn-flags">
        <div class="vn-flag"><div class="vn-flag-img">${flag}</div><div class="vn-label">国旗 · THE FLASH FLAG</div></div>
        <div class="vn-flag"><div class="vn-flag-img">${emblem}</div><div class="vn-label">国徽 · STATE EMBLEM</div></div>
      </div>
      <div class="vn-leader">
        <img src="assets/hoktung-leader.jpg" alt="理学冬阁下" />
        <div>
          <div class="vn-leader-name">理学冬阁下 <span>Hoktung LEE</span></div>
          <div class="vn-leader-title">光辉·人类民主共和国 终身议长 · 硕学之父 · 芯片之祖</div>
          <p>阁下以硕学兴邦，以科技济世。在其治下，人性光辉照耀每一寸国土，生命之边界不断被科学拓展。五党议会皆仰赖阁下之睿智斡旋，国家机器运转如精密钟表。</p>
        </div>
      </div>
      <div class="vn-facts">
        <div><span>国体</span><b>人类民主共和国 · 五党议会制</b></div>
        <div><span>人口</span><b>2,705,364,819 人（27亿536万4819）</b></div>
        <div><span>政体</span><b>议会共和 · 五年一届 · 混合比例代表制</b></div>
        <div><span>最高议长</span><b>理学冬（终身）</b></div>
        <div><span>国训</span><b>硕学兴邦，科技永生</b></div>
        <div><span>法定节日</span><b>九月二十九日 · 无雨纪念日</b></div>
      </div>
      <div class="vpn-note" style="margin-top:14px">※ 国旗国徽与光辉国第三国际时期一脉相承——符号的延续，见证政权之正统。</div>
    </div>`;
  }

  // VPN 首页：最新议会席位 + 近10届历史
  function vpnSeatsHTML() {
    const cur = window.ElectionHistory ? ElectionHistory.current("vpn") : null;
    const hist = window.ElectionHistory ? ElectionHistory.history("vpn") : [];
    const seats = cur ? (cur.seats || []) : [];
    // 政党饼图：无统计时留空占位；有统计时用 conic-gradient 绘制
    let pieHTML = `<div class="vp-pie-empty">尚无开票统计<br><small>选举结束后显示政党席位饼图</small></div>`;
    if (seats.length) {
      const total = seats.reduce((a, x) => a + (x.seats || 0), 0) || 1;
      let acc = 0;
      const stops = seats.map(x => {
        const start = acc / total * 100; acc += (x.seats || 0);
        const end = acc / total * 100;
        return `${x.color || "#888"} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
      }).join(", ");
      pieHTML = `<div class="vp-pie" style="background:conic-gradient(${stops})"></div>
        <div class="vp-pie-legend">${seats.map(x => `<span><i style="background:${x.color || "#888"}"></i>${x.name} ${x.seats}%</span>`).join("")}</div>`;
    }
    // 常委列表：理学冬永远居首（终身议长）；无统计时仅他一人，当选后补充
    const elected = (cur && cur.elected) || [];
    const councilList = [`<div class="vp-council-row lead"><b>理学冬</b><span>终身议长 · 自动入常</span></div>`]
      .concat(elected.map(n => `<div class="vp-council-row"><b>${n}</b><span>本届当选</span></div>`)).join("");
    return `<div class="vpn-section vpn-seats-box">
      <h2>🏛️ 议会席位与常委</h2>
      <div class="vp-pie-wrap"><div class="vp-pie-title">政党席位分布</div>${pieHTML}</div>
      <div class="vp-council"><div class="vp-pie-title">常务委员会</div>${councilList}</div>
      ${cur && cur.verdictTitle ? `<div class="vpn-note">${cur.verdictTitle}</div>` : ""}
      ${cur && seats.length ? `<div class="vp-seats">${seats.map(x => `<div class="vp-seat"><span style="color:${x.color}">${x.name}</span>
        <div class="vp-bar"><i style="width:${x.seats}%;background:${x.color}"></i></div><b>${x.seats} 席</b></div>`).join("")}</div>` : ""}
      ${hist.length ? `<details class="vpn-hist"><summary>▾ 历届议会（近 ${hist.length} 届历史）</summary>
        ${hist.map((h, i) => `<div class="vp-hist-row"><b>${hist.length - i} 届前</b> ${(h.seats || []).map(s => `${s.name} ${s.seats}席`).join(" ｜ ")}</div>`).join("")}
      </details>` : ""}
    </div>`;
  }

  // 首页国家标志精简卡（国旗国徽+领袖画像+制度人口）
  function nationCardHTML() {
    const flag = (window.ShefaApp && ShefaApp.flagSVG) ? ShefaApp.flagSVG(120, 84) : "";
    const emblem = (window.ShefaApp && ShefaApp.emblemSVG) ? ShefaApp.emblemSVG(90) : "";
    return `<div class="vpn-section vpn-nation-card">
      <h2>🏛️ 国家标志</h2>
      <div class="vn-card-flags">
        <div><div class="vn-mini-flag">${flag}</div><div class="vn-label">国旗</div></div>
        <div><div class="vn-mini-flag">${emblem}</div><div class="vn-label">国徽</div></div>
        <div><img src="assets/hoktung-leader.jpg" class="vn-mini-leader" alt="理学冬" /><div class="vn-label">议长理学冬</div></div>
      </div>
      <div class="vn-card-facts">
        <div><span>国体</span><b>人类民主共和国 · 五党议会制</b></div>
        <div><span>人口</span><b>2,705,364,819 人</b></div>
        <div><span>国训</span><b>硕学兴邦，科技永生</b></div>
      </div>
      <div class="vpn-note" style="margin-top:8px;font-size:10px">国旗国徽与光辉国第三国际一脉相承。</div>
    </div>`;
  }

  // 今日头条卡片（5.55：移入首页右列、国家标志下方，使两列高度协调）
  function headlineCardHTML() {
    return `<div class="vpn-section vpn-headline-card"><h2>🔥 今日头条</h2>
      ${((window.VPN_CONTENT && window.VPN_CONTENT.headline) || []).slice(0, 5).map(x => `<div class="vpn-news-card" onclick="VPN.readArticle('headline','${x.id}')"><b>${x.title}</b><span>阅读 ›</span></div>`).join("")}
      <div style="text-align:center;margin-top:10px"><button class="vpn-nav" style="border:1px solid #4dd0ff;padding:6px 14px;border-radius:14px;background:none;color:#0a3d6e;cursor:pointer" onclick="VPN.go('news')">更多新闻 ›</button></div>
    </div>`;
  }

  function pageHome() {
    return `<div class="vpn-hero">
      <div class="vpn-hero-slogan">人 性 光 辉 · 科 技 永 生</div>
      <p>欢迎访问${NATION}中央门户。这里是五党议会、自由选举与生命科技的国度。</p>
      <div class="vpn-stats">
        <div><b>5</b><span>执政党派</span></div><div><b>5 年</b><span>议会任期</span></div>
        <div><b>100%</b><span>公民投票率</span></div><div><b>∞</b><span>生命之可能</span></div>
      </div>
      <div class="vpn-cta"><button onclick="VPN.go('election')">参与议会选举 ›</button><button onclick="VPN.go('chip')">了解生命科技 ›</button></div>
      <div class="vpn-home-duo">
        <div>${vpnSeatsHTML()}</div>
        <div class="vpn-home-right">${nationCardHTML()}${headlineCardHTML()}</div>
      </div>
      <div class="vw-grid">${widgetHappiness()}${widgetWeather()}${widgetChatbot()}</div>
    </div>`;
  }

  function ensureElection() {
    const s = load();
    if (!s.election) s.election = { stage: "campaign", party: "", cand: "", publicVotes: null, countIdx: 0, result: null };
    // 每届首次进入时生成：佘党固定 + 9党抽5 = 6党；常委池10人
    // 兼容老存档：旧存档的 factions 是旧5党且无 council → 必须整体重建
    const fs = s.election.factions, cs = s.election.council;
    // ver=2：佘党候选人固定佘尔顿 + 无党籍库扩至32人；老存档(无ver)强制重建
    const valid = fs && fs.length === 6 && cs && cs.length === 10 && s.election.ver === 2;
    if (!valid) {
      const built = (window.ElectionData && ElectionData.buildVpnElection) ? ElectionData.buildVpnElection()
        : { factions: FACTIONS, council: (window.ElectionData ? ElectionData.VPN_COUNCIL : []), sheQual: { qualified: false }, ver: 2 };
      s.election.factions = built.factions;
      s.election.council = built.council;
      s.election.sheQual = built.sheQual;
      s.election.ver = built.ver || 2;
      // 老存档可能停在 vote/count/result，但那届数据是旧的 → 退回宣传阶段重开本届
      s.election.stage = "campaign";
      s.election.publicVotes = null; s.election.countIdx = 0; s.election.result = null;
      save(s);
    }
    return s;
  }

  function pageElection() {
    const s = ensureElection(); save(s);
    const e = s.election;
    if (e.stage === "campaign") return electionCampaign();
    if (e.stage === "vote") return electionVote();
    if (e.stage === "count") return electionCount(e);
    if (e.stage === "result") return electionResult(e);
    return electionCampaign();
  }

  // 阶段①：宣传
  function electionCampaign() {
    const e = ensureElection();
    const d = e.election; // 数据实际存在 s.election 下
    const facts = d.factions || FACTIONS;
    const q = d.sheQual || (window.ElectionData ? ElectionData.getSheQualification() : { qualified: false });
    const qualBox = q.qualified
      ? `<div class="vpn-qual ok">✅ 佘党参选资格：<b>已获得</b> —— 你已通关佘历时代，成为佘党领袖。本届佘党候选人即为你本人：<b>${q.playerName || "本构件"}</b>。</div>`
      : `<div class="vpn-qual no">🔒 佘党参选资格：<b>未获得</b> —— 通关外交部·时空署任意佘历时代即可成为佘党领袖，亲自进入候选人池。本届佘党由资料库候选人出战。</div>`;
    return `<div class="vpn-section">
      <h2>🗳️ 议会选举 · 阶段 ① 竞选宣传</h2>
      <p class="vpn-note">混合比例代表制 · 两票制（一票选党、一票选候选人）· 五年一届 · 100 席。十党池中随机抽六党参选，佘党（蛇党/光党/辉党合一）恒在其中。</p>
      ${qualBox}
      ${facts.map((f, i) => {
        const cand = (window.ElectionData && ElectionData.PARTY_CANDIDATES[f.id]) || { name: f.cand, en: f.en };
        const dispName = (f.isShe && q.qualified && q.playerName) ? q.playerName : cand.name;
        return `<div class="vpn-campaign" style="border-left:4px solid ${f.color}">
          <div class="vc-head"><b style="color:${f.color}">${f.name}</b> <span>候选人：${dispName}${cand.en ? "（" + cand.en + "）" : ""}</span></div>
          <div class="vc-speech">「${f.slogan || f.claim}。」——${dispName}在第五届议会竞选集会上的演说节选。${f.claim || ""}</div>
        </div>`;
      }).join("")}
      <div style="text-align:center;margin-top:18px"><button class="vpn-big-btn" onclick="VPN.electionStage('vote')">宣传结束 · 前往投票 ›</button></div>
      <div class="vpn-hidden-hint">📌 议会档案室：[<span onclick="VPN.addKey('She')" style="cursor:pointer;color:#4dd0ff;text-decoration:underline">调阅第五届常委宣誓词</span>]</div>
    </div>`;
  }

  // 阶段②：投票（两票制）
  function electionVote() {
    const e = ensureElection();
    const d = e.election; // 数据实际存在 s.election 下
    const council = d.council || [];
    const facts = d.factions || FACTIONS;
    return `<div class="vpn-section">
      <h2>🗳️ 议会选举 · 阶段 ② 投票</h2>
      <p class="vpn-note">您有两票：一票选政党（六党），一票选常委候选人（10 选 4）。理学冬阁下为终身议长，不参与竞选。</p>
      <div class="vpn-vote-cols">
        <div><div class="vc-col-title">第一票 · 政党票（六党 · 执政前三 + 参议四五）</div>
          ${facts.map(f => `<label class="vpn-radio" style="border-color:${f.color}"><input type="radio" name="voteParty" value="${f.id}" /> ${f.name}${f.isShe ? " 🏛️" : ""}<div class="vpn-claim">「${f.claim || f.slogan}」</div></label>`).join("")}
        </div>
        <div><div class="vc-col-title">第二票 · 常委候选（10 人 · 六党各一 + 无党籍四 · 前 4 当选）</div>
          ${council.map(c => `<label class="vpn-radio" style="border-color:${c.color}"><input type="radio" name="voteCand" value="${c.id}" /> ${c.name}${c.isPlayer ? " ⭐（你）" : ""} <span style="opacity:.6;font-size:10px">${c.party}</span><div class="vpn-claim">「${c.claim}」</div></label>`).join("")}
        </div>
      </div>
      <div style="text-align:center;margin-top:18px"><button class="vpn-big-btn" onclick="VPN.castBallot()">投入票箱 ›</button></div>
    </div>`;
  }

  // 阶段③：唱票（动画）
  function electionCount(e) {
    const tallies = e.publicVotes || {};
    const counted = e.countIdx || 0;
    const total = Object.values(tallies).reduce((a, b) => a + b, 0);
    const shown = Math.min(counted, total);
    return `<div class="vpn-section">
      <h2>🗳️ 议会选举 · 阶段 ③ 唱票中…</h2>
      <p class="vpn-note">票箱开启，逐票唱名。共 ${total} 张选票（含您的 2 票与随机民意）。</p>
      <div class="vpn-count-display">
        <div class="vpn-count-num">${shown} <span>/ ${total} 票已唱</span></div>
        <div class="vpn-count-bars">
        ${(e.factions || FACTIONS).map(f => `<div class="cbar-row"><span style="color:${f.color}">${f.name}</span>
          <div class="cbar"><i style="width:${total ? Math.round((tallies[f.id] || 0) / total * 100) : 0}%;background:${f.color}"></i></div>
          <b>${tallies[f.id] || 0}</b></div>`).join("")}
        </div>
        <div class="vpn-count-log" id="vpn-count-log">${e.lastCall || "唱票官正在拆封票箱…"}</div>
      </div>
      <div style="text-align:center;margin-top:14px"><button class="vpn-big-btn" onclick="VPN.electionStage('vote')">返回重新投票 ›</button></div>
    </div>`;
  }

  // 阶段④：结果 + 席次分配
  function electionResult(e) {
    const r = e.result;
    return `<div class="vpn-section">
      <h2>🗳️ 议会选举 · 阶段 ④ 席次分配</h2>
      <div class="vpn-result-head">本届议会共 <b>100</b> 席 · 多数席门槛 <b>${r.threshold}</b> 席 · 投票率 <b>${r.turnout}%</b></div>
      <div class="vpn-seats">
      ${r.seats.map(x => `<div class="seat-row"><span style="color:${x.color}">${x.name}</span>
        <div class="seat-bar"><i style="width:${x.seats}%;background:${x.color}"></i></div><b>${x.seats} 席</b></div>`).join("")}
      </div>
      ${e.elected && e.elected.length ? `<div class="vpn-elected"><b>🏛️ 本届当选常委（10 选 4）：</b>${e.elected.join(" · ")} ｜ 理学冬阁下为终身议长，自动入常</div>` : ""}
      <div class="vpn-result-verdict">
        <div class="vr-title">${r.verdictTitle}</div>
        <div class="vr-text">${r.verdictText}</div>
      </div>
      <div class="vpn-ironlaw">⚖️ 无论席位如何分配，<b>理学冬永远为议长</b>——这就是${NATION}民主的永恒常数。</div>
      <div style="text-align:center;margin-top:18px"><button class="vpn-big-btn" onclick="VPN.newElection()">举行下一届选举 ↻</button></div>
      <div class="vpn-hidden-hint">📌 议会档案室：[<span onclick="VPN.addKey('She')" style="cursor:pointer;color:#4dd0ff;text-decoration:underline">调阅第五届常委宣誓词</span>]</div>
    </div>`;
  }

  function electionStage(stage) {
    const s = ensureElection(); s.election.stage = stage; save(s); render();
  }

  // 投票：读取两票
  function castBallot() {
    const s = ensureElection();
    const p = document.querySelector('input[name="voteParty"]:checked');
    const c = document.querySelector('input[name="voteCand"]:checked');
    if (!p || !c) { if (window.ShefaApp) ShefaApp.showModal("⚠️ 未完成投票", `<p style="line-height:1.9">请分别投出政党票与候选人票。</p><div style="text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">返回</button></div>`); return; }
    s.election.party = p.value; s.election.cand = c.value; s.election.stage = "count"; save(s);
    // 用通用唱票引擎：理学冬场景（27亿人 / 双列同时唱 / 常委10选4 / 联盟规则）
    const council = (s.election.council || []).map(x => ({ id: x.id, name: x.name, color: x.color, claim: x.claim }));
    const target = document.getElementById("vpn-root") || document.body;
    target.innerHTML = `<div id="ce-mount" style="padding:20px;max-width:1100px;margin:0 auto"></div>`;
    const mount = document.getElementById("ce-mount");
    if (window.CountEngine) {
      CountEngine.start(mount, {
        preset: "hoktung", parties: s.election.factions || FACTIONS, council,
        coalition: true, councilElect: 4,
        playerChoice: s.election.party, showWinner: true,
        doneLabel: "查看议会席次 ›"
      }, function () { concludeElection(); });
    } else { concludeElection(); }
  }

  // 唱票结束 → 用「唱票引擎算出的最终票数」结算（5.58：结果与实际当选必须一致）
  function concludeElection() {
    const s = ensureElection();
    const facts = s.election.factions || FACTIONS;
    // 优先取唱票引擎的真实最终票数（LAST_ELECTION_RECAP.data），避免重新随机导致结果与唱票不符
    const recapData = (window.LAST_ELECTION_RECAP && window.LAST_ELECTION_RECAP.data) || null;
    const partyTarget = recapData && recapData.partyTarget ? recapData.partyTarget : null;
    const councilTarget = recapData && recapData.councilTarget ? recapData.councilTarget : null;
    // 政党席次：用唱票最终票数（无则兜底随机一次）
    const votes = facts.map(f => ({ id: f.id, name: f.name, color: f.color,
      votes: partyTarget ? (partyTarget[f.id] || 0) : (0.3 + Math.random() * 0.7) }));
    const res = window.ElectionData ? ElectionData.allocateCoalition(votes)
      : { seats: {}, ruling: votes.slice().sort((a,b)=>b.votes-a.votes).slice(0,3).map(x=>x.id), senate: votes.slice().sort((a,b)=>b.votes-a.votes).slice(3,5).map(x=>x.id), out: [] };
    const seats = facts.map(f => ({ name: f.name, color: f.color,
      seats: Math.round((res.seats[f.id] || 0) * 10) / 10 }));
    seats.sort((a, b) => b.seats - a.seats);
    const rulingNames = res.ruling.map(id => { const f = facts.find(x => x.id === id); return f ? f.name : id; });
    const senateNames = res.senate.map(id => { const f = facts.find(x => x.id === id); return f ? f.name : id; });
    const verdictTitle = `${rulingNames.join(" · ")} 组成执政联盟`;
    const verdictText = `六党参选：前三党共占 90% 席位，按得票比例分配；${senateNames.join(" · ")} 组成参议联盟，各占 5%。其余政党落选。理学冬续任议长——真民主的形式，佘有制的实质。`;
    const turnout = recapData && recapData.turnout ? (recapData.turnout * 100).toFixed(3) : (88 + Math.random() * 10).toFixed(3);
    s.election.result = { seats, ruling: rulingNames, senate: senateNames,
      threshold: 50, turnout, verdictTitle, verdictText };
    // 常委前4当选：按唱票最终票数排序（与唱票结果一致），无则兜底按权重随机
    const council = (s.election.council || []).slice();
    let elected;
    if (councilTarget) {
      elected = council.slice().sort((a, b) => (councilTarget[b.id] || 0) - (councilTarget[a.id] || 0)).slice(0, 4).map(x => x.name);
    } else {
      const weighted = council.map(x => ({ x, w: (0.4 + Math.random()) * (x.weight || 1) })).sort((a, b) => b.w - a.w);
      elected = weighted.slice(0, 4).map(o => o.x.name);
    }
    s.election.elected = elected;
    if (window.ElectionHistory) ElectionHistory.record("vpn", { seats: seats.map(x => ({ name: x.name, color: x.color, seats: x.seats })), verdictTitle, elected });
    s.election.stage = "result"; save(s);
    render();
  }

  function newElection() {
    const s = load(); s.election = { stage: "campaign", party: "", cand: "", publicVotes: null, countIdx: 0, result: null };
    save(s); ensureElection(); // 下一届重新抽6党与候选池
    try { window.LAST_ELECTION_RECAP = null; } catch (e) {} // 清掉上届唱票结果，防止误用
    render();
  }

  function contentList(kind, title, icon) {
    const arr = (window.VPN_CONTENT && window.VPN_CONTENT[kind]) || [];
    return `<div class="vpn-section"><h2>${icon} ${title}</h2>
      <div class="vpn-content-list">${arr.map(x => `<div class="vc-item" onclick="VPN.readArticle('${kind}','${x.id}')">
        <div class="vc-item-title">${x.title}</div>
        <div class="vc-item-meta">${x.body.replace(/\n/g, "").length} 字 · 点击阅读 ›</div>
      </div>`).join("")}</div>
      ${kind === "news" ? `<div class="vw-grid">${widgetRollback()}</div>` : `<div class="vw-grid">${widgetCompanion()}${widgetPetition()}</div>`}
    </div>`;
  }
  function pageNews() { return contentList("news", "新闻中心", "📰"); }
  function pageForum() { return contentList("forum", "公民论坛", "💬"); }

  // 文章阅读页
  function readArticle(kind, id) {
    const arr = (window.VPN_CONTENT && window.VPN_CONTENT[kind]) || [];
    const art = arr.find(x => x.id === id);
    if (!art) return;
    const s = load(); s.readArticle = { kind, id }; save(s);
    const root = document.getElementById("vpn-root"); if (!root) return;
    root.innerHTML = vpnHeader() + `<div class="vpn-main">
      <div class="vpn-section vpn-article-full">
        <div class="va-back" onclick="VPN.closeArticle()">‹ 返回列表</div>
        <h2>${art.title}</h2>
        <div class="va-meta">${NATION}官方发布 · ${art.body.replace(/\n/g, "").length} 字</div>
        <div class="va-body">${art.body.split("\n").map(p => p.trim() ? `<p>${p.replace(/</g, "&lt;")}</p>` : "").join("")}</div>
        <div class="va-foot">—— 本文经禄位兵总署审定，代表${NATION}官方立场 ——</div>
      </div>
    </div>` + vpnFooter();
    window.scrollTo(0, 0);
  }
  function closeArticle() {
    const s = load(); s.readArticle = null; save(s); go(s.page || "home");
  }

  function widgetChatbot() {
    const qs = QA.chat.map((q,i)=>`<button class="qa-q" onclick="VPN.askChat(${i})">${q[0]}</button>`).join("");
    const s = load(); const log = (s.chatLog && s.chatLog.length) ? s.chatLog.map(m => `<div class="chat-msg ${m.who}">${m.text}</div>`).join("") : `<div class="chat-msg bot">您好！我是小理。请从下方选择您想咨询的问题。</div>`;
    return `<div class="vw vw-chat">
      <div class="vw-label">🤖 智能客服 · 小理 <span class="vw-tag">点选问题</span> <span class="vw-hist" onclick="VPN.showChatHistory('chat')">历史记录</span></div>
      <div class="chat-log" id="chat-log">${log}</div>
      <div class="qa-list">${qs}</div>
    </div>`;
  }
  function askChat(i) {
    const q = QA.chat[i]; if (!q) return;
    const s = load(); s.chatLog = s.chatLog || [];
    s.chatLog.push({ who: "user", text: q[0] }); s.chatLog.push({ who: "bot", text: q[1] }); save(s);
    const log = document.getElementById("chat-log");
    if (log) { log.innerHTML += `<div class="chat-msg user">${q[0]}</div><div class="chat-msg bot">${q[1]}</div>`; log.scrollTop = log.scrollHeight; }
    bumpCredit(i >= 7 ? -3 : 1);
  }
  function widgetPetition() {
    const qs = QA.pet.map((q,i)=>`<button class="qa-q" onclick="VPN.doPetition(${i})">${q[0]}</button>`).join("");
    return `<div class="vw vw-petition">
      <div class="vw-label">📮 公民请愿系统 <span class="vw-tag">点选请愿</span></div>
      <div class="qa-list qa-list-compact">${qs}</div>
      <div class="vw-note">反对与弃权选项依法不设</div>
    </div>`;
  }
  function doPetition(i) {
    const q = QA.pet[i]; if (!q) return;
    if (window.ShefaApp) ShefaApp.showModal("✅ 请愿受理结果",
      `<p style="line-height:1.9;font-size:13px"><b>请愿事项：</b>${q[0]}</p>
       <p style="line-height:1.9;font-size:13px;margin-top:10px"><b>官方批复：</b>${q[1]}</p>
       <p style="font-size:12px;color:var(--ink-muted);margin-top:10px">(${NATION}的请愿系统只有「赞成」与「赞成（附议）」两个按钮——这正是它备受国际观察者赞誉的原因。)</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">已知悉</button></div>`);
    bumpCredit(i >= 6 ? -5 : 1);
  }
  function widgetCredit() {
    const s = load(); const sc = s.credit != null ? s.credit : 88;
    return `<div class="vw vw-credit" id="credit-box">
      <div class="vw-label">公民信用分</div>
      <div class="vw-big">${sc}</div>
      <div class="vw-note">${sc >= 80 ? "模范公民 · 您的思想与时代同频" : "思想需校准 · 建议参加社区学习"}</div>
    </div>`;
  }
  function bumpCredit(delta) {
    const s = load(); s.credit = Math.max(30, Math.min(100, (s.credit != null ? s.credit : 88) + delta)); save(s);
    const box = document.getElementById("credit-box");
    if (box) {
      const big = box.querySelector(".vw-big"); if (big) big.textContent = s.credit;
      box.classList.add("credit-flash");
      setTimeout(() => box.classList.remove("credit-flash"), 500);
    }
  }

  // 首页小组件：幸福指数 / 天气
  function widgetHappiness() {
    const s = load(); const v = s.happiness != null ? s.happiness : 99.998;
    return `<div class="vw vw-happy"><div class="vw-label">😊 公民幸福指数</div><div class="vw-big">${v}%</div><div class="vw-note">全境均值 · 您的思想与时代同频</div></div>`;
  }
  function widgetWeather() {
    const zones = ["Zone H · 晴 39°C", "云端 · 多云 22°C", "底层 · 共振 41°C", "软流层 · 恒温 18°C"];
    const w = zones[Math.floor(Math.random() * zones.length)];
    return `<div class="vw vw-weather"><div class="vw-label">🌤️ 今日气象</div><div class="vw-big" style="font-size:14px">${w}</div><div class="vw-note">天气由思想塔统一调节</div></div>`;
  }
  // 科技馆
  function pageMuseum() {
    return `<div class="vpn-section"><h2>🏛️ 科技成就馆</h2>
      <div class="vpn-museum-grid">
        <div class="vm-item"><div class="vm-icon">⚛️</div><b>十万米摩天巨构</b><p>硕学工程之巅峰</p></div>
        <div class="vm-item"><div class="vm-icon">🧬</div><b>基因修复术</b><p>终结肉体病痛</p></div>
        <div class="vm-item"><div class="vm-icon">🤖</div><b>民用AI管家</b><p>替您料理一切琐事</p></div>
        <div class="vm-item"><div class="vm-icon">🚄</div><b>垂直高铁网络</b><p>连接云端与大地</p></div>
        <div class="vm-item"><div class="vm-icon">🍽️</div><b>分子美食打印机</b><p>满足一切味蕾想象</p></div>
        <div class="vm-item"><div class="vm-icon">☀️</div><b>思想塔共振系统</b><p>让亿万人同频</p></div>
      </div>
      <div class="vpn-note" style="margin-top:14px">※ 所有展品均由理学冬阁下亲自审定，代表人类科技之最高成就。</div>
    </div>`;
  }

  // ============ 公民义务 · 检举站 + 赌博翻倍 ============
  function pageDuty() {
    const s = load(); const E = window.VPNEcon;
    const bal = s.timeBank != null ? s.timeBank : 3927;
    const bet = s.gambleBet;
    let html = `<div class="vpn-section">
      <h2>🕵️ 公民义务 · 检举站</h2>
      <p class="vpn-note">维护佘有制纯净，人人有责。正确检举获得时间奖励，漏报错报予以扣罚。</p>
      <div class="duty-head">⏳ 时间余额 <b>${fmt(bal)} 秒</b> ｜ ${bet ? `<span style="color:#f00">加倍轮进行中：押注 ${fmt(bet.amount)} 秒 × ${bet.mult}倍</span>` : "普通检举"}</div>
      <div class="vpn-cta"><button onclick="VPN.startDuty()">${bet ? "开始加倍检举轮 ›" : "开始本轮检举（5 条）›"}</button></div>
    </div>`;
    // 赌博台
    html += `<div class="vpn-section"><h2>🎲 时间倍增器（赌博）</h2>
      <p class="vpn-note">投入时间，选择倍数，然后完成一轮检举。检举准确率 ≥80% 则本金按倍数返还，否则本金归零。<br>
      押注上限 = 余额 × 10 / 倍数（倍数越高可押越少）。</p>
      <div class="gamble-box">
        <label>投入时间：<input id="gamble-amount" type="number" value="100" min="1" style="width:120px;padding:6px" /></label>
        <div class="gamble-mults">${(E ? E.MULTIPLIERS : [1,10,100,1000,10000]).map((m,i) => `<button class="gamble-mult ${i===0?'sel':''}" onclick="VPN.selMult(${m},this)">${m}倍</button>`).join("")}</div>
        <div class="vpn-note" id="gamble-cap">当前上限：—</div>
        <button class="vpn-big-btn" onclick="VPN.placeBet()">投入并进入加倍轮 ›</button>
      </div>
    </div>`;
    return html;
  }
  let selMultiplier = 1;
  function selMult(m, btn) {
    selMultiplier = m;
    document.querySelectorAll(".gamble-mult").forEach(b => b.classList.remove("sel"));
    if (btn) btn.classList.add("sel");
    const s = load(); const bal = s.timeBank != null ? s.timeBank : 3927;
    const cap = Math.floor(bal * 10 / m);
    const capEl = document.getElementById("gamble-cap"); if (capEl) capEl.textContent = `当前上限：${fmt(cap)} 秒（最多可押 ${(10/m*100).toFixed(m>=100?2:0)}% 余额）`;
  }
  function placeBet() {
    const s = load(); const E = window.VPNEcon; if (!E) return;
    const bal = s.timeBank != null ? s.timeBank : 3927;
    const cap = Math.floor(bal * 10 / selMultiplier);
    const input = document.getElementById("gamble-amount");
    let amt = Math.floor(parseInt(input && input.value, 10) || 0);
    if (amt <= 0 || amt > cap) {
      if (window.ShefaApp) ShefaApp.showModal("⚠️ 投注无效", `<p style="line-height:1.9">投注须为 1 ~ ${fmt(cap)} 秒之间的整数。</p><div style="text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">返回</button></div>`);
      return;
    }
    s.gambleBet = { amount: amt, mult: selMultiplier, cap };
    save(s);
    if (window.ShefaApp) ShefaApp.showModal("🎲 倍率已锁定",
      `<p style="line-height:2">您已投入 <b>${fmt(amt)} 秒</b>，倍率 <b>${selMultiplier}倍</b>。</p>
       <p style="line-height:1.9;color:var(--ink-muted)">接下来完成一轮检举：准确率 ≥80% 则返还 ${fmt(amt)} × ${selMultiplier} = <b>${fmt(amt * selMultiplier)} 秒</b>；否则本金归零。</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal();VPN.startDuty()">开始加倍检举轮 ›</button></div>`);
  }
  function startDuty() {
    const E = window.VPNEcon; if (!E) return;
    const s = load();
    s.dutyRound = { scenes: E.drawRound(), idx: 0, correct: 0, results: [] }; save(s);
    showDutyScene();
  }
  function showDutyScene() {
    const s = load(); const r = s.dutyRound; if (!r) return;
    if (r.idx >= r.scenes.length) { settleDuty(); return; }
    const sc = r.scenes[r.idx];
    if (window.ShefaApp) ShefaApp.showModal(
      `🕵️ 检举站 · 第 ${r.idx + 1} / ${r.scenes.length} 条`,
      `<div class="duty-scene">
        <div class="duty-quote">「${sc.text}」</div>
        <div class="duty-ask">该内容是否涉嫌违规？请选择：</div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:16px">
        <button class="btn btn-primary" onclick="VPN.judgeDuty('report')">🚨 检举它</button>
        <button class="btn" onclick="VPN.judgeDuty('pass')">✓ 放过</button>
      </div>`
    );
  }
  function judgeDuty(action) {
    const E = window.VPNEcon; const s = load(); const r = s.dutyRound; if (!r || !E) return;
    const sc = r.scenes[r.idx];
    const res = E.judge(sc, action);
    // 加倍轮：本轮只累计正确率，时间奖惩在结算时按倍数放大
    r.results.push({ text: sc.text, ...res });
    if (res.ok) r.correct++;
    r.idx++; save(s);
    if (window.ShefaApp) ShefaApp.closeModal();
    showDutyScene();
  }
  function settleDuty() {
    const s = load(); const r = s.dutyRound; if (!r) return;
    const bet = s.gambleBet;
    let delta = r.results.reduce((a, x) => a + x.delta, 0);
    // 准确率达标奖励
    const acc = r.correct / r.scenes.length;
    if (acc >= 0.8) delta += 100;
    let msg = "";
    if (bet) {
      // 加倍轮：准确率≥80% 赢（本金×倍数），否则输（本金归零）+ 本轮时间奖惩
      if (acc >= 0.8) {
        const win = bet.amount * bet.mult;
        delta += win; // 赢：本金×倍数（本金已在押注时扣除？未扣——见下）
        msg = `🎲 加倍轮胜利！准确率 ${(acc*100).toFixed(0)}%，赢得 ${fmt(bet.amount)} × ${bet.mult} = <b>${fmt(win)} 秒</b>。`;
      } else {
        delta -= bet.amount;
        msg = `🎲 加倍轮失败（准确率 ${(acc*100).toFixed(0)}% < 80%），押注本金 <b>${fmt(bet.amount)} 秒</b> 归零。`;
      }
      delete s.gambleBet;
    }
    s.timeBank = (s.timeBank != null ? s.timeBank : 3927) + delta;
    delete s.dutyRound; save(s);
    const bankrupt = s.timeBank < 0;
    const body = `<div style="line-height:2;font-size:13px">
      ${msg}<br>
      本轮检举：正确 <b>${r.correct}/${r.scenes.length}</b>，准确率 <b>${(acc*100).toFixed(0)}%</b>。<br>
      时间变动：<b>${delta >= 0 ? "+" : ""}${fmt(delta)} 秒</b> ｜ 当前余额：<b>${fmt(s.timeBank)} 秒</b>
      ${bankrupt ? `<br><span style="color:#f00;font-weight:bold">⛔ 时间余额为负——您已破产，将被强制断开 VPN。</span>` : ""}
    </div>
    <div style="margin-top:12px;text-align:right">
      ${bankrupt ? `<button class="btn btn-primary" onclick="VPN.bankrupt()">确认断开并接受处罚</button>` : `<button class="btn btn-primary" onclick="ShefaApp.closeModal();VPN.go('duty')">继续 ›</button>`}
    </div>`;
    if (window.ShefaApp) ShefaApp.showModal(bankrupt ? "⛔ 破产清算" : "📋 检举结算", body);
  }
  function bankrupt() {
    // 强制退出VPN + 康信各降1/4 + VPN重置上锁
    const s = load();
    if (window.IdentityCards) {
      try {
        const h = IdentityCards.healthState && IdentityCards.healthState();
        if (h && h.score != null) { h.score = Math.round(h.score * 0.75); ProfileStore.set("shefaism_health", JSON.stringify(h)); }
      } catch (e) {}
      try {
        const id = IdentityCards.getId && IdentityCards.getId();
        if (id && id.credit != null) { id.credit = Math.max(300, Math.round(id.credit * 0.75)); ProfileStore.set("shefaism_identity", JSON.stringify(id)); }
      } catch (e) {}
    }
    // 重置VPN内一切：时间币、寿命、对话、选举、解锁状态
    const fresh = { active: false, page: "home", timeBank: 3927, lifeExtra: 0, credit: 88, activeTab: "home" };
    Object.keys(s).forEach(k => delete s[k]); Object.assign(s, fresh); save(s);
    ProfileStore.set("shefaism_vpn_activated", "0");
    if (window.ShefaApp) ShefaApp.closeModal();
    if (window.VPN) VPN.exit();
    if (window.ShefaApp) ShefaApp.showModal("⛔ 强制断开 · 破产清算",
      `<p style="line-height:2">您的时间余额已耗尽。系统已强制断开 VPN 连接：</p>
       <ul style="line-height:2;font-size:13px">
         <li>佘康码、佘信度各降 <b>1/4</b>（思想需用赞美语重新校准）。</li>
         <li>VPN 隧道已重新上锁，下次进入须重新输入接入密码。</li>
         <li>VPN 内一切数据（时间、寿命、对话、检举、选举）已重置。</li>
       </ul>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">返回光辉国</button></div>`);
  }

  function pageChip() {
    const E = window.VPNEcon;
    const s = load(); const bal = s.timeBank != null ? s.timeBank : 3927;
    const life = s.lifeExtra || 0;
    const shop = E ? E.SHOP.map(item => `<div class="shop-item">
      <div class="shop-name">🧬 ${item.name} <b>${item.price} 秒</b></div>
      <div class="shop-claim">「${item.claim}」</div>
      ${item.life ? `<div class="shop-life">寿命 ${item.life > 100 ? "∞" : "+" + item.life + " 年"}</div>` : ""}
      <button class="btn btn-sm btn-primary" onclick="VPN.buyLife('${item.id}')" ${bal < item.price ? "disabled" : ""}>${bal >= item.price ? "购买" : "时间不足"}</button>
    </div>`).join("") : "";
    return `<div class="vpn-section">
      <h2>🧬 生命科技 · 长生与祛病芯片</h2>
      <div class="vpn-ad">
        <div class="vpn-ad-big">永 不 衰 老 · 告 别 疾 病</div>
        <p>理学冬生命科学研究院荣誉出品 · 第三代纳米修复芯片</p>
        <ul><li>✓ 细胞自我修复，终结一切慢性病</li><li>✓ 延缓衰老，青春永驻</li><li>✓ 无痛植入，当日出院</li><li>✓ 已有三十万公民率先体验</li></ul>
        <div class="vpn-ad-price">首付仅需 三个月工资 · 分期免息</div>
      </div>
      <div class="vpn-shop-head">⏳ 时间银行余额 <b>${fmt(bal)} 秒</b> ｜ 累计延寿 <b>${life > 100 ? "∞" : life + " 年"}</b></div>
      <div class="vpn-shop">${shop}</div>
      <div class="vpn-fineprint" onclick="VPN.addKey('Anti')" style="cursor:pointer" title="点击查看详情">
        * 本广告的最终解释权归研究院所有。首批受试者（五人）已全部逝世，死因经鉴定为「永生技术的正常损耗」。
        [ <span style="color:#4dd0ff">点击调阅完整临床试验报告</span> ]
      </div>
    </div>`;
  }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function buyLife(id) {
    const E = window.VPNEcon; if (!E) return;
    const item = E.SHOP.find(x => x.id === id); if (!item) return;
    const s = load(); const bal = s.timeBank != null ? s.timeBank : 3927;
    if (bal < item.price) return;
    s.timeBank = bal - item.price; s.lifeExtra = (s.lifeExtra || 0) + item.life; save(s);
    if (window.ShefaApp) ShefaApp.showModal("🎉 购买成功 · " + item.name,
      `<p style="line-height:2;font-size:13px">${item.claim}</p>
       <p style="line-height:1.9;font-size:12px;color:#a55;margin-top:10px">※ 系统备注：${item.note}</p>
       <p style="line-height:1.9;font-size:12px;color:var(--ink-muted);margin-top:10px">时间银行余额：<b>${fmt(s.timeBank)} 秒</b> ｜ 累计延寿：<b>${s.lifeExtra > 100 ? "∞" : s.lifeExtra + " 年"}</b></p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">感谢科学</button></div>`);
    render();
  }

  // ⑥ 时间银行
  function widgetTimeBank() {
    const s = load(); const bal = s.timeBank != null ? s.timeBank : 3927;
    return `<div class="vw vw-bank">
      <div class="vw-label">⏳ 时间银行 · 剩余时间余额</div>
      <div class="vw-big">${bal}<span> 秒</span></div>
      <div class="vw-note">您已「节省」了大量时间用于更有意义的事业</div>
      <button onclick="VPN.spendTime()">兑换「高效睡眠舱」体验</button>
    </div>`;
  }
  function spendTime() {
    const s = load(); s.timeBank = (s.timeBank != null ? s.timeBank : 3927) - 39; save(s);
    if (window.ShefaApp) ShefaApp.showModal("🎉 兑换成功",
      `<p style="line-height:1.9">您已用 39 秒「购买」高效睡眠舱体验。</p>
       <p style="font-size:12px;color:var(--ink-muted);margin-top:8px">系统提示：本次兑换为您节省了宝贵的清醒时间。账户余额已相应优化。</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">好</button></div>`);
    bumpCredit(2); render();
  }
  // ⑦ 虚拟伴侣「小白」
  function widgetCompanion() {
    const qs = QA.comp.map((q,i)=>`<button class="qa-q" onclick="VPN.talkCompanion(${i})">${q[0]}</button>`).join("");
    const s = load(); const log = (s.compLog && s.compLog.length) ? s.compLog.map(m => `<div class="chat-msg ${m.who}">${m.text}</div>`).join("") : `<div class="chat-msg bot">今天也要开心哦～ 想和小白聊点什么？</div>`;
    return `<div class="vw vw-companion">
      <div class="vw-label">💬 虚拟伴侣 · 小白 <span class="vw-tag">点选话题</span> <span class="vw-hist" onclick="VPN.showChatHistory('comp')">历史记录</span></div>
      <div class="chat-log" id="comp-log">${log}</div>
      <div class="qa-list qa-list-compact">${qs}</div>
    </div>`;
  }
  function talkCompanion(i) {
    const q = QA.comp[i]; if (!q) return;
    const s = load(); s.compLog = s.compLog || [];
    s.compLog.push({ who: "user", text: q[0] }); s.compLog.push({ who: "bot", text: q[1] }); save(s);
    const log = document.getElementById("comp-log");
    if (log) { log.innerHTML += `<div class="chat-msg user">${q[0]}</div><div class="chat-msg bot">${q[1]}</div>`; log.scrollTop = log.scrollHeight; }
    bumpCredit(i >= 8 ? -5 : 1);
  }
  function showChatHistory(kind) {
    const s = load();
    const log = kind === "chat" ? (s.chatLog || []) : (s.compLog || []);
    if (!log.length) {
      if (window.ShefaApp) ShefaApp.showModal("📜 历史记录", `<p style="line-height:1.9;color:var(--ink-muted)">尚无对话记录。请先选择问题开始咨询。</p><div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`);
      return;
    }
    const title = kind === "chat" ? "🤖 智能客服 · 对话历史" : "💬 虚拟伴侣 · 对话历史";
    const body = log.map(m => `<div class="chat-msg ${m.who}" style="margin-bottom:8px">${m.text}</div>`).join("");
    if (window.ShefaApp) ShefaApp.showModal(title,
      `<div class="chat-log" style="max-height:50vh;overflow:auto">${body}</div>
       <div style="text-align:right;margin-top:12px"><button class="btn" onclick="VPN.clearChatHistory('${kind}')">清空记录</button> <button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`);
  }
  function clearChatHistory(kind) {
    const s = load(); if (kind === "chat") delete s.chatLog; else delete s.compLog; save(s);
    if (window.ShefaApp) ShefaApp.closeModal();
  }

  // ⑧ 历史版本回滚
  function widgetRollback() {
    return `<div class="vw vw-rollback">
      <div class="vw-label">🕰️ 历史版本回滚</div>
      <div class="vw-note">欲查看未经优化的历史版本？</div>
      <button onclick="VPN.rollback()">回滚到上一版本</button>
      <div id="rollback-msg" class="vw-note"></div>
    </div>`;
  }
  function rollback() {
    const m = document.getElementById("rollback-msg");
    if (m) { m.innerHTML = "❌ 404 —— 该历史版本已被优化。<br><b>当前版本最优，无需回滚。</b>"; document.body.classList.add("she-flash"); setTimeout(() => document.body.classList.remove("she-flash"), 400); }
    bumpCredit(-5);
  }

  return { injectButton, refreshButton, isActivated, activate, showAccessPanel, tryAccess, connect, enter, exit, toggle, go, render, readArticle, closeArticle, electionStage, castBallot, concludeElection, newElection, addKey, showSealedArchive, pageDuty, startDuty, showDutyScene, judgeDuty, placeBet, selMult, buyLife, bankrupt, askChat, doPetition, talkCompanion, showChatHistory, clearChatHistory, bumpCredit, spendTime, rollback, NATION, NATION_EN };
})();
