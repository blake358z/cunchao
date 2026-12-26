import { createContext, useContext, useEffect, useState } from "react";
import type { Comment, Match, Post } from "@cunchao/shared";
import type { BootstrapData } from "../domain/types";
import { load, persist } from "../data/api";

export const route = () => location.hash.slice(1) || "home";
export function go(path: string) {
  if (route() === path) {
    window.scrollTo(0, 0);
    return;
  }
  history.replaceState({ ...history.state, y: scrollY }, "");
  history.pushState({ inside: true }, "", "#" + path);
  window.dispatchEvent(new Event("popstate"));
}
export function back() {
  if (history.state?.inside) history.back();
  else go("home");
}
export function useRoute() {
  const [page, setPage] = useState(route);
  useEffect(() => {
    history.scrollRestoration = "manual";
    function sync() {
      setPage(route());
      requestAnimationFrame(() => window.scrollTo(0, history.state?.y ?? 0));
    }
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  return page;
}
export const localDate = (s: string) =>
  new Date(new Date(s).getTime() + 28800000).toISOString();
export function date(s: string) {
  const d = localDate(s);
  return d.slice(0, 4) + "." + d.slice(5, 7) + "." + d.slice(8, 10);
}
export const time = (s: string) =>
  s.length > 10 ? localDate(s).slice(11, 16) : "";
export const day = (s: string) =>
  date(s).slice(5).replace(".", "月") +
  "日 周" +
  "日一二三四五六"[new Date(localDate(s)).getUTCDay()];
export const future = (m: Match) =>
  m.status === "scheduled" &&
  Date.parse(m.startsAt) > Date.now() &&
  Date.parse(m.startsAt) < Date.now() + 14 * 86400000;
export const matchName = (m: Match) => m.homeTeam + " vs " + m.awayTeam;
export const chronological = (a: Match, b: Match) =>
  Date.parse(a.startsAt) - Date.parse(b.startsAt);
export const uid = () => Date.now().toString(36);
export const avatar = (name: string) =>
  import.meta.env.BASE_URL +
  "data/avatars/avatar-" +
  String(
    1 + Array.from(name).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 50, 0),
  ).padStart(2, "0") +
  ".svg";

export type Shelf = "saved" | "liked" | "following" | "plan";
interface Journal {
  saved: string[];
  liked: string[];
  following: string[];
  plan: string[];
  history: string[];
  responses: Comment[];
  posts: Post[];
}
const empty: Journal = {
  saved: [],
  liked: [],
  following: [],
  plan: [],
  history: [],
  responses: [],
  posts: [],
};
export function useJournal(page: string, account: string) {
  const key = "cunchao.journal." + account;
  const [book, set] = useState(() => load(key, empty));
  const [message, notify] = useState("");
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => notify(""), 2400);
    return () => clearTimeout(t);
  }, [message]);
  useEffect(() => {
    if (!persist(key, book)) notify("设备存储空间不足，记录暂未保存");
  }, [book, key]);
  useEffect(() => {
    if (/^(article|post|match|team|guide|league)\//.test(page)) {
      set((prev) => ({
        ...prev,
        history: [page, ...prev.history.filter((i) => i !== page)].slice(
          0,
          120,
        ),
      }));
    }
  }, [page]);
  function toggle(field: Shelf, id: string) {
    const on = book[field].includes(id);
    set((prev) => ({
      ...prev,
      [field]: on ? prev[field].filter((k) => k !== id) : [id, ...prev[field]],
    }));
    if (field !== "liked")
      notify(
        on
          ? "已移除"
          : { saved: "已收藏", following: "已关注", plan: "已加入我的行程" }[
              field
            ],
      );
  }
  return { book, set, toggle, message, notify };
}
export const Context = createContext<
  ReturnType<typeof useJournal> & {
    d: BootstrapData;
    page: string;
    name: string;
  }
>(null!);
export const useDesk = () => useContext(Context);
export function labelFor(d: BootstrapData, key: string) {
  const [type, id] = key.split("/");
  const match = d.matches.find((i) => i.id === id);
  switch (type) {
    case "article":
      return d.contents.find((i) => i.id === id)?.title;
    case "match":
      return match
        ? day(match.startsAt) +
            " " +
            time(match.startsAt) +
            " " +
            matchName(match)
        : null;
    case "post":
      return d.posts.find((i) => i.id === id)?.title;
    case "guide":
      return d.travelGuides.find((i) => i.id === id)?.title;
    case "team":
      return d.teams.find((i) => i.id === id)?.name;
    case "league":
      return d.leagues.find((i) => i.id === id)?.name;
  }
}
