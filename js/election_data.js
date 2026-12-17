// ============================================================================
// Shefaism 5.31 · 选举数据层：执政联盟规则 / 常委候选池 / 喽啰池 / 主张
// ============================================================================
window.ElectionData = (function () {
  "use strict";

  // ---- 通用执政联盟规则（仅用于理学冬时期多党制；三票恒定三党不用）----
  // 排名前三=执政联盟占90%(按三党票比分配)；第四第五=参议联盟各5%；第六起落选
  // 整数席位分配：四舍五入；.5平局给票数优势方；票数相等则取消该席
  function integerSeats(entries, total) {
    // entries: [{id, exact, votes}]  exact = 理论席位(可小数)
    const base = entries.map(e => ({ ...e, floor: Math.floor(e.exact), frac: e.exact - Math.floor(e.exact) }));
    const out = {};
    base.forEach(e => out[e.id] = e.floor);
    let remaining = total - base.reduce((s, e) => s + e.floor, 0);
    // 按小数部分从大到小补齐；.5 平局时票数优势方优先；票数相等取消该席
    const order = base.slice().sort((x, y) => {
      if (Math.abs(y.frac - x.frac) > 1e-9) return y.frac - x.frac;
      return (y.votes || 0) - (x.votes || 0);
    });
    for (let i = 0; i < remaining && i < order.length; i++) {
      const e = order[i];
      // .5 平局（frac≈0.5 且与下一名 frac 相同、票数相同）→ 取消该席
      const next = order[i + 1];
      if (next && Math.abs(e.frac - next.frac) < 1e-9 && Math.abs((e.votes || 0) - (next.votes || 0)) < 1e-9) {
        continue; // 取消该席
      }
      out[e.id] += 1;
    }
    return out;
  }

  function allocateCoalition(parties) {
    const sorted = parties.slice().sort((a, b) => b.votes - a.votes);
    const top3 = sorted.slice(0, 3);
    const top3Votes = top3.reduce((s, p) => s + p.votes, 0) || 1;
    const senateIds = sorted.slice(3, 5).map(p => p.id);
    const outIds = sorted.slice(5).map(p => p.id);
    // 执政90席 + 参议两席各5 = 100席，统一整数化
    const entries = top3.map(p => ({ id: p.id, votes: p.votes, exact: 90 * p.votes / top3Votes }));
    senateIds.forEach(id => { const p = sorted.find(x => x.id === id); entries.push({ id, votes: p.votes, exact: 5 }); });
    const seats = integerSeats(entries, 100);
    outIds.forEach(id => seats[id] = 0);
    return { seats, order: sorted.map(p => p.id),
      ruling: top3.map(p => p.id), senate: senateIds, out: outIds };
  }

  // ---- 理学冬时期常委候选池：10人（理学冬自动入常不在池内）----
  // 5党各1人 + 5名无党籍（杜撰），选前4
  const VPN_COUNCIL = [
    { id: "jose",    name: "何塞·阿尔瓦雷斯", en: "José Álvarez", party: "硕学进步党", color: "#4dd0ff", claim: "计算即秩序，让每一分资源流入正确的齿轮。", bio: "硕学进步党首席候选人，算法治理架构师。" },
    { id: "ingrid",  name: "英格丽德·维贝克", en: "Ingrid Vibeck", party: "生命伦理党", color: "#7fff9f", claim: "延寿应有边界，伦理先于科技一步。", bio: "生命伦理党领袖，芯片伦理审查的发起者。" },
    { id: "mustafa", name: "穆斯塔法·卡迪尔", en: "Mustafa Kadir", party: "效率与劳动党", color: "#ffd54f", claim: "技术为劳动服务，不为延寿执念。", bio: "第三超级工厂工人代表，劳工出身的常委。" },
    { id: "sophie",  name: "苏菲·陈", en: "Sophie Tran", party: "公民理性党", color: "#ff8a8a", claim: "良政来自公开辩论，辩论来自理性公民。", bio: "公民理性党候选人，议会辩论常客。" },
    { id: "doubov",  name: "亚历山大·杜波夫", en: "Alexandre Doubov", party: "科学美学党", color: "#c792ea", claim: "让美永续，让身体成为永恒的艺术品。", bio: "科学美学党党魁，城市美化计划设计者。" },
    { id: "yan",     name: "严复生", en: "Yen Fusheng", party: "无党籍", color: "#8ab4f8", claim: "愿做一颗永不生锈的齿轮，转到哪里都发光。", bio: "退休芯片工程师，首批国产芯片的主设计师。" },
    { id: "mok",     name: "莫清仪", en: "Mok Ching-yee", party: "无党籍", color: "#f8b888", claim: "软流层的共振，也需要有人守到最后。", bio: "软流层共振中继站前站长，驻守地下十七年。" },
    { id: "tang",    name: "唐隐之", en: "Tang Yin-chih", party: "无党籍", color: "#b39ddb", claim: "硕学不问出身，隐士亦可入阁。", bio: "无党籍硕学隐士，著《余论》三卷后销声匿迹。" },
    { id: "pang",    name: "彭万金", en: "Pang Wan-jin", party: "无党籍", color: "#a5d6a7", claim: "让每一间百货橱窗，都陈列永生的承诺。", bio: "云端百货业巨子，宴会常客，形塑奢靡风尚。" },
    { id: "ho",      name: "何静姝", en: "Ho Ching-shu", party: "无党籍", color: "#ef9a9a", claim: "让营养膏也有家的味道，让底层也有尊严。", bio: "营养膏配给员，底层宿舍出身的无党籍新星。" }
  ];

  // ---- 三票选举：蛇光辉不参选（领袖无需选举）----
  // 4名可竞选领袖（白开复 + 佘方三人）+ 常委候选池
  const LEADERS_3 = [
    { id: "bak", name: "白开复", en: "Kaifu Bak", claim: "二百年的等待，只为把信任交还给信任。", who: "二号领袖" },
    { id: "li", name: "佘丽", en: "She Li", claim: "佘性光芒，照彻每一个角落。", who: "佘方元老" },
    { id: "tou", name: "佘头老", en: "She Toulao", claim: "不出头，是最高的团结。", who: "佘方元老" },
    { id: "jin", name: "葡金", en: "Pu Jin", claim: "金玉其外，纯佘其中。", who: "佘方元老" }
  ];

  // 人佘大决战佘方人物（进常委候选池）
  const HERO_SHE = [
    { name: "佘丽", en: "She Li" }, { name: "佘头老", en: "She Toulao" },
    { name: "葡金", en: "Pu Jin" }, { name: "白开复", en: "Kaifu Bak" },
    { name: "流水名", en: "Ming Water" }, { name: "禄位兵总署", en: "She-defender HQ" },
    { name: "辉党宣教司", en: "Glory Propaganda" }, { name: "白衣宪兵队", en: "White Guard" }
  ];

  // 20名佘阵营喽啰（多姓佘+外文名，偶尔当选）
  const LACKEYS = [
    { name: "佘为民", en: "She Weimin" }, { name: "佘承志", en: "She Chengzhi" },
    { name: "佘光辉", en: "She Guanghui" }, { name: "佘守拙", en: "She Shouzhuo" },
    { name: "佘铁柱", en: "She Tiezhu" }, { name: "佘玉兰", en: "She Yulan" },
    { name: "佘建设", en: "She Jianshe" }, { name: "佘红梅", en: "She Hongmei" },
    { name: "佘跃进", en: "She Yuejin" }, { name: "佘卫东", en: "She Weidong" },
    { name: "Sheila Tan", en: "Sheila Tan" }, { name: "Shelly Wong", en: "Shelly Wong" },
    { name: "Shayne Lau", en: "Shayne Lau" }, { name: "Sheldon Ko", en: "Sheldon Ko" },
    { name: "Shirley Yeo", en: "Shirley Yeo" }, { name: "Sheena Lim", en: "Sheena Lim" },
    { name: "Shannon Wu", en: "Shannon Wu" }, { name: "Sheena Chan", en: "Sheena Chan" },
    { name: "Sheldon Yu", en: "Sheldon Yu" }, { name: "Shelby Cheung", en: "Shelby Cheung" }
  ];

  const SHE_CLAIMS = [
    "愿为佘之光做一颗永不生锈的齿轮。", "把每一句赞美语，刻进工作的节拍里。",
    "我的岗位就是佘的意志，绝不偏差半分。", "让效率与纯佘同频，让群众与领袖同心。",
    "以科技之名，行佘之实。", "不求闻达，只求不出头。",
    "把余暇交给国家，把生命交给佘。", "每一秒都献给生产效率。",
    "服从即自由，校准即幸福。", "愿做永生洪流中一滴纯净的水。"
  ];

  // V3常委候选池（5.56）：共8人 = 5位佘方英雄(取自人佘大决战佘方英雄库) + 3位喽啰，每局随机
  // 通关后 withSixth 追加玩家 → 9人
  function pickCouncilPool(n) {
    const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const heroes = shuffle(HERO_SHE).slice(0, 5).map(x => ({ x, kind: "leader" }));
    const lackeys = shuffle(LACKEYS).slice(0, 3).map(x => ({ x, kind: "lackey" }));
    const all = heroes.concat(lackeys);
    return all.map(({ x, kind }, i) => ({
      id: "pool" + i,
      name: x.name, en: x.en, kind,
      claim: kind === "leader" ? SHE_CLAIMS[i % SHE_CLAIMS.length] : (SHE_CLAIMS[(i + 3) % SHE_CLAIMS.length]),
      color: "#" + ((i * 37 + 11) % 9 > 6 ? "8ab4f8" : (i % 2 ? "a5d6a7" : "ef9a9a"))
    }));
  }

  // ---- 第六常委：V2「佘心堂第六席」通关的玩家构件 ----
  const SIXTH_KEY = "shefaism_council_winner";
  function getSixthSeat() {
    try { const v = ProfileStore.get(SIXTH_KEY); return v || null; } catch (e) { return null; }
  }
  function setSixthSeat(name) { try { if (name) ProfileStore.set(SIXTH_KEY, name); else ProfileStore.remove(SIXTH_KEY); } catch (e) {} }
  // 玩家进候选池：基础权重2.2（V2第六席路径）
  // 佘历传教每通关1关加成（PartyBoost），最多+40%权重 → 当选概率进一步提升
  function withSixth(pool) {
    const sixth = getSixthSeat();
    if (!sixth) return pool;
    let boost = 0;
    try {
      const p = JSON.parse(ProfileStore.get("shefaism_timeprogress") || "null");
      if (p && p.partyBoost) boost = p.partyBoost;
    } catch (e) {}
    const weight = 2.2 * (1 + boost / 100); // +40% → 3.08
    return pool.concat([{ id: "sixth", name: sixth, en: "The Sixth", kind: "sixth",
      claim: "以纯佘之身，永居第六席——佘心堂的完美构件。", color: "#ffd54f", weight }]);
  }

  // ==========================================================================
  // 5.43 · 理学冬议会选举重构：10党池 / 每局6党 / 佘党资格 / 候选人扩容
  // ==========================================================================

  // ---- 10党池：佘党(三党合一) + 现有5党 + 新增4党 ----
  // 佘党固定参选；其余9党每局随机抽5，合计6党
  const PARTY_POOL_10 = [
    { id: "she",  name: "佘党", en: "She Party", cand: "佘尔顿", slogan: "万物归佘，三党同主", claim: "蛇党、光党、辉党合一为佘党，以民主政治之形，行佘有制之实。", color: "#34d399", isShe: true },
    { id: "tech", name: "硕学进步党", en: "Progressive Technocrats", cand: "何塞·阿尔瓦雷斯", slogan: "计算即秩序，硕学即未来", claim: "计算即秩序，让算法为每一个公民规划最优人生。", color: "#4dd0ff" },
    { id: "med",  name: "生命伦理党", en: "Bioethics Party", cand: "英格丽德·维贝克", slogan: "延寿有边界，伦理先于科技", claim: "延寿须有边界，伦理先于科技一步。", color: "#7fff9f" },
    { id: "labor",name: "效率与劳动党", en: "Efficiency & Labour", cand: "穆斯塔法·卡迪尔", slogan: "技术为劳动服务", claim: "技术为劳动服务，让工人先于芯片获得尊严。", color: "#ffd54f" },
    { id: "civic",name: "公民理性党", en: "Civic Reason", cand: "苏菲·陈", slogan: "良政来自公开辩论", claim: "良政来自公开辩论，真理越辩越明。", color: "#ff8a8a" },
    { id: "arts", name: "科学美学党", en: "Scientific Aesthetics", cand: "亚历山大·杜波夫", slogan: "让美永续", claim: "让美永续，让身体成为永恒的艺术品。", color: "#c792ea" },
    // 新增4党
    { id: "consume", name: "永续消费党", en: "Perpetual Consumption", cand: "关豆蔻", slogan: "消费即存在，橱窗即真理", claim: "永续的消费是永续的幸福，百货的灯火永不熄灭。", color: "#ffb74d" },
    { id: "obey",   name: "静默服从党", en: "Silent Obedience", cand: "石井默", slogan: "服从即自由，静默即美德", claim: "不出声者最纯洁，不提问者最高效——静默是公民的最高礼节。", color: "#90a4ae" },
    { id: "chip",   name: "芯片永生党", en: "Chip Immortality", cand: "薇拉·科瓦奇", slogan: "剥离肉身，永续于硅", claim: "肉身会锈，芯片不朽；把意识刻进硅片，人便不再有终点。", color: "#4db6ac" },
    { id: "order",  name: "秩序工程党", en: "Order Engineering", cand: "董格物", slogan: "一切皆可规划，一切皆应规划", claim: "随机是低效的别名，秩序是理性的胜利——让每一秒都被安排。", color: "#7986cb" }
  ];

  // ---- 候选人库：每党1人 + 16名无党籍（杜撰），每局抽4名无党籍凑足常委池10人 ----
  // 佘党默认候选人（玩家未通关时）：固定「佘尔顿」
  function pickSheCandidate() {
    return { name: "佘尔顿", en: "She Dun", claim: "万物皆具佘性，我已准备好进入议会。" };
  }
  const PARTY_CANDIDATES = {
    she:      pickSheCandidate(),
    tech:     { name: "何塞·阿尔瓦雷斯", en: "José Álvarez", claim: "计算即秩序，让每一分资源流入正确的齿轮。" },
    med:      { name: "英格丽德·维贝克", en: "Ingrid Vibeck", claim: "延寿应有边界，伦理先于科技一步。" },
    labor:    { name: "穆斯塔法·卡迪尔", en: "Mustafa Kadir", claim: "技术为劳动服务，不为延寿执念。" },
    civic:    { name: "苏菲·陈", en: "Sophie Tran", claim: "良政来自公开辩论，辩论来自理性公民。" },
    arts:     { name: "亚历山大·杜波夫", en: "Alexandre Doubov", claim: "让美永续，让身体成为永恒的艺术品。" },
    consume:  { name: "关豆蔻", en: "Guan Doukou", claim: "橱窗亮着，人心便不会黑。" },
    obey:     { name: "石井默", en: "Ishii Moku", claim: "我没有什么主张，这正是我的主张。" },
    chip:     { name: "薇拉·科瓦奇", en: "Vera Kovács", claim: "把疼痛交给过去，把意识交给芯片。" },
    order:    { name: "董格物", en: "Dong Gewu", claim: "一张时刻表，胜过一百句承诺。" }
  };
  const INDEPENDENTS = [
    { name: "严复生", en: "Yen Fusheng", claim: "愿做一颗永不生锈的齿轮，转到哪里都发光。" },
    { name: "莫清仪", en: "Mok Ching-yee", claim: "软流层的共振，也需要有人守到最后。" },
    { name: "唐隐之", en: "Tang Yin-chih", claim: "硕学不问出身，隐士亦可入阁。" },
    { name: "彭万金", en: "Pang Wan-jin", claim: "让每一间百货橱窗，都陈列永生的承诺。" },
    { name: "何静姝", en: "Ho Ching-shu", claim: "让营养膏也有家的味道，让底层也有尊严。" },
    { name: "罗马诺", en: "Romano", claim: "我代表那些不再说话的人。" },
    { name: "叶知秋", en: "Yeh Chih-chiu", claim: "一叶知秋，一票知世。" },
    { name: "康斯坦丁", en: "Konstantin", claim: "秩序之外，别无自由。" },
    { name: "玛雅·林", en: "Maya Lin", claim: "记忆需要被保存，哪怕只剩芯片里的一行。" },
    { name: "吴默", en: "Wu Mo", claim: "我不争，故天下莫能与之争。" },
    { name: "赵守恒", en: "Chao Shouheng", claim: "守其位，恒其心，尽其责。" },
    { name: "丽莎·吴", en: "Lisa Wu", claim: "把每一秒过成永恒，就是最好的政治。" },
    { name: "陈观澜", en: "Chen Guanlan", claim: "观水有术，必观其澜。" },
    { name: "奥列格", en: "Oleg", claim: "我没有什么可失去的，除了名字。" },
    { name: "何塞菲娜", en: "Josefina", claim: "温柔也是一种治理。" },
    { name: "沈无声", en: "Shen Wusheng", claim: "无声者，最接近真理。" },
    { name: "陆沉舟", en: "Lu Chenzhou", claim: "沉舟侧畔，自有千帆过。" },
    { name: "白露", en: "Bai Lu", claim: "露水虽短，也能映出整片天。" },
    { name: "米哈伊尔", en: "Mikhail", claim: "我不代表谁，我只代表沉默的大多数。" },
    { name: "顾盼", en: "Gu Pan", claim: "左顾右盼，只为看清这条路的尽头。" },
    { name: "赛琳娜", en: "Selena", claim: "月光不问是谁的窗。" },
    { name: "老周", en: "Lao Zhou", claim: "我什么都不是，所以什么都能说。" },
    { name: "林有虚", en: "Lin Youxu", claim: "虚者实之，实者虚之，政治亦然。" },
    { name: "阿依莎", en: "Aisha", claim: "沙漠里长出的道理，和这里不一样。" },
    { name: "郑笃行", en: "Zheng Duxing", claim: "笃行不倦，虽远必至。" },
    { name: "水野静", en: "Mizuno Sei", claim: "静水最能照见真实。" },
    { name: "费尔南多", en: "Fernando", claim: "我把选票投给每一个还在犹豫的人。" },
    { name: "苏晚照", en: "Su Wanzhao", claim: "晚照虽迟，终究会亮。" },
    { name: "柯岩", en: "Ke Yan", claim: "岩石不说话，但它一直在。" },
    { name: "娜塔莉", en: "Natalie", claim: "我只有一个问题：这真的是终点吗？" },
    { name: "程不器", en: "Cheng Buqi", claim: "君子不器，我不愿被任何标签定义。" },
    { name: "伊莎贝尔", en: "Isabel", claim: "记忆是最小的纪念碑。" },
    { name: "谭空", en: "Tan Kong", claim: "空即是色，色即是空，票即是票。" },
    { name: "罗大川", en: "Luo Dachuan", claim: "大川流过的都是旧的，留下的都是新的。" }
  ];
  const IND_COLORS = ["#8ab4f8", "#f8b888", "#b39ddb", "#a5d6a7", "#ef9a9a", "#80cbc4", "#ffe082", "#ce93d8"];

  // 佘党参选资格：通关佘历时代任意关（成为佘党领袖）即获得
  function getSheQualification() {
    let p = null;
    try { p = JSON.parse(ProfileStore.get("shefaism_timeprogress") || "null"); } catch (e) {}
    const cleared = (p && p.cleared) || {};
    const sheCleared = Object.keys(cleared).filter(k => k.indexOf("si") === 0);
    const qualified = sheCleared.length > 0;
    // 玩家姓名（资料库身份）；无则不暴露
    let playerName = null;
    try {
      const id = JSON.parse(ProfileStore.get("shefaism_identity") || "null");
      if (id && !id.guest && id.name) playerName = id.name;
    } catch (e) {}
    return { qualified, sheCleared, playerName };
  }

  // 生成一届理学冬选举：佘党固定 + 9党抽5 = 6党；常委池10人 = 6党各1 + 无党籍4
  function buildVpnElection() {
    const she = PARTY_POOL_10.find(x => x.isShe);
    const others = PARTY_POOL_10.filter(x => !x.isShe).slice();
    for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
    const factions = [she].concat(others.slice(0, 5));

    const qual = getSheQualification();
    // 佘党候选人：玩家有资格则用玩家姓名，否则每局从资料库姓佘真人中随机一位
    if (!(qual.qualified && qual.playerName)) PARTY_CANDIDATES.she = pickSheCandidate();
    const sheCandName = qual.qualified && qual.playerName ? qual.playerName : PARTY_CANDIDATES.she.name;

    // 常委候选池10人：6党各推1人（含佘党）
    const council = factions.map((f, i) => {
      const cand = PARTY_CANDIDATES[f.id] || { name: f.cand, en: f.en, claim: f.claim };
      const name = f.isShe ? sheCandName : cand.name;
      return { id: f.id, name, en: cand.en, party: f.name, color: f.color,
        claim: cand.claim, isShe: !!f.isShe, isPlayer: !!(f.isShe && qual.qualified && qual.playerName) };
    });
    // 无党籍4人（从16人库随机）
    const inds = INDEPENDENTS.slice();
    for (let i = inds.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [inds[i], inds[j]] = [inds[j], inds[i]]; }
    inds.slice(0, 4).forEach((x, k) => council.push({
      id: "ind" + k, name: x.name, en: x.en, party: "无党籍", color: IND_COLORS[k % IND_COLORS.length],
      claim: x.claim, independent: true
    }));

    return { factions, council, sheQual: qual, ver: 2 }; // ver=2：佘尔顿+扩大无党籍库(32人)
  }

  return {
    allocateCoalition, integerSeats, getSixthSeat, setSixthSeat, withSixth,
    VPN_COUNCIL, LEADERS_3, HERO_SHE, LACKEYS, SHE_CLAIMS, pickCouncilPool,
    PARTY_POOL_10, PARTY_CANDIDATES, INDEPENDENTS, getSheQualification, buildVpnElection
  };
})();
