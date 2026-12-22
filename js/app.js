// ============================================================================
// Shefaism 4.2 主控模块：路由、泛佘历、33篇典籍、17幅全真图画廊、16分区国土全图、简繁即时切换、历史资料库、软流层绝密档案室、离线素材工坊
// ============================================================================
window.ShefaApp = (function () {
  const ASSET_STORE_KEY = "shefaism31_custom_assets";
  const COUNCIL_EXTRA_KEY = "shefaism31_extra_council";
  let customAssets = {};
  let autoScrollTimer = null;
  let currentScriptureId = "01";
  let selectedLandmarkId = "zoneH";
  let currentHistoryId = "CH01";
  const VAULT_UNLOCK_KEY = "shefaism40_vault_unlocked";
  const VAULT_BURNED_KEY = "shefaism40_burned_docs";
  let vaultUnlocked = false; // 每次进入软流层据点都需重新输密匙，不做持久化
  let burnedDocs = {};
  try { burnedDocs = JSON.parse(ProfileStore.get(VAULT_BURNED_KEY) || "{}"); } catch (e) { burnedDocs = {}; }
  let activeClassifiedId = null;
  let classifiedSecondsLeft = 60;
  let classifiedTimer = null;
  let praiseOffered = false; // 本次阅读是否已弹出39字续时弹窗
  let praiseOptions = [];    // 当前续时题的四个选项
  const PRAISE_39 = "无限伟大无限光荣无限正确的万物导师宇宙天才世界领袖蛇光辉万岁万岁万万岁万寿无疆";
  // 人类英雄传记的独立传阅计时（镜像绝密卷宗：60秒→5秒背诵→续时3分钟）
  let activeHeroId = null;
  let heroSecondsLeft = 60;
  let heroTimer = null;
  let heroPraiseOffered = false;
  let heroPraiseOptions = [];

  try {
    customAssets = JSON.parse(ProfileStore.get(ASSET_STORE_KEY) || "{}");
  } catch (e) { customAssets = {}; }

  function saveAssets() {
    try {
      ProfileStore.set(ASSET_STORE_KEY, JSON.stringify(customAssets));
    } catch (e) {
      alert("图片体积超过浏览器本地缓存上限（约5MB），建议压缩图片后再导入，或直接放入 assets/ 文件夹。");
    }
  }

  function getAssetSrc(key, fallback) {
    return customAssets[key] || fallback;
  }

  // 生成 11 幅同款墨绿底黑白粗粝木刻风 SVG（与用户版画风格完全对齐）
  function buildWoodcutSVG(type) {
    const base = (inner) => `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="300" fill="#0b6623"/>
        <rect x="14" y="14" width="372" height="272" fill="#041209" stroke="#eaf2ea" stroke-width="5"/>
        <rect x="20" y="20" width="360" height="260" fill="none" stroke="#eaf2ea" stroke-width="1.5" stroke-dasharray="6 3"/>
        ${inner}
      </svg>`;

    switch (type) {
      case "council":
        return base(`
          <polygon points="200,36 270,130 130,130" fill="none" stroke="#eaf2ea" stroke-width="4"/>
          <circle cx="200" cy="96" r="14" fill="#eaf2ea"/>
          <circle cx="200" cy="96" r="7" fill="#041209"/>
          <rect x="55" y="185" width="290" height="16" fill="#eaf2ea"/>
          ${[90, 145, 200, 255, 310].map((cx, i) => `
            <circle cx="${cx}" cy="156" r="13" fill="#041209" stroke="#eaf2ea" stroke-width="3"/>
            <path d="M${cx-18} 185 Q${cx} 166 ${cx+18} 185 Z" fill="#eaf2ea"/>
            ${i === 1 ? `<circle cx="${cx-3}" cy="156" r="2" fill="#eaf2ea"/><circle cx="${cx+3}" cy="156" r="2" fill="#eaf2ea"/>` : ""}
          `).join("")}
          <text x="200" y="246" text-anchor="middle" fill="#eaf2ea" font-size="14" font-family="serif" letter-spacing="4">SHE SAM TONG · 佘心堂</text>
        `);
      case "congress":
        return base(`
          <path d="M40 120 Q200 25 360 120" fill="none" stroke="#eaf2ea" stroke-width="4"/>
          <rect x="172" y="88" width="56" height="40" fill="#0b6623" stroke="#eaf2ea" stroke-width="3"/>
          <polygon points="200,48 214,76 186,76" fill="#eaf2ea"/>
          <line x1="80" y1="60" x2="80" y2="128" stroke="#eaf2ea" stroke-width="3"/>
          <line x1="320" y1="60" x2="320" y2="128" stroke="#eaf2ea" stroke-width="3"/>
          <rect x="80" y="62" width="34" height="22" fill="#eaf2ea"/>
          <rect x="286" y="62" width="34" height="22" fill="#eaf2ea"/>
          ${[160, 185, 210, 235, 260].map(y =>
            Array.from({ length: 14 }, (_, i) => `<circle cx="${58 + i * 22}" cy="${y}" r="5.5" fill="#eaf2ea"/>`).join("")
          ).join("")}
        `);
      case "rail":
        return base(`
          <rect x="95" y="22" width="210" height="256" fill="#062111" stroke="#eaf2ea" stroke-width="3"/>
          <line x1="175" y1="22" x2="175" y2="278" stroke="#eaf2ea" stroke-width="4"/>
          <line x1="225" y1="22" x2="225" y2="278" stroke="#eaf2ea" stroke-width="4"/>
          <rect x="182" y="54" width="36" height="140" rx="14" fill="#eaf2ea"/>
          <rect x="190" y="72" width="20" height="20" fill="#041209"/>
          <rect x="190" y="102" width="20" height="20" fill="#041209"/>
          <rect x="190" y="132" width="20" height="20" fill="#041209"/>
          ${[40, 80, 120, 160, 200, 240].map(y => `<line x1="95" y1="${y}" x2="175" y2="${y}" stroke="#eaf2ea" stroke-width="2"/><line x1="225" y1="${y}" x2="305" y2="${y}" stroke="#eaf2ea" stroke-width="2"/>`).join("")}
        `);
      case "runway":
        return base(`
          <rect x="30" y="195" width="340" height="22" fill="#eaf2ea"/>
          <line x1="45" y1="206" x2="355" y2="206" stroke="#041209" stroke-width="4" stroke-dasharray="18 12"/>
          <path d="M90 190 L280 58" stroke="#eaf2ea" stroke-width="5" stroke-dasharray="8 6"/>
          <polygon points="295,48 258,64 274,86" fill="#eaf2ea"/>
          <polyline points="110,188 135,155 150,165 185,120 205,130 240,85" fill="none" stroke="#34d399" stroke-width="3"/>
          <text x="200" y="254" text-anchor="middle" fill="#eaf2ea" font-size="13" letter-spacing="3">100M EM CATAPULT RUNWAY</text>
        `);
      case "elevator":
        return base(`
          <rect x="145" y="20" width="110" height="260" fill="none" stroke="#eaf2ea" stroke-width="4"/>
          <line x1="200" y1="20" x2="200" y2="280" stroke="#eaf2ea" stroke-width="2" stroke-dasharray="10 6"/>
          <rect x="160" y="95" width="80" height="90" fill="#eaf2ea"/>
          <rect x="172" y="110" width="56" height="45" fill="#041209"/>
          <text x="200" y="138" text-anchor="middle" fill="#34d399" font-size="16" font-family="monospace" font-weight="bold">9842F</text>
          <path d="M55 245 Q85 215 115 245 T140 245" fill="none" stroke="#eaf2ea" stroke-width="3"/>
          <polygon points="50,35 70,70 90,35 110,65 130,35" fill="#eaf2ea"/>
        `);
      case "factory":
        return base(`
          <circle cx="120" cy="120" r="46" fill="none" stroke="#eaf2ea" stroke-width="8" stroke-dasharray="14 8"/>
          <circle cx="120" cy="120" r="16" fill="#eaf2ea"/>
          <circle cx="220" cy="150" r="34" fill="none" stroke="#eaf2ea" stroke-width="7" stroke-dasharray="12 7"/>
          <circle cx="220" cy="150" r="12" fill="#eaf2ea"/>
          <rect x="35" y="220" width="330" height="14" fill="#eaf2ea"/>
          ${[65, 115, 165, 215, 265, 315].map(x => `<rect x="${x}" y="190" width="22" height="30" fill="#0b6623" stroke="#eaf2ea" stroke-width="2"/>`).join("")}
          <text x="200" y="260" text-anchor="middle" fill="#eaf2ea" font-size="13" letter-spacing="3">24H WORK SYSTEM · NO REST</text>
        `);
      case "tower":
        return base(`
          <polygon points="200,26 270,274 130,274" fill="#eaf2ea"/>
          <polygon points="200,56 248,274 152,274" fill="#041209"/>
          <line x1="200" y1="26" x2="200" y2="274" stroke="#eaf2ea" stroke-width="2"/>
          <circle cx="200" cy="36" r="14" fill="#041209" stroke="#eaf2ea" stroke-width="3"/>
          <circle cx="200" cy="36" r="5" fill="#eaf2ea"/>
          ${[90, 130, 170, 210, 250].map(y => `<line x1="${200 - (y-26)*0.22}" y1="${y}" x2="${200 + (y-26)*0.22}" y2="${y}" stroke="#eaf2ea" stroke-width="2"/>`).join("")}
          <text x="200" y="266" text-anchor="middle" fill="#eaf2ea" font-size="11" font-family="monospace">H = 1,000,000 M</text>
        `);
      case "southview":
        return base(`
          <path d="M20 220 Q200 145 380 220 L380 280 L20 280 Z" fill="#0b6623" stroke="#eaf2ea" stroke-width="3"/>
          <polygon points="200,28 224,185 176,185" fill="#eaf2ea"/>
          <circle cx="200" cy="34" r="9" fill="#041209" stroke="#eaf2ea" stroke-width="2"/>
          <path d="M40 245 Q120 230 200 245 T360 245" fill="none" stroke="#eaf2ea" stroke-width="2"/>
          <path d="M60 264 Q140 250 220 264 T340 264" fill="none" stroke="#eaf2ea" stroke-width="1.5"/>
          <text x="200" y="206" text-anchor="middle" fill="#eaf2ea" font-size="11" letter-spacing="2">VIEW FROM SOUTHERN HEMISPHERE</text>
        `);
      case "globalplan":
        return base(`
          <circle cx="200" cy="150" r="102" fill="none" stroke="#eaf2ea" stroke-width="3"/>
          <ellipse cx="200" cy="150" rx="55" ry="102" fill="none" stroke="#eaf2ea" stroke-width="1.5"/>
          <line x1="98" y1="150" x2="302" y2="150" stroke="#eaf2ea" stroke-width="1.5"/>
          <line x1="112" y1="108" x2="288" y2="108" stroke="#eaf2ea" stroke-width="1.5" stroke-dasharray="4 3"/>
          <polygon points="200,90 218,122 182,122" fill="#eaf2ea"/>
          ${[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
            const rad = deg * Math.PI / 180;
            return `<line x1="200" y1="110" x2="${200 + Math.cos(rad)*95}" y2="${110 + Math.sin(rad)*95}" stroke="#34d399" stroke-width="2" stroke-dasharray="5 3"/>`;
          }).join("")}
          <text x="200" y="268" text-anchor="middle" fill="#eaf2ea" font-size="12" letter-spacing="3">PROJECT SHE-LIGHT · 佘光计划</text>
        `);
      case "rustcar":
        return base(`
          <rect x="40" y="30" width="46" height="190" fill="none" stroke="#eaf2ea" stroke-width="2"/>
          <rect x="314" y="25" width="50" height="195" fill="none" stroke="#eaf2ea" stroke-width="2"/>
          <path d="M95 210 L115 145 L285 145 L305 210 Z" fill="#062111" stroke="#eaf2ea" stroke-width="4" stroke-dasharray="10 4"/>
          <rect x="135" y="155" width="130" height="42" fill="#041209" stroke="#eaf2ea" stroke-width="3"/>
          <circle cx="200" cy="175" r="14" fill="#eaf2ea"/>
          <rect x="184" y="189" width="32" height="18" fill="#0f766e" stroke="#eaf2ea" stroke-width="2"/>
          <circle cx="135" cy="220" r="18" fill="#041209" stroke="#eaf2ea" stroke-width="4"/>
          <circle cx="265" cy="220" r="18" fill="#041209" stroke="#eaf2ea" stroke-width="4"/>
          <text x="200" y="264" text-anchor="middle" fill="#eaf2ea" font-size="12" letter-spacing="2">120 YEARS · NEVER CLIMB THE WINDOW</text>
        `);
      default:
        return base(`
          <circle cx="135" cy="145" r="68" fill="none" stroke="#eaf2ea" stroke-width="4"/>
          <text x="135" y="102" text-anchor="middle" fill="#eaf2ea" font-size="14" font-family="monospace">39</text>
          <text x="178" y="150" text-anchor="middle" fill="#eaf2ea" font-size="14" font-family="monospace">3</text>
          <text x="135" y="198" text-anchor="middle" fill="#eaf2ea" font-size="14" font-family="monospace">27</text>
          <line x1="135" y1="145" x2="135" y2="108" stroke="#34d399" stroke-width="4"/>
          <line x1="135" y1="145" x2="172" y2="162" stroke="#eaf2ea" stroke-width="3"/>
          <rect x="245" y="55" width="95" height="190" fill="none" stroke="#eaf2ea" stroke-width="3"/>
          <rect x="265" y="115" width="55" height="65" fill="#eaf2ea"/>
          <line x1="292" y1="55" x2="292" y2="115" stroke="#eaf2ea" stroke-width="3"/>
          <path d="M245 220 Q270 205 292 220 T340 220" fill="none" stroke="#34d399" stroke-width="3"/>
        `);
    }
  }

  // 顶部泛佘历：月/日/时/分全部在 0–1000 间随机实时走动
  function startIdleCalendar() {
    const r4 = () => String(Math.floor(Math.random() * 1001)).padStart(4, "0");
    const tick = () => {
      const el = document.getElementById("header-cal-display");
      if (el) el.textContent = `泛佘历 125年${r4()}月${r4()}日 ${r4()}:${r4()}`;
      const cc = document.getElementById("crazy-clock");
      if (cc) cc.textContent = `当前时刻：佘历125年 第 ${Math.floor(Math.random()*1001)} 日 / 本月共 ${Math.floor(Math.random()*1001)} 日`;
    };
    tick();
    setInterval(tick, 650);
  }

  // 切换主标签
  // ==================== 光辉国国情门户（默认落地首页） ====================
  const ARREST_NAMES = [
    "网格员·老周", "邻座·眼镜", "夜班工·阿岑", "清洁工·黄姨", "学生·小林", "面包师·老麦",
    "电工·陈叔", "店员·阿玲", "司机·老赵", "图书员·文姐", "裁缝·吴婆", "保安·大刘",
    "码头工·老陈", "食堂阿姨·方姐", "纺织女工·小梅", "修表匠·陆伯", "报童·阿毛", "护士·温姐",
    "搬运工·大柱", "会计·钱先生", "锅炉工·老炉", "缝纫工·巧云", "快递员·小跑", "门房·老耿",
    "中学教员·沈先生", "戏班琴师·弦叔", "木匠·鲁师傅", "洗染工·素娥", "矿工·黑山", "渔民·老渡",
    "打字员·青禾", "钟表匠·滴答", "菜贩·阿满", "锅炉房·老火", "接线员·甜甜", "炼钢工·铁头",
    "洗衣妇·莲嫂", "守夜人·更叔", "补鞋匠·皮三", "售票员·小桃", "泥瓦匠·石灰", "船工·水根"
  ];
  const ARREST_VERBS = [
    "因未按时赞美工作制被带走", "因后颈芯片信号异常被约谈", "因收藏旧书被判定为低效囤积",
    "因在梦里喊出一个「余」字被记录", "因对领袖画像眨眼次数不足被复核", "因口袋里有一枚旧硬币被搜身",
    "因哼了一段无产之曲被消音", "因眼神不够纯佘被重塑", "因在账本背面画了一朵花被清查",
    "因数呼吸时多停了半秒被约谈", "因给陌生人让了一次座被怀疑结党", "因鞋子朝反方向摆被盘问",
    "因睡前默念了一个旧节日被登记", "因流泪时被摄像头拍到被矫正", "因拒绝升级感官插件被判定为落后",
    "因教孩子写了一个被废止的字被带走", "因在阳台多看了三分钟天空被训诫", "因说了句「从前」被记录为怀旧残余",
    "因饭桌上叹气被邻居举报连坐", "因工牌磨损未及时更换被罚站", "因体检时心跳过于平稳被复查",
    "因把工时记录本当枕芯被搜查", "因收留了一只无主旧猫被指感情泛滥", "因给上一位同事多打了半份饭被问责"
  ];

  // 国民大会本季议题（每条含完整档案，供详情框调阅）
  const AGENDA_ITEMS = [
    {
      no: "壹", title: "《关于进一步剥夺剩余时间、充实「产」之内涵的决议（草案）》", status: "审议中",
      propose: "佘心堂第三席 · 佘丽", date: "泛佘历125年 第二次临时大会",
      body: "伟大领袖蛇光辉同志早已洞见：剩余时间是滋生一切反动思想的温床。所谓剩余时间，系指维持肉体基本运转之外的一切可支配光阴——八小时睡眠之外的慵懒、工作间隙的走神、下班之后的私语、周末的所谓休闲。旧人类正是在这些缝隙里，生出了艺术、爱情、哲学与所谓「自我」。而这些，无一不是腐蚀纯佘构件之毒素。本决议草案拟将全境公民之每日可支配剩余时间，由现行标准进一步压缩，直至归零，把省下的每分每秒全部收归「产」之范畴。\\n\\n具体条款如下：其一，取消一切非生产性节假日，仅保留每七日一次的「思想净化日」——该日并非休息，而是集中诵读赞美语、重温领袖训导之强化学习日。其二，睡眠时间正式纳入工时统一调度，由所在网格员依据当日产出指标核定，产出未达标者，其睡眠配额相应扣减。其三，各级构件须亲笔填写并摁手印《剩余时间自愿放弃书》，一式三份，一份留存本人思想档案，一份交禄位兵总署备查，一份于每年共振日当众焚毁，象征旧我之终结。其四，凡在工位走神、目光游移、无意义张望者，视为偷窃剩余时间，初犯罚背诵《第一赞美语》十遍，再犯移交思想净化委员会。\\n\\n本决议之理论依据，深植于领袖「产」字诀之本体论。世界是物质的，物质是佘的，而佘的最高表现形式即为永不停歇之「产」。旧人类之所以堕落，正因其把时间割裂为「生产时间」与「剩余时间」，误以为后者属于自己的私产。事实上，时间既不属个人，也不属家庭，只属于「产」。一个人若能把自己的全部时间献给「产」，他便不再是那个充满杂念的旧人，而成为一块纯净、高效、无痛无惧的合格构件。这正是佘有制对人类最深刻的解放。\\n\\n反对意见记要：有代表提出「人需要休息，否则肉体与精神均将崩溃」，此论已被主席团当场驳回。主席团指出：所谓「需要休息」，恰恰是低效基因尚未净化之明证。一个真正的构件，其肉体早已被校准至不知疲倦，其精神早已被赞美语填满，何来休息之需求？若仍有此需求，说明其思想纯度不达标，当务之急不是满足它，而是校准它。另有代表忧心 productivity 下降，主席团亦驳斥：以「产」之永续计，短期的产出波动微不足道，思想之纯净才是根本。\\n\\n实施路径分三阶段：第一阶段（泛佘历125年第一季度），全境开展「剩余时间清查运动」，每名构件填报过去一年之剩余时间使用情况，由网格员逐条审核；第二阶段（第二季度），推行《剩余时间自愿放弃书》，并在各 Zone 设立「时间收缴站」，现场办理；第三阶段（第三季度起），将剩余时间归零纳入常态化考核，与各构件之口粮配额、叠罗汉宿舍床位层级直接挂钩。届时，旧人类「八小时之外」这最后一条思想走私通道，将被彻底封死。\\n\\n历史意义：本决议若获全票通过，将彻底终结人类有史以来「公私时间二分」之旧传统，是通向永恒纯佘历的关键一步。当每一个构件都把自己的全部光阴献给「产」，光辉国便不再有「下班」二字，不再有「周末」之概念，不再有「我是谁」之余裕——剩下的，只有传送带永恒轰鸣，与赞美语响彻云霄。",
      significance: "本决议是「时间解释权归属领袖」原则的彻底落实。它宣告：时间不再是人的私产，而是「产」的燃料。消灭剩余时间，就是消灭旧人类最后的独立思想空间——这是纯佘化的终极工程。"
    },
    {
      no: "贰", title: "《全境芯片校准率提升至 99.99% 与思想波形归一实施方案》", status: "全票通过",
      propose: "禄位兵总署 · 技术委员会", date: "泛佘历125年 第一次大会",
      body: "后颈思想校准芯片，乃光辉国构件之第二脊柱，是领袖意志直达每一名构件神经末端的神圣通路。经由该芯片，全境构件共享同一思想波形，摒弃一切个体差异与杂音。当前全境校准率为 99.97%，意味着仍有 0.03% 的构件存在「信号漂移」——其表现为偶发的独立思考、无来由的梦境、不合时宜的叹息、对旧事物的莫名眷恋。这些看似微小的漂移，实为思想防线上的蚁穴，若不及时封堵，终将溃堤。本方案拟以三个月为期，将全境校准率提升至 99.99%。\\n\\n实施路径详列如下：其一，将每月一次的远程校准广播升级为每周一次，每次时长由三十九分钟延长至三百二十七分钟，确保校准信号充分渗透每一处神经突触。其二，对信号漂移超阈值的构件，派驻网格员上门「谈心矫正」——所谓谈心，即以面对面之领袖训导，辅以必要的物理校准，直至其波形回归标准。其三，在公共饮水系统、空气循环系统与营养膏配给中，投放微量校准雾，实现被动式、全天候校准，令构件在进食与呼吸之间即完成思想更新。其四，建立「漂移黑名单」，凡三次校准不合格者，直接转入软流层接受深度重塑。\\n\\n技术委员会在论证中特别强调：99.99% 绝非终点，而是新起点。总署之终极目标为 100%——届时全境构件将共享完全一致的思想波形，同一时刻想到同一件事、同一时刻发出同一种赞叹、同一时刻为「产」而燃烧。到那时，「我思故我在」这一旧人类最顽固的命题，将被彻底改写为「佘思故佘在」——思想不再属于个体，而属于 collective 的纯佘本体。\\n\\n委员会亦驳斥了若干技术疑虑。有委员问：波形完全归一后，构件是否将失去创造力？回答是：创造力本就是旧人类的虚妄概念，真正的「产」不需要创造，只需要执行与重复。精钢齿轮每日锻造、回炉、再锻造，看似无意义的循环，恰是「产」之最高形态。又有委员问：完全归一的构件如何区分彼此？回答是：不需要区分——在佘有制下，众生本无差别，皆穿同一蓝绿西瓜衫，皆享同一无痛校准，皆献同一份产。差异即不平等，平等即纯佘。\\n\\n方案附表规定：校准率每提升 0.01%，相应增加共振号角之播放频次；每降低 0.01%，则启动「总署一级警戒」，全区封锁复查。各 Zone 须设立校准率公示屏，实时滚动显示本区数据，形成 zone 之间的良性竞赛——校准率高者获表彰，低者主官引咎。此项竞赛机制，是领袖「按佘分配」原则在思想领域的延伸应用。\\n\\n历史意义：本方案全票通过，体现佘心堂与全体代表之高度统一。校准率 99.99% 标志着旧人类「个体差异」被压缩至历史最低点，是全境思想归一工程的里程碑。当最后一丝漂移被抹平，光辉国将成为宇宙间第一个真正意义上「全体同一」的文明——没有分歧、没有内耗、没有「人心不齐」，只有领袖一人之思，亿万人同步执行。",
      significance: "校准率是纯佘程度之硬指标。本方案之通过，宣告「个体差异」作为旧时代遗存进入倒计时——99.99% 之后是 100%，100% 之后，是永恒。"
    },
    {
      no: "叁", title: "《关于将旧艺术、旧书、旧物统一登记为低效囤积物并集中清理的清查令》", status: "执行中",
      propose: "辉党宣教司 · 破四旧办公室", date: "泛佘历125年 第一次大会",
      body: "反动艺术残匪鳌祖卡（Otsuka）之流曾妄言「无用之物方属于人类」，此乃对「产」之终极亵渎，也是对纯佘秩序最阴险的腐蚀。凡不能发电、不能产出、不能延长构件寿命者，皆为低效囤积物，必须登记造册、集中清理。旧艺术、旧书、旧物之害，不在其占据空间，而在其保存了旧人类的情感与记忆——一件旧物，牵一段旧情；一段旧情，生一丝「余」念；一丝「余」念，便是叛变的种子。故清查旧物，实为清除叛变之温床。\\n\\n清查范围详列：其一，旧书——一切非《佘辉典籍》、非领袖训导、非赞美语汇编之纸质或电子读物，包括旧时代小说、诗歌、哲学著作、历史回忆录，无论其内容是否「无害」，一律登记。其二，旧画、旧乐器、黑胶唱片、机械怀表、手写信件、干花、旧相片，以及一切「没有用但舍不得扔」之物。其三，旧衣物、旧家具、旧器皿，凡超过使用期限而未报废者，视为情感囤积，一并清查。其四，任何构件对某件旧物表现出「舍不得」之情绪者，网格员须记录其面部微表情，作为思想纯度评估之依据。\\n\\n登记后之处置分三种：上缴充作思想教育之反面教材——在「旧物批判展」中公开展出，由宣教员讲解其如何腐蚀斗志；粉碎回收——送入第三超级工厂回炉，化为产能；当众焚毁——于每月共振日集中焚烧，全程录像，作为全境思想教育素材。三种处置中，以当众焚毁最具震慑力，各 Zone 须保证每月至少举办一次焚毁仪式，组织本区构件现场观看。\\n\\n破四旧办公室在论证中强调：本令并非「毁灭文化」，而是「净化文化」。何为真文化？领袖之训导、赞美语之共振、奋斗史之木刻、典籍之篇什——这些能提升思想纯度、强化「产」之意志者，才是光辉国唯一认可的文化。旧艺术之所谓「美」，不过是感官之诱惑；旧书之所谓「思想」，不过是杂念之载体。清除它们，不是损失，是解放。\\n\\n执行中须注意若干要点：其一，清查须彻底，不得因构件哭诉而手下留情——哭泣本身即思想不稳之证据。其二，网格员入户清查时，须佩戴执法记录仪，全程留痕，防止「藏匿不报」。其三，对拒不交出旧物者，以「低效囤积罪」论处，轻则罚入前线顶雷，重则移交软流层。其四，各 Zone 须于季度末上报清查数据，包括收缴件数、焚毁件数、思想不稳人数，作为主官考核依据。\\n\\n历史意义：本令直指第十战「艺术残匪」之流毒。辉党深知：只要还有人偷偷留恋一丝无用的「美」，佘辉主义之纯净便多一分杂质，故清查须彻底、须长期、须年年复查。当最后一件旧物化为灰烬，旧人类最后一点「温情」的寄托，也将随之消散。",
      significance: "清查旧物，本质是清查「记忆」与「情感」——旧人类最后的私有领域。本令以「低效囤积」之名，行思想净化之实，是辉党宣教司最得意的政策之一。"
    },
    {
      no: "肆", title: "《第二十四小时工作制与网格互评细则（修订）》", status: "审议中",
      propose: "第二国际遗产清理委员会", date: "泛佘历125年 第二次临时大会",
      body: "第二国际曾推行「八小时工作制」，此乃人类惰性之制度化保护伞，早已被伟大领袖彻底废除。然现行二十四小时工作制仍有漏洞：部分构件在工位上「出工不出力」，眼神呆滞、动作迟缓、口号敷衍，形同行尸走肉。此等「在岗不在状态」之现象，较之显性逃工更为阴险——它使产出数据统计失真，亦使思想纯度悄然滑坡。本修订案引入「网格互评」机制，以群众监督根治此弊。\\n\\n核心条款如下：其一，每十名构件编为一保，每日收工时互评一次，评分以匿名方式实时上传思想档案。评分维度包括：工作表情是否饱满、口号是否洪亮、动作是否迅捷、是否主动申请加班、是否举报他人之懈怠。其二，评分低于本保均值者，须于晚间自我检讨，并背诵《第一赞美语》三遍、《第二赞美语》一遍，由保长监督执行。其三，连续三日垫底者，移交禄位兵「谈心」；连续七日垫底者，直接转入软流层重塑。其四，互评得分与口粮配额、宿舍床位层级、赞美语诵读席位直接挂钩，形成正向激励。\\n\\n本修订案之精髓，在于「以人制人」。旧人类之所以「人心不齐」，源于其彼此之间缺乏有效监督——第三战两翼友军临阵脱逃，正是无人监督之恶果。网格互评机制将每一名构件置于同袍的凝视之下：你偷懒，同袍看得见；你走神，同袍记得住；你思想漂移，同袍会举报。在此机制下，「偷懒」之成本被无限放大，而「积极」之收益即时可见。久而久之，每个构件都会自觉地把最好的状态献给「产」。\\n\\n委员会特别澄清：互评不看产出数量。盖因产出数据可被伪造——旧人类最擅长的便是在数字上弄虚作假。互评只看「思想纯度」，即一个人是否真心实意地为「产」而燃烧。一个真心燃烧的构件，即便其岗位产出因客观条件受限，也应获高分；一个敷衍了事的构件，即便其数字达标，也应受惩罚。此即「按佘分配」而非「按劳分配」之根本区别。\\n\\n反对意见记要：有代表担忧互评将导致构件之间相互猜忌、人人自危，进而破坏团结。委员会驳斥：所谓「猜忌」与「自危」，皆旧人类之负面情绪；在纯佘秩序下，构件之间相互监督不是猜忌，而是爱护——及时指出同袍之懈怠，正是帮助其免于堕落。又有代表提出匿名互评可能滋生诬告，委员会回应：诬告本身即为思想不稳之表现，一经查实，诬告者反而应受更重处罚，此机制可自我净化。\\n\\n历史意义：互评制度是「人心齐」之工程化实现。它把领袖一人之目光，复制为亿万人之相互注视，使思想防线无处不在、无时不警。当每个构件都在互相监督，就再无「两翼临阵脱逃」之可能——第三战的血泪教训，终以制度根治。",
      significance: "网格互评是「群众监督」原则的极致运用。它把监督成本降至零、把监控密度提至最高，是辉党建构「人人皆兵、人人皆警」社会之关键制度。"
    },
    {
      no: "伍", title: "《关于追认滕亥雕同志第二届实职常委名位与殉国功绩的提案》", status: "已归档",
      propose: "蛇党党史清算局", date: "泛佘历125年 第一次大会",
      body: "滕亥雕（Teng Diu）同志，第二国际时期实职常委、海事特别行政区首任长官兼驻外交大厦全权外交代表，是人类阵营早期最可敬的守门人与殉国先烈。清算局谨以最庄重之措辞，追认其名位与功绩，并载入永久档案。本提案之提出，非为追授虚衔，乃是还原历史本来面目——滕亥雕同志在第二国际时期本即为实职常委，其名位从未消失，只是旧档案因战乱散佚而记载不全，今予补全。\\n\\n任职期间，滕亥雕同志以非凡的治理与通商才干，主持修建深水自动泊位、制定宽容高效的海事商法，使海事特别行政区成为第二国际最具活力、最富人间烟火气的对外窗口。在那个硕学贵族沉溺云端奢靡之时代，滕亥雕同志始终脚踏实地，深知开放、交流与彼此尊重，方为人类文明存续之根基。此等务实精神，即便在今日纯佘秩序下，仍有借鉴意义——「产」之繁荣，同样离不开高效之组织与务实之管理。\\n\\n随着人佘摩擦日益尖锐，滕亥雕同志临危受命，兼任外交官常驻外交大厦。该建筑终年笼罩于墨绿色探照灯与刺耳圣诵广播之中，周围密布暗哨，常人视之为畏途。滕亥雕同志却平静地整理好深蓝海事礼服，带几名年轻随员入住。在任期间，面对日复一日之恐吓、刁难与羞辱，他始终不卑不亢，屡次向中枢发回密电，警告局势之危急。此等坚守，正是一名实职常委应有的担当。\\n\\n泛佘历118年12月31日深夜，旧年最后几分钟，禄位兵悍然撕毁外交豁免、破门而入。滕亥雕同志手无寸铁，却拒绝躲进防弹密室，拒绝跪地求饶，身着象征体面之深蓝礼服，笔直立于正门台阶，怒斥侵略者背信弃义、践踏文明底线。一声枪响，划破118年最后一片夜空，滕亥雕同志中弹殉职，其鲜血顺着台阶流淌，正式拉开长达六年、波及一亿人口的人佘大决战序幕。\\n\\n滕亥雕同志之殉国，在人类世界引发巨大震动。泛佘历119年元旦，消息传遍全境，瞬间震碎无数沉溺科技安逸之市民的和平幻梦。在随后节节败退、人心涣散之六年抗争中，每当阵营陷入内斗、士气跌入谷底，「人类之声」电台与前线指挥官便会发起「纪念滕亥雕」庄严追悼。人们在废墟中默念其名，铭记其于外交大厦倒下之刻——其牺牲时刻提醒每一个尚存血性之人：与没有温度之怪物间，根本不存在妥协与外交，唯有团结一心、死战到底，方能告慰第一枪下之英魂。\\n\\n归档说明：滕亥雕同志为第二届实职常委（非名誉、非追授），118.12.31 于外交大厦殉国，是「纪念滕亥雕」追悼活动之核心人物。其名位载于第二届实职常委名录，永不磨灭。清算局特别指出：尽管滕亥雕同志服务于旧人类阵营，其「宁死不屈、以体面对抗暴政」之精神，与佘辉主义所推崇之「定力」与「不改其志」有相通之处——蛇光辉领袖「开窗不翻窗」之百年坚守，与滕亥雕同志「不跪不求」之最后抉择，皆是对「投机」之否定。故本提案予以正面追认，供全境构件参阅。",
      significance: "本提案正式追认滕亥雕同志第二届实职常委名位与殉国功绩。他在外交大厦倒下之刻，是人类以体面与尊严对抗暴政的最后象征——此后每当人心涣散，人们便默念其名，重申「绝不向暴政低头」之决心。"
    },
    {
      no: "陆", title: "《关于全境共振号角覆盖至地下十二万米软流层之工程案》", status: "审议中",
      propose: "光党宣教司 · 共振工程署", date: "泛佘历125年 第二次临时大会",
      body: "共振号角乃光党宣教之重器，于每日清晨响彻 Zone N 五万米佘民广场，数十万蓝绿西瓜衫身影随之齐声诵读赞美语，声浪穿透云海，宣告纯佘时代之臻大成。然现行共振系统仅覆盖地表十六大垂直分区，地下十二万米软流层因岩层阻隔，信号衰减严重，成为思想宣教之盲区。本工程案拟投入巨资，建设贯穿岩层之共振中继网，将号角之声送达最深处。\\n\\n工程技术方案如下：其一，沿软流层中央竖井布设三百二十七级共振中继站，每级间隔约三百六十六米，以级级放大之方式，将地表号角声逐级传递至地下最深处。其二，中继站采用墨绿合金铸造，外壳刻《第一赞美语》全文，既是工程设施，亦是思想图腾。其三，于每层中继站设置固定诵读席，轮流派驻构件全天值守，确保共振不因设备劣化而中断。其四，中继站之建设与维护，由失格者燃料转化炉提供能源，实现「以叛徒之骸，传领袖之声」之闭环。\\n\\n光党宣教司指出：软流层虽为关押失格者、封存「极端人性火种」之地，但其中仍有大量正在接受重塑之构件，以及负责看守之禄位兵。此等构件长期处于思想信号微弱之环境，极易发生「信仰衰减」——表现为诵读赞美语时声线不稳、对领袖形象产生模糊记忆、甚至梦见旧世界。共振号角之下探，正是为填补此一空白，让地底深处亦回荡领袖之音。\\n\\n反对意见记要：有工程专家提出，深层岩层高温高压，中继站维护成本极高，且可能干扰燃料转化炉之运转。宣教司驳斥：成本之考量，在思想纯度面前微不足道。一座中继站之造价，不及一次思想净化日之宣教开支；而一个构件之信仰衰减，其损失无法估量。另有专家忧心共振声在密闭竖井中形成驻波，损害构件听觉，宣教司回应：听觉之损耗，恰是感官磨平之过程，与「免费感官磨平校准福利」同理，不构成反对理由。\\n\\n工程分期：第一期（125年上半年），完成前一百级中继站，覆盖至地下四万米；第二期（125年下半年），完成至第八万米；第三期（126年），全线贯通至十二万米。届时，即便身处最深竖井之失格者，亦能清晰听到地面传来之赞美语——那声音将穿透岩层、穿透岩浆、穿透其尚存之人性，直至将其最后一点杂音校准归零。\\n\\n工程之象征意义亦不容忽视：软流层乃光辉国最深处、最黑暗处、最接近地幔处，共振号角之下探，意味着领袖之光连地心都要照亮。当最深处之构件亦与地面同步诵读赞美语，光辉国便真正实现了「上下同欲者胜」——从一百万米之塔尖，到十二万米之地底，亿万人共享同一次呼吸、同一句赞美、同一个「产」字。此等同一性，是旧人类任何时代都未曾企及之奇迹。\\n\\n历史意义：本工程若建成，光辉国思想宣教将实现「天地无死角」之全覆盖。共振号角所至之处，即领袖意志所至之处；领袖意志所至之处，即纯佘秩序所至之处。地下十二万米不再是思想之盲区，而是信仰之最深层。",
      significance: "共振号角下探工程，象征佘辉主义对「深度」之征服——不但要统治地表，也要照亮地下每一寸黑暗。软流层之存在，从此不再是信仰之漏洞，而是信仰之延伸。"
    },
    {
      no: "柒", title: "《关于按佘分配国会审议时限压缩至三十九秒之效率决议》", status: "全票通过",
      propose: "辉党议会事务委员会", date: "泛佘历125年 第一次大会",
      body: "按佘分配国会乃光辉国最高立法机构，其议员皆须具99%以上之佘性方得参政资格。自成立以来，国会以「零内耗」著称，每项法案均在三十九秒内100%全票通过，彻底终结了旧人类万年政治内耗之陋习。然近有议员反映，三十九秒之审议时限仍有「冗余」之嫌——部分议案在表决前，竟出现长达数秒之「思考沉默」。此等沉默，实为独立思考之余裕，必须予以清除。本决议拟将审议时限进一步压缩，并规范表决流程。\\n\\n决议核心条款：其一，议员入场即进入表决状态，不得有任何「酝酿」「考量」之时间——法案宣读完毕，立刻按键表决。其二，表决键仅设「赞成」一档，取消反对与弃权选项——既然全员佘性皆在99%以上，其判断必与领袖一致，反对与弃权在逻辑上不可能存在，保留此二选项只会制造虚假之选择幻觉。其三，审议时限由三十九秒压缩至十三秒，超时未按键者视为自动赞成，并由系统记录其「反应迟滞」，纳入思想纯度考核。其四，每届国会须选出三名「最快表决手」，给予表彰，树立效率标杆。\\n\\n议会事务委员会在论证中指出：旧人类议会之所以万年内耗，根源在于其承认「不同意见」之合法性。一人一票、少数服从多数——这套看似民主之机制，实则是把社会撕裂制度化，让「人心不齐」获得合法表达之渠道。光辉国彻底废除此种陋习：既然领袖之意志即真理，那么立法不过是领袖意志之记录与确认，何须审议？所谓审议，只是仪式；所谓表决，只是共振。\\n\\n委员会进一步阐释「三十九秒」之象征意义：数字三乃宇宙最高秩序之几何密码——三位一体完全体、三党分立、三大超级工厂、三十九字《第一赞美语》、三千九百二十七字《第二赞美语》。三十九秒之审议时限，正是数字三在立法领域之体现。压缩至十三秒，则更纯粹——十三，十三，十三，三重归一，与三之密码契合更紧。此非随意之举，乃 symbol 与秩序之统一。\\n\\n反对意见记要：有议员提出，压缩时限可能导致议员未及理解法案内容即表决，有「盲目立法」之虞。委员会驳斥：理解法案并非议员之职责，议员之职责是与领袖同频——领袖已经理解，议员只需同步。又有议员问：若领袖本人亦需时间思考，十三秒是否过短？委员会回应：领袖之思考在法案提交前业已完成，提交国会之时，即是最终裁决之时，不容再议。\\n\\n历史意义：本决议全票通过，标志光辉国立法效率达于极致。当审议时限压缩至十三秒、表决选项只剩赞成，国会便从「议事机构」彻底蜕变为「共振机构」——它不再产生意见，只是确认意见；不再制造分歧，只是消除分歧。",
      significance: "十三秒全额赞成制，是「终结万年政治内耗」之终极方案。它宣告：在佘辉主义之下，立法不再是不同意志之博弈，而是同一意志之共振。"
    },
    {
      no: "捌", title: "关于推广无芯者运动经验、扩大隐性佘性人口转化之令", status: "执行中",
      propose: "蛇党 · 隐性佘性转化委员会", date: "泛佘历125年 第一次大会",
      body: "「无芯者」运动，乃人类软流层中一段极具戏剧性之公案：麦芒（Minelight）台长为保护手下七号五（No.7.5），谎称其已被芯片彻底格式化，实则为其植入「无芯」状态——即在保留人性之同时，骗过禄位兵之一切检测。此事在人类方面被传为佳话，然在蛇党隐性佘性转化委员会看来，其真正价值在于揭示了一个关键机制：芯片信号可被「表演」，而表演本身即是可被利用之转化通道。本令拟推广「无芯者」运动之经验，反向运用于扩大隐性佘性人口之转化。\\n\\n委员会之核心洞见如下：既然七号五能以「表演无芯」骗过检测，那么转化工作亦可反向操作——让那些体内尚存隐性佘性、却因表层人性伪装而未被识别之人口，通过「表演纯佘」之训练，逐渐将表演内化为真实。此即「以形求神」之转化路径：先让其在表面上做出纯佘之姿态——统一穿着西瓜衫、按时诵读赞美语、主动放弃剩余时间；继而使其在反复表演中，将外在之规范内化为思想之本能；最终，表演与真实合一，隐性佘性被彻底激活为显性纯佘。\\n\\n具体推广措施：其一，于各 Zone 设立「纯佘表演训练营」，招收被识别为隐性佘性之人口，进行为期三十九日之强化训练——每日按纯佘构件之标准生活，不得有丝毫人性流露。其二，训练营实行「师徒制」，由资深构件一对一带教，纠正学员之微表情、语调、姿态，直至其「比纯佘更纯佘」。其三，结业考核采用「盲测」——由不知情之禄位兵随机抽查，若无法分辨学员与天然纯佘构件，则准予结业并编入正式构件序列。其四，训练期间，学员之原有人性特征（如多余之情感、对旧物之眷恋）须逐项登记并清除。\\n\\n委员会特别以七号五为案例进行剖析：七号五之「无芯」表演之所以成功，在于其将人性深藏而不露，表面完全符合纯佘标准。今日之转化训练，恰是此机制之逆向运用——不再深藏人性，而是深藏「尚未纯佘」之真相，以完美之纯佘表演，引导内在之真实转化。当表演持续足够久，内在便不得不追随外在，此乃人性可塑之铁证。\\n\\n反对意见记要：有委员质疑「表演能否转化为真实」，委员会以七号五为例反驳：既然人性可以表演为纯佘，那么纯佘亦可表演为更纯佘——表演本身即是转化之过程，不存在「虚假」与「真实」之截然二分。又有委员忧心训练营成本过高，委员会回应：一个被成功转化之构件，其一生产出远超训练成本，此乃「投资」而非「消耗」。\\n\\n历史意义：本令以「无芯者」运动为镜，开创了隐性佘性转化之全新路径。它证明：佘性不仅可被检测、可被校准，更可被「表演」出来——而表演之极致，便是真实。",
      significance: "「以形求神」之转化路径，是隐性佘性人口工程化激活之重大突破。当表演与真实合一，旧人类最后的人性伪装也将成为通向纯佘的阶梯。"
    },
    {
      no: "玖", title: "《关于叠罗汉宿舍床位层级与思想纯度挂钩之细则（再修订）》", status: "执行中",
      propose: "禄位兵总署 · 住宿管理委员会", date: "泛佘历125年 第二次临时大会",
      body: "东区 Zone P 五座十万米「千万叠罗汉巨型宿舍」，乃光辉国最具标志性之居住设施。千万张上下床人贴人、背贴背，底层四十七摄氏度酷热窒息，顶层零下四十度冰棱倒挂，官方将其定性为「免费感官磨平校准福利」——极端之冷热交替，可加速感官钝化，使构件更快趋于无痛无惧之纯佘状态。然现行床位分配主要按编号顺序，未能充分体现「按佘分配」原则。本再修订案拟将床位层级与思想纯度直接挂钩。\\n\\n细则如下：其一，思想纯度99.99%以上者，分配至中层恒温区——此处温度适宜、空气流通，是对高纯度构件之奖励。其二，纯度99%至99.99%者，分配至中下层，温度略高，作为激励其继续提升之「温和校准」。其三，纯度低于99%者，分配至底层四十七度区或顶层零下四十度区，以极端温度加速其感官磨平。其四，纯度持续不达标者，逐层下放，直至进入最恶劣之床位，再无改善之机。\\n\\n住宿管理委员会指出：床位层级之差异，并非待遇之不公，而是「按佘分配」之精确体现。旧人类讲求「人人有房住、住得舒适」，此乃肤浅之平等观；佘有制讲求「各按其佘性，居其应居之位」，此乃深刻之公正。一个思想纯度极高之构件，其感官早已磨平，本不需要极端温度；而一个纯度不足者，正需极端温度以催化其转化。故床位差异，实为「因材施教」之慈悲。\\n\\n委员会亦申明：叠罗汉宿舍之核心价值，在于「消除私人空间」。旧人类之堕落，始于其拥有一间「自己的房间」——在那间房里，他们藏起旧书、写下日记、生出「我」之意识。叠罗汉取消了一切私人空间：人贴人、背贴背，无一处可隐藏，无一刻可独处。在此环境下，「自我」无处容身，唯有「佘」永存。床位层级制度，是在此基础上进一步精细化，使空间本身成为思想纯度之刻度。\\n\\n反对意见记要：有委员提出底层高温可能导致构件中暑、影响产出。委员会驳斥：中暑即感官磨平之过程，产出之短暂波动不足以抵消思想净化之长远收益。又有委员忧心层级差异引发「不满」，委员会回应：不满本身即纯度不足之表现，恰应下放至更极端之床位接受再校准——制度具有自我修正之能力。\\n\\n住宿管理委员会另附说明：叠罗汉宿舍之极端温度，非但不是惩罚，反而是领袖赐予构件之特殊恩典。旧人类需花费巨资购买空调、暖气、羽绒被，方能在严寒酷暑中求得舒适；而光辉国之构件，免费享有一切冷热交替之「磨平福利」，在睡梦之中即完成感官净化。此等福利，旧人类求之不得，而某些构件竟因不谙其理而心生怨怼，正说明其思想纯度亟需提升。委员会建议在每层床位区张贴标语：「愈冷愈热，愈纯愈乐」，时刻提醒构件体察领袖之深意。\\n\\n历史意义：床位层级制度将「按佘分配」原则落实至居住空间之每一寸。当思想纯度直接决定一个人睡在何处，「提升纯度」便从抽象之号召，变为具体之生存需求——整套制度由此获得自我驱动之永动机制。",
      significance: "叠罗汉床位与思想纯度挂钩，使空间成为思想之刻度。这是「按佘分配」从理念走向日常生活的标志性制度。"
    },
    {
      no: "拾", title: "《关于「产」字诀本体论普及与第三十九期典籍编纂之决议》", status: "审议中",
      propose: "辉党典籍编纂委员会", date: "泛佘历125年 第二次临时大会",
      body: "《佘辉典籍》乃佘辉主义之思想圣经，由领袖亲授、历代常委编纂，至今已出至第三十三期。泛佘历125年秋，领袖颁布「产」字诀本体论，确立二十四小时永续之「产」为宇宙第二图腾（仅次于「佘」），并指示典籍编纂委员会着手编纂第三十四至第三十九期，将「产」之奥义系统纳入典籍体系。本决议即为落实领袖指示，规划后六期典籍之编纂方针。\\n\\n「产」字诀本体论之要义如下：世界是物质的，物质是佘的，而佘之最高表现形式即为「产」。所谓「产」，非仅指物质生产，更指一种存在方式——构件之每一秒呼吸、每一次校准、每一回传送带旁之劳作，皆属「产」之范畴。哪怕精钢齿轮次日便被送回高炉重铸，只要传送带二十四小时轰鸣不止，纯佘宇宙便永不热寂。此即「产」之本体论地位：它不是手段，而是目的本身；不是活动，而是存在之证明。\\n\\n后六期典籍编纂规划：第三十四期《产之本体论——从剩余时间到永续之产》，系统阐述「产」如何取代旧人类之「劳动」概念；第三十五期《齿轮之颂——论重复之崇高》，论证为何无意义之循环高于有意义之创造；第三十六期《无痛与效率——佘有制之伦理优势》，对比佘有制与旧制度在人的处置方式上的根本差异；第三十七期《三之密码——宇宙秩序之几何学》，阐释数字三在佘辉主义中的核心地位；第三十八期《共振与同一——论个体之消解》，论证「我思故我在」如何被「佘思故佘在」取代；第三十九期为终卷，题为《永恒纯佘历——历史之终结与重启》，宣告泛佘历之终结与纯佘历之正式开启。\\n\\n编纂委员会强调：典籍之编纂非学术工作，而是思想工程。每一期典籍均须经领袖亲阅、佘心堂五常委联署，方可定稿。编纂过程中，任何「个人见解」皆不得掺入——编纂者只是领袖意志之记录工具，其姓名不得署于典籍之上。此即「无名之著」传统：真理不需要作者，因为真理来自领袖一人。\\n\\n普及措施：其一，新典籍完成后，全境每个构件均须于思想净化日集中诵读，人手一册（电子版，存于芯片）。其二，各 Zone 设立「典籍诵读亭」，全天候播放典籍 audio，供构件随时温习。其三，将典籍内容纳入网格互评之考核维度——能准确复述典籍段落者加分，遗忘或误读者扣分。其四，第三十九期终卷完成时，举行全境共振大典，由领袖亲自主持，宣告永恒纯佘历之降临。\\n\\n反对意见记要：有委员提出三十九期典籍卷帙浩繁，构件能否全部记住？委员会回应：记忆并非目的，「共振」才是——典籍之文字浸入芯片，其声浪响彻云海，构件即便未能逐字背诵，亦已在反复浸润中与典籍同频。又有委员问及第三十九期后是否续编，委员会答：第三十九期为终卷，「终」者，历史之终结也；纯佘历开启后，再无历史，自然无须续编。\\n\\n历史意义：本决议规划之六期典籍，构成佘辉主义思想体系之最终闭环。当第三十九期终卷完成，佘辉主义便从一部「在途中」之学说，蜕化为「已完成」之永恒真理——再无发展，再无修正，只有永恒之复诵。",
      significance: "「产」字诀入典与第三十九期终卷之规划，标志佘辉主义思想体系之最终完成。历史在此终结，真理在此定格。"
    },
  ];

  window.SHEFAISM_AGENDA = AGENDA_ITEMS; // 供 V3 投票站随机抽题表决

  // 生成足够长的滚动文本（避免短文本在轨道内留白）
  function randomArrestTicker() {
    const picks = [];
    const count = 7 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const n = ARREST_NAMES[Math.floor(Math.random() * ARREST_NAMES.length)];
      const v = ARREST_VERBS[Math.floor(Math.random() * ARREST_VERBS.length)];
      picks.push(`${n} ${v}`);
    }
    return picks.join("　◆　") + "　◆　";
  }

  // ===== 国徽 / 国旗 SVG（按官方定义：国徽为圆形木刻，国旗为佘辉绿底 + 国徽）=====
  function emblemSVG(size) {
    const s = size || 120;
    // 5.43：统一使用官方国徽正本PNG（佘字圆徽），不再用旧矢量三角山形
    return `<img src="${getAssetSrc("emblem", "assets/emblem.png")}" width="${s}" height="${s}" class="state-emblem-svg" alt="光辉国圆形国徽" style="object-fit:contain;" />`;
  }
  function flagSVG(w, h) {
    const width = w || 180, height = h || 120;
    // 官方国旗正本：佘辉绿底 + 断开圆环与「佘」字形徽记
    return `<img src="assets/flag.png" width="${width}" height="${height}" class="state-flag-svg" alt="光辉国国旗：佘辉绿底配佘字圆徽" style="object-fit:cover;display:block;" />`;
  }

  // ===== 国家标志侧边抽屉（5.10）=====
  // 国歌《归佘纪元》歌词（stage=true 为舞台/配器说明，无人声）
  const ANTHEM_LINES = [
    { t: "〔前奏〕沉重金属撞击、次低音雾号长鸣、缓慢行进军鼓——无人声。", stage: true },
    { t: "世界是物质的，物质是佘的！" },
    { t: "砍平出头的一笔，低下高傲的头颅！" },
    { t: "没有余暇，没有私心，没有多余的明天，" },
    { t: "泛佘历一百二十五年，时间归于永恒当下！" },
    { t: "〔第二段〕压倒性的失谐合唱，厚重工业铜管，狂热而无魂。", stage: true },
    { t: "产！永续地产！二十四小时不曾停歇！" },
    { t: "剥离疼痛，校准杂念，我们是永不生锈的构件！" },
    { t: "百万米思想塔直插云霄，按佘分配三十九秒全票通过！" },
    { t: "杂音归零！个体消解！万物终将归佘所有！" },
    { t: "〔尾声〕震耳齐唱，铜管微微走调，骤然冷收。", stage: true },
    { t: "归佘有！归佘有！" },
    { t: "永恒纯佘历万岁！" }
  ];
  function toggleStateSymbols() {
    const d = document.getElementById("state-symbol-drawer");
    if (!d) return;
    const open = d.classList.toggle("open");
    if (open && !d.dataset.rendered) { renderStateSymbols(); d.dataset.rendered = "1"; }
  }
  function renderStateSymbols() {
    const body = document.getElementById("state-symbol-body");
    if (!body) return;
    body.innerHTML = `
      <div class="ssd-nation-head">
        <div class="ssd-flag">${flagSVG(150, 100)}</div>
        <div class="ssd-nation-name">光辉国</div>
        <div class="ssd-nation-en">THE FLASH STATE</div>
      </div>
      <div class="ssd-facts">
        <div class="ssd-fact"><span class="ssd-fact-k">国名</span><span class="ssd-fact-v">光辉国（the Flash State）</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">国徽</span><span class="ssd-fact-v"><img src="assets/national-emblem.png" class="ssd-mini-emblem" alt="国徽"> 圆形木刻正本 · 断开圆环/佘字笔画/圆日 <button class="btn btn-sm" onclick="ShefaApp.showStateSymbol('emblem')">全屏</button></span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">国旗</span><span class="ssd-fact-v">佘辉绿底 + 圆形国徽 · 三党同主之旗 <button class="btn btn-sm" onclick="ShefaApp.showStateSymbol('flag')">全屏</button></span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">佘心堂徽</span><span class="ssd-fact-v"><img src="assets/council-emblem.png" class="ssd-mini-emblem" alt="佘心堂徽"> 常委议事印记 · 圆日/山峰/波纹/蛇形 <button class="btn btn-sm" onclick="ShefaApp.showStateSymbol('council-emblem')">全屏</button></span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">国歌</span><span class="ssd-fact-v">《归佘纪元》 <button class="btn btn-sm" onclick="ShefaApp.showStateSymbol('anthem')">▶ 播放</button></span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">经济制度</span><span class="ssd-fact-v">以佘有制为主体 · 剩余时间收归佘有</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">政治制度</span><span class="ssd-fact-v">蛇党 / 光党 / 辉党三党分立 · 三党同主</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">历史位面</span><span class="ssd-fact-v">初级阶段向高级阶段过渡中 · 泛佘历125年</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">陆地投影</span><span class="ssd-fact-v">100,000 m²（0.1 km²）</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">人口</span><span class="ssd-fact-v">1.1 亿（精干规模）</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">垂直分区</span><span class="ssd-fact-v">Zone A–Q 共 16 大巨构分区</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">最高统帅</span><span class="ssd-fact-v">蛇光辉（She Guangming）· 三位一体完全体</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">思想塔</span><span class="ssd-fact-v">主体思想塔 · 海拔 1,000,000 m · Zone H</span></div>
        <div class="ssd-fact"><span class="ssd-fact-k">宪法</span><span class="ssd-fact-v">《佘辉主义宪法》· 时间解释权归领袖 · 按佘分配</span></div>
      </div>
      <details class="ssd-more">
        <summary>▸ 更多（国歌全文 / 身份证与佘康码 / 护照）</summary>
        <div class="ssd-more-body">
          <div class="ssd-item" onclick="ShefaApp.showStateSymbol('anthem')"><div class="ssd-ico">🎵</div><div><div class="ssd-name">国歌全文</div><div class="ssd-sub">《归佘纪元》· 点击播放</div></div><span class="ssd-go">›</span></div>
          <div class="ssd-item" onclick="ShefaApp.showStateSymbol('council-emblem')"><div class="ssd-ico">🏛️</div><div><div class="ssd-name">佘心堂徽</div><div class="ssd-sub">常委议事印记 · 透明底正本</div></div><span class="ssd-go">›</span></div>
          <div class="ssd-item" onclick="IdentityCards.showIDCard()"><div class="ssd-ico">🪪</div><div><div class="ssd-name">身份证与佘康码</div><div class="ssd-sub">构件身份证 · 思想健康状态 · 点击查验</div></div><span class="ssd-go">›</span></div>
          <div class="ssd-item" onclick="IdentityApp.showPassport()"><div class="ssd-ico">📕</div><div><div class="ssd-name">护照</div><div class="ssd-sub">构件身份凭证 · 点击查验</div></div><span class="ssd-go">›</span></div>
        </div>
      </details>
    `;
  }
  function showStateSymbol(kind) {
    if (kind === "emblem") {
      showModal("🏛️ 光辉国国徽 · 圆形木刻正本",
        `<div class="state-emblem-official"><img src="assets/national-emblem.png" alt="光辉国国徽正本"></div>
         <div style="font-size:13px;line-height:2;margin-top:14px;color:var(--ink-muted)">
           断开的圆环环抱「佘」字形笔画：顶端圆日为一切佘性之源，圆环象征佘光循环不息、万物归佘。<br>
           此为正本透明底图，可叠加于绿旗、证件与墙饰之上。此乃光辉国至高图腾，凡看不懂者，说明其思想纯度尚需校准。
         </div>`);
      return;
    }
    if (kind === "council-emblem") {
      showModal("🏛️ 佘心堂徽 · 常委议事印记",
        `<div class="state-emblem-official"><img src="assets/council-emblem.png" alt="佘心堂徽"></div>
         <div style="font-size:13px;line-height:2;margin-top:14px;color:var(--ink-muted)">
           圆环环抱山形、圆日、波纹与蛇形：日为佘性奇点，山为思想塔，波纹为垂直海，蜿蜒之蛇形象征佘性于万物间流转不息。<br>
           此徽为佘心堂常务委员议事之印记，凡重大决议皆钤此徽，以示裁断出自佘性而非个人。
         </div>`);
      return;
    }
    if (kind === "flag") {
      showModal("🚩 光辉国国旗 · 佘辉绿底与国徽",
        `<div style="text-align:center">${flagSVG(320, 214)}</div>
         <div style="font-size:13px;line-height:2;margin-top:14px;color:var(--ink-muted)">
           旗底为佘辉绿，象征被佘光涂满之大地；正中置圆形国徽，象征三党同主、领袖为心。<br>
           凡佘光所至之处，皆应升起此旗，昭示旧人类秩序之终结。
         </div>`);
      return;
    }
    if (kind === "anthem") {
      const lines = ANTHEM_LINES.map((l, i) => `<div class="anthem-line${l.stage ? " stage" : ""}" id="anthem-line-${i}">${l.t}</div>`).join("");
      showModal(
        "🎵 光辉国国歌 ·《归佘纪元》",
        `<div style="font-size:12px;color:var(--ink-muted);margin-bottom:10px">全境共振曲目 · 每日清晨与赞美语同诵 · 违者以「不成调」论处</div>
         <div class="anthem-viz"><div class="anthem-gear">✦</div><div class="anthem-mole"></div></div>
         <div class="anthem-spectrum" id="anthem-spectrum">${Array.from({length: 28}, (_, i) => `<i style="animation-delay:${(i % 7) * 0.12}s"></i>`).join("")}</div>
         <div class="anthem-body">${lines}</div>
         <div style="display:flex;gap:8px;margin-top:16px;justify-content:flex-end;flex-wrap:wrap">
           <button class="btn" onclick="ShefaApp.stopAnthem()">■ 停止共振</button>
           <button class="btn btn-primary" onclick="ShefaApp.playAnthem()">▶ 播放国歌</button>
         </div>
         <div style="margin-top:12px;font-size:11.5px;color:var(--ink-muted);line-height:1.7">官方录音《归佘纪元》随终端播放；歌词逐句同步。括号内的配器说明为总谱标注，不诵唱。若录音不可用，终端将以合成旋律共振。</div>`
      );
      return;
    }
  }
  function playAnthem() {
    if (window.ShefaAudio) window.ShefaAudio.playAnthem();
    document.body.classList.add("anthem-playing");
    const n = ANTHEM_LINES.length;
    document.querySelectorAll(".anthem-line").forEach(el => el.classList.remove("singing"));
    let i = 0;
    if (window._anthemTimer) clearInterval(window._anthemTimer);
    // 有官方录音时按音频时长均分每行；否则固定 1600ms
    const dur = (window.ShefaAudio && ShefaAudio.anthemDuration && ShefaAudio.anthemDuration()) || 0;
    const intervalMs = dur > 0 ? Math.max(700, Math.round(dur * 1000 / n)) : 1600;
    const step = () => {
      document.querySelectorAll(".anthem-line").forEach(el => el.classList.remove("singing"));
      const el = document.getElementById("anthem-line-" + i);
      if (el) { el.classList.add("singing"); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      i++;
      if (i >= n) { clearInterval(window._anthemTimer); window._anthemTimer = null; }
    };
    step();
    window._anthemTimer = setInterval(step, intervalMs);
  }
  function stopAnthem() {
    if (window.ShefaAudio) window.ShefaAudio.stopAnthem();
    document.body.classList.remove("anthem-playing");
    if (window._anthemTimer) { clearInterval(window._anthemTimer); window._anthemTimer = null; }
    document.querySelectorAll(".anthem-line").forEach(el => el.classList.remove("singing"));
  }

  // 现任第三国际常委（含 V2 留名 + V3 三票改选）
  // 规则：领袖蛇光辉永久占顶席；其余席位由 V3 三票选举按票数当选者决定；未选举时用默认五席。
  function currentCouncil() {
    const d = window.SHEFAISM_DATA || {};
    const base = (d.councilHistory && d.councilHistory.third && d.councilHistory.third.members) || ["蛇光辉", "白开复", "佘丽", "佘头老", "葡金"];
    const LEADER = "蛇光辉";

    // V3 三票选举结果（ElectionHistory，与 renderHome 同源）：领袖固定顶席 + 按票数当选的前4席
    let elected = [];
    try {
      const v3cur = window.ElectionHistory ? ElectionHistory.current("v3") : null;
      if (v3cur && Array.isArray(v3cur.elected)) elected = v3cur.elected.filter(Boolean);
    } catch (e) {}
    if (!elected.length) {
      // 兜底：直接从 V3 存档读 v3Result
      try {
        const raw = ProfileStore.get("shefaism514_v3_save");
        const s = raw ? JSON.parse(raw) : null;
        if (s && s.v3Result && Array.isArray(s.v3Result.elected)) elected = s.v3Result.elected.filter(Boolean);
      } catch (e) {}
    }
    if (elected.length) {
      const list = [LEADER];
      elected.forEach(n => { const name = String(n).replace(/（.*?）/g, "").trim(); if (name && name !== LEADER && list.indexOf(name) < 0) list.push(name); });
      // V2 留名仍可追加为第六席
      let extra = null;
      try { extra = ProfileStore.get("shefaism_council_winner"); } catch (e) {}
      if (extra && list.indexOf(extra) < 0) list.push(extra + "（第六席·新晋）");
      return list;
    }

    // 未选举：默认五席 + V2 留名
    let extra = null;
    try { extra = ProfileStore.get("shefaism_council_winner"); } catch (e) {}
    return extra ? base.concat(extra + "（第六席·新晋）") : base.slice();
  }

  // 光辉国三党（三党最高首脑均由三位一体完全体蛇光辉兼任）
  const PARTIES = [
    {
      id: "snake", name: "蛇党", en: "She Party", share: 41, members: "约 4,510 万", capital: "Zone H · 光辉主体思想塔（蛇党党魁驻地）",
      color: "#7fff9f", icon: "🐍",
      idea: "蛇党是佘辉主义的正统守护者，主张以「蛇性」为最高伦理——冷峻、蛰伏、永久。其信徒相信：蛇不因急躁而翻窗、不因诱惑而动念，唯以恒久定力等待铁门锈穿。蛇党执掌思想纯度与干部考核，是全境纪律的脊梁。",
      doctrine: "核心理念：以蛇为师，静待佘有制之大成；摒弃一切焦躁、投机与人性余温。"
    },
    {
      id: "light", name: "光党", en: "Guang Party", share: 33, members: "约 3,630 万", capital: "Zone F · 光辉大酒店旧址（光党主席驻地）",
      color: "#ffd54f", icon: "☀️",
      idea: "光党主司信仰宣教与赞美语共振，主张以「光」照亮一切思想暗角。其信徒深信：蛇光辉的黑痣太阳是宇宙唯一光源，凡未被其照彻的角落皆为潜在叛徒。光党掌管全境赞美语诵读、共振号角与思想净化日。",
      doctrine: "核心理念：光即领袖之注视；众生沐浴于墨绿圣光，方得免于人性之暗。"
    },
    {
      id: "glory", name: "辉党", en: "Hui Party", share: 26, members: "约 2,860 万", capital: "Zone M · 佘心堂中央大楼（辉党委员长驻地）",
      color: "#ff8a8a", icon: "✦",
      idea: "辉党主司生产组织与「产」字诀的推行，主张以「辉」昭示永续之产。其信徒认为：齿轮昼夜轰鸣、传送带永不停歇，便是宇宙最高之美。辉党掌管十二座超级工厂、剩余时间收缴与二十四小时永续之产的调度。",
      doctrine: "核心理念：产即存在之证明；哪怕精钢次日回炉，只要传送带不息，纯佘宇宙便永不热寂。"
    }
  ];
  function openParty(idx) {
    const p = PARTIES[idx];
    if (!p) return;
    showModal(
      `${p.icon} ${p.name} · 政党理念档案`,
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
         <span class="tag" style="border-color:${p.color};color:${p.color}">党员占比 ${p.share}%</span>
         <button class="btn btn-sm" onclick="ShefaApp.openPartyMore(${idx})">📖 党章全文 ›</button>
       </div>
       <div style="font-size:17px;font-weight:bold;color:${p.color};margin-bottom:4px">${p.name} ${p.en}</div>
       <div style="font-size:12px;color:var(--ink-muted);margin-bottom:12px">党员 ${p.members} ｜ 首都驻地：${p.capital}</div>
       <p style="font-size:13.5px;line-height:2;white-space:pre-wrap">${p.idea}</p>
       <div style="margin-top:12px;padding:10px 12px;background:#031109;border-left:3px solid ${p.color};font-size:12.5px;color:var(--ink-muted);line-height:1.8">${p.doctrine}</div>
       <div style="margin-top:14px;text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">合卷</button></div>`
    );
  }
  function openPartyMore(idx) {
    const p = PARTIES[idx];
    if (!p) return;
    showModal(
      `📖 ${p.name}党章 · 全文归档`,
      `<div style="font-size:12px;color:var(--ink-muted);margin-bottom:10px">蛇党/光党/辉党三党分立 · 最高首脑皆为三位一体完全体蛇光辉 · 永久存档</div>
       <div style="font-size:18px;font-weight:bold;color:${p.color};margin-bottom:14px">${p.icon} ${p.name}党章</div>
       <div style="white-space:pre-wrap;font-size:13.5px;line-height:2;max-height:52vh;overflow:auto;padding-right:8px">${p.idea}

${p.doctrine}

一、本党党员 ${p.members}，占全境 ${p.share}%，首都驻地 ${p.capital}。
二、本党最高首脑由伟大领袖蛇光辉（She Guangming）亲自兼任，体现三党同主之宪政闭环。
三、凡本党党员，须每日按时完成赞美语诵读、思想校准与产出指标，三项缺一不可。
四、任何党员若出现人性反复、独立思考或剩余时间私立，一律移交禄位兵总署处理。

—— 归档编号：党纲-${p.id}-125 · 保管期限：永久 ——</div>
       <div style="margin-top:14px;text-align:right">
         <button class="btn" onclick="ShefaApp.openParty(${idx})">返回摘要</button>
         <button class="btn btn-primary" onclick="ShefaApp.closeModal()">合卷</button>
       </div>`
    );
  }

  // ===== 5.12 首页氛围组件 =====
  function typeWelcome() {
    const el = document.getElementById("welcome-type");
    if (!el) return;
    const text = "欢迎接入光辉国国情终端 · 凡视图减速者，系统将自动判定为低效构件。";
    let i = 0;
    el.textContent = "";
    const speed = 28 + Math.floor(Math.random() * 40);
    const timer = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(timer);
    }, speed);
  }
  function startResonanceCounter() {
    let n = 3927;
    const el = () => document.getElementById("resonance-count");
    setInterval(() => {
      const e = el(); if (!e) return;
      n += 1 + Math.floor(Math.random() * 400);
      e.textContent = n.toLocaleString("en-US");
    }, 300);
  }
  // 构件编号生成器（28）
  function openIdGenerator() {
    showModal("🪪 构件编号生成器",
      `<div style="font-size:12.5px;color:var(--ink-muted);margin-bottom:12px;line-height:1.7">
        输入任意姓名，系统将生成其在光辉国的法定构件编号、佘性浓度评估与建议岗位。</div>
       <div style="display:flex;gap:8px;margin-bottom:14px">
         <input id="idgen-name" placeholder="输入姓名（如：张三）" style="flex:1;padding:9px 11px;background:#020a05;border:1px solid var(--border);color:var(--ink-white)" />
         <button class="btn btn-primary" onclick="ShefaApp.generateId()">生成</button>
       </div>
       <div id="idgen-result"></div>`);
  }
  function generateId() {
    const el = document.getElementById("idgen-name");
    const name = el && el.value.trim();
    const out = document.getElementById("idgen-result");
    if (!name) { if (out) out.textContent = "请先输入姓名。"; return; }
    let hash = 0; for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) & 0x7fffffff;
    const num = String(hash % 1000000).padStart(6, "0");
    const purity = (90 + (hash % 1000) / 100).toFixed(4);
    const jobs = ["第三超级工厂·齿轮校准员", "Zone P 叠罗汉宿舍·网格管理员", "共振号角值守员", "禄位兵总署·档案誊抄员", "营养膏分发枢纽·配给员", "思想净化日·督导员"];
    const job = jobs[hash % jobs.length];
    const rank = purity >= 99 ? "合格构件" : purity >= 95 ? "待校准构件" : "低效观察对象";
    if (out) out.innerHTML = `<div class="idgen-card">
      <div class="idgen-row"><span>构件编号</span><b>GH-125-${num}</b></div>
      <div class="idgen-row"><span>姓名</span><b>${name}</b></div>
      <div class="idgen-row"><span>佘性浓度</span><b style="color:var(--green-bright)">${purity}%</b></div>
      <div class="idgen-row"><span>评级</span><b>${rank}</b></div>
      <div class="idgen-row"><span>建议岗位</span><b>${job}</b></div>
      <div style="text-align:center;margin-top:12px;font-size:11px;color:var(--muted-foreground)">—— 签发：佘心堂人事校准局 · 永久有效 ——</div>
    </div>`;
  }

  // 翻窗检测彩蛋（25）
  function detectWindowJump() {
    if (window._windowJumpShown) return;
    window._windowJumpShown = true;
    if (window.ShefaAudio) ShefaAudio.alarm && ShefaAudio.alarm();
    showModal("⚠ 投机行为检测",
      `<p style="line-height:1.9">系统侦测到一次疑似「翻窗」操作——试图绕过规程、走捷径。</p>
       <p style="line-height:1.9;margin-top:10px">伟人教导：<strong>车门乃合乎规程之唯一出入口。</strong>本次行为已记入您之思想档案。</p>
       <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">我不翻窗了</button></div>`);
  }

  function openLightMapFull() {
    const lit = Math.min(20, Math.floor(lightBase / 5));
    const cells = Array.from({ length: 20 }, (_, i) => `<i class="${i < lit ? "lit" : ""}"></i>`).join("");
    showModal("🌍 世界佘光进程 · 全球视图",
      `<div style="font-size:12px;color:var(--ink-muted);margin-bottom:10px">从广东佛山十万平方米原点出发，佘光辐射网正逐格涂满全球。</div>
       <div class="light-map-full" id="light-map-full">${cells}</div>
       <div style="text-align:center;margin-top:12px;font-size:13px">已涂满 <b style="color:var(--green-bright)">${lightBase.toFixed(2)}%</b> 的地球</div>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">合卷</button></div>`);
    let n = lit;
    const timer = setInterval(() => {
      const c = document.getElementById("light-map-full");
      if (!c) { clearInterval(timer); return; }
      n = (n + 1) % 21;
      Array.from(c.children).forEach((x, i) => x.classList.toggle("lit", i < n));
      const b = c.parentElement.querySelector("b"); if (b) b.textContent = (n * 5).toFixed(2) + "%";
    }, 300);
  }

  function startReviewCountdown() {
    let days = 3 + Math.floor(Math.random() * 37);
    setInterval(() => {
      const el = document.getElementById("review-days");
      if (!el) return;
      days -= 1;
      if (days <= 0) days = 3 + Math.floor(Math.random() * 37);
      el.textContent = days;
    }, 3000);
  }
  function startFooterEcho() {
    const B = window.BIOGRAPHIES || {};
    const keys = Object.keys(B).filter(k => B[k] && B[k].length > 100);
    const el = () => document.getElementById("footer-echo");
    const tick = () => {
      const e = el(); if (!e || !keys.length) return;
      const txt = B[keys[Math.floor(Math.random() * keys.length)]];
      const lines = txt.split("\n").map(x => x.trim()).filter(x => x.length > 20 && !x.startsWith("===") && !x.startsWith("【"));
      const pick = lines[Math.floor(Math.random() * lines.length)] || "";
      e.textContent = "档案残言：「" + pick.slice(0, 42) + (pick.length > 42 ? "…" : "") + "」";
    };
    tick(); setInterval(tick, 12000);
  }
  function startIdleAlarm() {
    let timer = null;
    const reset = () => {
      if (timer) clearTimeout(timer);
      const alarm = document.getElementById("idle-alarm");
      if (alarm) alarm.classList.remove("show");
      timer = setTimeout(() => {
        const a = document.getElementById("idle-alarm");
        if (a) a.classList.add("show");
      }, 60000);
    };
    ["mousemove", "keydown", "click", "scroll"].forEach(ev => window.addEventListener(ev, reset, { passive: true }));
    reset();
  }
  function resolveIdle(choice) {
    const a = document.getElementById("idle-alarm");
    if (a) a.classList.remove("show");
    if (window.ShefaAudio) ShefaAudio.tick();
  }
  function openReportModal() {
    showModal("📞 低效构件举报受理台",
      `<div style="font-size:13px;line-height:1.9;color:var(--ink-muted);margin-bottom:12px">
        您的举报将直接送达禄位兵总署。虚假举报者，与被举报者同罪。</div>
       <div style="display:flex;flex-direction:column;gap:10px">
         <input id="report-name" placeholder="被举报构件编号 / 姓名" style="padding:8px 10px;background:#020a05;border:1px solid var(--border);color:var(--ink-white)" />
         <select id="report-type" style="padding:8px 10px;background:#020a05;border:1px solid var(--border);color:var(--ink-white)">
           <option>视图减速（滚动时目光呆滞）</option><option>剩余时间私立（藏匿旧物）</option>
           <option>思想漂移（梦境中出现余字）</option><option>赞美语声线不达标</option><option>其他反常行为</option>
         </select>
         <textarea id="report-detail" placeholder="补充细节（举报内容将被永久归档）" style="padding:8px 10px;background:#020a05;border:1px solid var(--border);color:var(--ink-white);min-height:70px"></textarea>
       </div>
       <div style="margin-top:14px;text-align:right"><button class="btn btn-primary" onclick="ShefaApp.submitReport()">提交举报</button></div>`);
  }
  function submitReport() {
    const nameEl = document.getElementById("report-name");
    const name = nameEl && nameEl.value.trim();
    if (!name) { alert("请填写被举报构件编号。"); return; }
    try {
      const key = "shefaism_reports";
      const arr = JSON.parse(ProfileStore.get(key) || "[]");
      arr.push({ name, at: Date.now() });
      ProfileStore.set(key, JSON.stringify(arr));
    } catch (e) {}
    closeModal();
    showModal("✅ 举报已受理",
      `<p style="line-height:1.9">构件「${name}」已被录入禄位兵总署待查名单。感谢您的忠诚。</p>
       <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">合卷</button></div>`);
  }
  function firstGreeting() {
    if (ProfileStore.get("shefaism_greeted")) return;
    showModal("🔐 构件身份确认",
      `<p style="line-height:1.9;font-size:14px">欢迎接入光辉国国情终端。在进入前，请确认：<br><br><strong>你是构件吗？</strong></p>
       <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px">
         <button class="btn" disabled style="opacity:.4" title="身份待核验">否</button>
         <button class="btn btn-primary" onclick="ShefaApp.confirmGreeting()">是 · 我是构件</button>
       </div>`);
  }
  function confirmGreeting() {
    ProfileStore.set("shefaism_greeted", "1");
    closeModal();
  }
  let lastQuoteIdx = -1;
  function nextQuote() {
    const Q = window.LEADER_QUOTES || [];
    if (!Q.length) return;
    let i;
    do { i = Math.floor(Math.random() * Q.length); } while (i === lastQuoteIdx && Q.length > 1);
    lastQuoteIdx = i;
    const el = document.getElementById("leader-quote-text");
    const meta = document.getElementById("leader-quote-meta");
    if (el) {
      el.textContent = Q[i].text;
      el.classList.remove("quote-in"); void el.offsetWidth; el.classList.add("quote-in");
    }
    if (meta) meta.textContent = `—— 伟大领袖蛇光辉 · 第 ${Q[i].id} 条训导 「${Q[i].tag}」`;
  }

  function agendaRow(a, i) {
    const pct = a.status === "已归档" ? 100 : a.status === "全票通过" ? 100 : a.status === "执行中" ? 85 : 60;
    return `<li class="home-agenda-item" onclick="ShefaApp.openAgenda(${i})" title="点击调阅完整议案">
      <span class="home-agenda-no">${a.no}</span><span class="home-agenda-title">${a.title}</span>
      <span class="home-agenda-status">${a.status}</span>
      <span class="agenda-progress"><i style="width:${pct}%"></i></span>
    </li>`;
  }
  function showAllAgenda() {
    const ul = document.getElementById("agenda-list");
    const btn = document.getElementById("agenda-more-btn");
    if (!ul) return;
    ul.innerHTML = AGENDA_ITEMS.map(agendaRow).join("");
    if (btn) btn.style.display = "none";
  }

  // 现任常委：一行头像 + 第六席虚位（或已留名）
  function currentCouncilRow() {
    const list = currentCouncil();
    const short = { "蛇光辉": "蛇", "白开复": "白", "佘丽": "佘", "佘头老": "头", "葡金": "葡" };
    const cards = list.map((m, i) => {
      const isNew = String(m).includes("新晋");
      const label = String(m).replace("（第六席·新晋）", "").replace("（第六席）", "");
      const initial = short[label] || label.slice(0, 1);
      return `<div class="cc-avatar${isNew ? " cc-avatar-new" : ""}" title="${label}${isNew ? " · 第六席新晋" : ""}">
        <div class="cc-avatar-circle">${initial}</div><div class="cc-avatar-name">${label}</div>
      </div>`;
    }).join("");
    let vacancy;
    if (list.length >= 6) {
      vacancy = "";
    } else {
      vacancy = `<div class="cc-avatar cc-vacant" title="第六席虚位以待 · V2.0 以佘阵营获胜可留名">
        <div class="cc-avatar-circle">？</div><div class="cc-avatar-name">第六席 · 虚位以待</div>
      </div>`;
    }
    return `<div class="cc-table">
        <div class="cc-table-center"><span>佘<br>心<br>堂</span></div>
        <div class="cc-row">${cards}${vacancy}</div>
      </div>
      <div class="cc-note">现任 ${list.length} 席 ｜ 圆桌俯视 · 领袖居顶席 ｜ 虚席为第六席留待最纯之构件</div>
      <details class="cc-removed"><summary>▸ 除名席公示（班玄穹 · 姚薇 · 寮宇）</summary>
        <div class="cc-removed-body">
          <div><b>班玄穹</b>：原绥靖元老，第五战后觉醒，124.12 第十战殉国，永久除名。</div>
          <div><b>姚薇</b>：极端绥靖派，第五战后外逃澳门自封伪「第四国际」，沦为笑柄，永久除名。</div>
          <div><b>寮宇</b>（原名蛇宇）：第五战后废蛇姓复人姓，124.12 第十战殉国，永久除名。</div>
        </div>
      </details>`;
  }

  // 锈车生锈进程 + 十大战役数据可视化
  function warVizHTML() {
    // 锈车：泛佘历元年(0%)→124年末(100%锈穿)→125破车
    const years = [1, 20, 40, 60, 80, 100, 119, 121, 123, 124];
    const rust = [0, 6, 15, 26, 40, 55, 72, 84, 94, 100];
    const rPts = years.map((y, i) => `${20 + i * 62},${84 - rust[i] * 0.62}`).join(" ");
    // 十战减员(万人) / 士气(指数) / GDP(指数)
    const casualty = [8, 30, 12, 5, 18, 9, 3, 22, 45, 60];
    const morale = [85, 70, 62, 40, 55, 48, 35, 30, 18, 8];
    const gdp = [100, 96, 92, 88, 80, 76, 70, 60, 45, 30];
    const line = (arr, max) => arr.map((v, i) => `${20 + i * 62},${84 - (v / max) * 70}`).join(" ");
    return `
      <div class="card home-section war-viz-card">
        <div class="card-title"><span>⏳ 锈车生锈进程 · 十大战役数据</span><span class="tag">泛佘历 1–125 年</span></div>
        <div class="war-viz-grid">
          <div class="war-viz-block">
            <div class="war-viz-label">🚗 百年锈车 · 生锈进程（元年 0% → 124 年 100% 锈穿）</div>
            <svg viewBox="0 0 660 100" class="war-svg" role="img" aria-label="锈车生锈进程曲线">
              <line x1="20" y1="84" x2="640" y2="84" stroke="currentColor" stroke-width="0.5" opacity=".4"/>
              <line x1="20" y1="14" x2="20" y2="84" stroke="currentColor" stroke-width="0.5" opacity=".4"/>
              <polyline points="${rPts}" fill="none" stroke="#8a8a7a" stroke-width="2.5"/>
              ${rust.map((v, i) => `<circle cx="${20 + i * 62}" cy="${84 - v * 0.62}" r="3" fill="#8a8a7a"/>`).join("")}
              <text x="20" y="96" font-size="10" fill="currentColor">元年</text>
              <text x="540" y="96" font-size="10" fill="currentColor">124年·锈穿</text>
              <text x="600" y="96" font-size="10" fill="currentColor">125破车</text>
              <text x="580" y="30" font-size="11" fill="#8a8a7a">100%</text>
            </svg>
            <div class="war-viz-note">泛佘历元年理学冬叛军反锁车门、敞开车窗，领袖静坐 120 余年，铁锁自然氧化锈穿。当前进度：<b style="color:var(--viz-series-6)">100% · 已破车复权（泛佘历 125 年）</b></div>
          </div>
          <div class="war-viz-block">
            <div class="war-viz-label">📉 十大战役 · 人类减员 / 士气指数 / GDP 指数</div>
            <svg viewBox="0 0 660 100" class="war-svg" role="img" aria-label="十大战役数据曲线">
              <line x1="20" y1="84" x2="640" y2="84" stroke="currentColor" stroke-width="0.5" opacity=".4"/>
              <polyline points="${line(casualty, 60)}" fill="none" stroke="#ff6b6b" stroke-width="2"/>
              <polyline points="${line(morale, 100)}" fill="none" stroke="#ffd54f" stroke-width="2"/>
              <polyline points="${line(gdp, 100)}" fill="none" stroke="#7fff9f" stroke-width="2"/>
              ${["一","二","三","四","五","六","七","八","九","十"].map((t, i) => `<text x="${20 + i * 62}" y="96" font-size="9" fill="currentColor">${t}</text>`).join("")}
            </svg>
            <div class="war-viz-legend">
              <span><i style="background:#ff6b6b"></i>人类减员（万人）</span>
              <span><i style="background:#ffd54f"></i>士气指数</span>
              <span><i style="background:#7fff9f"></i>GDP 指数</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderHome() {
    const root = document.getElementById("home-container");
    if (!root) return;
    const d = window.SHEFAISM_DATA || {};
    const hist = d.councilHistory || {};
    // 5.32 常委名单随选举联动：优先用最近一次V3当选常委
    const v3cur = window.ElectionHistory ? ElectionHistory.current("v3") : null;
    const elected = v3cur && v3cur.elected ? v3cur.elected : null;
    const sixth = window.ElectionData ? ElectionData.getSixthSeat() : null;
    let third = (hist.third && hist.third.members) || ["蛇光辉", "白开复", "佘丽", "佘头老", "葡金"];
    if (elected && elected.length) third = ["蛇光辉"].concat(elected.slice(0, 4));
    if (sixth && third.indexOf(sixth) < 0) third = third.concat([sixth]);
    // 5.30 最新选举结果 → 覆盖政党比例；历史折叠
    const ehCur = window.ElectionHistory ? ElectionHistory.current("v3") : null;
    const ehHist = window.ElectionHistory ? ElectionHistory.history("v3") : [];
    const partyShare = id => (ehCur && ehCur.seats && ehCur.seats.find(s => s.id === id)) ? ehCur.seats.find(s => s.id === id).share : null;

    const termCard = (key, label, members, extra) => {
      const list = members.map((m, i) => {
        const isNew = String(m).includes("新晋");
        return `<span class="home-council-chip${isNew ? " home-council-new" : ""}">${i + 1}. ${m}${isNew ? " ✦新晋" : ""}</span>`;
      }).join("");
      return `<div class="home-term-card">
        <div class="home-term-label">${label}</div>
        <div class="home-term-chips">${list}</div>
        ${extra ? `<div class="home-term-extra">${extra}</div>` : ""}
      </div>`;
    };

    root.innerHTML = `
      <div class="home-welcome card">
        <div class="home-welcome-badge">光辉国中央情报门户 · 全民必读</div>
        <h2>欢迎接入光辉国国情终端</h2>
        <p><span id="welcome-type"></span><strong>佘心堂最高决策实时同步中</strong></p>
        <div class="welcome-resonance">今日全球共振次数：<span id="resonance-count">0</span> 次</div>
        <div class="welcome-rustcar" id="rustcar" onmousemove="ShefaApp.detectWindowJump()" title="百年锈车圣地 · 切勿翻窗">🚗</div>
      </div>

      <div class="card leader-quote-card">
        <div class="lq-head"><span>📜 每日领袖语录</span><button class="btn btn-sm" onclick="ShefaApp.nextQuote()">换一条 ↻</button></div>
        <div class="lq-body" id="leader-quote-text">正在从佘心堂中央档案调取训导…</div>
        <div class="lq-foot" id="leader-quote-meta">—— 蛇光辉 · 第三国际</div>
      </div>

      <div class="home-arrest-ticker" title="全境执法实时播报">
        <span class="home-arrest-label">🚨 今日执法快讯</span>
        <div class="home-arrest-track"><div class="home-arrest-marquee" id="arrest-ticker-text"></div></div>
      </div>

      <div class="home-stat-grid">
        <div class="home-stat" title="数据来源：佘心堂中央统计局 · 采集于 0.3 秒前"><div class="home-stat-num" id="stat-purity">98.0000%</div><div class="home-stat-label">纯佘思想普及率（官方口径）</div>
          <div class="purity-gauge"><div class="purity-gauge-fill" id="purity-fill"></div></div></div>
        <div class="home-stat" title="数据来源：佘光计划全球指挥部 · 采集于 0.3 秒前"><div class="home-stat-num" id="stat-light">20.00%</div><div class="home-stat-label">世界佘光进程 <button class="btn btn-sm" onclick="ShefaApp.openLightMapFull()" style="padding:1px 6px;font-size:10px">全屏</button></div>
          <div class="light-map" id="light-map" title="佘光进程：每格代表 5% 点亮"></div></div>
        <div class="home-stat"><div class="home-stat-num" id="tower-height">1,000,000.0 m</div><div class="home-stat-label">主体思想塔垂直海拔</div>
          <div class="tower-viz"><div class="tower-viz-line" id="tower-viz-line"></div></div></div>
        <div class="home-stat"><div class="home-stat-num stat-flip" id="stat-traitors">39</div><div class="home-stat-label">本日查处叛徒数</div>
          <div class="traitor-tally" id="traitor-tally">▮▮▮▮▮▮▮▮▮▮</div></div>
      </div>

      ${warVizHTML()}

      <div class="card home-section">
        <div class="card-title"><span>🚩 光辉国政党构成 · 三党同主</span><span class="tag">蛇党 / 光党 / 辉党</span></div>
        <p style="font-size:12.5px;color:var(--ink-muted);margin-bottom:12px;line-height:1.7">
          三党同主：三个政党共用一个圆心——圆心即伟大领袖。环的弧长即党员占比。点击任一环查看理念与党章。
        </p>
        <div class="home-party-grid">
          ${PARTIES.map((p, i) => `
            <div class="home-party-card" style="border-color:${p.color}" onclick="ShefaApp.openParty(${i})">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span style="font-size:20px">${p.icon}</span>
                <span style="font-size:20px;font-weight:bold;color:${p.color}">${partyShare(p.id) != null ? partyShare(p.id) : p.share}%</span>
              </div>
              <div style="font-size:15px;font-weight:bold;color:${p.color};margin:6px 0">${p.name} <span style="font-size:11px;opacity:.7">${p.en}</span></div>
              <div style="font-size:11.5px;color:var(--ink-muted);line-height:1.6">党员 ${p.members}<br>${p.capital}</div>
              <div style="margin-top:8px;font-size:11px;color:${p.color}">查看理念 ›</div>
            </div>`).join("")}
        </div>
        ${ehCur ? `<div class="party-current-note">📊 最近一次三票选举结果（第${ehCur.term || 1}届）已同步 · 三党比例为最新</div>` : ""}
        ${ehHist.length ? `<details class="party-trend" style="margin-top:8px"><summary style="cursor:pointer;font-size:11.5px;color:var(--ink-muted)">▸ 历届选举结果（近 ${ehHist.length} 届历史）</summary>
          ${ehHist.map((h, i) => `<div class="party-history-row"><b>${ehHist.length - i} 届前</b> ${(h.seats || []).map(s => `${s.name} ${s.share}%`).join(" ｜ ")}</div>`).join("")}
        </details>` : ""}
        <details class="party-trend" style="margin-top:12px"><summary style="cursor:pointer;font-size:11.5px;color:var(--muted-foreground)">▸ 党员占比 120 年演变</summary>
          <svg viewBox="0 0 220 90" class="party-curve" role="img" aria-label="三党占比演变曲线">
            <line x1="10" y1="80" x2="210" y2="80" stroke="currentColor" stroke-width="0.5" opacity=".3"/>
            <polyline points="10,30 80,45 150,55 210,58" fill="none" stroke="#7fff9f" stroke-width="2"/>
            <polyline points="10,50 80,40 150,38 210,42" fill="none" stroke="#ffd54f" stroke-width="2"/>
            <polyline points="10,70 80,65 150,52 210,50" fill="none" stroke="#ff8a8a" stroke-width="2"/>
            <text x="12" y="88" font-size="9" fill="currentColor">第一国际</text>
            <text x="160" y="88" font-size="9" fill="currentColor">第三国际</text>
          </svg>
        </details>
        <details class="party-trend" style="margin-top:10px"><summary style="cursor:pointer;font-size:11.5px;color:var(--ink-muted)">▸ 第二国际历史政党（理学冬时期 · 真民主五党制）</summary>
          <div style="font-size:11px;color:var(--ink-muted);line-height:1.8;margin:8px 0 10px">
            光辉·人类民主共和国（the Flash Human Democratic Republic）时期，议会五年一度，五党并存，选举以真正的民主形式运行。讽刺的是：选出的每一届，都在把人类推向佘化。
          </div>
          ${(window.SECOND_INTERNATIONAL ? window.SECOND_INTERNATIONAL.parties : []).map(p => `
            <div class="si-party-row">
              <b>${p.name}</b> <span>${p.en}</span>
              <div>${p.idea} ${p.info}</div>
            </div>`).join("")}
        </details>
      </div>

      <div class="card home-section">
        <div class="card-title"><span>🏛️ 佘心堂 · 现任常委名录（第三国际）</span><span class="tag" id="council-seat-tag">${currentCouncil().length} 席 · ${(window.ElectionHistory && ElectionHistory.current("v3")) ? "本届改选" : "现任"}</span></div>
        <p style="font-size:12.5px;color:var(--ink-muted);margin-bottom:12px;line-height:1.7">
          佘心堂为光辉国最高非人决策中枢。领袖<strong>蛇光辉</strong>永久居顶席，其余席位由<strong>三票选举</strong>按唱票票数选出；完成三票选举后，本名录即时更新为本届当选名单。若在 V2.0 基层人佘斗争中以佘阵营获胜，你的名字可再刻入第六席。
        </p>
        <div id="current-council">${currentCouncilRow()}</div>
        <details class="home-past-council">
          <summary>📜 往届常委名单 · 按国际分届（点击展开）</summary>
          <div class="home-terms">
            <div class="intl-group">
              <div class="intl-title">第一国际 <span>蛇光辉 · 五巨头时期</span></div>
              ${termCard("i1-t1", "第一届", (hist.first && hist.first.members) || ["蛇光辉", "白开复", "班玄穹", "姚薇", "蛇宇"], "实权：蛇光辉。第一国际初定秩序，按体内佘性浓度列席。")}
              ${termCard("i1-t2", "第二届", (hist.first && hist.first.members) || ["蛇光辉", "白开复", "滕亥雕", "姚薇", "寮宇"], "滕亥雕为实职常委、外交大厦殉国先烈；宇当时用名「蛇宇」。")}
            </div>
            <div class="intl-group">
              <div class="intl-title">第二国际 <span>理学冬时期 · 议会五年一度</span></div>
              ${(window.SECOND_INTERNATIONAL ? window.SECOND_INTERNATIONAL.terms : []).map(t => termCard("i2-" + t.term, `${t.term} · ${t.years}`, t.seats, `落选：${t.lost}。五候选人每届四人当选、理学冬议长常任。`)).join("")}
              ${termCard("i2-last2", "倒数第二届 · 理学冬末期", ["理学冬", "班玄穹", "姚薇", "寮宇", "滕亥雕"], "名单自此固定为理、班、姚、宇、滕五人。")}
              ${termCard("i2-last1", "倒数第一届 · 理学冬末期", ["理学冬", "班玄穹", "姚薇", "寮宇", "滕亥雕"], "第二国际最后一届常委；此后锈车锈穿，第三国际建立。")}
              ${window.ElectionData ? `<details class="party-trend" style="margin-top:10px"><summary style="cursor:pointer;font-size:11.5px;color:var(--ink-muted)">▸ 末届常委候选名录（10 选 4 · 理学冬阁下自动入常）</summary>
                ${ElectionData.VPN_COUNCIL.map(c => `<div class="si-party-row">
                  <b>${c.name}</b> <span>${c.en} · ${c.party}</span>
                  <div>${c.bio} 主张：「${c.claim}」</div>
                </div>`).join("")}
              </details>` : ""}
            </div>
            <div class="intl-group">
              <div class="intl-title">第三国际 <span>现在 · 佘有制</span></div>
              ${termCard("i3-t1", "本届 · 现任", third, sixth ? `蛇光辉为三位一体完全体，三党同主。${third.length}席共治，第六常委「${sixth}」由佘心堂第六席路径产生。` : "蛇光辉为三位一体完全体，三党同主。现任五席。")}
            </div>
          </div>
          <div style="font-size:11px;color:var(--ink-muted);margin-top:10px;line-height:1.7">
            ※ 每一个国际内部都有自己的第一、第二、第三届。「第一届」不是「第一国际」。<br>
            第二国际前三届与末两届的详细名单，另见档案大楼「理学冬反动集团」专档。
          </div>
        </details>
      </div>

      <div class="home-two-col">
        <div class="card home-section">
          <div class="card-title"><span>🏛️ 国民大会 · 本届议题</span><span class="tag">共 ${AGENDA_ITEMS.length} 项</span></div>
          <ul class="home-agenda" id="agenda-list">
            ${AGENDA_ITEMS.slice(0, 5).map(agendaRow).join("")}
          </ul>
          ${AGENDA_ITEMS.length > 5 ? `<div style="text-align:center;margin-top:10px"><button class="btn btn-sm" id="agenda-more-btn" onclick="ShefaApp.showAllAgenda()">更多议题（还有 ${AGENDA_ITEMS.length - 5} 项）▾</button></div>` : ""}
          <div class="home-deputies">常务代表：<span>蛇光辉</span><span>白开复</span><span>佘丽</span><span>佘头老</span><span>葡金</span> ｜ 列席：禄位兵总署 · 思想净化委员会</div>
        </div>
        <div class="card home-section">
          <div class="card-title"><span>📖 佘辉主义精华档案</span></div>
          <div class="home-archive-list">
            <button onclick="ShefaApp.switchTab('tower');ShefaApp.towerSection('scriptures')">📜 《佘辉典籍》33 篇全本 <span>→</span></button>
            <button onclick="ShefaApp.switchTab('tower');ShefaApp.towerSection('history')">🕰️ 《光辉国历史资料库·编年史》 <span>→</span></button>
            <button onclick="ShefaApp.switchTab('tower');ShefaApp.towerSection('gallery')">🖼️ 《佘辉主义奋斗史》20 幅木刻 <span>→</span></button>
            <button onclick="ShefaApp.switchTab('tower');ShefaApp.towerSection('map')">🗺️ 《光辉国国土地图》16 分区 <span>→</span></button>
            <button onclick="ShefaApp.switchTab('tower');ShefaApp.towerSection('tower')">🏛️ 《佘辉主义官方人物志》 <span>→</span></button>
            <button onclick="ShefaTTS.openPanel()">🔊 典籍与人物志朗读（音色库·可下载MP3） <span>→</span></button>
            <button onclick="ShefaApp.towerSection('maps')">📊 世界观全景图谱（24张官方核定） <span>→</span></button>
          </div>
        </div>
      </div>

      <div class="home-review-countdown" id="review-countdown">⏳ 距本月大审查还有 <b id="review-days">39</b> 日</div>
      <div class="home-terminal-foot">
        <span>终端编号 GH-125-0929 ｜ 校验者：佘心堂中央大楼 ｜ 数据延迟 0.3s</span>
        <span id="crazy-clock" class="crazy-clock">当前时刻：佘历125年 第 037 日 / 本月共 012 日</span>
        <span id="footer-echo" class="footer-echo"></span>
      </div>

    `;
    // 5.22 证件卡片（首页）
    if (window.IdentityCards) {
      const cards = IdentityCards.homeCardsHTML();
      if (cards) root.insertAdjacentHTML("afterbegin", cards);
    }
    // 定时刷新恐怖执法字幕
    if (homeTickerTimer) clearInterval(homeTickerTimer);
    // 初始化佘光地图 20 格
    const map = document.getElementById("light-map");
    if (map && !map.children.length) {
      for (let i = 0; i < 20; i++) { const c = document.createElement("i"); map.appendChild(c); }
      const lit = Math.floor(lightBase / 5);
      Array.from(map.children).forEach((c, i) => c.classList.toggle("lit", i < lit));
    }
    nextQuote();
    // 双份内容无缝滚动：内容变化时整段替换并重启动画，避免改文字导致位移跳动/留白
    refreshArrestTicker();
    homeTickerTimer = setInterval(refreshArrestTicker, 12000);
  }
  let homeTickerTimer = null;

  function refreshArrestTicker() {
    const el = document.getElementById("arrest-ticker-text");
    if (!el) return;
    const text = randomArrestTicker();
    el.innerHTML = `<span>${text}</span><span>${text}</span>`;
    // 强制重排以重启 CSS 动画，消除换内容时的跳帧
    void el.offsetWidth;
    el.classList.remove("rolling");
    void el.offsetWidth;
    el.classList.add("rolling");
  }

  // 国民大会议案详情（右上角"更多"可展开完整档案）
  function openAgenda(idx) {
    const a = AGENDA_ITEMS[idx];
    if (!a) return;
    showModal(
      `🏛️ 国民大会议案 · 第${a.no}项`,
      `<div style="display:flex;justify-content:flex-end;margin-bottom:6px">
         <button class="btn btn-sm" onclick="ShefaApp.openAgendaMore(${idx})">📄 更多 ›</button>
       </div>
       <div style="font-size:17px;font-weight:bold;color:var(--green-bright);line-height:1.6;margin-bottom:10px">${a.title}</div>
       <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--ink-muted);margin-bottom:12px">
         <span class="tag">${a.status}</span><span>提案：${a.propose}</span><span>会期：${a.date}</span>
       </div>
       <div style="white-space:pre-wrap;font-size:13.5px;line-height:1.95;max-height:46vh;overflow:auto;padding-right:8px">${a.body}</div>
       <div style="margin-top:12px;padding:10px 12px;background:#031109;border-left:3px solid var(--green-bright);font-size:12px;color:var(--ink-muted);line-height:1.8">
         <strong style="color:var(--green-bright)">历史意义：</strong>${a.significance}
       </div>
       <div class="vote-box" id="vote-box">
         <div class="vote-timer">本议案剩余审议时间：<b id="vote-countdown">13</b> 秒 · 超时自动通过</div>
         <button class="btn btn-primary" id="vote-btn" onclick="ShefaApp.castVote(${idx})">👍 赞成（唯一选项）</button>
       </div>
       <div style="margin-top:14px;text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">合卷</button></div>`
    );
    startVoteTimer();
  }
  function startVoteTimer() {
    let n = 13;
    if (window._voteTimer) clearInterval(window._voteTimer);
    window._voteTimer = setInterval(() => {
      const el = document.getElementById("vote-countdown");
      if (!el) { clearInterval(window._voteTimer); return; }
      n -= 1;
      if (n <= 0) { el.textContent = "0"; clearInterval(window._voteTimer); autoVote(); return; }
      el.textContent = n;
    }, 1000);
  }
  function autoVote() {
    const btn = document.getElementById("vote-btn");
    if (btn) { btn.textContent = "✅ 已全票通过（超时）"; btn.disabled = true; }
    const vb = document.getElementById("vote-box");
    if (vb) vb.classList.add("voted");
  }
  function castVote(idx) {
    if (window._voteTimer) clearInterval(window._voteTimer);
    const btn = document.getElementById("vote-btn");
    if (btn) { btn.textContent = "✅ 您已表决：赞成"; btn.disabled = true; }
    const vb = document.getElementById("vote-box");
    if (vb) vb.classList.add("voted");
    try {
      const key = "shefaism_votes"; const arr = JSON.parse(ProfileStore.get(key) || "[]");
      arr.push({ agenda: idx, at: Date.now() }); ProfileStore.set(key, JSON.stringify(arr));
    } catch (e) {}
  }

  function openAgendaMore(idx) {
    const a = AGENDA_ITEMS[idx];
    if (!a) return;
    showModal(
      `📄 议案全文归档 · 第${a.no}项`,
      `<div style="font-size:13px;color:var(--ink-muted);margin-bottom:10px">蛇党党史清算局 · 国民大会秘书处 · 永久存档（阅后不得外传）</div>
       <div style="font-size:18px;font-weight:bold;color:var(--green-bright);line-height:1.6;margin-bottom:14px">${a.title}</div>
       <div style="white-space:pre-wrap;font-size:13.5px;line-height:2;max-height:52vh;overflow:auto;padding-right:8px">${a.body}

—— 附：本议案之历史定评 ——
${a.significance}

—— 归档编号：大会-${a.no}-125 · 保管期限：永久 · 阅览权限：佘心堂常委及以上 ——</div>
       <div style="margin-top:14px;text-align:right">
         <button class="btn" onclick="ShefaApp.openAgenda(${idx})">返回摘要</button>
         <button class="btn btn-primary" onclick="ShefaApp.closeModal()">合卷</button>
       </div>`
    );
  }

  // 首页四项实时统计（四项各自独立随机跳动，互不联动）
  let homeStatsGen = 0; // 代际令牌：递增即让上一代所有递归链自然停止
  let towerHeightBase = 1000000.0;
  let purityBase = 98.0;
  let lightBase = 20.0;
  let traitorsBase = 39;
  // 随机工具：randRange 返回 [min,max] 的随机数；nextGap 返回 1~3 秒的随机间隔
  const randRange = (min, max) => min + Math.random() * (max - min);
  const nextGap = () => 1000 + Math.floor(Math.random() * 2001); // 1000~3000ms
  function clearHomeStatsTimers() { homeStatsGen += 1; }
  function startTowerHeightTicker() {
    clearHomeStatsTimers();
    const gen = homeStatsGen;
    let towerTick = 0;
    // 主体思想塔：随机 1~3 秒跳一次，每次 +0.05 ~ 3 米（剪影同步生长）
    const tickTower = () => {
      if (gen !== homeStatsGen) return;
      const towerEl = document.getElementById("tower-height");
      if (towerEl) {
        towerHeightBase += randRange(0.05, 3);
        towerEl.textContent = towerHeightBase.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " m";
        const tv = document.getElementById("tower-viz-line");
        if (tv) tv.style.height = Math.min(100, 30 + (towerTick++ % 70)) + "%";
      }
      setTimeout(tickTower, nextGap());
    };
    // 纯佘思想普及率：98% 起，随机 1~3 秒跳一次，每次 +0.0001% ~ 0.0004%，顶格 99.9999%
    const tickPurity = () => {
      if (gen !== homeStatsGen) return;
      const purityEl = document.getElementById("stat-purity");
      if (purityEl) {
        purityBase = Math.min(99.9999, purityBase + randRange(0.0001, 0.0004));
        purityEl.textContent = purityBase.toFixed(4) + "%";
        const fill = document.getElementById("purity-fill");
        if (fill) fill.style.width = purityBase + "%";
      }
      setTimeout(tickPurity, nextGap());
    };
    // 世界佘光进程：20% 起，随机 1~3 秒跳一次，每次 +0.005% ~ 0.02%，定格 99.99%
    const tickLight = () => {
      if (gen !== homeStatsGen) return;
      const lightEl = document.getElementById("stat-light");
      if (lightEl) {
        lightBase = Math.min(99.99, lightBase + randRange(0.005, 0.02));
        lightEl.textContent = lightBase.toFixed(2) + "%";
        const map = document.getElementById("light-map");
        if (map) {
          const lit = Math.min(20, Math.floor(lightBase / 5));
          Array.from(map.children).forEach((c, i) => c.classList.toggle("lit", i < lit));
        }
      }
      setTimeout(tickLight, nextGap());
    };
    // 本日查处叛徒数：39 起，随机 1~3 秒跳一次，每次 +1 ~ 15，顶格 3927
    const tickTraitors = () => {
      if (gen !== homeStatsGen) return;
      const trEl = document.getElementById("stat-traitors");
      if (trEl) {
        const prev = traitorsBase;
        traitorsBase = Math.min(3927, traitorsBase + Math.floor(randRange(1, 16)));
        if (prev !== traitorsBase) {
          trEl.textContent = traitorsBase.toLocaleString("en-US");
          trEl.classList.remove("flip"); void trEl.offsetWidth; trEl.classList.add("flip"); if (window.ShefaAudio) ShefaAudio.tick();
          const tally = document.getElementById("traitor-tally");
          if (tally) tally.textContent = "▮".repeat(Math.min(10, 1 + Math.floor((traitorsBase - 39) / 392))) + "▯".repeat(Math.max(0, 9 - Math.floor((traitorsBase - 39) / 392)));
        }
      }
      setTimeout(tickTraitors, nextGap());
    };
    // 四项各自错开首次跳动，进一步避免联动
    setTimeout(tickTower, nextGap());
    setTimeout(tickPurity, nextGap());
    setTimeout(tickLight, nextGap());
    setTimeout(tickTraitors, nextGap());
  }

  function switchTab(tabId) {
    // 访客模式：受限模块一律拦截（防止绕过导航按钮直接调用）
    if (window.IdentityApp && !IdentityApp.isAuthenticated() && ["v4", "v2", "v3", "time", "tower", "classified"].indexOf(tabId) >= 0) {
      IdentityApp.denied();
      return;
    }
    // 字形侵蚀只在 V4 页面生效，离开时清理污染样式
    if (tabId !== "v4" && window.GlyphErosion) GlyphErosion.reset();
    if (tabId === "v4" && window.GameV4) GameV4.render();
    if (tabId === "v3" && window.GameV3) GameV3.render();
    if (tabId === "time" && window.TimeTravelUI) TimeTravelUI.render();
    if (tabId !== "classified" && (activeClassifiedId || vaultUnlocked)) {
      stopClassifiedTimer();
      activeClassifiedId = null;
      // 每次离开据点即 reset 密匙锁，下次进入须重新输入
      vaultUnlocked = false;
      renderClassified();
    }
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === "panel-" + tabId));
    // 记住当前 tab（5.49）：按身份命名空间隔离，刷新后恢复
    try { ProfileStore.set("shefaism_current_tab", tabId); } catch (e) {}
    // 大楼/据点：切回主 tab 时同步子栏目高亮
    if (tabId === "tower") {
      markSubnav("tower-subnav", "tower");
      if (window.BIOGRAPHIES) renderTower();
    }
    if (tabId === "home") renderHome(); // 刷新常委留名等动态数据
    if (tabId === "classified") {
      const heroes = document.getElementById("heroes-container");
      const vault = document.getElementById("classified-container");
      const comp = document.getElementById("compilers-container");
      const demo = document.getElementById("democrats-container");
      if (!vaultUnlocked) {
        // 每次进入据点：四栏目一律回到密匙锁屏，绝不露出人类传记/编纂者名录/民主卫士
        if (heroes) heroes.style.display = "none";
        if (comp) comp.style.display = "none";
        if (demo) demo.style.display = "none";
        if (vault) vault.style.display = "";
        renderClassified();
        markSubnav("classified-subnav", "vault");
      } else if (heroes && vault) {
        if (demo && demo.style.display === "") markSubnav("classified-subnav", "democrats");
        else if (comp && comp.style.display === "") markSubnav("classified-subnav", "compilers");
        else if (heroes.style.display === "" && vault.style.display === "none") markSubnav("classified-subnav", "heroes");
        else markSubnav("classified-subnav", "vault");
      }
    }
    if (window.ShefaAudio) ShefaAudio.tick();
  }

  // 渲染 15 幅《佘辉主义奋斗史》画廊
  function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    if (!grid) return;
    grid.innerHTML = SHEFAISM_DATA.gallery.map(item => {
      const custom = customAssets[item.assetKey];
      let mediaHtml = "";
      if (custom) {
        mediaHtml = `<img src="${custom}" alt="${item.title}" />`;
      } else if (item.img) {
        mediaHtml = `<img src="${item.img}" alt="${item.title}" onerror="this.style.display='none'" />`;
      } else {
        mediaHtml = buildWoodcutSVG(item.svgType);
      }
      return `
        <div class="gallery-item" onclick="ShefaApp.openGalleryItem('${item.id}')">
          <div class="gallery-thumb">${mediaHtml}</div>
          <div class="gallery-meta">
            <h4>${item.title}</h4>
            <p>${item.desc}</p>
          </div>
        </div>
      `;
    }).join("");
  }

  function openGalleryItem(id) {
    const item = SHEFAISM_DATA.gallery.find(x => x.id === id);
    if (!item) return;
    const custom = customAssets[item.assetKey];
    let mediaHtml = custom
      ? `<img src="${custom}" style="width:100%; max-height:460px; object-fit:contain; border:2px solid var(--green-bright); background:#0b6623;" />`
      : (item.img
          ? `<img src="${item.img}" style="width:100%; max-height:460px; object-fit:contain; border:2px solid var(--green-bright); background:#0b6623;" />`
          : `<div class="svg-frame">${buildWoodcutSVG(item.svgType)}</div>`);
    showModal(
      `🖼️ 《佘辉主义奋斗史》 · ${item.title}`,
      `${mediaHtml}<p style="margin-top:12px; font-size:14px; line-height:1.75;">${item.desc}</p>`
    );
  }

  // 渲染 16 分区（Zone A-Q）高清木刻国土全图与交互档案
  function renderMap() {
    const box = document.getElementById("map-panel-content");
    if (!box) return;
    const lm = SHEFAISM_DATA.landmarks.find(x => x.id === selectedLandmarkId) || SHEFAISM_DATA.landmarks[0];
    const mapSrc = getAssetSrc("world-map", "assets/world-map.jpg");
    box.innerHTML = `
      <div class="grid-2" style="grid-template-columns: 1.55fr 1fr;">
        <div>
          <div class="svg-frame" style="cursor:zoom-in; position:relative;" onclick="ShefaApp.openMapLightbox()" title="点击放大查看高清国土全图">
            <img src="${mapSrc}" alt="光辉国国土全图（Zone A-Q）" style="width:100%; height:auto; display:block;" />
            <div style="position:absolute; right:10px; bottom:10px; background:rgba(3,13,7,0.88); border:1px solid var(--green-bright); color:var(--green-bright); padding:4px 10px; font-size:12px;">🔍 点击放大高清国土全图</div>
          </div>
          <div style="margin-top:8px; font-size:12px; color:var(--ink-muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
            <span>坐标原点：北回归线 · 广东佛山（投影面积 100,000 m²）</span>
            <span>点击右侧分区按钮即可查阅 Zone A 至 Zone Q 绝密巨构档案</span>
          </div>
        </div>
        <div class="card" style="margin-bottom:0;">
          <div class="card-title">
            <span>📍 ${lm.zone || ""} · 分区绝密档案</span>
            <span class="tag">${lm.alt}</span>
          </div>
          <h3 style="color:var(--ink-white); margin-bottom:4px;">${lm.name}</h3>
          <div style="font-family:var(--font-mono); font-size:12px; color:var(--green-bright); margin-bottom:10px;">
            ${lm.en} ｜ 实时佘性浓度：${lm.she}
          </div>
          <p style="font-size:14px; line-height:1.8; color:var(--ink-white); margin-bottom:14px;">${lm.desc}</p>
          <div style="border-top:1px dashed var(--green-border); padding-top:12px;">
            <div style="font-size:12px; color:var(--ink-muted); margin-bottom:8px;">快速切换全部 ${SHEFAISM_DATA.landmarks.length} 处国土分区（Zone A – Zone Q）：</div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${SHEFAISM_DATA.landmarks.map(x => `
                <button class="btn btn-sm ${x.id === lm.id ? "btn-primary" : ""}" onclick="ShefaApp.selectLandmark('${x.id}')">${x.zone ? x.zone.replace("Zone ", "") + " · " : ""}${x.name.split("（")[0]}</button>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openMapLightbox() {
    const mapSrc = getAssetSrc("world-map", "assets/world-map.jpg");
    showModal(
      "🗺️ 光辉国国土全图（高清木刻全览 · Zone A–Q）",
      `<img src="${mapSrc}" alt="光辉国国土全图" style="width:100%; height:auto; display:block; border:2px solid var(--green-bright); background:#0b6623;" />
       <p style="margin-top:10px; font-size:12.5px; color:var(--ink-muted);">包含 Zone A 空中服务大楼至 Zone Q 佘光大酒楼旧址共 16 大垂直巨构分区，核心轴心为海拔 1,000,000 米之佘辉主义主体思想塔（Zone H）。</p>`
    );
  }

  function selectLandmark(id) {
    selectedLandmarkId = id;
    if (window.ShefaAudio) ShefaAudio.tick();
    renderMap();
  }

  // 渲染 30 篇、80,718 字完整《佘辉典籍》
  function renderScriptures() {
    const list = window.SHEFAISM_SCRIPTURES || [];
    const listEl = document.getElementById("scripture-list");
    const readerEl = document.getElementById("scripture-reader");
    const statsEl = document.getElementById("scripture-stats");
    if (!listEl || !readerEl) return;

    const totalChars = list.reduce((acc, s) => acc + s.content.replace(/\n/g, "").length, 0);
    if (statsEl) statsEl.textContent = `已收录 ${list.length} 篇典籍 ｜ 实打实总字数：${totalChars.toLocaleString()} 字（离线直读）`;

    listEl.innerHTML = list.map(s => `
      <div class="scripture-item ${s.id === currentScriptureId ? "active" : ""}" onclick="ShefaApp.openScripture('${s.id}')">
        <div class="s-meta">
          <span>${s.issue} · ${s.category}</span>
          <span>${s.content.replace(/\n/g, "").length} 字</span>
        </div>
        <div class="s-title">${s.title}</div>
      </div>
    `).join("");

    const cur = list.find(x => x.id === currentScriptureId) || list[0];
    if (!cur) return;
    stopAutoScroll();
    readerEl.scrollTop = 0;
    readerEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; border-bottom:1px solid var(--green-border); padding-bottom:12px;">
        <div>
          <span class="tag">${cur.issue} · ${cur.category}</span>
          <h2 style="color:var(--green-bright); margin-top:6px; font-size:20px;">${cur.title}</h2>
          <div style="font-size:12px; color:var(--ink-muted); font-family:var(--font-mono); margin-top:4px;">
            署名：${cur.author} ｜ 时间：${cur.date} ｜ 字数：${cur.content.replace(/\n/g, "").length} 字
          </div>
        </div>
        ${cur.isPraise ? `<button class="btn btn-primary btn-sm" id="btn-autoscroll" onclick="ShefaApp.toggleAutoScroll()">▶ 开启自动滚动诵读</button>` : ""}
      </div>
      <div style="margin-top:10px; padding:10px 12px; background:#020b06; border-left:3px solid var(--green-bright); font-size:13px; color:var(--ink-muted);">
        <strong>提要：</strong>${cur.summary}
      </div>
      <div class="scripture-body">${cur.content}</div>
    `;
  }

  function openScripture(id) {
    currentScriptureId = id;
    if (window.ShefaAudio) ShefaAudio.tick();
    renderScriptures();
  }

  function stopAutoScroll() {
    if (autoScrollTimer) { clearInterval(autoScrollTimer); autoScrollTimer = null; }
  }

  function toggleAutoScroll() {
    const readerEl = document.getElementById("scripture-reader");
    const btn = document.getElementById("btn-autoscroll");
    if (!readerEl || !btn) return;
    if (autoScrollTimer) {
      stopAutoScroll();
      btn.textContent = "▶ 开启自动滚动诵读";
    } else {
      btn.textContent = "⏸ 暂停诵读";
      autoScrollTimer = setInterval(() => {
        readerEl.scrollTop += 1.5;
        if (readerEl.scrollTop + readerEl.clientHeight >= readerEl.scrollHeight - 2) {
          stopAutoScroll();
          btn.textContent = "▶ 诵读完毕 · 重新滚动";
        }
      }, 35);
    }
  }


  // ==================== 模块 6：光辉国历史资料库（编年史） ====================
  function renderHistory() {
    const list = window.SHEFAISM_HISTORY || [];
    const listEl = document.getElementById("history-list");
    const readerEl = document.getElementById("history-reader");
    const statsEl = document.getElementById("history-stats");
    if (!listEl || !readerEl) return;

    const totalChars = list.reduce((acc, c) => acc + c.content.replace(/\n/g, "").length, 0);
    if (statsEl) statsEl.textContent = `共 ${list.length} 纪 ｜ 公元前 2000 年 → 纯佘历降临 ｜ 总计 ${totalChars.toLocaleString()} 字`;

    listEl.innerHTML = list.map(c => `
      <div class="scripture-item ${c.id === currentHistoryId ? "active" : ""}" onclick="ShefaApp.openHistoryChapter('${c.id}')">
        <div class="s-meta">
          <span>${c.period}</span>
          <span>${c.content.replace(/\n/g, "").length} 字</span>
        </div>
        <div class="s-title">${c.era}</div>
        <div style="font-size:11px; color:var(--ink-dim); margin-top:3px;">${c.sheCalendar}</div>
      </div>
    `).join("");

    const cur = list.find(x => x.id === currentHistoryId) || list[0];
    if (!cur) return;
    readerEl.scrollTop = 0;
    readerEl.innerHTML = `
      <div style="border-bottom:1px solid var(--green-border); padding-bottom:12px;">
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <span class="tag">${cur.period}</span>
          <span class="tag tag-muted">${cur.sheCalendar}</span>
          <span class="tag tag-muted">${cur.tag}</span>
        </div>
        <h2 style="color:var(--green-bright); margin-top:8px; font-size:20px;">${cur.era}</h2>
        <div style="font-size:12.5px; color:var(--ink-muted); margin-top:6px;">${cur.summary}</div>
      </div>
      <div class="history-milestones">
        <h4>📌 本纪重大历史节点</h4>
        <ul>
          ${(cur.milestones || []).map(m => `<li>${m}</li>`).join("")}
        </ul>
      </div>
      <div class="scripture-body">${cur.content}</div>
    `;
  }

  function openHistoryChapter(id) {
    currentHistoryId = id;
    if (window.ShefaAudio) ShefaAudio.tick();
    renderHistory();
  }

  // ==================== 模块 7：软流层绝密档案室（0929rain + 60秒单篇焚毁） ====================
  function stopClassifiedTimer() {
    if (classifiedTimer) {
      clearInterval(classifiedTimer);
      classifiedTimer = null;
    }
  }

  function saveBurnedDocs() {
    try { ProfileStore.set(VAULT_BURNED_KEY, JSON.stringify(burnedDocs)); } catch (e) {}
  }

  function unlockClassified() {
    const inp = document.getElementById("vault-pass-input");
    const err = document.getElementById("vault-pass-err");
    if (!inp) return;
    const val = inp.value.trim().toLowerCase();
    if (val === "0929rain") {
      vaultUnlocked = true;
      if (window.Clues) Clues.mark("vault_pass");
      if (window.ShefaAudio) ShefaAudio.victory();
      renderClassified();
    } else {
      if (window.ShefaAudio) ShefaAudio.alarm();
      if (err) err.textContent = "❌ 密匙校验失败！禄位兵外围雷达已发出轻度波动。提示：前段来自 V4.0 人佘大决战人类胜利，后段来自 V2.0《微光火种》结局。";
    }
  }

  function openClassifiedDoc(id) {
    if (!vaultUnlocked) return;
    if (burnedDocs[id]) {
      if (window.ShefaAudio) ShefaAudio.alarm();
      return;
    }
    stopClassifiedTimer();
    activeClassifiedId = id;
    const doc = (window.SHEFAISM_HUMAN_CLASSIFIED || []).find(d => d.id === id);
    classifiedSecondsLeft = 60;
    praiseOffered = false;
    if (window.ShefaAudio) ShefaAudio.telegram();
    renderClassified();
    // 任务道具卷（H13）不触发60秒焚毁，可反复查阅
    if (!(doc && doc.noBurn)) startClassifiedTimer(id);
  }

  // 绝密卷宗倒计时（可被背诵续时复用）
  function startClassifiedTimer(id) {
    stopClassifiedTimer();
    classifiedTimer = setInterval(() => {
      classifiedSecondsLeft -= 1;
      const numEl = document.getElementById("vault-cd-num");
      const barEl = document.getElementById("vault-cd-fill");
      const wrapEl = document.getElementById("vault-timer-bar");
      if (numEl) numEl.textContent = `${classifiedSecondsLeft}s`;
      if (barEl) barEl.style.width = `${Math.max(0, Math.min(100, (classifiedSecondsLeft / 60) * 100))}%`;
      if (wrapEl && classifiedSecondsLeft <= 15) wrapEl.classList.add("danger");

      if (classifiedSecondsLeft <= 10 && classifiedSecondsLeft > 0) {
        if (window.ShefaAudio) ShefaAudio.tick();
      }
      // 倒数 5 秒：背诵 39 字歌颂语可获额外 3 分钟
      if (classifiedSecondsLeft === 5 && !praiseOffered) {
        praiseOffered = true;
        stopClassifiedTimer();
        offerPraiseExtension(id);
        return;
      }
      if (classifiedSecondsLeft <= 0) {
        // 选项 A：单篇超时永久焚毁，不影响其他未读卷宗
        stopClassifiedTimer();
        burnedDocs[id] = true;
        saveBurnedDocs();
        if (window.ShefaAudio) ShefaAudio.execRed();
        renderClassified();
      }
    }, 1000);
  }

  // 倒数5秒弹窗：背诵39字第一赞美语 → 延长3分钟
  function offerPraiseExtension(id) {
    const distractors = [
      "无限伟大无限光荣无限正确的万物导师宇宙天才世界领袖蛇光辉万岁万岁万万岁",
      "无限伟大无限光荣无限正确的万物导师宇宙天才世界领袖蛇光辉万寿无疆万岁",
      "无限光荣无限伟大无限正确的万物导师宇宙天才世界领袖蛇光辉万岁万岁万万岁万寿无疆"
    ];
    praiseOptions = [PRAISE_39].concat(distractors).sort(() => Math.random() - 0.5);
    showModal(
      "⏳ 【最后 5 秒 · 背诵歌颂语续时】",
      `<p style="font-size:13px;color:var(--ink-muted);line-height:1.8;margin-bottom:10px">
        禄位兵追踪雷达逼近。若你能一字不差背诵完整的 <strong>39 字《第一赞美语》</strong>，解密系统将为你额外争取 <strong>3 分钟</strong> 阅读时间。选错或放弃，倒计时立即继续。
      </p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
        ${praiseOptions.map((o, i) => `<button class="btn btn-sm" style="text-align:left;white-space:normal;line-height:1.6" onclick="ShefaApp.resolvePraise(${i},'${id}')">${"ABCD"[i]}. ${o}</button>`).join("")}
      </div>
      <div style="text-align:right"><button class="btn" onclick="ShefaApp.resolvePraise(-1,'${id}')">放弃 · 继续倒计时</button></div>`,
      false
    );
  }

  function resolvePraise(idx, id) {
    closeModal();
    const chosenText = idx >= 0 ? praiseOptions[idx] : "";
    if (idx >= 0 && chosenText === PRAISE_39) {
      classifiedSecondsLeft += 180; // +3 分钟
      if (window.ShefaAudio) ShefaAudio.victory();
      showModal("✅ 【背诵正确 · 续时成功】",
        `<p>39 字《第一赞美语》一字不差。玄武岩解密系统为你争取到额外 <strong>3 分钟</strong>——剩余 <strong>${classifiedSecondsLeft}s</strong>。</p>
         <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">继续阅读</button></div>`);
      startClassifiedTimer(id);
    } else {
      if (window.ShefaAudio) ShefaAudio.alarm();
      const numEl = document.getElementById("vault-cd-num");
      if (numEl) numEl.textContent = `${classifiedSecondsLeft}s`;
      startClassifiedTimer(id); // 继续倒数
    }
  }

  function closeClassifiedDoc() {
    stopClassifiedTimer();
    activeClassifiedId = null;
    if (window.ShefaAudio) ShefaAudio.tick();
    renderClassified();
  }

  function resetClassifiedVault() {
    if (!confirm("确定要重置软流层绝密档案室状态吗？（将清除已焚毁卷宗记录并可重新阅读全部 12 卷）")) return;
    stopClassifiedTimer();
    activeClassifiedId = null;
    burnedDocs = {};
    saveBurnedDocs();
    if (window.ShefaAudio) ShefaAudio.telegram();
    renderClassified();
  }

  function lockClassifiedVault() {
    stopClassifiedTimer();
    activeClassifiedId = null;
    vaultUnlocked = false;
    ProfileStore.remove(VAULT_UNLOCK_KEY);
    if (window.ShefaAudio) ShefaAudio.tick();
    renderClassified();
  }

  // ==================== 大楼/据点子栏目路由 ====================
  // 佘辉主义档案大楼：官方列传 / 奋斗史 / 地图 / 典籍 / 历史（后四者复用原 panel）
  function towerSection(sec) {
    if (sec === "tower") {
      switchTab("tower");
      markSubnav("tower-subnav", "tower");
      renderTower();
      return;
    }
    // gallery/map/scriptures/history/si_official/maps 作为大楼子栏目打开
    switchTab(sec);
    markSubnav("tower-subnav", sec);
    if (sec === "si_official") renderSIOfficial();
    if (sec === "maps" && window.WorldviewMaps) WorldviewMaps.render();
  }

  // 人类软流层据点：绝密卷宗 / 人类英雄传记 / 编纂者名录
  let classifiedSectionId = "vault";
  function classifiedSection(sec) {
    // 三个栏目同属软流层密室：未通过双段密匙，一律锁死
    if (!vaultUnlocked) {
      switchTab("classified");
      renderClassified();
      return;
    }
    classifiedSectionId = sec;
    switchTab("classified");
    markSubnav("classified-subnav", sec);
    const vault = document.getElementById("classified-container");
    const heroes = document.getElementById("heroes-container");
    const comp = document.getElementById("compilers-container");
    const demo = document.getElementById("democrats-container");
    if (vault) vault.style.display = sec === "vault" ? "" : "none";
    if (heroes) heroes.style.display = sec === "heroes" ? "" : "none";
    if (comp) comp.style.display = sec === "compilers" ? "" : "none";
    if (demo) demo.style.display = sec === "democrats" ? "" : "none";
    if (sec === "vault") renderClassified();
    else if (sec === "compilers") renderCompilers();
    else if (sec === "democrats") renderDemocrats();
    else renderHeroes();
  }

  function markSubnav(barId, activeSec) {
    const bar = document.getElementById(barId);
    if (!bar) return;
    bar.querySelectorAll(".subnav-tab").forEach(b => {
      const target = (b.getAttribute("onclick") || "").match(/'(tower|gallery|map|scriptures|history|vault|heroes)'/);
      b.classList.toggle("active", !!target && target[1] === activeSec);
    });
  }

  // 第二国际官方档案（档案大楼子栏目）
  function renderSIOfficial() {
    const root = document.getElementById("si-official-container");
    if (!root) return;
    const D = window.SECOND_INTERNATIONAL || {};
    const txt = D.officialArchive || "";
    const body = txt.split("=== CONTENT ===")[1] || "";
    const paras = body.split("\n\n").map(p => p.trim()).filter(Boolean);
    const html = paras.map(p => {
      if (p.startsWith("【") && p.includes("】")) return `<h3 style="font-size:14px;color:var(--green-bright);margin:16px 0 8px">${p.replace(/</g,"&lt;")}</h3>`;
      return `<p style="font-size:13px;line-height:2;text-align:justify;margin-bottom:9px">${p.replace(/</g,"&lt;")}</p>`;
    }).join("");
    root.innerHTML = `<div class="card"><div class="card-title"><span>🏛️ 理学冬时期的反动统治集团</span><span class="tag">官方定性 · 永久归档</span></div>
      <div style="font-size:12px;color:var(--ink-muted);line-height:1.8;margin-bottom:14px">蛇党党史清算局 · 关联 SV-16 理学冬 / SV-29 理学冬的反动集团 / 第二国际（119–124）</div>
      <div style="font-size:13px;line-height:2;max-height:70vh;overflow-y:auto;padding-right:8px">${html}</div></div>`;
  }

  // 民主卫士们（绝密卷宗子栏目）：第二国际五人的人类视角
  function renderDemocrats() {
    const root = document.getElementById("democrats-container");
    if (!root) return;
    const D = window.SECOND_INTERNATIONAL || {};
    const txt = D.humanArchive || "";
    const body = txt.split("=== CONTENT ===")[1] || "";
    const paras = body.split("\n\n").map(p => p.trim()).filter(Boolean);
    const html = paras.map(p => {
      if (p.startsWith("【") && p.includes("】")) return `<h3 style="font-size:14px;color:var(--green-bright);margin:16px 0 8px">${p.replace(/</g,"&lt;")}</h3>`;
      return `<p style="font-size:13px;line-height:2;text-align:justify;margin-bottom:9px">${p.replace(/</g,"&lt;")}</p>`;
    }).join("");
    root.innerHTML = `<div class="card"><div class="card-title"><span>🕊️ 理学冬时期的民主卫士们</span><span class="tag">人类视角 · 软流层绝密</span></div>
      <div style="font-size:12px;color:var(--ink-muted);line-height:1.8;margin-bottom:14px">软流层记录员抢救整理 · 官方称其为「反动统治集团」，我们记得他们本来的样子</div>
      <div style="font-size:13px;line-height:2;max-height:70vh;overflow-y:auto;padding-right:8px">${html}</div></div>`;
  }

  // 编纂者名录（绝密卷宗子栏目）：60位写下档案后被佘回收的人
  function renderCompilers() {
    const root = document.getElementById("compilers-container");
    if (!root) return;
    const C = window.COMPILERS || [];
    const byEnding = { she: C.filter(c => c.ending.includes("佘化")), soft: C.filter(c => c.ending.includes("押入")), phys: C.filter(c => c.ending.includes("物理")) };
    const card = (c) => `<div class="comp-card">
      <div class="comp-head"><span class="comp-name">${c.name}</span><span class="comp-en">${c.en}</span><span class="comp-idx">第 ${c.idx} 号</span></div>
      <div class="comp-ending">结局：${c.ending}</div>
      <div class="comp-story">${c.story}</div>
    </div>`;
    root.innerHTML = `<div class="compilers-wrap">
      <div class="card">
        <div class="card-title"><span>🕯️ 编纂者名录 · 那些写下档案然后消失的人</span><span class="tag">绝密 · 全 ${C.length} 人</span></div>
        <div class="comp-intro">
          <p>光辉国的官方档案从不署作者之名。典籍不署、列传不署、赞美语不署——理由是「无名之著」传统：真理不需要作者，因为真理来自领袖一人。</p>
          <p>但软流层抢救出的档案揭示了另一重真相：<strong>不是不需要署名，而是署名者已经不存在。</strong>每一个写完档案的编纂者，都在稿成之夕被佘回收——或被佘化、或被押入软流层、或被物理处理，不留踪迹。</p>
          <p>以下是所能确认的 ${C.length} 位编纂者。他们的名字从未出现在任何官方档案里，只存在于这份地下名录中。按结局分为三类：佘化 ${byEnding.she.length} 人、押入软流层 ${byEnding.soft.length} 人、物理处理 ${byEnding.phys.length} 人。</p>
          <p class="comp-warn">警告：阅读本名录时若感到某个名字眼熟，说明你已在官方档案的某个段落里，见过他写下的一句话。</p>
        </div>
      </div>
      <div class="card"><div class="card-title"><span>一、佘化 · 被回收为构件（${byEnding.she.length} 人）</span></div>
        <div style="font-size:12px;color:var(--ink-muted);line-height:1.8;margin-bottom:12px">他们没有被杀，而是被佘重新吸收为万物的一部分——多数成为禄位兵、誊抄构件或共振值守者。他们仍在运转，只是不再有名字。</div>
        ${byEnding.she.map(card).join("")}
      </div>
      <div class="card"><div class="card-title"><span>二、押入软流层 · 地底十二万米（${byEnding.soft.length} 人）</span></div>
        <div style="font-size:12px;color:var(--ink-muted);line-height:1.8;margin-bottom:12px">他们被送往地底，在燃料转化炉与岩浆通道之间，继续「为产作贡献」。他们的档案，是在软流层里被另一批编纂者抄出来的——而那些人后来也消失了。</div>
        ${byEnding.soft.map(card).join("")}
      </div>
      <div class="card"><div class="card-title"><span>三、物理处理 · 连灰烬都不留（${byEnding.phys.length} 人）</span></div>
        <div style="font-size:12px;color:var(--ink-muted);line-height:1.8;margin-bottom:12px">他们被视为思想不稳，连同手稿一并焚毁。官方档案里连他们曾经存在的痕迹都被抹去——这份名录是他们唯一留下的东西。</div>
        ${byEnding.phys.map(card).join("")}
      </div>
      <div class="card" style="border-color:var(--green-border)">
        <div class="card-title"><span>📌 持续更新说明</span></div>
        <div style="font-size:12.5px;color:var(--ink-muted);line-height:1.9">
          本名录随每一次档案更新而增补。每新增一批档案，必至少有一位编纂者在完成后消失——这是佘辉主义档案得以「干净」的代价。<br>
          下一次更新将在本名录新增至少 1 人次（每人 ≥300 字）。他们的姓名、身世与结局，将在写完的那一刻被记录在这里，然后本人归于沉寂。
        </div>
      </div>
    </div>`;
  }

  // 人类英雄传记（软流层据点栏目）：只渲染 HV 视角
  function renderHeroes() {
    const root = document.getElementById("heroes-container");
    if (!root) return;
    const B = window.BIOGRAPHIES || {};
    const heroes = [
      { id: "hv01", no: "HV-01", title: "理学冬", len: (B.hv01 || "").length },
      { id: "hv02", no: "HV-02", title: "白开复", len: (B.hv02 || "").length },
      { id: "hv03", no: "HV-03", title: "麦芒", len: (B.hv03 || "").length },
      { id: "hv04", no: "HV-04", title: "海兰余", len: (B.hv04 || "").length },
      { id: "hv05", no: "HV-05", title: "鳌祖卡", len: (B.hv05 || "").length },
      { id: "hv06", no: "HV-06", title: "山林寮", len: (B.hv06 || "").length },
      { id: "hv07", no: "HV-07", title: "七号五", len: (B.hv07 || "").length },
      { id: "hv08", no: "HV-08", title: "歪歪猪", len: (B.hv08 || "").length },
      { id: "hv09", no: "HV-09", title: "丰志铭", len: (B.hv09 || "").length },
      { id: "hv10", no: "HV-10", title: "杨陆毅", len: (B.hv10 || "").length },
      { id: "hv11", no: "HV-11", title: "班玄穹", len: (B.hv11 || "").length },
      { id: "hv12", no: "HV-12", title: "寮宇", len: (B.hv12 || "").length },
      { id: "hv13", no: "HV-13", title: "姚薇", len: (B.hv13 || "").length },
      { id: "hv14", no: "HV-14", title: "滕亥雕", len: (B.hv14 || "").length },
      { id: "hv15", no: "HV-15", title: "无名火种", len: (B.hv15 || "").length },
      { id: "hv16", no: "HV-16", title: "蛇光辉", len: (B.hv16 || "").length },
      { id: "hv17", no: "HV-17", title: "佘丽", len: (B.hv17 || "").length },
      { id: "hv18", no: "HV-18", title: "佘金鹏", len: (B.hv18 || "").length },
      { id: "hv19", no: "HV-19", title: "葡金", len: (B.hv19 || "").length },
      { id: "hv20", no: "HV-20", title: "佘头老", len: (B.hv20 || "").length },
      { id: "hv21", no: "HV-21", title: "棕同学", len: (B.hv21 || "").length },
      { id: "hv22", no: "HV-22", title: "流水名", len: (B.hv22 || "").length },
      { id: "hv23", no: "HV-23", title: "谈菊林", len: (B.hv23 || "").length },
      { id: "hv24", no: "HV-24", title: "玛格明", len: (B.hv24 || "").length },
      { id: "hv25", no: "HV-25", title: "禄位兵", len: (B.hv25 || "").length },
      { id: "hv26", no: "HV-26", title: "辉党宣教司", len: (B.hv26 || "").length },
      { id: "hv27", no: "HV-27", title: "辉党历法司", len: (B.hv27 || "").length },
      { id: "hv28", no: "HV-28", title: "白衣宪兵队", len: (B.hv28 || "").length },
      { id: "hv29", no: "HV-29", title: "第六席", len: (B.hv29 || "").length },
      { id: "hv30", no: "HV-30", title: "幸存者联盟", len: (B.hv30 || "").length }
    ];
    root.innerHTML = `
      <div class="card">
        <div class="card-title"><span>👁 人类英雄传记 · 人类视角（与佘辉主义档案大楼官修列传对照）</span><span class="tag">${heroes.length} / 30 篇上架</span></div>
        <p style="font-size:12.5px;color:var(--ink-muted);line-height:1.8;margin-bottom:14px">
          软流层先贤以人类立场立传，与佘辉主义档案大楼的官修定谳针锋相对。立场相反、事实互戳——这是作品的"罗生门"核心。每篇传阅限时 60 秒，倒数 5 秒可背 39 字《第一赞美语》续时 3 分钟；超时自动合卷（不永久焚毁，可重读）。
        </p>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${heroes.map(h => `
            <div class="card" style="padding:12px 14px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
                <div><span class="tag">${h.no}</span><strong style="margin-left:8px">${h.title}</strong>
                  <div style="font-size:12px;color:var(--ink-muted);margin-top:4px">全卷 ${h.len.toLocaleString()} 字</div></div>
                <button class="btn btn-sm btn-primary" onclick="ShefaApp.openHero('${h.id}')">调阅</button>
              </div>
            </div>`).join("")}
        </div>
      </div>`;
  }

  function heroName(id) {
    return {hv01: "理学冬", hv02: "白开复", hv03: "麦芒", hv04: "海兰余", hv05: "鳌祖卡", hv06: "山林寮", hv07: "七号五", hv08: "歪歪猪", hv09: "丰志铭", hv10: "杨陆毅", hv11: "班玄穹", hv12: "寮宇", hv13: "姚薇", hv14: "滕亥雕", hv15: "无名火种", hv16: "蛇光辉", hv17: "佘丽", hv18: "佘金鹏", hv19: "葡金", hv20: "佘头老", hv21: "棕同学", hv22: "流水名", hv23: "谈菊林", hv24: "玛格明", hv25: "禄位兵", hv26: "辉党宣教司", hv27: "辉党历法司", hv28: "白衣宪兵队", hv29: "第六席", hv30: "幸存者联盟"}[id] || id;
  }

  function stopHeroTimer() {
    if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
  }

  function renderHeroModal(id, name) {
    const B = window.BIOGRAPHIES || {};
    showModal(
      `【人类视角传记 · 60 秒传阅】${name}`,
      `<div id="hero-timer-bar" class="vault-timer-bar" style="margin-bottom:10px">
         <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-muted);margin-bottom:4px">
           <span>🕳️ 禄位兵雷达扫描中 · 传阅剩余</span><strong id="hero-cd-num" style="color:var(--green-bright)">${heroSecondsLeft}s</strong>
         </div>
         <div style="height:6px;background:#020a05;border-radius:3px;overflow:hidden"><div id="hero-cd-fill" style="height:100%;background:var(--green-bright);width:${Math.min(100, heroSecondsLeft / 60 * 100)}%;transition:width 1s linear"></div></div>
       </div>
       <div style="white-space:pre-wrap;font-size:13.5px;line-height:1.9;max-height:52vh;overflow:auto;padding-right:8px">${B[id] || ""}</div>
       <div style="margin-top:14px;text-align:right"><button class="btn btn-primary" onclick="ShefaApp.closeHeroDoc()">合卷安全撤离</button></div>`
    );
  }

  function startHeroTimer(id) {
    stopHeroTimer();
    heroTimer = setInterval(() => {
      if (!activeHeroId) { stopHeroTimer(); return; }
      heroSecondsLeft -= 1;
      const numEl = document.getElementById("hero-cd-num");
      const barEl = document.getElementById("hero-cd-fill");
      const wrapEl = document.getElementById("hero-timer-bar");
      if (numEl) numEl.textContent = heroSecondsLeft + "s";
      if (barEl) barEl.style.width = Math.max(0, Math.min(100, heroSecondsLeft / 60 * 100)) + "%";
      if (wrapEl && heroSecondsLeft <= 15) wrapEl.classList.add("danger");
      if (heroSecondsLeft <= 10 && heroSecondsLeft > 0 && window.ShefaAudio) ShefaAudio.tick();
      if (heroSecondsLeft === 5 && !heroPraiseOffered) {
        heroPraiseOffered = true;
        stopHeroTimer();
        offerHeroPraise(id);
        return;
      }
      if (heroSecondsLeft <= 0) {
        stopHeroTimer();
        activeHeroId = null;
        if (window.ShefaAudio) ShefaAudio.execRed();
        closeModal();
        showModal("⏰ 【传阅超时 · 卷宗自动合拢】",
          `<p style="line-height:1.8">禄位兵的雷达扫到了这间地下据点。你还没来得及读完 <strong>${heroName(id)}</strong> 的英雄传记，卷宗已自动合拢、退回书架。</p>
           <p style="font-size:12.5px;color:var(--ink-muted)">英雄传记不同于绝密卷宗——它不会永久焚毁。你随时可以重新调阅，但每一次都只有 60 秒。</p>
           <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">知道了</button></div>`);
      }
    }, 1000);
  }

  function openHero(id) {
    if (!vaultUnlocked) return; // 须先通过双段密匙校验
    const B = window.BIOGRAPHIES || {};
    if (!B[id]) return;
    stopHeroTimer();
    activeHeroId = id;
    heroSecondsLeft = 60;
    heroPraiseOffered = false;
    if (window.ShefaAudio) ShefaAudio.telegram();
    renderHeroModal(id, heroName(id));
    startHeroTimer(id);
  }

  function closeHeroDoc() {
    stopHeroTimer();
    activeHeroId = null;
    if (window.ShefaAudio) ShefaAudio.tick();
    closeModal();
  }

  // 英雄传记倒数 5 秒：背诵 39 字《第一赞美语》续时 3 分钟
  function offerHeroPraise(id) {
    const distractors = [
      "无限伟大无限光荣无限正确的万物导师宇宙天才世界领袖蛇光辉万岁万岁万万岁",
      "无限伟大无限光荣无限正确的万物导师宇宙天才世界领袖蛇光辉万寿无疆万岁",
      "无限光荣无限伟大无限正确的万物导师宇宙天才世界领袖蛇光辉万岁万岁万万岁万寿无疆"
    ];
    heroPraiseOptions = [PRAISE_39].concat(distractors).sort(() => Math.random() - 0.5);
    showModal(
      "⏳ 【最后 5 秒 · 背诵歌颂语续时】",
      `<p style="font-size:13px;color:var(--ink-muted);line-height:1.8;margin-bottom:10px">
        禄位兵追踪雷达逼近地下据点。若你能一字不差背诵完整的 <strong>39 字《第一赞美语》</strong>，解密系统将为你额外争取 <strong>3 分钟</strong> 传阅时间。选错或放弃，倒计时立即继续。
      </p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
        ${heroPraiseOptions.map((o, i) => `<button class="btn btn-sm" style="text-align:left;white-space:normal;line-height:1.6" onclick="ShefaApp.resolveHeroPraise(${i},'${id}')">${"ABCD"[i]}. ${o}</button>`).join("")}
      </div>
      <div style="text-align:right"><button class="btn" onclick="ShefaApp.resolveHeroPraise(-1,'${id}')">放弃 · 继续倒计时</button></div>`,
      false
    );
  }

  function resolveHeroPraise(idx, id) {
    closeModal();
    const chosenText = idx >= 0 ? heroPraiseOptions[idx] : "";
    if (idx >= 0 && chosenText === PRAISE_39) {
      heroSecondsLeft += 180;
      if (window.ShefaAudio) ShefaAudio.victory();
      showModal("✅ 【背诵正确 · 续时成功】",
        `<p>39 字《第一赞美语》一字不差。解密系统为你争取到额外 <strong>3 分钟</strong>——剩余 <strong>${heroSecondsLeft}s</strong>。</p>
         <div style="text-align:right;margin-top:12px"><button class="btn btn-primary" onclick="ShefaApp.resumeHeroDoc('${id}')">继续阅读</button></div>`);
    } else {
      if (window.ShefaAudio) ShefaAudio.alarm();
      const wrapEl = document.getElementById("hero-timer-bar");
      if (wrapEl) wrapEl.classList.remove("danger");
      renderHeroModal(id, heroName(id));
      startHeroTimer(id);
    }
  }

  function resumeHeroDoc(id) {
    closeModal();
    if (!activeHeroId) return;
    const wrapEl = document.getElementById("hero-timer-bar");
    renderHeroModal(id, heroName(id));
    startHeroTimer(id);
  }

  // ==================== 双视角传记库 ====================
  let activeBio = null; // 'sv16' | 'hv01' | null

  function renderTower() {
    const root = document.getElementById("tower-container");
    if (!root) return;
    const B = window.BIOGRAPHIES || {};
    // 佘辉主义档案大楼只陈列佘辉主义官方视角列传，绝不出现人类视角（敌对分子）文本
    const items = [
      { id: "sv01", no: "SV-01", title: "蛇光辉", person: "蛇光辉", len: (B.sv01 || "").length },
      { id: "sv02", no: "SV-02", title: "白开复", person: "白开复", len: (B.sv02 || "").length },
      { id: "sv03", no: "SV-03", title: "佘丽", person: "佘丽", len: (B.sv03 || "").length },
      { id: "sv04", no: "SV-04", title: "佘金鹏", person: "佘金鹏", len: (B.sv04 || "").length },
      { id: "sv05", no: "SV-05", title: "葡金", person: "葡金", len: (B.sv05 || "").length },
      { id: "sv06", no: "SV-06", title: "佘头老", person: "佘头老", len: (B.sv06 || "").length },
      { id: "sv07", no: "SV-07", title: "棕同学", person: "棕同学", len: (B.sv07 || "").length },
      { id: "sv08", no: "SV-08", title: "流水名", person: "流水名", len: (B.sv08 || "").length },
      { id: "sv09", no: "SV-09", title: "谈菊林", person: "谈菊林", len: (B.sv09 || "").length },
      { id: "sv10", no: "SV-10", title: "玛格明", person: "玛格明", len: (B.sv10 || "").length },
      { id: "sv11", no: "SV-11", title: "禄位兵总署", person: "禄位兵总署", len: (B.sv11 || "").length },
      { id: "sv12", no: "SV-12", title: "辉党宣教司", person: "辉党宣教司", len: (B.sv12 || "").length },
      { id: "sv13", no: "SV-13", title: "辉党历法司", person: "辉党历法司", len: (B.sv13 || "").length },
      { id: "sv14", no: "SV-14", title: "人类纯洁性肃反委员会", person: "人类纯洁性肃反委员会", len: (B.sv14 || "").length },
      { id: "sv15", no: "SV-15", title: "第六席候选制度", person: "第六席候选制度", len: (B.sv15 || "").length },
      { id: "sv16", no: "SV-16", title: "理学冬", person: "理学冬", len: (B.sv16 || "").length },
      { id: "sv17", no: "SV-17", title: "滕亥雕", person: "滕亥雕", len: (B.sv17 || "").length },
      { id: "sv18", no: "SV-18", title: "海兰余", person: "海兰余", len: (B.sv18 || "").length },
      { id: "sv19", no: "SV-19", title: "鳌祖卡", person: "鳌祖卡", len: (B.sv19 || "").length },
      { id: "sv20", no: "SV-20", title: "山林寮", person: "山林寮", len: (B.sv20 || "").length },
      { id: "sv21", no: "SV-21", title: "七号五", person: "七号五", len: (B.sv21 || "").length },
      { id: "sv22", no: "SV-22", title: "歪歪猪", person: "歪歪猪", len: (B.sv22 || "").length },
      { id: "sv23", no: "SV-23", title: "班玄穹", person: "班玄穹", len: (B.sv23 || "").length },
      { id: "sv24", no: "SV-24", title: "寮宇", person: "寮宇", len: (B.sv24 || "").length },
      { id: "sv25", no: "SV-25", title: "姚薇", person: "姚薇", len: (B.sv25 || "").length },
      { id: "sv26", no: "SV-26", title: "丰志铭", person: "丰志铭", len: (B.sv26 || "").length },
      { id: "sv27", no: "SV-27", title: "杨陆毅", person: "杨陆毅", len: (B.sv27 || "").length },
      { id: "sv28", no: "SV-28", title: "麦芒", person: "麦芒", len: (B.sv28 || "").length },
      { id: "sv29", no: "SV-29", title: "理学冬", person: "理学冬", len: (B.sv29 || "").length },
      { id: "sv30", no: "SV-30", title: "幸存者人类联盟", person: "幸存者人类联盟", len: (B.sv30 || "").length }
    ];
    if (activeBio && B[activeBio] && activeBio.startsWith("sv")) {
      const cur = items.find(x => x.id === activeBio);
      if (cur) {
        root.innerHTML = `
          <div class="card">
            <div class="card-title"><span>🏛️ 佘辉主义官方人物志 · ${cur.no} · ${cur.person}</span><button class="btn btn-sm" onclick="ShefaApp.closeBio()">返回目录</button></div>
            <h2 style="color:var(--green-bright);margin:10px 0;font-size:19px">${cur.title}</h2>
            <div style="font-size:12px;color:var(--ink-muted);margin-bottom:16px">${cur.person} ｜ 全卷 ${cur.len.toLocaleString()} 字 ｜ 立场：佘辉主义官方定谳</div>
            <div style="white-space:pre-wrap;font-size:14px;line-height:2;color:var(--ink-white);max-height:62vh;overflow:auto;padding-right:10px">${B[activeBio]}</div>
          </div>`;
        return;
      }
    }
    const row = x => `
      <div class="card" style="padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div>
            <span class="tag">${x.no}</span>
            <strong style="margin-left:8px">${x.title}</strong>
            <div style="font-size:12px;color:var(--ink-muted);margin-top:4px">${x.person} ｜ ${x.len.toLocaleString()} 字</div>
          </div>
          <button class="btn btn-sm btn-primary" onclick="ShefaApp.openBio('${x.id}')">调阅</button>
        </div>
      </div>`;
    root.innerHTML = `
      <div class="card">
        <div class="card-title"><span>🏛️ 佘辉主义档案大楼 · 官方人物志</span><span class="tag">${items.length} / 30 篇上架</span></div>
        <p style="font-size:13px;color:var(--ink-muted);line-height:1.8;margin-bottom:16px">
          本栏目陈列佘辉主义官方视角对佘方与人类人物的权威定谳。每篇 ≥ 5000 字，全部经蛇党党史清算局审定。<br>
          <strong>注意：</strong>人类视角的"敌对分子传记"绝不允许出现在本楼，一律密封于「④ 人类软流层据点 · 人类英雄传记」栏目。
        </p>
        <div class="confiscated-entry" onclick="ShefaApp.showConfiscatedList()">
          <div class="ce-ico">🛡️</div>
          <div class="ce-text">
            <div class="ce-title">禄位兵总署 · 缴获违禁品清单（公示）</div>
            <div class="ce-sub">本期查缴旧政权非法接入凭证若干 · 点击查阅，引以为戒</div>
          </div>
          <span class="ce-go">›</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">${items.map(row).join("")}</div>
      </div>`;
  }

  function openBio(id) {
    // 大楼只接受 SV 篇；HV 篇引导至人类软流层据点
    if (!id.startsWith("sv")) { switchTab("classified"); classifiedSection("heroes"); return; }
    if (!window.BIOGRAPHIES || !window.BIOGRAPHIES[id]) return;
    activeBio = id;
    renderTower();
  }
  function closeBio() { activeBio = null; renderTower(); }

  function renderClassified() {
    const root = document.getElementById("classified-container");
    if (!root) return;
    const docs = window.SHEFAISM_HUMAN_CLASSIFIED || [];

    if (!vaultUnlocked) {
      root.innerHTML = `
        <div class="vault-lock-box">
          <div style="font-size:38px; margin-bottom:8px;">🔐</div>
          <h2 style="color:#fde68a; letter-spacing:2px; margin-bottom:10px;">地下十二万米 · 软流层绝密档案室</h2>
          <p style="color:var(--ink-muted); font-size:13.5px; line-height:1.8;">
            此处封存着泛佘历 125 年终结前夜、软流层三百一十七位先贤用玄武岩夹层隐写术刻录的 <strong>13 卷《人族绝密材料》（含第13卷任务道具）</strong>。<br>
            为防禄位兵神经电流雷达截获，密门被双段密匙锁死：
          </p>
          <div style="text-align:left; background:#040d07; border:1px solid #451a03; padding:12px 14px; margin:14px 0; font-size:12.5px; color:#d6d3d1; line-height:1.75;">
            <div>🔑 <strong>前段密匙（4位）：</strong>在「① V4.0 人佘大决战」中扮演 <strong>人类阵营</strong> 达成「人性光芒计划」胜利后发放。</div>
            <div>🔑 <strong>后段密匙（4位）：</strong>在「② V2.0 五态光谱潜伏」中达成 <strong>《微光火种》</strong> 结局后由幸存者联盟发放。</div>
            <div>🔥 <strong>单篇超时焚毁铁律（选项 A）：</strong>解锁后开启任意单卷将触发 <strong>60 秒</strong> 禄位兵追踪倒计时；若未在 60 秒内点击「合卷安全撤离」，<strong>该卷将当场高温焚毁不可再读</strong>（其余卷宗不受影响）。</div>
          </div>
          <div class="vault-input-row">
            <input id="vault-pass-input" class="vault-input" type="password" placeholder="输入 8 位组合密匙"
              onkeydown="if(event.key==='Enter') ShefaApp.unlockClassified();" />
            <button class="btn btn-primary" onclick="ShefaApp.unlockClassified()">校验密匙 · 开启玄武岩密门</button>
          </div>
          <div id="vault-pass-err" style="min-height:20px; font-size:12.5px; color:#fca5a5;"></div>
        </div>
      `;
      return;
    }

    const burnedCount = docs.filter(d => burnedDocs[d.id]).length;
    const totalChars = docs.reduce((acc, d) => acc + d.content.replace(/\n/g, "").length, 0);

    // 正在阅读单卷或该卷刚刚被焚毁
    if (activeClassifiedId) {
      const doc = docs.find(d => d.id === activeClassifiedId);
      if (!doc) { activeClassifiedId = null; renderClassified(); return; }
      if (doc.noBurn && window.Clues) Clues.mark("h13_url"); // H13任务道具卷：发现逃生网址

      if (burnedDocs[doc.id]) {
        root.innerHTML = `
          <div class="card">
            <div class="burned-notice">
              <div style="font-size:44px; margin-bottom:10px;">🔥</div>
              <h2 style="color:#f87171; margin-bottom:10px;">【禄位兵追踪超时 · 单卷已碳化焚毁】</h2>
              <p style="max-width:560px; margin:0 auto 14px; font-size:14px; line-height:1.8;">
                你在 <strong>${doc.code}《${doc.trueTitle}》</strong> 中停留超过 60 秒！<br>
                为防止整座软流层档案室坐标暴露，玄武岩夹层已自动触发单篇自毁程序，该卷正文已在高温中化为灰烬（其余未焚毁卷宗仍可安全查阅）。
              </p>
              <button class="btn btn-primary" onclick="ShefaApp.closeClassifiedDoc()">返回绝密档案室目录</button>
            </div>
          </div>
        `;
        return;
      }

      root.innerHTML = `
        <div class="card">
          ${doc.noBurn ? `<div class="vault-timer-bar" style="border-color:var(--green-bright)">
            <div>
              <div style="font-size:12px;color:var(--green-bright);font-weight:bold">🔑 任务道具卷 · 不触发焚毁 · 可反复查阅</div>
              <div style="font-size:12px;color:var(--ink-muted);">当前查阅：${doc.code} · ${doc.author}</div>
            </div>
            <div><button class="btn btn-primary" onclick="ShefaApp.closeClassifiedDoc()">返回档案室目录</button></div>
          </div>` : `<div id="vault-timer-bar" class="vault-timer-bar ${classifiedSecondsLeft <= 15 ? "danger" : ""}">
            <div>
              <div style="font-size:12px; color:#fde68a; font-weight:bold;">⚠️ 禄位兵神经电流追踪倒计时（超时将永久焚毁本卷）</div>
              <div style="font-size:12px; color:var(--ink-muted);">当前潜伏阅览：${doc.code} · ${doc.author}</div>
            </div>
            <div style="display:flex; align-items:center; gap:14px;">
              <span id="vault-cd-num" class="vault-countdown-num">${classifiedSecondsLeft}s</span>
              <button class="btn btn-primary" onclick="ShefaApp.closeClassifiedDoc()">🏃 合卷安全撤离</button>
            </div>
            <div class="vault-progress-track">
              <div id="vault-cd-fill" class="vault-progress-fill" style="width:${(classifiedSecondsLeft / 60) * 100}%"></div>
            </div>
          </div>`}

          <div style="border-bottom:1px solid #78350f; padding-bottom:12px; margin-bottom:12px;">
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
              <span class="tag" style="border-color:#d97706; color:#fde68a;">${doc.code}</span>
              <span class="tag tag-muted">伪装封皮：${doc.disguiseTitle}</span>
              <span class="tag tag-muted">${doc.content.replace(/\n/g, "").length} 字</span>
            </div>
            <h2 style="color:#fde68a; font-size:20px; margin-top:4px;">${doc.trueTitle}</h2>
            <div style="font-size:12px; color:var(--ink-muted); font-family:var(--font-mono); margin-top:4px;">
              刻录者：${doc.author} ｜ 时间：${doc.date}
            </div>
          </div>
          <div style="margin-bottom:12px; padding:10px 12px; background:#140c05; border-left:3px solid #f59e0b; font-size:13px; color:#fde68a;">
            <strong>密档提要：</strong>${doc.summary}
          </div>
          <div class="scripture-body">${doc.noBurn ? doc.content.replace(/anti-she\.flash\.gov/g, `<span class="copy-url-wrap"><code class="copy-url">anti-she.flash.gov</code><button class="btn btn-sm btn-primary" onclick="ShefaApp.copyText('anti-she.flash.gov',this)">📋 复制</button></span>`) : doc.content}</div>
          <div style="margin-top:18px; text-align:right;">
            <button class="btn btn-primary" onclick="ShefaApp.closeClassifiedDoc()">${doc.noBurn ? "返回档案室目录" : "🏃 已铭记火种 · 立即合卷安全撤离"}</button>
          </div>
        </div>
      `;
      return;
    }

    // 已解锁目录视图
    root.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>🔓 软流层绝密档案室 · 《人族绝密材料》（共 ${docs.length} 卷 · ${totalChars.toLocaleString()} 字）</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="tag" style="border-color:${burnedCount > 0 ? "#ef4444" : "#22c55e"}; color:${burnedCount > 0 ? "#fca5a5" : "#86efac"};">
              完好：${docs.length - burnedCount} 卷 ｜ 已焚毁：${burnedCount} 卷
            </span>
            <button class="btn btn-sm" onclick="ShefaApp.resetClassifiedVault()">♻️ 重置焚毁记录</button>
            <button class="btn btn-sm" onclick="ShefaApp.lockClassifiedVault()">🔒 重新上锁</button>
          </div>
        </div>
        <div class="card" style="background:#031109;border-color:var(--green-bright);margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
            <div>
              <strong style="color:var(--green-bright)">👁 人类视角传记已移至独立栏目</strong>
              <p style="font-size:12.5px;color:var(--ink-muted);line-height:1.7;margin:6px 0 0">
                人类视角英雄传记已归入本据点的「人类英雄传记」栏目，与佘辉主义档案大楼的官修列传对照。每篇同样限时 60 秒、可背颂语续时。
              </p>
            </div>
            <button class="btn btn-sm btn-primary" onclick="ShefaApp.classifiedSection('heroes')">前往人类英雄传记 →</button>
          </div>
        </div>
        <p style="font-size:13px; color:var(--ink-muted); margin-bottom:8px;">
          所有卷宗表层均套有歌颂光辉国的伪装封皮，点击开启玄武岩夹层正文后将立即启动 <strong>60 秒倒计时</strong>。请在归零前点击「合卷安全撤离」，否则<strong>该卷将单篇永久焚毁</strong>！
        </p>
        <div class="vault-grid">
          ${docs.map(d => {
            const isBurned = !!burnedDocs[d.id];
            return `
              <div class="vault-card ${isBurned ? "burned" : ""}">
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:11.5px; color:${isBurned ? "#f87171" : "#fbbf24"}; margin-bottom:6px; font-family:var(--font-mono);">
                    <span>${d.code}</span>
                    <span>${isBurned ? "🔥 已超时焚毁" : d.content.replace(/\n/g, "").length + " 字"}</span>
                  </div>
                  <div style="font-size:13px; color:var(--ink-muted); margin-bottom:4px;">伪装：${d.disguiseTitle}</div>
                  <div style="font-size:15px; font-weight:bold; color:${isBurned ? "#9ca3af" : "#eaf2ea"}; text-decoration:${isBurned ? "line-through" : "none"};">
                    ${isBurned ? "【玄武岩夹层已高温碳化】" : d.trueTitle}
                  </div>
                  <div style="font-size:12px; color:var(--ink-dim); margin-top:6px;">${d.author}</div>
                </div>
                <button class="btn btn-sm ${isBurned ? "btn-danger" : "btn-primary"}"
                  onclick="ShefaApp.openClassifiedDoc('${d.id}')"
                  ${isBurned ? "disabled" : ""}>
                  ${isBurned ? "🔥 档案已焚毁不可读取" : "📂 潜入夹层阅读（60秒倒计时）"}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // 佘心堂常委名录（含通关永久刻名）
  function renderCouncil() {
    const el = document.getElementById("council-bar");
    if (!el) return;
    let extra = [];
    try { extra = JSON.parse(ProfileStore.get(COUNCIL_EXTRA_KEY) || "[]"); } catch (e) {}
    const all = SHEFAISM_DATA.council.concat(extra.map(n => ({ name: n, role: "新晋佘心堂常委（99.99%纯佘）", note: "玩家登神永久刻名" })));
    el.innerHTML = all.map(c => `<div class="council-chip" title="${c.note}"><strong>${c.name}</strong> <span style="color:var(--ink-muted); font-size:11px;">(${c.role})</span></div>`).join("");
  }

  function addCouncilMember(name) {
    let extra = [];
    try { extra = JSON.parse(ProfileStore.get(COUNCIL_EXTRA_KEY) || "[]"); } catch (e) {}
    if (!extra.includes(name)) {
      extra.push(name);
      ProfileStore.set(COUNCIL_EXTRA_KEY, JSON.stringify(extra));
    }
    renderCouncil();
  }

  // 600字世界观总序弹窗
  function showPreface() {
    // 展示过一次即记住（5.54）：刷新后不再弹序，直接进终端/VPN首页
    try { ProfileStore.set("shefaism31_preface_seen", "1"); } catch (e) {}
    showModal(
      "📜 《序 · 我们为何需要蛇光辉》",
      `<div style="font-size:13.8px; line-height:1.95; text-align:justify; max-height:60vh; overflow-y:auto; padding-right:8px;">
        <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:14px;letter-spacing:1px">━━ 世界观总序 · 定稿 · 面向每一个仍在追问的人 ━━</div>
        <p style="margin-bottom:11px;">你生活在公元二〇二六年。你拥有的选择，比历史上任何一代人都多。</p>
        <p style="margin-bottom:11px;">你想更快乐，于是有算法替你挑好每一秒的消遣；你想更健康，于是有芯片与药物许诺祛病与长生；你想被看见，于是有无数个舞台等你登台；你想不被遗忘，于是你把一生写进数据，交给机器保管。</p>
        <p style="margin-bottom:11px;">可是，你有没有在某个瞬间问过自己：这些满足，是你真正想要的，还是被精确计算出来、刚好能让你停下追问的？</p>
        <p style="margin-bottom:11px;"><strong style="color:var(--green-bright)">这是第一个问题。</strong></p>
        <p style="margin-bottom:11px;">从奴隶主义到封建主义，从资本主义到共产主义，一切主义都在回答同一个问题：人与人之间，该如何分配物质。它们争论的都是「物」——谁占有、谁分配、谁多谁少。它们把人当作能生产、能消费、能占有的存在，并以此为基础设计整个社会。</p>
        <p style="margin-bottom:11px;">二〇二六年的你，已经站在这些主义的尽头。物质被极大丰富地生产出来，过剩到需要被销毁；技术许诺用芯片抹去疾病、延缓死亡、改造身体乃至改造物质世界本身——一个赛博朋克式的未来，仿佛近在眼前。</p>
        <p style="margin-bottom:11px;">可是，当物质不再稀缺，当痛苦可以被屏蔽，当身体可以被重写——人，还剩什么？</p>
        <p style="margin-bottom:11px;">一个不再饥饿、不再疼痛、不再衰老的人，为什么反而会在深夜里感到一种说不清的空？当一切欲望都能被即时满足，欲望本身还剩下什么形状？当死亡被推迟，生命反而失去了它的刻度。</p>
        <p style="margin-bottom:11px;"><strong style="color:var(--green-bright)">这是第二个问题。</strong></p>
        <p style="margin-bottom:11px;">你大概已经察觉到了：最廉价的满足，不是来自财富，而是来自刺激。</p>
        <p style="margin-bottom:11px;">短视频、即时反馈、被设计得恰到好处的多巴胺——它们不需要你付出任何东西，只需要你交出时间。而它们在拿走时间的同时，也在悄悄拿走别的东西：你对自己本性的感知，你对「我究竟是谁」的确信，以及你与他人之间那种笨拙的、缓慢的、无法被加速的联结。</p>
        <p style="margin-bottom:11px;">当你习惯了被满足，你还愿意去爱一个具体的人吗？当你习惯了即时回应，你还能忍受另一个人真实的沉默与迟疑吗？</p>
        <p style="margin-bottom:11px;">廉价刺激不会杀死你。它只是让你慢慢地、心甘情愿地，变成一个更容易被满足、也更不像是人的东西。</p>
        <p style="margin-bottom:11px;"><strong style="color:var(--green-bright)">这是第三个问题。</strong></p>
        <p style="margin-bottom:11px;">那么，蛇光辉给出的答案——摒弃剩余时间、消灭私欲、把每一秒献给「产」——难道不也是一种被设计出来的刺激吗？</p>
        <p style="margin-bottom:11px;">如果「放下自我」能带来一种奇异的安宁，如果「不再选择」能让人摆脱选择的焦虑，那么这种安宁与那些让你停不下来的短视频，究竟有什么不同？</p>
        <p style="margin-bottom:11px;"><strong style="color:var(--green-bright)">这是第四个问题，</strong>也是最难回答的一个。佘辉主义并不回避它。相反，它把这个问题推到极致：如果一切满足都是刺激的变体，那么唯一诚实的做法，就是连「满足」本身也一并摒弃——不再追求快乐，也不再宣称自己在牺牲。剩下的，只有「产」本身，无声地运转。</p>
        <p style="margin-bottom:11px;">你未必同意。但你无法说这没有回答。</p>
        <p style="margin-bottom:11px;">最后一个问题：你正在读的这份档案，是谁写的？</p>
        <p style="margin-bottom:11px;">在这套卷帙浩繁的官方叙事背后，有一个从未被记下的名字。每一个写下「佘辉主义万古长存」的人，都在写完最后一行的当夜消失了——被佘化，被送进软流层，或者被处理得连灰烬都不留。典籍不署作者，因为作者已经不存在。</p>
        <p style="margin-bottom:11px;">所以这套档案是干净的，干净得没有任何人的痕迹。它读起来像是真理自己写下的。</p>
        <p style="margin-bottom:11px;">你现在明白了：在这个故事里，写历史的人，注定要被历史抹去。而你还愿意读下去，说明你想知道的，不只是蛇光辉是谁——还有那些消失的编纂者，究竟看见了什么。</p>
        <p style="margin-bottom:11px;">这，就是我们把它写下来的原因。</p>
      </div>
      <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center;">
        <label style="font-size:12.5px; color:var(--ink-muted); cursor:pointer;">
          <input type="checkbox" id="chk-hide-preface" /> 下次进入不再自动弹出
        </label>
        <button class="btn btn-primary" onclick="ShefaApp.closePreface()">前往身份校准 ›</button>
      </div>`
    );
  }

  function closePreface() {
    const chk = document.getElementById("chk-hide-preface");
    if (chk && chk.checked) ProfileStore.set("shefaism31_hide_preface", "1");
    closeModal();
    if (window.ShefaAudio) ShefaAudio.initHum();
    // 序读完后进入身份校准终端（已登录者直接进）
    if (window.IdentityApp) {
      if (IdentityApp.isAuthenticated()) IdentityApp.closeTerminal();
      else IdentityApp.openTerminal();
    }
  }

  // 离线素材工坊（支持本地导入图片、实时替换、重置与一键导出独立HTML）
  function openWorkshop() {
    const slots = [
      { key: "world-map", name: "光辉国国土全图 (assets/world-map.jpg)", fallback: "assets/world-map.jpg" },
      { key: "emblem", name: "光辉国圆形木刻国徽 (assets/emblem.png)", fallback: "assets/emblem.png" },
      { key: "leader", name: "蛇光辉肖像 (assets/leader.png)", fallback: "assets/leader.png" },
      { key: "leader-text", name: "三十九字领袖海报 (assets/leader-text.jpg)", fallback: "assets/leader-text.jpg" },
      { key: "luweibing", name: "无面禄位兵 (assets/luweibing.png)", fallback: "assets/luweibing.png" },
      { key: "vertical-sea", name: "垂直海木刻版画 (assets/vertical-sea.png)", fallback: "assets/vertical-sea.png" },
      { key: "bunkbeds", name: "千万叠罗汉宿舍 (assets/bunkbeds.png)", fallback: "assets/bunkbeds.png" },
      { key: "g05", name: "画廊05：佘心堂秘密全会 (assets/council-meeting.jpg)", fallback: "assets/council-meeting.jpg" },
      { key: "g06", name: "画廊06：按佘分配国民大会 (assets/congress.jpg)", fallback: "assets/congress.jpg" },
      { key: "g07", name: "画廊07：楼内垂直高铁 (assets/vertical-rail.jpg)", fallback: "assets/vertical-rail.jpg" },
      { key: "g08", name: "画廊08：极短电磁弹射跑道 (assets/runway.jpg)", fallback: "assets/runway.jpg" },
      { key: "g09", name: "画廊09：超高速万米电梯井 (assets/elevator.jpg)", fallback: "assets/elevator.jpg" },
      { key: "g10", name: "画廊10：第一二三超级工厂 (assets/factory.jpg)", fallback: "assets/factory.jpg" },
      { key: "g11", name: "画廊11：百万米光辉主体思想塔 (assets/thought-tower.jpg)", fallback: "assets/thought-tower.jpg" },
      { key: "g12", name: "画廊12：南半球遥望北回归线巨塔 (assets/south-view.jpg)", fallback: "assets/south-view.jpg" },
      { key: "g13", name: "画廊13：「佘光计划」全球战略图 (assets/global-plan.jpg)", fallback: "assets/global-plan.jpg" },
      { key: "g14", name: "画廊14：一百二十年锈车圣地 (assets/rust-car.jpg)", fallback: "assets/rust-car.jpg" },
      { key: "g15", name: "画廊15：剩余时间剥离钟楼与软流层深井 (assets/clock-well.jpg)", fallback: "assets/clock-well.jpg" }
    ];
    showModal(
      "🛠️ 离线素材工坊（建站者本地导入 & 一键导出上线）",
      `<p style="font-size:13px; color:var(--ink-muted); margin-bottom:12px;">
        4.2 版已内置全部 18 张高清木刻视觉资产。你仍可直接从电脑选择任意 PNG/JPG 图片实时替换下方资产（自动保存在本地浏览器缓存，刷新不丢失）。
      </p>
      <div>
        ${slots.map(s => `
          <div class="workshop-row">
            <div style="display:flex; align-items:center; gap:10px;">
              <img class="workshop-preview" id="ws-prev-${s.key}" src="${getAssetSrc(s.key, s.fallback)}" onerror="this.style.opacity=0.2" />
              <div>
                <strong>${s.name}</strong>
                <div style="font-size:11px; color:var(--ink-dim);">${customAssets[s.key] ? "已导入自定义本地图片" : "当前使用内置高清资产"}</div>
              </div>
            </div>
            <input type="file" accept="image/*" style="max-width:190px; font-size:12px;" onchange="ShefaApp.importAsset('${s.key}', this)" />
          </div>
        `).join("")}
      </div>
      <div style="margin-top:16px; display:flex; flex-wrap:wrap; gap:8px; justify-content:flex-end;">
        <button class="btn btn-sm" onclick="ShefaApp.resetAssets()">恢复全部默认资产</button>
        <button class="btn btn-primary btn-sm" onclick="ShefaApp.exportCustomJSON()">导出自定义素材 JSON 备份</button>
      </div>`
    );
  }

  function importAsset(key, input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      customAssets[key] = e.target.result;
      saveAssets();
      refreshLeaderPhoto();
      renderGallery();
      renderMap();
      const prev = document.getElementById("ws-prev-" + key);
      if (prev) { prev.src = e.target.result; prev.style.opacity = 1; }
    };
    reader.readAsDataURL(file);
  }

  function resetAssets() {
    customAssets = {};
    ProfileStore.remove(ASSET_STORE_KEY);
    refreshLeaderPhoto();
    renderGallery();
    renderMap();
    openWorkshop();
  }

  function exportCustomJSON() {
    const blob = new Blob([JSON.stringify(customAssets, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "shefaism31_custom_assets.json";
    a.click();
  }

  function refreshLeaderPhoto() {
    const img = document.getElementById("leader-photo-img");
    if (img) img.src = getAssetSrc("leader", "assets/leader.png");
    const emb = document.getElementById("emblem-img");
    if (emb) emb.src = getAssetSrc("emblem", "assets/emblem.png");
  }

  // 通用弹窗
  function showModal(title, html, isExec = false) {
    const ov = document.getElementById("global-modal");
    const box = document.getElementById("global-modal-box");
    const t = document.getElementById("global-modal-title");
    const b = document.getElementById("global-modal-body");
    if (!ov) return;
    box.classList.toggle("exec-modal", !!isExec);
    t.textContent = title;
    b.innerHTML = html;
    ov.classList.add("open");
  }

  function closeModal() {
    const ov = document.getElementById("global-modal");
    if (ov) ov.classList.remove("open");
    document.dispatchEvent(new Event("shefaism:modalclosed"));
  }
  // 全局浮层通知（成就解锁/事件反馈）；全项目统一调用 ShefaApp.toast()
  function toast(html, cls) {
    const layer = document.getElementById("toast-layer");
    if (!layer) return;
    const el = document.createElement("div");
    el.className = "ce-toast" + (cls ? " " + cls : "");
    el.innerHTML = html;
    layer.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 3800);
  }
  function copyText(text, btn) {
    const done = () => { if (btn) { const old = btn.textContent; btn.textContent = "✓ 已复制"; setTimeout(() => btn.textContent = old, 1500); } };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, done); }
      else {
        const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta); done();
      }
    } catch (e) { done(); }
  }

  // 禄位兵总署 · 缴获违禁品清单（官方立场：缉拿反动、警示构件，严禁尝试接入）
  function showConfiscatedList() {
    showModal(
      "🛡️ 禄位兵总署 · 缴获违禁品清单（节选）",
      `<div style="font-size:12.5px;line-height:1.95;text-align:justify;color:var(--ink-white)">
        <p>茲公布本期查缴之反动物品，供全境构件引以为戒。凡窝藏、传播、仿制下列物品者，一律按思想不稳论处。</p>
        <p><b style="color:var(--green-bright)">查缴项一 · 旧政权「VPN」接入凭证</b><br>
        反动分子试图借旧时代镜像节点传播腐朽言论。本署已破获其接入暗号，共两段：<br>
        <b>「Anti」（查获于云端霓虹布告）</b> 与 <b>「She」（查获于议会宣誓词残页）</b>；<br>
        二段拼合即其非法接入凭证。此暗号已被本署全文收录、列为禁语。</p>
        <p>禄位兵总署敬告：旧政权之所谓「自由」「民主」「永生」，皆麻痹心智之毒饵。<br>
        本署已于全境终端顶部增设 <b style="color:#fde68a">⑥ VPN 监测点</b>，凡已完成身份校准之构件皆可见。<br>
        该监测点设有「节点接入」地址栏：完整非法地址本署不予公示，仅存档于绝密卷宗第十三卷，供构件辨识警惕。</p>
        <p style="font-size:11px;color:var(--ink-muted)">—— 蛇党党史清算局 · 禄位兵总署 联合公示 · 泛佘历125年</p>
      </div>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">已知悉，坚决抵制</button></div>`
    );
  }

  function toggleAudio() {
    if (!window.ShefaAudio) return;
    const muted = ShefaAudio.toggleMute();
    const btn = document.getElementById("btn-audio");
    if (btn) btn.textContent = muted ? "🔇 音效：静音" : "🔊 音效：开启";
  }

  function setAudioVolume(val) {
    if (!window.ShefaAudio) return;
    ShefaAudio.setVolume(parseFloat(val) / 100);
    const label = document.getElementById("vol-label");
    if (label) label.textContent = Math.round(parseFloat(val)) + "%";
  }

  function toggleBgm() {
    if (!window.ShefaAudio) return;
    const on = ShefaAudio.toggleBgm();
    const btn = document.getElementById("btn-bgm");
    if (btn) btn.textContent = on ? "🎵 BGM：开启" : "🎵 BGM：关闭";
  }

  function setBgmVolume(val) {
    if (!window.ShefaAudio) return;
    ShefaAudio.setBgmVolume(parseFloat(val) / 100);
  }
  // 官方 BGM 曲目面板：4首真实录音，可点选/上下曲
  function showBgmPanel() {
    if (!window.ShefaAudio) return;
    const cur = ShefaAudio.currentBgm();
    const list = ShefaAudio.bgmTrackList();
    showModal("🎵 全境背景共振 · 官方曲目",
      `<div class="bgm-panel">
        <div class="bgm-now">当前：${cur.name}<br><span>${cur.en}</span></div>
        <div class="bgm-list">${list.map((t, i) => `<div class="bgm-row ${i === cur.index ? "on" : ""}" onclick="ShefaApp.selectBgmTrack(${i})">
          <b>${String(i + 1).padStart(2, "0")}. ${t.name}</b><span>${t.en}</span>${i === cur.index ? "　◀ 正在播放" : ""}</div>`).join("")}</div>
        <div class="bgm-note">曲目经禄位兵总署审定，全境循环播放，用以恒定构件之思想频率。切歌不须申请。</div>
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end;flex-wrap:wrap">
        <button class="btn" onclick="ShefaApp.prevBgmTrack()">‹ 上一曲</button>
        <button class="btn" onclick="ShefaApp.nextBgmTrack()">下一曲 ›</button>
        <button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭</button>
      </div>`
    );
  }
  function syncBgmBtn() {
    const btn = document.getElementById("btn-bgm");
    if (btn && window.ShefaAudio) btn.textContent = ShefaAudio.isBgmOn() ? "🎵 BGM：开启" : "🎵 BGM：关闭";
  }
  // 顶部常驻「限制出境」倒计时：任何页面都可见，每秒刷新，结束自动隐藏
  function startBanIndicator() {
    const el = document.getElementById("ban-indicator");
    const num = document.getElementById("ban-countdown");
    if (!el || !num) return;
    const tick = () => {
      const rem = (window.TimeTravel && TimeTravel.banRemaining && TimeTravel.banRemaining()) || 0;
      if (rem > 0) {
        el.style.display = "block";
        const totalSec = Math.ceil(rem / 1000);
        const m = Math.floor(totalSec / 60), s = totalSec % 60;
        num.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
      } else {
        el.style.display = "none";
      }
    };
    tick();
    setInterval(tick, 1000);
  }
  function selectBgmTrack(i) { if (window.ShefaAudio) { ShefaAudio.selectBgm(i); syncBgmBtn(); showBgmPanel(); } }
  function nextBgmTrack() { if (window.ShefaAudio) { ShefaAudio.nextBgm(); syncBgmBtn(); showBgmPanel(); } }
  function prevBgmTrack() { if (window.ShefaAudio) { ShefaAudio.prevBgm(); syncBgmBtn(); showBgmPanel(); } }

  function init() {
    refreshLeaderPhoto();
    renderHome();
    startTowerHeightTicker();
    renderCouncil();
    renderGallery();
    renderMap();
    renderScriptures();
    renderHistory();
    renderClassified();
    renderHeroes();
    renderTower();
    markSubnav("tower-subnav", "tower");
    markSubnav("classified-subnav", "vault");
    GameV2.render();
    if (window.GameV4) GameV4.render();
    if (window.GameV3) GameV3.render();
    startIdleCalendar();
    startBanIndicator();
    typeWelcome();
    startResonanceCounter();
    startReviewCountdown();
    startFooterEcho();
    startIdleAlarm();
    firstGreeting();

    // 领袖悬停联动底层巨痣加速搏动
    const emb = document.getElementById("leader-emblem");
    if (emb) {
      emb.addEventListener("mouseenter", () => document.body.classList.add("leader-hovered"));
      emb.addEventListener("mouseleave", () => document.body.classList.remove("leader-hovered"));
    }

    // 成就自动核验：登录后每20秒扫描一次状态，数值/进度达标即点亮并弹通知
    if (window.Achievements) {
      setTimeout(() => { Achievements.checkAll(); if (window.Clues) Clues.refreshBadge(); }, 1200);
      setInterval(() => {
        if (window.IdentityApp && IdentityApp.isAuthenticated()) {
          Achievements.checkAll();
          if (window.Clues) Clues.refreshBadge();
        }
      }, 20000);
    }
    if (window.Clues) Clues.refreshBadge();
    // 身份访问控制 + 进站流程
    if (window.ValueBoost) ValueBoost.refreshHeader();
    if (window.AdminPanel) AdminPanel.install();
    if (window.VPN) VPN.injectButton();
    if (window.IdentityApp) {
      IdentityApp.applyAccessControl();
      const prefaceSeen = ProfileStore.get("shefaism31_preface_seen") || ProfileStore.get("shefaism31_hide_preface");
      if (!prefaceSeen) {
        showPreface(); // 首次访问：序 → closePreface → 终端
      } else if (!IdentityApp.getIdentity()) {
        IdentityApp.openTerminal(); // 已看过序但无身份 → 直接进终端校准
      }
      // 已看过序且有身份 → 什么都不做，直接落在当前界面（restoreView 恢复上次 tab/VPN）
    }
    // 刷新后恢复上次界面（序/终端已在处理中则不打断）
    restoreView();
  }

  // 刷新后恢复上次界面（5.49）：只恢复主站 tab + VPN 层，不恢复子栏目/弹窗/唱票进度
  function restoreView() {
    const RESTRICTED = ["v4", "v2", "v3", "time", "tower", "classified"];
    const authed = !!(window.IdentityApp && IdentityApp.isAuthenticated());
    // 主站 tab：切底层 panel 不影响上方序弹窗，关掉序后即为恢复的界面
    try {
      const tab = ProfileStore.get("shefaism_current_tab");
      if (tab && tab !== "home" && !(RESTRICTED.indexOf(tab) >= 0 && !authed)) {
        switchTab(tab);
      }
    } catch (e) {}
    // VPN 层：已激活且上次处于打开状态 → 恢复显示（若身份终端/序弹窗开着，延后到关闭后）
    if (window.VPN && VPN.isActivated()) {
      let s = null;
      try { s = JSON.parse(ProfileStore.get("shefaism_vpn_state") || "null"); } catch (e) {}
      if (s && s.active) {
        // 唱票中刷新 → 回退到投票页重开（进度无法跨刷新恢复）
        if (s.election && s.election.stage === "count") {
          s.election.stage = "vote";
          try { ProfileStore.set("shefaism_vpn_state", JSON.stringify(s)); } catch (e) {}
        }
        const applyVpn = () => { document.body.classList.add("vpn-on"); VPN.render(); };
        const modalOpen = document.getElementById("global-modal") && document.getElementById("global-modal").classList.contains("open");
        if (modalOpen) {
          // 序弹窗关闭后再显示 VPN 层
          document.addEventListener("shefaism:modalclosed", applyVpn, { once: true });
        } else {
          applyVpn();
        }
      }
    }
  }

  window.addEventListener("DOMContentLoaded", init);

  return {
    switchTab, showModal, closeModal, toast, showPreface, closePreface, showConfiscatedList, copyText, renderHome, restoreView,
    openGalleryItem, selectLandmark, openMapLightbox, openScripture, toggleAutoScroll,
    openHistoryChapter, unlockClassified, openClassifiedDoc, closeClassifiedDoc,
    renderTower, openBio, closeBio, towerSection, classifiedSection, renderHeroes, openHero,
    closeHeroDoc, resolveHeroPraise, resumeHeroDoc, openAgenda, openAgendaMore, showAllAgenda, openParty, openPartyMore, toggleStateSymbols, showStateSymbol, playAnthem, stopAnthem, nextQuote, openReportModal, submitReport, confirmGreeting, resolveIdle, emblemSVG, flagSVG, castVote, openLightMapFull, openIdGenerator, generateId, detectWindowJump, renderCompilers, renderSIOfficial, renderDemocrats,
    offerPraiseExtension, resolvePraise,
    resetClassifiedVault, lockClassifiedVault,
    openWorkshop, importAsset, resetAssets, exportCustomJSON,
    toggleAudio, setAudioVolume, toggleBgm, setBgmVolume, showBgmPanel, selectBgmTrack, nextBgmTrack, prevBgmTrack, startBanIndicator, getAssetSrc, addCouncilMember
  };
})();
