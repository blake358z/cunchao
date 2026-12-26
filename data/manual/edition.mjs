const gz = "gzcunchao",
  js = "js-super",
  qh = "qh-youth",
  jx = "jx-super";
const opening =
  "https://www.guizhou.gov.cn/ztzl/gzcfa/lssc/202612/t20261225_91238017.html";
const sources = {
  [gz]: "https://www.guizhou.gov.cn/ztzl/gzcfa/zxbd/202608/t20260803_90686753.html",
  [js]: "https://www.xinhuanet.com/sports/20261102/a62ac47c6dfa45948c341d5868a9236b/c.html",
  [jx]: "https://www.jx.news.cn/20260928/1f61eb544f6e4da2838c2e8a5f70952f/c.html",
  [qh]: "https://www.qhnews.com/newscenter/system/2026/09/07/030606997.shtml",
};
const credits = {
  [gz]: "贵州省人民政府",
  [js]: "新华网",
  [jx]: "新华网",
  [qh]: "青海日报",
};
const teams = [
  [gz, "textile", "贵州纺织集团", []],
  [gz, "bridge", "红军桥", []],
  [
    gz,
    "qdn",
    "黔东南酸汤犇牛",
    ["47 杨正伟", "33 张开发", "曾煜", "伍廷尉", "陆金福", "陆虹六"],
    "2026 贵州村超冠军赛冠军",
  ],
  [
    gz,
    "tr",
    "铜仁梵净抹茶",
    ["12 晏国涛", "21 张艺", "62 杨雪峰"],
    "2026 贵州村超冠军赛亚军",
  ],
  [js, "wx", "无锡", ["79 卢则灵", "9 刘宇豪"], "2026 苏超冠军"],
  [js, "cz", "常州", ["郭佳泰"], "2026 苏超亚军"],
  [jx, "nc", "南昌", ["19 邓天奥"], "2026 赣超冠军"],
  [jx, "jj", "九江", [], "2026 赣超亚军"],
  [qh, "hb", "海北祁连山藏羊", []],
  [qh, "hd", "海东天佑德", [], "2026 青超亚军"],
  [qh, "ys", "玉树牦牛", [], "2026 青超冠军"],
  [qh, "xn", "西宁雪豹", [], "2026 青超季军"],
].map(([leagueId, id, name, players, honor]) => ({
  leagueId,
  id,
  name,
  players,
  honors: honor ? [honor] : [],
  sourceUrl: ["textile", "bridge"].includes(id) ? opening : sources[leagueId],
}));
const label = (id) => teams.find((t) => t.id === id)?.name ?? id;
const firstDay = [
  ["11:00", "textile", "bridge", "首场比赛"],
  ["13:00", "第5场负者", "第6场负者", "第二场"],
  ["15:00", "第5场胜者", "第6场胜者", "第三场"],
  ["20:30", "主队待定", "客队待定", "揭幕战"],
].map(([time, a, b, stage], i) => ({
  id: "gz-open-2027-" + (i + 1),
  leagueId: gz,
  homeTeamId: i ? "" : a,
  awayTeamId: i ? "" : b,
  homeTeam: label(a),
  awayTeam: label(b),
  stage,
  venue: "贵州 · 榕江",
  startsAt: "2027-01-02T" + time + ":00+08:00",
  status: "scheduled",
  source: credits[gz],
  originalUrl: opening,
  articleId: "opening",
  guideId: "rongjiang",
}));
const results = [
  [js, "10-31", "南京奥体中心体育场", "wx", "cz", 2, 1, "决赛"],
  [jx, "09-26", "南昌国际体育中心体育场", "nc", "jj", 2, 1, "决赛"],
  [qh, "09-06", "门源县民族体育场", "hb", "hd", 0, 2, "第 14 轮"],
  [gz, "08-02", "榕江贵州村超足球场", "qdn", "tr", 3, 2, "冠军赛决赛"],
].map(([leagueId, date, venue, a, b, home, away, stage]) => ({
  id: "final-" + leagueId,
  leagueId,
  homeTeamId: a,
  awayTeamId: b,
  homeTeam: label(a),
  awayTeam: label(b),
  stage,
  venue,
  startsAt: "2026-" + date,
  status: "finished",
  score: { home, away },
  source: credits[leagueId],
  originalUrl:
    leagueId === qh
      ? "https://www.qhnews.com/newscenter/system/2026/09/06/030606785.shtml"
      : sources[leagueId],
  articleId: "recap-" + leagueId,
}));
const features = [
  [
    gz,
    "12-25",
    "160支球队集结，第五届村超元旦假期开幕",
    "新一届贵州村超将于 2027 年 1 月 2 日在榕江开幕。想看第一场球，记得把入场时间定在上午。",
    "10:00 开始入场，11:00 贵州纺织集团与红军桥交手。13:00 和 15:00 的两场比赛分别由第 5、6 场的负者与胜者对阵，具体队名待定。",
    "17:30 开幕巡游开始。19:00 进入村晚时段，20:30 是揭幕战。计划看完夜场的话，先确认住宿和散场交通。",
    "完整队名、活动顺序与临时变动请以原公告为准。",
  ],
  [
    js,
    "11-02",
    "无锡2比1击败常州，捧起苏超冠军奖杯",
    "南京奥体中心的 62,356 名观众见证了这场江苏城市足球联赛决赛。开场不到半小时，无锡就打破了僵局。",
    "第 28 分钟，卢则灵为无锡首开纪录。易边后第 51 分钟，刘宇豪将优势扩大到两球。",
    "常州直到第 84 分钟才由郭佳泰追回一球。无锡守住了最后几分钟，也把这个赛季的冠军带回了家。",
  ],
  [
    jx,
    "09-28",
    "6万多人见证南昌夺冠，赣超在主场收官",
    "9 月 26 日，南昌国际体育中心体育场。南昌 2 比 1 战胜九江，61,026 人在场见证了冠军的诞生。",
    "上半场即将结束，18 岁的邓天奥在禁区左侧找到射门角度，为南昌再下一城。九江随后扳回一球，未能追平。",
    "这场决赛为本届赣超的 69 场比赛画上句号，11 支城市代表队走完了五个月的赛季。",
  ],
  [
    qh,
    "09-07",
    "高原雨战收官，玉树牦牛再夺青超冠军",
    "9 月 6 日，门源的雨没有打断青超最后一轮。海东在客场以 2 比 0 击败海北，最终排名第二。",
    "玉树牦牛队登顶，西宁雪豹队获季军。从五月的西宁到九月的门源，八支队伍打了十四轮、五十六场比赛。",
  ],
  [
    gz,
    "08-03",
    "从2比2到补时绝杀，黔东南拿下村超冠军赛",
    "两次替补登场后的进球，让曾煜成为这场决赛的关键人物。黔东南最终 3 比 2 险胜铜仁。",
    "第 44 分钟，杨正伟补射破门。第 65 分钟，曾煜利用角球头槌得分。两球落后的铜仁在第 85 和 88 分钟连进两球，晏国涛与张艺把比赛拉回同一起跑线。",
    "补时阶段，曾煜主罚点球命中。短短十多分钟里，榕江的看台目睹了扳平和绝杀。",
  ],
].map(([leagueId, date, title, ...body], i) => ({
  id: i ? "recap-" + leagueId : "opening",
  type: "news",
  editorial: true,
  leagueId,
  title,
  summary: body[0],
  body: body.join("\n\n"),
  originalUrl: i ? sources[leagueId] : opening,
  source: credits[leagueId],
  publishedAt: "2026-" + date + "T09:00:00+08:00",
  image: i
    ? "/assets/football-" + (i % 2 ? "action" : "crowd") + ".jpg"
    : "/assets/season.jpg",
  imageCredit: i ? "足球专题配图，非本场现场" : "AI 生成专题配图",
  likes: 0,
  favorites: 0,
  comments: 0,
}));
const county = {
  id: "rongjiang",
  title: "榕江 · 开幕日看球指南",
  village: "榕江县城",
  region: "贵州榕江",
  leagueId: gz,
  image: "/assets/football-crowd.jpg",
  imageCredit: "村超氛围配图",
  sourceUrls: [opening],
  summary: "白天看球，傍晚看巡游，夜场结束前留好回程。",
  intro:
    "开幕日从早到晚有四场球。只想看揭幕战，可以把下午留给县城，傍晚再去看巡游。带家人出行，优先选白天场。",
  travelTips: [
    "到榕江站后，先去住处放行李，再前往球场。出发前查看当天的交通管制和入口公告。",
    "夜场预计 22:15 结束，别把返程车票订得太紧。",
  ],
  lodgingTips: [
    "优先比较县城内步行可回的住处。订房前确认晚到入住、行李寄存和退改时间。",
  ],
  foodTips: [
    "早场前可选卷粉或米粉。多人同行，赛后再找一家酸汤鱼店，提前确认最后点菜时间。",
  ],
  tags: ["开幕日", "夜场"],
};
const tips = {
  "team-zhongcheng":
    "忠诚镇适合在看球前留半天。先逛集镇，和同伴分一份牛瘪，再回县城看晚场。",
  "team-pingyong":
    "平永镇适合慢慢逛。把赶集和午饭排在一起，先向住处问清当天的班车和赶集时间。",
  "team-dali":
    "从寨口步行进大利侗寨，沿溪看木楼和风雨桥。拍照前先征得住户同意，给走街串巷的村民留出通道。",
  "team-leli":
    "乐里镇的行程可以从早市开始。准备回县城看晚场的话，午饭后就确认返程交通，不把两个乡镇挤在同一个下午。",
};
export function edition({
  leagues,
  posts,
  comments,
  collected,
  old,
  guides,
  fixtures,
}) {
  const byUrl = new Map();
  for (const item of [...old, ...collected, ...features]) {
    if (
      !item.originalUrl?.startsWith("https://") ||
      !Number.isFinite(Date.parse(item.publishedAt))
    )
      continue;
    const body = item.body?.split(/\n+来源：/)[0] || item.summary;
    if (body === item.title && !item.imageCredit) continue;
    const paragraphs = body.split("\n\n");
    if (body.endsWith("…") && paragraphs.length > 1) paragraphs.pop();
    const clean = paragraphs.join("\n\n");
    byUrl.set(item.originalUrl, {
      ...item,
      body:
        clean === item.title
          ? "赛程详见上方公告图，实际安排请以主办方最新通知为准。"
          : clean,
      source: item.source.split("·")[0],
    });
  }
  const contents = [...byUrl.values()]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .filter(
      (item, i, all) => i === all.findIndex((x) => x.title === item.title),
    );
  const matches = new Map();
  for (const match of [...firstDay, ...results, ...fixtures]) {
    if (
      !match.id ||
      !match.homeTeam ||
      !match.awayTeam ||
      !match.venue ||
      !Number.isFinite(Date.parse(match.startsAt)) ||
      !match.originalUrl?.startsWith("https://")
    )
      throw Error("Incomplete fixture " + match.id);
    if (match.status === "scheduled" && match.score)
      throw Error("Unexpected score " + match.id);
    matches.set(match.id, match);
  }
  const travelGuides = [
    county,
    ...guides.map(
      ({
        teamId,
        village,
        image,
        imageCredit,
        imageSourceUrl,
        travelTips,
        lodgingTips,
        foodTips,
        leagueId,
        region,
        sourceUrls,
      }) => ({
        id: "guide-" + teamId,
        teamId,
        village,
        title: village,
        region,
        leagueId,
        image,
        imageCredit,
        imageSourceUrl,
        travelTips,
        lodgingTips,
        foodTips,
        summary: tips[teamId],
        intro: tips[teamId],
        tags: ["榕江周边"],
        sourceUrls,
      }),
    ),
  ];
  const names = ["贵州村超", "苏超", "青超", "赣超"];
  return {
    leagues: leagues.map(({ id, region, type }, i) => ({
      id,
      region,
      type: id === qh ? "provincial" : type,
      name: names[i],
      shortName: names[i],
      season: id === gz ? "2027" : "2026",
      description: names[i],
    })),
    matches: [...matches.values()],
    teams,
    contents,
    posts,
    comments,
    travelGuides,
    bookingEvents: [],
    activities: [],
    standings: teams
      .filter((t) => t.honors.length)
      .map((t) => ({
        teamId: t.id,
        teamName: t.name,
        rank: t.honors[0].endsWith("冠军")
          ? 1
          : t.honors[0].endsWith("亚军")
            ? 2
            : 3,
      })),
  };
}
