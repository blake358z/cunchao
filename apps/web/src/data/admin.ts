import type { BootstrapData } from "../domain/types";

export type AdminModuleKey =
  | "overview"
  | "content"
  | "events"
  | "teams"
  | "guides"
  | "community"
  | "analytics"
  | "settings";

export type AdminDraft = {
  id: string;
  title: string;
  type: "资讯" | "视频" | "战报" | "攻略" | "公告";
  owner: string;
  status: "待审核" | "审核中" | "已发布" | "已驳回";
  updatedAt: string;
};

export type AdminMetric = {
  label: string;
  value: string;
  delta: string;
  trend: number[];
};

export type FunnelStep = {
  label: string;
  value: number;
  rate: string;
};

export type AdminOverview = {
  metrics: AdminMetric[];
  funnel: FunnelStep[];
  contentQueue: AdminDraft[];
  moduleHealth: Array<{
    module: string;
    owner: string;
    pending: number;
    status: string;
  }>;
  pageAnalytics: Array<{
    page: string;
    views: number;
    avgDuration: string;
    ctr: string;
    nextAction: string;
  }>;
};

import { load, persist } from "./api";
const labels: Record<string, string> = {
  home: "首页",
  events: "赛事",
  article: "资讯正文",
  post: "话题",
  guide: "目的地",
  travel: "文旅",
  community: "社区",
  match: "比赛",
  team: "球队",
  league: "联赛",
  profile: "我的",
  search: "搜索",
};
type Log = Record<string, { views: number; ms: number; opens: number }>;
const daily = () =>
  "cunchao.stats." + new Date(Date.now() + 28800000).toISOString().slice(0, 10);
export function trackPage(page: string) {
  if (!Object.hasOwn(labels, page)) return;
  let start = performance.now();
  let opened = false;
  function record(view = false) {
    const key = daily();
    const log = load<Log>(key, {});
    const row = (log[page] ??= { views: 0, ms: 0, opens: 0 });
    if (view) row.views++;
    else if (start) row.ms += performance.now() - start;
    if (!view && opened) {
      row.opens++;
      opened = false;
    }
    persist(key, log);
    start = document.hidden ? 0 : performance.now();
  }
  const init = setTimeout(() => record(true), 0);
  const change = () => record();
  const detail = () => {
    opened = /^#(article|match|post|team|guide|league)\//.test(location.hash);
  };
  window.addEventListener("popstate", detail);
  document.addEventListener("visibilitychange", change);
  return () => {
    clearTimeout(init);
    change();
    window.removeEventListener("popstate", detail);
    document.removeEventListener("visibilitychange", change);
  };
}
export function buildAdminOverview(data: BootstrapData): AdminOverview {
  const log = load<Log>(daily(), {});
  const rows = Object.entries(log).filter(([, v]) => v.views);
  const views = rows.reduce((n, [, r]) => n + r.views, 0);
  const opens = rows.reduce((n, [, r]) => n + r.opens, 0);
  const ms = rows.reduce((n, [, r]) => n + r.ms, 0);
  const duration = (ms: number, n: number) =>
    n ? Math.round(ms / n / 1000) + " 秒" : "暂无";
  const rate = (n: number, d: number) =>
    d ? ((n / d) * 100).toFixed(1) + "%" : "暂无";
  const metric = (label: string, value: string, delta = "今日 · 此设备") => ({
    label,
    value,
    delta,
    trend: [],
  });
  return {
    metrics: [
      metric("全站日活", "未接入", "无全站统计服务"),
      metric("访问量", String(views)),
      metric("每页停留", duration(ms, views)),
      metric("进入详情比例", rate(opens, views)),
    ],
    funnel: [
      { label: "本机浏览页面", value: views, rate: rate(views, views) },
      { label: "下一步进入详情", value: opens, rate: rate(opens, views) },
    ],
    pageAnalytics: rows.map(([key, v]) => ({
      page: labels[key],
      views: v.views,
      avgDuration: duration(v.ms, v.views),
      ctr: rate(v.opens, v.views),
      nextAction: "进入详情",
    })),
    contentQueue: data.contents.slice(0, 6).map((item) => ({
      id: item.id,
      title: item.title,
      owner: item.source,
      type: "资讯",
      status: "已发布",
      updatedAt: item.publishedAt,
    })),
    moduleHealth: [
      {
        module: "资讯",
        owner: "数据源",
        pending: data.contents.length,
        status: "已收录",
      },
      {
        module: "赛事",
        owner: "赛事编辑",
        pending: data.matches.length,
        status: "已核实",
      },
      {
        module: "攻略",
        owner: "文旅编辑",
        pending: data.travelGuides.length,
        status: "目的地",
      },
    ],
  };
}

export function loadLocalDrafts(): AdminDraft[] {
  try {
    return JSON.parse(
      window.localStorage.getItem("cunchao.admin.drafts") ?? "[]",
    ) as AdminDraft[];
  } catch {
    return [];
  }
}

export function saveLocalDrafts(drafts: AdminDraft[]) {
  window.localStorage.setItem(
    "cunchao.admin.drafts",
    JSON.stringify(drafts.slice(0, 30)),
  );
}
