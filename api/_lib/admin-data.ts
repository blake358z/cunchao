type JsonResponse = {
  data: unknown;
  source: "mock";
  updatedAt: string;
};

export function getAdminOverview(): JsonResponse {
  return {
    data: {
      metrics: [], analyticsStatus: "not_connected",
      contentModules: ["快讯/新闻", "赛前前瞻", "赛后战报", "视频/图集", "球队故事", "文旅攻略", "官方公告", "社区精选"],
      operations: [], funnel: [], pageAnalytics: [],
      eventDictionary: [
        { event: "page_view", purpose: "DAU、路径分析", required: ["page", "leagueId", "source"] },
        { event: "content_click", purpose: "内容 CTR", required: ["contentId", "type", "position"] },
        { event: "match_click", purpose: "赛程转化", required: ["matchId", "leagueId", "status"] },
        { event: "booking_click", purpose: "预约漏斗", required: ["matchId", "venue", "provider"] },
        { event: "comment_submit", purpose: "社区活跃", required: ["targetType", "targetId"] },
        { event: "favorite_toggle", purpose: "我的沉淀", required: ["targetType", "targetId"] }
      ]
    },
    source: "mock",
    updatedAt: new Date().toISOString()
  };
}
