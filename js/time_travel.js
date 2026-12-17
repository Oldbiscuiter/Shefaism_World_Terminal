// ============================================================================
// Shefaism 5.35 · 时空穿梭局（护照新路线）
// 28时代（20人历+8佘历）×7-8轮传教对话；三条件权限；佘灰教；佘党权重加成；99秒禁令
// ============================================================================
window.TimeTravel = (function () {
  "use strict";
  const BAN_KEY = "shefaism_timeban_until";
  const PROGRESS_KEY = "shefaism_timeprogress"; // {cleared:{eraId:true}, sects:[...], partyBoost:n}

  // 20人历时代：难度按历史事实（越难/越晚近/越强的政权 → 纯度门槛越高 55%-95%）
  const HUMAN_ERAS = [
    { id:"qin",   name:"秦朝",       years:"公元前221–207年", purity:70, diff:"始皇帝central集权威严，法家治国，妖言惑众者车裂。" },
    { id:"han",   name:"大汉",       years:"公元前202–公元220年", purity:68, diff:"罢黜百家独尊儒术，士族清议，异端难容。" },
    { id:"sanguo",name:"三国",       years:"220–280年", purity:62, diff:"群雄割据，战乱频仍，人心思定而难信新说。" },
    { id:"jinwei",name:"魏晋",       years:"265–420年", purity:60, diff:"玄学清谈盛行，士人尚虚妄而轻实务。" },
    { id:"suitang",name:"隋唐",      years:"581–907年", purity:72, diff:"盛世开放却皇权极盛，佛道并立，新教难入。" },
    { id:"song",  name:"宋朝",       years:"960–1279年", purity:65, diff:"理学兴盛，文官集团强大，华夷之辨森严。" },
    { id:"yuan",  name:"元朝",       years:"1271–1368年", purity:63, diff:"蒙古帝国横跨欧亚，宗教宽容但族群等级森严。" },
    { id:"ming",  name:"明朝",       years:"1368–1644年", purity:75, diff:"八股取士、厂卫密探，思想控制极严。" },
    { id:"qing",  name:"清朝",       years:"1636–1912年", purity:78, diff:"文字狱盛行，闭关锁国，异端思想格杀勿论。" },
    { id:"minguo",name:"民国",       years:"1912–1949年", purity:66, diff:"军阀混战、思想启蒙，各种主义竞逐，混乱中有机会。" },
    { id:"greek", name:"古希腊",     years:"公元前800–146年", purity:58, diff:"城邦民主、哲学辩论，崇尚理性与质疑。" },
    { id:"rome",  name:"古罗马",     years:"公元前509–公元476年", purity:70, diff:"帝国法治严明，元老院权威，异端被斥为煽动。" },
    { id:"egypt", name:"古埃及",     years:"公元前3100–30年", purity:55, diff:"法老神权，多神信仰，外来新神易被接纳为分支。" },
    { id:"medieval",name:"中世纪欧洲",years:"476–1453年", purity:82, diff:"教会神权至高，异端审判火刑，传教最危险。" },
    { id:"renaissance",name:"文艺复兴",years:"1400–1600年", purity:60, diff:"人文主义兴起，挑战权威，思想相对活跃。" },
    { id:"industry",name:"工业革命", years:"1760–1840年", purity:64, diff:"蒸汽与资本崛起，工人运动与各种社会思潮激荡。" },
    { id:"ww1",   name:"一战",       years:"1914–1918年", purity:72, diff:"民族国家total战，爱国主义高涨，反战者被视为叛徒。" },
    { id:"ww2",   name:"二战",       years:"1939–1945年", purity:88, diff:"极权与种族主义横行，意识形态斗争white热化，极端危险。" },
    { id:"coldwar",name:"冷战",      years:"1947–1991年", purity:80, diff:"两大阵营对峙，意识形态高度敏感，间谍与清洗无处不在。" },
    { id:"eve2077",name:"2077前夜",  years:"人历2070–2077年", purity:95, diff:"欲望危机与AI怪物降临前夕，旧世界最黑暗也最警惕之时——最难。" }
  ];
  // 8佘历时代（第一国际2个 + 第二国际6个），年份与纯度门槛
  const SHE_ERAS = [
    { id:"si1a", name:"第一国际·显形年", years:"人历2077年", purity:60, first:true, diff:"领袖于此年显形，佘性初萌，百废待兴。" },
    { id:"si1b", name:"第一国际·掌权年", years:"泛佘历1年", purity:65, first:true, diff:"领袖掌权改元，无雨之灾，佘党初立。" },
    { id:"si2a", name:"第二国际·初年", years:"泛佘历2–20年", purity:70, diff:"理学冬集团渐起，佘党根基未稳。" },
    { id:"si2b", name:"第二国际·三十年代", years:"泛佘历21–40年", purity:72, diff:"硕学奢靡蔓延，佘党与理学冬集团角力。" },
    { id:"si2c", name:"第二国际·中期", years:"泛佘历41–70年", purity:75, diff:"理学冬势力鼎盛，佘党转入潜伏。" },
    { id:"si2d", name:"第二国际·晚年", years:"泛佘历71–100年", purity:78, diff:"锈车渐成，佘党蓄力待发。" },
    { id:"si2e", name:"第二国际·末前期", years:"泛佘历101–124年", purity:80, diff:"大决战前夕，佘党与理学冬集团最后较量。" },
    { id:"si2f", name:"第二国际·终结年", years:"泛佘历124年末", purity:82, diff:"锈车锈穿前夜，佘党迎接破车复权。" }
  ];
  const ALL_ERAS = HUMAN_ERAS.map(e => ({...e, kind:"human"})).concat(SHE_ERAS.map(e => ({...e, kind:"she"})));

  // 权限：信度分段 + 动态纯度门槛 + 佘康≥40
  function accessLevel(credit) {
    if (credit < 500) return 0;       // 禁止
    if (credit < 600) return 1;       // 仅佘历8
    if (credit < 750) return 2;       // +人历前10（索引0-9）
    return 3;                          // 全开
  }
  function canTravel(era, state) {
    const level = accessLevel(state.credit);
    if (level === 0) return { ok:false, why:"佘信度低于500，护照被限制出境。" };
    if (era.kind === "human") {
      const idx = HUMAN_ERAS.findIndex(e => e.id === era.id);
      if (level === 1) return { ok:false, why:"佘信度不足600，仅可前往佘历时代。" };
      if (level === 2 && idx >= 10) return { ok:false, why:"佘信度不足750，人历后半段未解锁。" };
    }
    if (state.health < 40) return { ok:false, why:"佘康码低于40，护照被限制行动。" };
    if (state.purity < era.purity) return { ok:false, why:`思想纯度不足（需≥${era.purity}%，当前${state.purity}%）。` };
    return { ok:true };
  }

  // 出境禁令：1分39秒（99秒）
  function banRemaining() {
    try { const until = parseInt(ProfileStore.get(BAN_KEY) || "0", 10); return Math.max(0, until - Date.now()); } catch (e) { return 0; }
  }
  function imposeBan() { try { ProfileStore.set(BAN_KEY, Date.now() + 99000); } catch (e) {} }
  function clearBanIfOver() { if (banRemaining() <= 0) try { ProfileStore.remove(BAN_KEY); } catch (e) {} }

  function loadProgress() {
    try { const p = JSON.parse(ProfileStore.get(PROGRESS_KEY) || "null"); if (p) { p.visaLog = p.visaLog || []; return p; } } catch (e) {}
    return { cleared: {}, sects: [], partyBoost: 0, visaLog: [] };
  }
  function saveProgress(p) { try { ProfileStore.set(PROGRESS_KEY, JSON.stringify(p)); } catch (e) {} }
  // 每完成一关 +5% 权重加成，封顶40%（自动按关卡数算，以后加关卡也适用）
  function boostForClears(n) { return Math.min(40, n * 5); }

  // ---------- 阶段二：电子签证 ----------
  const VISA_MAX = 96;
  const VISA_OFFICERS = [
    { cn: "禄位兵总署签证官·佘秉公", en: "Officer She Binggong" },
    { cn: "外交部·时空署签注官·佘守正", en: "Officer She Shouzheng" },
    { cn: "出境检定司·佘明察", en: "Officer She Mingcha" },
    { cn: "思想核验处·佘秋毫", en: "Officer She Qiuhao" },
    { cn: "通行稽核科·佘无漏", en: "Officer She Wulou" }
  ];
  function sheDate() {
    const m = 1 + Math.floor(Math.random() * 1000);
    const d = 1 + Math.floor(Math.random() * 1000);
    const h = Math.floor(Math.random() * 1000);
    return `泛佘历125年·${m}月·${d}日·${String(h).padStart(3, "0")}时`;
  }
  function visaCount(p) {
    p = p || loadProgress();
    const n = p.visas != null ? p.visas : (p.visaLog || []).length;
    return Math.max(0, Math.min(VISA_MAX, n));
  }
  // 发一张签证：消耗一页、写留档、返回记录
  function grantVisa(era) {
    const p = loadProgress();
    p.visaLog = p.visaLog || [];
    const no = p.visaLog.length + 1;
    const officer = VISA_OFFICERS[(no - 1) % VISA_OFFICERS.length];
    const rec = {
      no, era: era.id, name: era.name, kind: era.kind, years: era.years,
      date: sheDate(), officer: officer.cn, officerEn: officer.en,
      stage: 0 // 盖章阶段：0=已核准(1章) 1=已出境入境(3章) 2=已归档(5章)
    };
    p.visaLog.push(rec);
    p.visas = p.visaLog.length;
    saveProgress(p);
    return rec;
  }

  // 盖章阶段推进（5.62）：stage 0→1 开始穿越(盖出境+时代入境)；1→2 完成/退出(盖时代出境+光辉国入境)
  function enterVisa(no) {
    const p = loadProgress();
    const rec = (p.visaLog || []).find(x => x.no === no);
    if (rec && (rec.stage || 0) < 1) { rec.stage = 1; rec.enteredAt = sheDate(); saveProgress(p); }
    return rec || null;
  }
  function completeVisa(no) {
    const p = loadProgress();
    const rec = (p.visaLog || []).find(x => x.no === no);
    if (rec) {
      rec.stage = 2; rec.completed = true; // completed 保留兼容旧代码
      if (!rec.enteredAt) rec.enteredAt = rec.date;
      rec.completedAt = sheDate(); saveProgress(p);
    }
    return rec || null;
  }
  function getVisa(no) {
    const p = loadProgress();
    return (p.visaLog || []).find(x => x.no === no) || null;
  }

  return { HUMAN_ERAS, SHE_ERAS, ALL_ERAS, accessLevel, canTravel,
    banRemaining, imposeBan, clearBanIfOver, loadProgress, saveProgress, boostForClears,
    VISA_MAX, VISA_OFFICERS, visaCount, grantVisa, enterVisa, completeVisa, getVisa, BAN_KEY, PROGRESS_KEY };
})();
