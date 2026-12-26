import type { ApiEnvelope } from "@cunchao/shared";
import { activities, bookingEvents, comments, contents, leagues, matches, posts, teams, travelGuides } from "../data/mock-store.js";

type AdminEvent = {
  event: string;
  page?: string;
  targetId?: string;
  targetType?: string;
  properties?: Record<string, unknown>;
  createdAt: string;
};

const analyticsEvents: AdminEvent[] = [];

const envelope = <T>(data: T, source: ApiEnvelope<T>["source"] = "mock"): ApiEnvelope<T> => ({
  data,
  source,
  updatedAt: new Date().toISOString()
});

export class AdminService {
  getOverview() {
    return envelope({
      metrics: [], analyticsStatus: "not_connected",
      contentModules: [
        "快讯/新闻",
        "赛前前瞻",
        "赛后战报",
        "视频/图集",
        "球队故事",
        "文旅攻略",
        "官方公告",
        "社区精选"
      ],
      operations: [
        { module: "资讯上新", owner: "内容运营", pending: contents.length, workflow: "抓取/人工/供稿 -> 审核 -> 发布" },
        { module: "赛事管理", owner: "赛事数据员", pending: matches.filter((item) => item.status === "scheduled").length, workflow: "导入赛程 -> 核验 -> 发布 -> 赛后更新" },
        { module: "球队球员", owner: "赛事运营", pending: teams.length, workflow: "资料入库 -> 球队认领 -> 运营审核" },
        { module: "文旅攻略", owner: "文旅运营", pending: travelGuides.length, workflow: "赛事匹配 -> 攻略复用 -> 图片核验" },
        { module: "社区审核", owner: "社区运营", pending: posts.length + comments.length, workflow: "机审 -> 人审 -> 精选/处罚" }
      ],
      funnel: [], pageAnalytics: [],
      eventDictionary: [
        { event: "page_view", purpose: "DAU、路径分析", required: ["page", "leagueId", "source"] },
        { event: "content_click", purpose: "内容 CTR", required: ["contentId", "type", "position"] },
        { event: "match_click", purpose: "赛程转化", required: ["matchId", "leagueId", "status"] },
        { event: "booking_click", purpose: "预约漏斗", required: ["matchId", "venue", "provider"] },
        { event: "comment_submit", purpose: "社区活跃", required: ["targetType", "targetId"] },
        { event: "favorite_toggle", purpose: "我的沉淀", required: ["targetType", "targetId"] }
      ],
      receivedCount: analyticsEvents.length,
      updatedAt: new Date().toISOString()
    });
  }

  createDraft(input: { title: string; type: string; owner?: string; source?: string }) {
    return envelope({
      id: `draft-${Date.now()}`,
      title: input.title,
      type: input.type,
      owner: input.owner ?? "内容运营",
      source: input.source ?? "人工上新",
      status: "待审核",
      createdAt: new Date().toISOString()
    });
  }

  trackEvent(input: Omit<AdminEvent, "createdAt">) {
    const next = { ...input, createdAt: new Date().toISOString() };
    analyticsEvents.push(next);
    if (analyticsEvents.length > 500) analyticsEvents.splice(0, analyticsEvents.length - 500);
    return envelope({ ok: true, accepted: 1, event: next });
  }
}
