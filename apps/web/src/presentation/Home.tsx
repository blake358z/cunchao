import { useRef, useState } from "react";
import {
  ChevronRight,
  Flame,
  MapPin,
  ChevronLeft,
  CalendarDays,
} from "lucide-react";
import type { ContentItem } from "@cunchao/shared";
import { date, go, matchName, time, useDesk } from "../application/desk";
import {
  Actions,
  Empty,
  More,
  Photo,
  Return,
  Save,
  Section,
  Source,
  Tabs,
} from "./Common";
import { Schedule } from "./Fixtures";
import { Discussion } from "./Talk";

function Spotlight() {
  const { d } = useDesk();
  const [current, set] = useState(0);
  const start = useRef(0);
  const stories = d.contents
    .filter((x) => x.image && x.type === "news" && x.imageCredit)
    .slice(0, 4);
  const item = stories[current] ?? stories[0];
  if (!item)
    return (
      <section className="hero">
        <Photo src="/assets/season.jpg" />
        <div className="headline">
          <h1>村超看台</h1>
        </div>
      </section>
    );
  function slide(offset: number) {
    set((current + offset + stories.length) % stories.length);
  }
  return (
    <section
      className="hero"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current;
        if (Math.abs(dx) > 50) slide(dx < 0 ? 1 : -1);
      }}
    >
      <button className="cover" onClick={() => go("article/" + item.id)}>
        <Photo src={item.image} eager />
        <div className="headline">
          <b>{item.id === "opening" ? "新赛季" : "焦点"}</b>
          <h1>
            {item.id === "opening"
              ? "160支球队集结，村超1月2日开幕"
              : item.title}
          </h1>
          <span>
            {item.source}　·　{date(item.publishedAt)}
          </span>
        </div>
      </button>
      {stories.length > 1 && (
        <>
          <div className="dots">
            {stories.map((s, i) => (
              <button
                key={s.id}
                aria-label={"焦点 " + (i + 1)}
                className={s.id === item.id ? "active" : ""}
                onClick={() => set(i)}
              />
            ))}
          </div>
          <button
            className="prev"
            aria-label="上一条"
            onClick={() => slide(-1)}
          >
            <ChevronLeft />
          </button>
          <button className="next" aria-label="下一条" onClick={() => slide(1)}>
            <ChevronRight />
          </button>
        </>
      )}
    </section>
  );
}
export function Feed({ items }: { items: ContentItem[] }) {
  const { d } = useDesk();
  return (
    <div className="feed">
      {items.map((x) => (
        <article key={x.id} className="story">
          <button onClick={() => go("article/" + x.id)}>
            <Photo src={x.image} />
            <div>
              <h3>{x.title}</h3>
              <p>{x.summary}</p>
              <small>
                <b>{d.leagues.find((l) => l.id === x.leagueId)?.shortName}</b>
                {x.source}
                <time>{date(x.publishedAt)}</time>
              </small>
            </div>
          </button>
          <Save compact id={"article/" + x.id} />
        </article>
      ))}
      {!items.length && <Empty>暂无相关资讯</Empty>}
    </div>
  );
}
export function Hot() {
  const { d } = useDesk();
  return (
    <Section title="看台话题" aside={<More path="community">进入社区</More>}>
      <div className="hot">
        {d.posts.slice(0, 5).map((p, i) => (
          <button key={p.id} onClick={() => go("post/" + p.id)}>
            <i>{i + 1}</i>
            <span>{p.title}</span>
            {i < 2 && <Flame size={15} fill="#f43e35" color="#f43e35" />}
          </button>
        ))}
      </div>
    </Section>
  );
}
export function Destination() {
  const { d } = useDesk();
  const g =
    d.travelGuides.find((t) => t.village === "大利侗寨") ?? d.travelGuides[0];
  return g ? (
    <button className="destination" onClick={() => go("guide/" + g.id)}>
      <Photo src={g.image} />
      <div>
        <span>
          <MapPin size={15} /> 看球去旅行
        </span>
        <h3>
          {g.village} <ChevronRight size={21} />
        </h3>
      </div>
    </button>
  ) : null;
}
export function Front({ filter }: { filter?: string }) {
  const { d, book } = useDesk();
  const tabs = ["推荐", ...d.leagues.map((l) => l.shortName), "关注"];
  const active =
    d.leagues.find((l) => l.id === filter)?.shortName ??
    (filter === "following" ? "关注" : "推荐");
  const followed = new Set(
    d.matches
      .filter((x) =>
        [x.homeTeamId, x.awayTeamId].some((t) =>
          book.following.includes("team/" + t),
        ),
      )
      .map((x) => x.articleId),
  );
  const items = d.contents.filter((x) =>
    active === "推荐"
      ? x.id !==
        d.contents.find((i) => i.image && i.type === "news" && i.imageCredit)
          ?.id
      : active === "关注"
        ? book.following.includes("league/" + x.leagueId) || followed.has(x.id)
        : x.leagueId === filter,
  );
  return (
    <div className="columns front">
      <Spotlight />
      <div className="rail">
        <Schedule />
        <aside>
          <Hot />
          <Destination />
        </aside>
      </div>
      <section className="paper news">
        <Tabs
          tabs={tabs}
          active={active}
          choose={(v) =>
            go(
              v === "推荐"
                ? "home"
                : "home/" +
                    (d.leagues.find((x) => x.name === v)?.id ?? "following"),
            )
          }
        />
        {active === "关注" && !items.length ? (
          <Empty>
            关注联赛或球队后，相关报道会出现在这里。
            <More path="events">浏览赛事</More>
          </Empty>
        ) : (
          <Feed items={items} />
        )}
      </section>
    </div>
  );
}
export function Article({ item }: { item: ContentItem }) {
  const { d } = useDesk();
  const matches = d.matches.filter((m) => m.articleId === item.id);
  return (
    <>
      <Return text="资讯详情" />
      <article className="paper prose">
        <h1>{item.title}</h1>
        <small>
          {item.source}　·　{date(item.publishedAt)}
        </small>
        <Photo src={item.image} eager />
        <small>{item.imageCredit || "足球专题配图"}</small>
        {(item.body || item.summary)
          .split(/\n+/)
          .filter(Boolean)
          .map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        <Source
          url={item.originalUrl}
          name={item.body?.endsWith("…") ? "阅读全文" : "查看来源"}
        />
        {matches.map((m) => (
          <button
            className="rowlink"
            key={m.id}
            onClick={() => go("match/" + m.id)}
          >
            <CalendarDays size={17} />
            {time(m.startsAt)} {matchName(m)}
            <ChevronRight size={15} />
          </button>
        ))}
        <Actions />
      </article>
      <Discussion />
    </>
  );
}
