// ============================================================================
// Shefaism 5.36 · 成就系统（150成就，自动点亮，按身份命名空间隔离）
// ============================================================================
window.Achievements = (function () {
  "use strict";
  const KEY = "shefaism_achievements";
  const LIST = [{"cat": "身份", "name": "初次登记", "icon": "reg", "desc": "完成构件身份登记", "cond": "reg"}, {"cat": "身份", "name": "护照签发", "icon": "passport", "desc": "获得第一本构件护照", "cond": "passport"}, {"cat": "身份", "name": "测评完成", "icon": "civics", "desc": "完成思想纯度前置测评", "cond": "civics"}, {"cat": "身份", "name": "头像选定", "icon": "avatar", "desc": "选定法定头像", "cond": "avatar"}, {"cat": "身份", "name": "双历法通", "icon": "calendar", "desc": "同时使用过人历与泛佘历", "cond": "calendar"}, {"cat": "身份", "name": "访客转正", "icon": "guest", "desc": "从访客转为正式构件", "cond": "guest"}, {"cat": "身份", "name": "第二构件", "icon": "reg2", "desc": "登记第二个构件身份", "cond": "reg2"}, {"cat": "身份", "name": "第五构件", "icon": "reg5", "desc": "登记满5个构件身份", "cond": "reg5"}, {"cat": "身份", "name": "姓名自定义", "icon": "custom", "desc": "使用自定义性别或瞳色登记", "cond": "custom"}, {"cat": "身份", "name": "轮回登录", "icon": "login10", "desc": "登录同一身份10次", "cond": "login10"}, {"cat": "身份", "name": "成就收藏家", "icon": "ach10", "desc": "解锁10个成就", "cond": "ach10"}, {"cat": "身份", "name": "成就大师", "icon": "ach50", "desc": "解锁50个成就", "cond": "ach50"}, {"cat": "身份", "name": "成就传奇", "icon": "ach100", "desc": "解锁100个成就", "cond": "ach100"}, {"cat": "身份", "name": "全成就", "icon": "achall", "desc": "解锁全部成就", "cond": "achall"}, {"cat": "身份", "name": "首次登出", "icon": "logout", "desc": "主动登出一次", "cond": "logout"}, {"cat": "身份", "name": "切换身份", "icon": "switch", "desc": "使用切换账号功能", "cond": "switch"}, {"cat": "身份", "name": "资料页填写", "icon": "emergency", "desc": "填写护照应急资料页", "cond": "emergency"}, {"cat": "身份", "name": "目录通", "icon": "toc", "desc": "使用护照目录跳转", "cond": "toc"}, {"cat": "身份", "name": "调试入门", "icon": "admin", "desc": "打开管理员调试面板", "cond": "admin"}, {"cat": "身份", "name": "调试十次", "icon": "admin10", "desc": "使用调试面板10次", "cond": "admin10"}, {"cat": "身份", "name": "头像全试", "icon": "avatars10", "desc": "查看过全部预设头像", "cond": "avatars10"}, {"cat": "身份", "name": "自定义头像", "icon": "upload", "desc": "上传自定义头像", "cond": "upload"}, {"cat": "身份", "name": "繁体切换", "icon": "zh", "desc": "切换过简繁体", "cond": "zh"}, {"cat": "身份", "name": "音效开启", "icon": "audio", "desc": "开启过音效", "cond": "audio"}, {"cat": "身份", "name": "序之读者", "icon": "preface", "desc": "阅读世界观总序", "cond": "preface"}, {"cat": "数值", "name": "信度500", "icon": "credit500", "desc": "佘信度达到500", "cond": "credit500"}, {"cat": "数值", "name": "信度600", "icon": "credit600", "desc": "佘信度达到600", "cond": "credit600"}, {"cat": "数值", "name": "信度750", "icon": "credit750", "desc": "佘信度达到750", "cond": "credit750"}, {"cat": "数值", "name": "信度900", "icon": "credit900", "desc": "佘信度达到900", "cond": "credit900"}, {"cat": "数值", "name": "康码0", "icon": "health0", "desc": "佘康码降至0", "cond": "health0"}, {"cat": "数值", "name": "康码20", "icon": "health20", "desc": "佘康码达到20", "cond": "health20"}, {"cat": "数值", "name": "康码40", "icon": "health40", "desc": "佘康码达到40", "cond": "health40"}, {"cat": "数值", "name": "康码60", "icon": "health60", "desc": "佘康码达到60", "cond": "health60"}, {"cat": "数值", "name": "康码80", "icon": "health80", "desc": "佘康码达到80", "cond": "health80"}, {"cat": "数值", "name": "康码100", "icon": "health100", "desc": "佘康码达到100", "cond": "health100"}, {"cat": "数值", "name": "纯度60", "icon": "purity60", "desc": "思想纯度达到60%", "cond": "purity60"}, {"cat": "数值", "name": "纯度70", "icon": "purity70", "desc": "思想纯度达到70%", "cond": "purity70"}, {"cat": "数值", "name": "纯度80", "icon": "purity80", "desc": "思想纯度达到80%", "cond": "purity80"}, {"cat": "数值", "name": "纯度90", "icon": "purity90", "desc": "思想纯度达到90%", "cond": "purity90"}, {"cat": "数值", "name": "纯度95", "icon": "purity95", "desc": "思想纯度达到95%", "cond": "purity95"}, {"cat": "数值", "name": "真言10", "icon": "praise10", "desc": "诵读39字赞美语10次", "cond": "praise10"}, {"cat": "数值", "name": "真言50", "icon": "praise50", "desc": "诵读39字赞美语50次", "cond": "praise50"}, {"cat": "数值", "name": "真言100", "icon": "praise100", "desc": "诵读39字赞美语100次", "cond": "praise100"}, {"cat": "数值", "name": "档案学者", "icon": "archive100", "desc": "阅读佘辉主义档案满100秒", "cond": "archive100"}, {"cat": "数值", "name": "学海无涯", "icon": "archive1000", "desc": "阅读档案满1000秒", "cond": "archive1000"}, {"cat": "数值", "name": "破产清醒", "icon": "bankrupt", "desc": "经历一次VPN破产清算", "cond": "bankrupt"}, {"cat": "数值", "name": "信度归底", "icon": "credit300", "desc": "佘信度降至300", "cond": "credit300"}, {"cat": "数值", "name": "满值信度", "icon": "creditmax", "desc": "佘信度达到满值900", "cond": "creditmax"}, {"cat": "数值", "name": "康码满格", "icon": "healthmax", "desc": "佘康码达到100", "cond": "healthmax"}, {"cat": "数值", "name": "纯度满溢", "icon": "puritymax", "desc": "思想纯度达到100%", "cond": "puritymax"}, {"cat": "数值", "name": "三值齐高", "icon": "triple", "desc": "信度750+康码80+纯度90", "cond": "triple"}, {"cat": "数值", "name": "缓慢堕落", "icon": "decay", "desc": "纯度自然衰减到下限", "cond": "decay"}, {"cat": "数值", "name": "快速校准", "icon": "gain5", "desc": "一次任务涨纯度5%以上", "cond": "gain5"}, {"cat": "数值", "name": "调试富翁", "icon": "adminmax", "desc": "用调试面板把信度拉满", "cond": "adminmax"}, {"cat": "数值", "name": "真言机器", "icon": "praise20c", "desc": "连续诵读真言20次", "cond": "praise20c"}, {"cat": "选举", "name": "首投", "icon": "v3vote", "desc": "完成第一次投票", "cond": "v3vote"}, {"cat": "选举", "name": "首选", "icon": "v3first", "desc": "完成第一次三票选举", "cond": "v3first"}, {"cat": "选举", "name": "十全", "icon": "v3ten", "desc": "投满10轮", "cond": "v3ten"}, {"cat": "选举", "name": "见证反转", "icon": "v3flip", "desc": "目睹开票反转事件", "cond": "v3flip"}, {"cat": "选举", "name": "铁票仓", "icon": "v3surge", "desc": "目睹铁票仓结算", "cond": "v3surge"}, {"cat": "选举", "name": "回顾读者", "icon": "v3recap", "desc": "阅读一次选举回顾", "cond": "v3recap"}, {"cat": "选举", "name": "执政党", "icon": "v3ruling", "desc": "所在党进入执政联盟", "cond": "v3ruling"}, {"cat": "选举", "name": "参议党", "icon": "v3senate", "desc": "所在党进入参议联盟", "cond": "v3senate"}, {"cat": "选举", "name": "落选党", "icon": "v3out", "desc": "所在党落选", "cond": "v3out"}, {"cat": "选举", "name": "高投票率", "icon": "v3turnout", "desc": "投票率达99.999%", "cond": "v3turnout"}, {"cat": "选举", "name": "蛇党胜", "icon": "v3snake", "desc": "蛇党得票最多", "cond": "v3snake"}, {"cat": "选举", "name": "光党胜", "icon": "v3light", "desc": "光党得票最多", "cond": "v3light"}, {"cat": "选举", "name": "辉党胜", "icon": "v3glory", "desc": "辉党得票最多", "cond": "v3glory"}, {"cat": "选举", "name": "三党同主", "icon": "v3three", "desc": "见证三党同主揭晓", "cond": "v3three"}, {"cat": "选举", "name": "第六常委", "icon": "v3sixth", "desc": "以第六常委身份参与", "cond": "v3sixth"}, {"cat": "选举", "name": "议案全过", "icon": "v3motion", "desc": "三项议案全票通过", "cond": "v3motion"}, {"cat": "选举", "name": "选举十次", "icon": "v3ten_elec", "desc": "完成10次三票选举", "cond": "v3ten_elec"}, {"cat": "选举", "name": "开票夜", "icon": "v3count", "desc": "看完一次完整唱票", "cond": "v3count"}, {"cat": "选举", "name": "命运覆盖", "icon": "v3iron", "desc": "投票结果与获胜党不同", "cond": "v3iron"}, {"cat": "选举", "name": "分页读者", "icon": "v3both", "desc": "阅读党派与委员双回顾", "cond": "v3both"}, {"cat": "理学冬", "name": "初次登录VPN", "icon": "vpnfirst", "desc": "首次进入VPN", "cond": "vpnfirst"}, {"cat": "理学冬", "name": "密钥持有", "icon": "vpnkey", "desc": "集齐AntiShe线索", "cond": "vpnkey"}, {"cat": "理学冬", "name": "议会首投", "icon": "vpnelec", "desc": "首次参与理学冬议会选举", "cond": "vpnelec"}, {"cat": "理学冬", "name": "执政联盟", "icon": "vpnruling", "desc": "所在党进入执政联盟", "cond": "vpnruling"}, {"cat": "理学冬", "name": "参议联盟", "icon": "vpnsenate", "desc": "所在党进入参议联盟", "cond": "vpnsenate"}, {"cat": "理学冬", "name": "常委当选", "icon": "vpncouncil", "desc": "当选理学冬时期常委", "cond": "vpncouncil"}, {"cat": "理学冬", "name": "检举新手", "icon": "duty1", "desc": "完成第一次检举站任务", "cond": "duty1"}, {"cat": "理学冬", "name": "检举百发", "icon": "duty100", "desc": "检举准确率100%", "cond": "duty100"}, {"cat": "理学冬", "name": "检举五十", "icon": "duty50", "desc": "完成50轮检举", "cond": "duty50"}, {"cat": "理学冬", "name": "倍增赢家", "icon": "gamblewin", "desc": "赌博倍增赢一次", "cond": "gamblewin"}, {"cat": "理学冬", "name": "倍增万倍", "icon": "gamble10k", "desc": "赢得10000倍", "cond": "gamble10k"}, {"cat": "理学冬", "name": "生命科技初", "icon": "life1", "desc": "购买第一项生命科技", "cond": "life1"}, {"cat": "理学冬", "name": "生命科技全", "icon": "lifeall", "desc": "买齐5项生命科技", "cond": "lifeall"}, {"cat": "理学冬", "name": "永生协议", "icon": "eternal", "desc": "购买永生协议", "cond": "eternal"}, {"cat": "理学冬", "name": "破产的清醒", "icon": "vpn bankruptcy", "desc": "VPN破产一次", "cond": "vpn_bankrupt"}, {"cat": "斗争", "name": "潜伏登记", "icon": "v2start", "desc": "开始V2潜伏", "cond": "v2start"}, {"cat": "斗争", "name": "火种路线", "icon": "v2fire", "desc": "V2火种通关", "cond": "v2fire"}, {"cat": "斗争", "name": "晋升路线", "icon": "v2rise", "desc": "V2佘体制晋升", "cond": "v2rise"}, {"cat": "斗争", "name": "第六席", "icon": "v2sixth", "desc": "V2佘心堂第六席通关", "cond": "v2sixth"}, {"cat": "斗争", "name": "清硅结局", "icon": "v2silicon", "desc": "达成清硅改造结局", "cond": "v2silicon"}, {"cat": "斗争", "name": "棕同学", "icon": "v2brown", "desc": "达成下一个棕同学结局", "cond": "v2brown"}, {"cat": "斗争", "name": "潜伏三十", "icon": "v2day30", "desc": "V2累计30天", "cond": "v2day30"}, {"cat": "斗争", "name": "怀疑归零", "icon": "v2susp0", "desc": "怀疑度降至0", "cond": "v2susp0"}, {"cat": "斗争", "name": "怀疑满值", "icon": "v2susp100", "desc": "怀疑度达100", "cond": "v2susp100"}, {"cat": "斗争", "name": "火种集齐", "icon": "v2fire3", "desc": "集齐3个火种", "cond": "v2fire3"}, {"cat": "斗争", "name": "罪证集齐", "icon": "v2clue3", "desc": "集齐3个罪证", "cond": "v2clue3"}, {"cat": "斗争", "name": "大决战", "icon": "v4done", "desc": "完成V4", "cond": "v4done"}, {"cat": "斗争", "name": "人佘胜利", "icon": "v4win", "desc": "V4人佘大决战胜利", "cond": "v4win"}, {"cat": "斗争", "name": "面痣收集", "icon": "v4mole", "desc": "收集全部面痣相关成就", "cond": "v4mole"}, {"cat": "斗争", "name": "战役全通", "icon": "v4all", "desc": "V4全部战役通过", "cond": "v4all"}, {"cat": "斗争", "name": "锈车见证", "icon": "v4rust", "desc": "目睹锈车锈穿", "cond": "v4rust"}, {"cat": "斗争", "name": "佘方认同", "icon": "v4she", "desc": "V4佘方路线通关", "cond": "v4she"}, {"cat": "斗争", "name": "人类结局", "icon": "v4human", "desc": "V4人类路线结局", "cond": "v4human"}, {"cat": "斗争", "name": "伏笔发现", "icon": "v4secret", "desc": "发现绝密档案伏笔", "cond": "v4secret"}, {"cat": "斗争", "name": "双结局", "icon": "v4both", "desc": "V4两条路线都通关", "cond": "v4both"}, {"cat": "时空署", "name": "初次穿梭", "icon": "ttfirst", "desc": "第一次时空穿梭", "cond": "ttfirst"}, {"cat": "时空署", "name": "签证首获", "icon": "visa1", "desc": "获得第一张电子签证", "cond": "visa1"}, {"cat": "时空署", "name": "签证十次", "icon": "visa10", "desc": "累计10次签证", "cond": "visa10"}, {"cat": "时空署", "name": "签证五十", "icon": "visa50", "desc": "累计50次签证", "cond": "visa50"}, {"cat": "时空署", "name": "签证满册", "icon": "visa96", "desc": "签证页用尽96页", "cond": "visa96"}, {"cat": "时空署", "name": "签证拒绝", "icon": "visadeny", "desc": "被拒绝签证一次", "cond": "visadeny"}, {"cat": "时空署", "name": "逃离意图", "icon": "escape", "desc": "被禄位兵检测逃离意图", "cond": "escape"}, {"cat": "时空署", "name": "佘灰教首", "icon": "sect1", "desc": "建立第一个佘灰教", "cond": "sect1"}, {"cat": "时空署", "name": "佘灰教十", "icon": "sect10", "desc": "建立10个佘灰教", "cond": "sect10"}, {"cat": "时空署", "name": "佘灰教全", "icon": "sectall", "desc": "人历20时代全建佘灰教", "cond": "sectall"}, {"cat": "时空署", "name": "面见始皇", "icon": "ttqin", "desc": "面见秦始皇", "cond": "ttqin"}, {"cat": "时空署", "name": "面见凯撒", "icon": "ttrome", "desc": "面见凯撒", "cond": "ttrome"}, {"cat": "时空署", "name": "面见教皇", "icon": "ttpope", "desc": "面见教皇", "cond": "ttpope"}, {"cat": "时空署", "name": "面见元首", "icon": "tthitler", "desc": "面见二战元首", "cond": "tthitler"}, {"cat": "时空署", "name": "2077前夜", "icon": "tt2077", "desc": "通关2077前夜", "cond": "tt2077"}, {"cat": "时空署", "name": "佘党领袖", "icon": "ttpleader", "desc": "成为佘党领袖", "cond": "ttpleader"}, {"cat": "时空署", "name": "佘历全通", "icon": "ttsheall", "desc": "8个佘历时代全通关", "cond": "ttsheall"}, {"cat": "时空署", "name": "佘历首关", "icon": "ttshe1", "desc": "通过第一个佘历时代", "cond": "ttshe1"}, {"cat": "时空署", "name": "权重满加成", "icon": "ttboost40", "desc": "佘党权重加成达40%", "cond": "ttboost40"}, {"cat": "时空署", "name": "强制传送", "icon": "ttban", "desc": "被强制传送回光辉国", "cond": "ttban"}, {"cat": "时空署", "name": " banned五次", "icon": "ttban5", "desc": "被限制出境5次", "cond": "ttban5"}, {"cat": "时空署", "name": "传教百轮", "icon": "ttdlg100", "desc": "完成100轮传教对话", "cond": "ttdlg100"}, {"cat": "时空署", "name": "时代全开", "icon": "ttall", "desc": "解锁全部28时代", "cond": "ttall"}, {"cat": "时空署", "name": "人历全通", "icon": "tthumanall", "desc": "人历20时代全通关", "cond": "tthumanall"}, {"cat": "时空署", "name": "时空专家", "icon": "ttmaster", "desc": "完成全部时空署内容", "cond": "ttmaster"}, {"cat": "护照", "name": "封面更换", "icon": "cover", "desc": "更换护照封面", "cond": "cover"}, {"cat": "护照", "name": "签证页查看", "icon": "visapage", "desc": "查看签证页", "cond": "visapage"}, {"cat": "护照", "name": "备注页", "icon": "remark", "desc": "查看备注页", "cond": "remark"}, {"cat": "护照", "name": "说明页", "icon": "instruction", "desc": "阅读护照说明", "cond": "instruction"}, {"cat": "护照", "name": "军政机关页", "icon": "authority", "desc": "阅读请各国军政机关页", "cond": "authority"}, {"cat": "护照", "name": "盖章页", "icon": "stamp", "desc": "查看签发盖章页", "cond": "stamp"}, {"cat": "护照", "name": "双语通", "icon": "bilingual", "desc": "阅读中英文双语内容", "cond": "bilingual"}, {"cat": "护照", "name": "照片设定", "icon": "photo", "desc": "设定护照证件照", "cond": "photo"}, {"cat": "护照", "name": "资料完整", "icon": "fullinfo", "desc": "护照资料页填满", "cond": "fullinfo"}, {"cat": "护照", "name": "签证图自定义", "icon": "visacustom", "desc": "自定义签证背景图", "cond": "visacustom"}, {"cat": "护照", "name": "电子签证", "icon": "evisa", "desc": "获得电子签证内页", "cond": "evisa"}, {"cat": "护照", "name": "签证九六", "icon": "visa96p", "desc": "签证页使用96次", "cond": "visa96p"}, {"cat": "护照", "name": "签发日", "icon": "issuedate", "desc": "查看签发时间", "cond": "issuedate"}, {"cat": "护照", "name": "有效永久", "icon": "permanent", "desc": "看到有效期永久", "cond": "permanent"}, {"cat": "护照", "name": "放弃时间", "icon": "notime", "desc": "看到放弃剩余时间声明", "cond": "notime"}];

  function load() {
    try {
      const d = JSON.parse(ProfileStore.get(KEY) || "null");
      if (!d || typeof d !== "object") return {};
      // 清理旧版用 a.id(undefined) 作键的脏数据
      if ("undefined" in d) { delete d["undefined"]; save(d); }
      return d;
    } catch (e) { return {}; }
  }
  function save(d) { try { ProfileStore.set(KEY, JSON.stringify(d)); } catch (e) {} }
  function unlock(id) {
    const a = LIST.find(x => x.cond === id); if (!a) return false;
    const d = load(); if (d[a.cond]) return false;
    d[a.cond] = Date.now(); save(d);
    if (window.ShefaApp && ShefaApp.toast) ShefaApp.toast("🏆 成就解锁：" + a.name + " — " + a.desc);
    return true;
  }
  // 按事件批量检查（游戏各处调用 unlock(cond) 即可）
  function has(id) { const a = LIST.find(x => x.cond === id); return a ? !!load()[a.cond] : false; }
  function unlockedCount() { return Object.keys(load()).length; }
  function reset() { save({}); }

  // ---------- 自动检查：扫描当前状态，点亮所有已满足条件的成就 ----------
  // 解决"达成了却没有触发点"的成就（数值达标/进度/签证/成就数等）
  function stat() {
    const id = (window.IdentityApp && IdentityApp.getIdentity && IdentityApp.getIdentity()) || {};
    const IC = window.IdentityCards;
    const credit = IC && IC.creditOf ? IC.creditOf() : (id.credit || 0);
    const purity = IC && IC.currentPurity ? IC.currentPurity() : (parseFloat(id.purity) || 0);
    const health = IC && IC.healthState ? IC.healthState().score : 100;
    const prog = (window.TimeTravel && TimeTravel.loadProgress && TimeTravel.loadProgress()) || {};
    const cleared = Object.keys(prog.cleared || {});
    const visaN = (prog.visaLog || []).length || prog.visas || 0;
    const got = load();
    return { id, credit, purity, health, prog, cleared, visaN, got };
  }
  function checkAll() {
    const s = stat();
    const pass = [];
    // 数值：佘信度
    if (s.credit >= 500) pass.push("credit500");
    if (s.credit >= 600) pass.push("credit600");
    if (s.credit >= 750) pass.push("credit750");
    if (s.credit >= 900) pass.push("credit900", "creditmax");
    if (s.credit <= 300) pass.push("credit300");
    // 数值：佘康码
    if (s.health >= 20) pass.push("health20");
    if (s.health >= 40) pass.push("health40");
    if (s.health >= 60) pass.push("health60");
    if (s.health >= 80) pass.push("health80", "healthmax");
    if (s.health >= 100) pass.push("health100");
    if (s.health <= 0) pass.push("health0");
    // 数值：思想纯度
    if (s.purity >= 60) pass.push("purity60");
    if (s.purity >= 70) pass.push("purity70");
    if (s.purity >= 80) pass.push("purity80");
    if (s.purity >= 90) pass.push("purity90");
    if (s.purity >= 95) pass.push("purity95");
    if (s.purity >= 100) pass.push("puritymax");
    if (s.credit >= 750 && s.health >= 80 && s.purity >= 90) pass.push("triple");
    // 身份
    if (s.id && !s.id.guest && s.id.code) {
      pass.push("reg");
      if (s.id.avatar != null) pass.push("avatar");
      if (s.id.gender && s.id.eyes) pass.push("custom");
      if (s.id.birth && s.id.birth.cal) pass.push("calendar");
    }
    // 时空署进度
    const sheCleared = s.cleared.filter(k => k.indexOf("si") === 0).length;
    const humanCleared = s.cleared.length - sheCleared;
    if (sheCleared >= 1) pass.push("ttshe1");
    if (sheCleared >= 8) pass.push("ttsheall");
    if (humanCleared >= 20) pass.push("tthumanall");
    if (s.cleared.length >= 28) pass.push("ttall", "ttmaster");
    if (s.cleared.indexOf("eve2077") >= 0) pass.push("tt2077");
    ["qin", "rome", "ww2"].forEach((k, i) => { if (s.cleared.indexOf(k) >= 0) pass.push(["ttqin", "ttrome", "tthitler"][i]); });
    if ((s.prog.partyBoost || 0) >= 40) pass.push("ttboost40");
    // 签证留档
    if (s.visaN >= 1) pass.push("visa1", "evisa");
    if (s.visaN >= 10) pass.push("visa10");
    if (s.visaN >= 50) pass.push("visa50");
    if (s.visaN >= 96) pass.push("visa96", "visa96p");
    // 成就数衍生（基于已点亮的量，循环至稳定）
    let unlocked = 0;
    pass.forEach(cond => { if (unlock(cond)) unlocked++; });
    const total = unlockedCount();
    if (total >= 10) unlock("ach10");
    if (total >= 50) unlock("ach50");
    if (total >= 100) unlock("ach100");
    if (total >= LIST.length) unlock("achall");
    return unlocked;
  }

  function open() {
    checkAll(); // 打开前先按当前状态补点亮所有已达成成就
    const d = load();
    const cats = {};
    LIST.forEach(a => { (cats[a.cat] = cats[a.cat] || []).push(a); });
    const html = Object.keys(cats).map(cat => `<div class="ach-cat">
      <h3>${cat} <span>${cats[cat].filter(a=>d[a.cond]).length}/${cats[cat].length}</span></h3>
      <div class="ach-grid">${cats[cat].map(a => `<div class="ach-item ${d[a.cond] ? 'got' : 'gray'}" title="${a.desc}">
        <div class="ach-icon">${a.icon}</div><div class="ach-name">${a.name}</div>
        <div class="ach-desc">${a.desc}</div><div class="ach-status">${d[a.cond] ? "✅ 已点亮" : "🔒 未达成"}</div>
      </div>`).join("")}</div>
    </div>`).join("");
    if (window.ShefaApp) ShefaApp.showModal(
      `🏆 我的成就（${unlockedCount()}/${LIST.length}）`,
      `<div class="ach-panel"><div class="ach-summary">已点亮 <b>${unlockedCount()}</b> / ${LIST.length} 个成就。灰色为未达成。</div>${html}</div>
       <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button></div>`
    );
  }
  return { LIST, load, save, unlock, has, unlockedCount, reset, open, checkAll };
})();
