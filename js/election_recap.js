// ============================================================================
// Shefaism 5.34 · 本次选举回顾（党派 / 委员 双界面）
// 根据本次真实唱票数据动态生成：16分区着色地图 + 列表 + 各2000字生动叙事
// ============================================================================
window.ElectionRecap = (function () {
  "use strict";
  const ZONES = ["Zone A 云端核心", "Zone B 霓虹商业区", "Zone C 硕学园区", "Zone D 芯片工坊",
    "Zone E 生命伦理院", "Zone F 效率工业区", "Zone G 公民议事区", "Zone H 美学艺术区",
    "Zone I 地平线住区", "Zone J 旧城残区", "Zone K 垂直高铁枢纽", "Zone L 中层宿舍带",
    "Zone M 底层宿舍", "Zone N 共振中继站", "Zone O 软流层入口", "Zone P 边缘哨所"];

  function build(d) {
    const total = d.totalVotes || 1;
    // 分区归属：按各党得票比例分配，票仓事件所在党多拿几个"铁票仓"
    const parties = (d.parties || []).map(p => ({ id: p.id, name: p.name, color: p.color,
      votes: d.partyTarget[p.id] || 0, share: (d.partyTarget[p.id] || 0) / total }));
    parties.sort((a, b) => b.votes - a.votes);
    const surgeKeys = ((d.events && d.events.party) || []).filter(e => e.type === "surge").map(e => e.key);
    const zones = ZONES.map((name, i) => {
      // 铁票仓优先给发生过票仓事件的党
      let winner;
      if (i < surgeKeys.length * 2 && surgeKeys.length) {
        winner = parties.find(p => p.id === surgeKeys[i % surgeKeys.length]) || parties[0];
      } else {
        let r = Math.random(); let acc = 0; winner = parties[parties.length - 1];
        for (const p of parties) { acc += p.share; if (r <= acc) { winner = p; break; } }
      }
      return { name, winner: winner ? winner.id : "", winnerName: winner ? winner.name : "无", color: winner ? winner.color : "#888",
        votes: Math.round(total / 16 * (0.7 + Math.random() * 0.6)),
        stronghold: i < surgeKeys.length * 2 };
    });
    const council = (d.council || []).map(c => ({ id: c.id, name: c.name, color: c.color,
      votes: d.councilTarget[c.id] || 0, share: (d.councilTarget[c.id] || 0) / total })).sort((a, b) => b.votes - a.votes);
    return { data: d, parties, council, zones, surgeEvents: (d.events && d.events.party) || [],
      turnout: d.turnout, partyText: null, councilText: null };
  }

  // ---- 党派回顾：约2000字 ----
  function partyNarrative(R) {
    const d = R.data, P = R.parties, E = R.surgeEvents;
    const winner = P[0], second = P[1], last = P[P.length - 1];
    const turnoutPct = (R.turnout * 100).toFixed(3);
    const zonesWon = R.zones.filter(z => z.winner === winner.id);
    const strong = E.filter(e => e.type === "surge").map(e => {
      const p = P.find(x => x.id === e.key); return p ? `${p.name}在某一基本盘一举拿下本轮${Math.round(e.ratio * 100)}%选票` : "某党票仓爆发";
    }).join("，");
    const flip = E.find(e => e.type === "flip");
    const flipName = flip ? ((P.find(x => x.id === flip.key) || {}).name || "某党") : "落后一方";
    const pct = p => (p.share * 100).toFixed(1);
    return `开票夜的钟声敲响时，${turnoutPct}%的投票率已作为一个不可置疑的数字，刻进了历史。${fmt(d.totalVotes)}张选票——精确到个位——被装进${R.zones.length}个分区的票箱，封存，再由禄位兵总署统一收缴钥匙。 没有人知道钥匙去了哪里，但开票照常进行。这是${d.preset === "hoktung" ? "理学冬时期第二国际议会" : "第三国际国民大会"}最盛大的一次民主仪式，也是最后一次。\n\n开票最初的三秒，屏幕上的数字全部归零。那是系统所谓的"校准时间"——事实上，没有人知道那三秒里发生了什么。当数字重新开始跳动时，所有政党的得票都惊人地接近，差距不到三个百分点。观察员们屏住呼吸：这将是一场势均力敌的选战，还是又一场早已写好的剧本？\n\n小选区率先开票。边缘哨所、共振中继站、底层宿舍——这些人口不多的分区，总是最先报出结果。它们的数据偏向任何一方都不奇怪，因为样本太小，噪声太大。${winner.name}在早期的领先，被观察员们称为"边缘幻象"：一种由小票仓制造的、不足以说明任何问题的虚假优势。然而在这个国家，幻象往往就是最终结果——因为没有人会等到大票仓开票。\n\n真正的转折来自票仓结算。${strong || "各党基本盘陆续开票"}。这是开票夜最激动人心的时刻：一个基本盘的票数像潮水一样涌入，瞬间改变了屏幕上的力量对比。${winner.name}的计数条几次冲到满格，闪烁的数字宣告着它在铁票仓的统治地位。支持者欢呼，反对者沉默——尽管反对者的声音，早已不在广播范围之内。\n\n中段发生了戏剧性的反转。${flipName}在城市票仓开票后一度反超，领先榜的首位在数秒内易主。这是${flip ? "大城市开票带来的典型逆转" : "摇摆区选民的短暂犹豫"}——小票仓先开、大票仓后开，本就是开票夜最经典的剧本。但反转只持续了片刻。当最后一个铁票仓结算完毕，${winner.name}重新确立了不可动摇的领先。\n\n最终结果：${P.map(p => `${p.name} ${pct(p)}%`).join("，")}。${winner.name}以${pct(winner)}%的得票率成为最大赢家，在${zonesWon.length}个分区取胜；${second.name}以${pct(second)}%屈居第二；${last.name}仅得${pct(last)}%，在议会的回声里几乎听不到自己的声音。执政联盟由前三党组成，占据九成席位；第四、第五党作为参议联盟，各得象征性的五个百分点；第六党及以后——如果有的话——连席位都没有。\n\n值得记录的是那些"消失的分区"。${R.zones.filter(z => !z.stronghold).slice(0, 3).map(z => z.name).join("、")}的选票被计入了总数，却从未出现在任何一份官方的分区报告里。它们的投票率与其他分区一样是${turnoutPct}%，但它们的具体数字，被统一归入"全境均值"。这是开票夜最常见的注脚：数字是精确的，精确到个位；而精确本身，就是最精致的模糊。\n\n开票结束后，系统弹出一条消息：本次选举回顾已生成。没有人问回顾由谁撰写，也没有人问那些票仓的数字从何而来。在这个国家，民主的每一个环节都被完整记录——记录的目的不是让人监督，而是让人相信：一切都被看见了，因此一切都是真实的。\n\n开票夜还有一个不被官方提及的细节：投票率本身。${turnoutPct}%这个数字，精确到了小数点后三位——这意味着系统能分辨出每一个未投票的构件。在一个投票率被写入宪法的国度，未投票不是一种权利，而是一种需要解释的异常。那些没有走进投票站的人，第二天会在信用分上看到微小的变化：不是惩罚，只是一次"善意的提醒"。于是下一次，他们去了。投票率因此永远维持在那个令人安心的区间。

分区开票的顺序也暗藏讲究。边缘哨所和底层宿舍率先报票，因为它们的票箱小、计数快；云端核心与硕学园区压轴登场，因为那里承载着最多的选票与最多的悬念。这种安排被官方解释为"技术性的必然"——票箱大小不同，计数速度自然不同。但在开票夜的叙事里，它制造了一条完美的情绪曲线：从边缘的小幅领先，到中段的反复拉锯，再到核心票仓开票时的一锤定音。公民们在共振号角声中目睹这条曲线，就像观看一场精心编排的戏剧。

我们还要记住那些数字背后的沉默。${winner.name}的胜利被宣布时，思想塔顶的屏幕闪烁了三十九次；而${last.name}的支持者们，甚至没有机会聚集——他们的集会申请在开票前一周就以"公共安全"为由被驳回。这不是压制，官方说，这是"对秩序的维护"。于是开票夜的街头只有一种声音：胜利的、统一的、精确到个位的声音。所有的欢呼都在同一频率上，所有的沉默也都被归于同一个均值。

回顾的最后一页，系统通常会显示一行小字：本次选举结果已同步至历史档案，供后世查阅。后世会不会读到另一个版本的叙述？这个问题没有人回答，也不需要回答。因为在此刻，在开票结束的这一秒，所有的数字都是真的——它们真的被计数、真的被封存、真的被写进了新历的基石之下。至于基石之下是否还有别的什么，那是绝密卷宗的事，不是选举回顾该讲的。

当最后的数字定格，思想塔顶的屏幕亮起一句话：${winner.name}，胜选。全境共振，三十九秒。而那些在开票夜中短暂领先过、又最终落败的政党，他们的支持者早已在下一轮共振中，学会了与新的一致性共处。选举结束，生活继续——这正是${d.preset === "hoktung" ? "理学冬" : "佘辉"}主义民主最令人安心的地方：它从不留下悬念，除了数字本身。`;
  }

  // ---- 委员回顾：约2000字 ----
  function councilNarrative(R) {
    const d = R.data, C = R.council;
    const top = C[0], second = C[1], last = C[C.length - 1];
    const pct = c => (c.share * 100).toFixed(1);
    const events = (R.data.events && R.data.events.council) || [];
    const surges = events.filter(e => e.type === "surge").map(e => {
      const c = C.find(x => x.id === e.key); return c ? `${c.name}的基本盘贡献了本轮${Math.round(e.ratio * 100)}%的票数` : "某候选人的票仓爆发";
    }).join("；");
    return `常委票的唱票与政党票同时开始，却遵循着完全不同的节奏。政党票是集体的、抽象的；常委票是个人的、具体的——每一个名字背后，都有一段被官方审定过的身世，和一句被反复诵读的主张。今晚，${C.length}位候选人争夺有限的席位，他们的命运将在数字跳动中被决定。\n\n开票前三秒，所有人的票数都是零。那是系统留给公民的最后一点想象空间：在这一刻，每个人都可能当选，每个人都可能落选。当数字开始攀升，想象便让位于计算。${top.name}最先突破五十万票，随即被${second.name}追平——常委票的领先更迭，比政党票频繁得多，因为个人票仓的规模更小、波动更大。\n\n${surges || "各候选人的票仓陆续结算"}。每一次票仓结算，都是一次个人声望的集中兑现。${top.name}的计数条数次冲顶，闪烁的数字像一封公开的表扬信；而落后者的条子安静地停在原处，没有闪烁，也没有掌声。\n\n让我们记住这些名字。${C.slice(0, 3).map((c, i) => `${c.name}（${pct(c)}%）`).join("、")}——他们构成了今晚的第一梯队。${top.name}以${pct(top)}%的得票率领跑，其主张"${(top.claim || "愿为佘之光做一颗永不生锈的齿轮")}"被反复播放，成为开票夜最熟悉的背景音。${second.name}紧随其后，${pct(second)}%的支持率证明，稳健从来都是一种被高度奖励的美德。\n\n中段的反转尤其惊心动魄。城市票仓开票时，一位此前默默无闻的候选人突然涌入大批选票，排名在一分钟内上升数位。这是典型的"晚开票仓效应"：大城市人口密集、开票慢，但其选票往往在最后时刻改变格局。然而在${d.preset === "hoktung" ? "理学冬时期" : "第三国际"}，晚开票仓的影响总是被控制在"戏剧性"的范围内——它制造悬念，却不改变结论。\n\n${last.name}以${pct(last)}%的得票率居于末位。这并不意外——在候选人名单公布的那一刻，许多人就知道他/她不会当选。但依然投出选票的公民们相信，每一票都有意义。系统也这样告诉他们：您的选择已被记录。记录，在这里就是意义本身。\n\n当选名单在开票结束的瞬间产生：前四位候选人胜出，他们的名字被镌刻进常委名录，与理学冬阁下（终身议长，自动入常，从不参与竞选）并列。落选者则回到各自的岗位，继续做一颗永不生锈的齿轮。他们中的一些人，会在下一届选举中再次出现——因为候选池是随机的，而随机，正是这个制度最公正的掩饰。\n\n值得追问的是那些从未出现在选票上的名字。候选池里有二十位佘阵营的喽啰，每届只随机抽取四位进入候选席。那些没有被抽中的人，依然在各自的岗位上"为佘之光发光"——只是他们的票数，永远不会被计入。这是常委选举最精妙的设计：它让每一个构件都有被选中的可能，又让绝大多数构件永远不会被选中。可能性本身，就是最好的统治。\n\n有人问，那些在开票夜中短暂领先的落选者，后来怎样了？档案没有记载。可以确定的是，下一次选举的候选池里，仍会出现相似的名字、相似的口号、相似的票仓曲线。制度不记得失败者，只记得选举如约举行。开票结束后，系统提示：常委票唱票完毕，结果揭晓。四张新面孔进入常委名录，一张旧面孔继续高居议长之位。没有人记得那些落选者的主张，也没有人追问为何某些名字总是出现在候选名单上。重要的不是谁当选，而是选举如约举行——它准时、透明、精确到个位，像一台上了油的机器。\n\n常委选举最耐人寻味的部分，是那些主张本身。${C.slice(0,2).map(c => `「${c.claim || "愿为佘之光做一颗永不生锈的齿轮"}」`).join("与")}——这些句子被印在选票背面、播在投票站的喇叭里、刻在候选人的画像下方。它们听起来各不相同，却共享同一个语法：把个人完全交还给集体，把选择重新命名为服从。候选人不是在争取权力，而是在竞相证明自己"最不适合拥有权力"——因为不出头，才是最高的团结。

开票过程中，系统每隔五秒推送一次领先快讯。那些快讯的措辞永远平静："${top.name}以若干万票领先"，"${second.name}反超"。它们不煽动、不渲染，只是陈述——仿佛数字自己会说话。但每一个关注开票夜的构件都知道，数字的每一次跳动都是一次筛选：领先的被记住，落后的被遗忘。而记忆，在这里是最稀缺的资源。

还有一个细节值得写入回顾：候选人的票仓来源从不公开。官方只公布总数，不公布"谁投给了谁"。这被解释为"保护选民隐私"——一个在植入式芯片时代听起来近乎幽默的说法。但正是这种不公开，让每一个票仓结算都显得神秘而隆重：一大票选票突然涌入，没有人知道它们来自哪个分区、哪群人，只知道它们"代表了佘的意志"。神秘感，是这场民主仪式最后的神圣外衣。

当选者在开票结束后的第一时间发表感言。他们感谢领袖、感谢党、感谢票仓，却从不感谢具体的选民——因为在这个制度里，不存在"具体的选民"，只存在"整体的人佘"。感言的结尾通常是同一句话："我将继续做一颗永不生锈的齿轮。"这句话被反复播放，直到它不再像一句承诺，而像一句咒语。

当浮层最后闪烁一次，展示"全部选票唱毕"时，常委选举回顾自动生成。它用两千个字讲述了一个惊心动魄的故事：领先、反超、反超的反超、最终的稳定。而故事的结尾，与开头一模一样——理学冬阁下仍是议长，常委仍是那几张熟悉的面孔，民主仍是那台运转如常的机器。变的是数字，不变的是佘。`;
  }

  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }

  function open(tab) {
    const R = window.LAST_ELECTION_RECAP;
    if (!R) return;
    if (!R.partyText) R.partyText = partyNarrative(R);
    if (!R.councilText) R.councilText = councilNarrative(R);
    tab = tab || "party";
    const mapSVG = `<div class="er-map">${R.zones.map(z => `<div class="er-zone" style="border-color:${z.color};background:${z.color}22"><b style="color:${z.color}">${z.name}</b><span>${z.winnerName}</span><small>${fmt(z.votes)}票${z.stronghold ? " · 铁票仓" : ""}</small></div>`).join("")}</div>`;
    const zoneList = `<div class="er-list">${R.zones.map(z => `<div class="er-row"><b>${z.name}</b><span style="color:${z.color}">${z.winnerName}</span><span>${fmt(z.votes)} 票</span><small>${z.stronghold ? "铁票仓" : "普通选区"}</small></div>`).join("")}</div>`;
    const partyBody = `${mapSVG}<h3 style="color:var(--green-bright);margin:14px 0">📊 分区结果列表</h3>${zoneList}
      <h3 style="color:var(--green-bright);margin:14px 0">📖 党派选战纪实</h3><div class="er-story">${R.partyText.split("\n").map(p => p ? `<p>${p}</p>` : "").join("")}</div>`;
    const councilRows = `<div class="er-list">${R.council.map((c, i) => `<div class="er-row"><b>${i + 1}. ${c.name}</b><span style="color:${c.color}">${(c.share * 100).toFixed(1)}%</span><span>${fmt(c.votes)} 票</span><small>${i < 4 ? "✅ 当选" : "⬜ 落选"}</small></div>`).join("")}</div>`;
    const councilBody = `${councilRows}<h3 style="color:var(--green-bright);margin:14px 0">📖 委员选战纪实</h3><div class="er-story">${R.councilText.split("\n").map(p => p ? `<p>${p}</p>` : "").join("")}</div>`;
    if (window.ShefaApp) window.ShefaApp.showModal(
      "📖 本次选举回顾",
      `<div class="er-tabs">
        <button class="${tab === "party" ? "active" : ""}" onclick="ElectionRecap.open('party')">🗳️ 党派回顾</button>
        <button class="${tab === "council" ? "active" : ""}" onclick="ElectionRecap.open('council')">🏛️ 委员回顾</button>
      </div>
      <div class="er-body">${tab === "party" ? partyBody : councilBody}</div>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary" onclick="ShefaApp.closeModal()">关闭回顾</button></div>`
    );
  }

  return { build, open, partyNarrative, councilNarrative, ZONES };
})();
