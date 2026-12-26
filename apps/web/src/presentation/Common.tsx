import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronRight,
  ExternalLink,
  Heart,
  Plus,
  Share2,
} from "lucide-react";
import { back, go, useDesk, type Shelf } from "../application/desk";
import { native, production, mirror } from "../data/api";

export function Section({
  title,
  children,
  aside,
}: {
  title: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="paper">
      <div className="sectionTitle">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
export function More({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  return (
    <button className="more" onClick={() => go(path)}>
      {children}
      <ChevronRight size={15} />
    </button>
  );
}
export function Return({ text }: { text: string }) {
  return (
    <button className="return" onClick={back}>
      <ArrowLeft size={19} />
      {text}
    </button>
  );
}
export function Tabs({
  tabs,
  active,
  choose,
}: {
  tabs: string[];
  active: string;
  choose: (s: string) => void;
}) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button
          key={t}
          className={t === active ? "on" : ""}
          onClick={() => choose(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
export function Photo({
  src,
  alt = "",
  eager = false,
}: {
  src: string;
  alt?: string;
  eager?: boolean;
}) {
  const [fallback, set] = useState(0);
  const base = import.meta.env.BASE_URL;
  const choices = [
    src.startsWith("/") ? base + src.slice(1) : src,
    ...(native && src.startsWith("/") ? [mirror + src, production + src] : []),
    base + "assets/football-action.jpg",
  ];
  return (
    <img
      className="photo"
      src={choices[fallback]}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => set(Math.min(fallback + 1, choices.length - 1))}
    />
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function Source({ url, name }: { url?: string; name?: string }) {
  return url?.startsWith("https://") ? (
    <a href={url} className="source" rel="noopener noreferrer" target="_blank">
      {name || "查看原文"}
      <ExternalLink size={14} />
    </a>
  ) : null;
}
export function Save({
  id,
  field = "saved",
  compact = false,
}: {
  id: string;
  field?: Shelf;
  compact?: boolean;
}) {
  const { book, toggle } = useDesk();
  const on = book[field].includes(id);
  const normal = field === "saved" || field === "liked";
  const Icon =
    field === "saved"
      ? Bookmark
      : field === "liked"
        ? Heart
        : on
          ? Check
          : Plus;
  const title = {
    saved: "收藏",
    liked: "点赞",
    following: "关注",
    plan: "加入行程",
  }[field];
  return (
    <button
      title={on ? "取消" + title : title}
      aria-pressed={on}
      className={"save " + (on ? "active " : "") + (normal ? "" : "cta")}
      onClick={() => toggle(field, id)}
    >
      <Icon
        size={compact ? 18 : 17}
        fill={on && normal ? "currentColor" : "none"}
      />
      {!compact &&
        (on ? (field === "plan" ? "已在行程" : "已" + title) : title)}
    </button>
  );
}
export function Actions() {
  const { page, notify } = useDesk();
  async function share() {
    const url =
      (native ? mirror + "/" : location.origin + location.pathname) +
      "#" +
      page;
    try {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        notify("链接已复制");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") window.prompt("复制链接", url);
    }
  }
  return (
    <div className="actions">
      <Save id={page} field="liked" />
      <Save id={page} />
      <button onClick={share}>
        <Share2 size={17} />
        分享
      </button>
    </div>
  );
}
