import { useState } from "react";
import { CalendarDays, ChevronRight, MapPin, Trophy } from "lucide-react";
import type { Match, Team } from "@cunchao/shared";
import {
  chronological,
  date,
  day,
  future,
  go,
  matchName,
  time,
  useDesk,
} from "../application/desk";
import {
  Actions,
  Empty,
  More,
  Return,
  Save,
  Section,
  Source,
  Tabs,
} from "./Common";
import { Feed } from "./Home";
import { Discussion, PostList } from "./Talk";

function Shirt({ side, team }: { side: number; team: string }) {
  const palette = [
    "#ec3335",
    "#2879d9",
    "#12885c",
    "#734ebd",
    "#df8c1e",
    "#1892a3",
    "#233862",
  ];
  const c = team.includes("待定") ? "#929baa" : palette[side];
  return (
    <svg
      className="shirt"
      width="26"
      height="26"
      viewBox="0 0 30 30"
      aria-hidden
    >
      <path
        fill={c}
        d="M10 3l-6 3-4 8 6 3 2-3-1 13q8 2 16 0l-1-13 2 3 6-3-4-8-6-3q-5 6-10 0"
      />
      <path
        fill="#fff"
        opacity=".95"
        d="M10 3q5 6 10 0l1 1q-6 8-12 0zM1 12l6 3-.6 1-6-3zm28 0-6 3 .6 1 6-3z"
      />
      <path
        fill="white"
        opacity=".45"
        d={side % 2 ? "M8 20l14-10v4L8 24z" : "M13 7h4v21h-4z"}
      />
      <path fill="white" d="M18 10h3v2l-1.5 1-1.5-1Z" />
    </svg>
  );
}
export function Score({
  m,
  index = 0,
  mini = false,
}: {
  m: Match;
  index?: number;
  mini?: boolean;
}) {
  const { d } = useDesk();
  const l = d.leagues.find((x) => x.id === m.leagueId);
  return (
    <button
      className={"score " + (mini ? "mini" : "")}
      onClick={() => go("match/" + m.id)}
    >
      {!mini && (
        <small>
          {day(m.startsAt)} · {l?.name} · {m.stage}
        </small>
      )}
      <div className="versus">
        <span>
          <Shirt team={m.homeTeam} side={(index * 2) % 7} />
          {m.homeTeam}
        </span>
        <strong>
          {m.score ? m.score.home + " : " + m.score.away : time(m.startsAt)}
          <em>
            {m.status === "finished"
              ? "已结束"
              : m.status === "live"
                ? "进行中"
                : m.status === "postponed"
                  ? "已延期"
                  : future(m)
                    ? "未开始"
                    : "待更新"}
          </em>
        </strong>
        <span>
          <Shirt team={m.awayTeam} side={(index * 2 + 1) % 7} />
          {m.awayTeam}
        </span>
      </div>
      {!mini && (
        <small>
          <MapPin size={13} />
          {m.venue}
        </small>
      )}
    </button>
  );
}
export function Schedule() {
  const { d } = useDesk();
  const next = d.matches.filter(future).sort(chronological);
  const matches = next.length
    ? next.slice(0, 4)
    : d.matches
        .filter((x) => x.status === "finished")
        .sort((a, b) => chronological(b, a))
        .slice(0, 3);
  const oneDay =
    matches.length > 0 &&
    matches.every(
      (x) =>
        day(x.startsAt) === day(matches[0].startsAt) &&
        x.leagueId === matches[0].leagueId,
    );
  return (
    <div className="schedule">
      <Section
        title={next.length ? "近期赛程" : "近期赛果"}
        aside={<More path="events">全部赛事</More>}
      >
        {oneDay && (
          <button
            className="cal"
            onClick={() => go("league/" + matches[0].leagueId)}
          >
            <CalendarDays size={16} />
            {day(matches[0].startsAt)}
            <b>{d.leagues.find((x) => x.id === matches[0].leagueId)?.name}</b>
            <ChevronRight size={14} />
          </button>
        )}
        <div className="games">
          {matches.map((m, i) => (
            <Score key={m.id} m={m} mini={oneDay} index={i} />
          ))}
        </div>
        {!matches.length && <Empty>暂无已核实的比赛</Empty>}
      </Section>
    </div>
  );
}
export function Events({ leagueId = "" }: { leagueId?: string }) {
  const { d, book } = useDesk();
  const [filter, set] = useState(leagueId);
  const [view, select] = useState("");
  const league = d.leagues.find((l) => l.id === filter);
  const list = d.matches.filter((m) => !filter || m.leagueId === filter);
  const next = list.filter(future).sort(chronological);
  const past = list
    .filter((m) => m.status === "finished")
    .sort((a, b) => chronological(b, a));
  const active = view || (next.length || !past.length ? "未来14天" : "赛果");
  const table = d.standings
    .filter((r) =>
      d.teams.some((t) => t.id === r.teamId && t.leagueId === filter),
    )
    .sort((a, b) => a.rank - b.rank);
  const items =
    active === "赛果"
      ? past
      : active === "我的行程"
        ? d.matches
            .filter((m) => book.plan.includes("match/" + m.id))
            .sort(chronological)
        : next;
  return (
    <>
      {leagueId && <Return text="联赛主页" />}
      {!leagueId && (
        <div className="leagues">
          {[{ id: "", name: "全部赛事" }, ...d.leagues].map((l, i) => {
            const upcoming = d.matches
              .filter((m) => future(m) && (!l.id || l.id === m.leagueId))
              .sort(chronological);
            const first = upcoming[0];
            return (
              <button
                key={l.id}
                className={l.id === filter ? "chosen" : ""}
                onClick={() => {
                  if (l.id && filter === l.id) go("league/" + l.id);
                  else {
                    set(l.id);
                    select("");
                  }
                }}
              >
                <b>
                  <Trophy size={17} />
                  {l.name}
                </b>
                <small>
                  {first
                    ? date(first.startsAt).slice(5) +
                      "  " +
                      time(first.startsAt)
                    : "赛季回顾"}
                </small>
              </button>
            );
          })}
        </div>
      )}
      {league && (
        <div className="paper summary">
          <h2>
            {league.name} <small>{league.season}</small>
          </h2>
          {leagueId ? (
            <Save field="following" id={"league/" + filter} />
          ) : (
            <More path={"league/" + filter}>联赛主页</More>
          )}
        </div>
      )}
      <section className="paper">
        <Tabs
          tabs={
            leagueId
              ? ["未来14天", "赛果", "球队"]
              : ["未来14天", "赛果", "我的行程"]
          }
          active={active}
          choose={select}
        />
        {active === "球队" ? (
          d.teams
            .filter((x) => x.leagueId === filter)
            .map((x) => (
              <button
                className="rowlink"
                key={x.id}
                onClick={() => go("team/" + x.id)}
              >
                {x.name}
                <ChevronRight size={17} />
              </button>
            ))
        ) : items.length ? (
          items.map((m, i) => <Score m={m} index={i} key={m.id} />)
        ) : (
          <Empty>
            {active === "我的行程"
              ? "暂未添加比赛"
              : "未来14天暂无已核实的比赛"}
          </Empty>
        )}
      </section>
      {league && (
        <Section
          title="2026 赛季名次"
          aside={
            <small>
              {filter === "gzcunchao" ? "冠军赛 · 已核实" : "已核实名次"}
            </small>
          }
        >
          {table.map((r) => (
            <button
              className="rowlink"
              key={r.teamId}
              onClick={() => go("team/" + r.teamId)}
            >
              <i>{r.rank}</i>
              {r.teamName}
              <ChevronRight size={16} />
            </button>
          ))}
          {!table.length && <Empty>排名暂未公布</Empty>}
        </Section>
      )}
      {league && (
        <Section title="联赛动态">
          <Feed items={d.contents.filter((x) => x.leagueId === filter)} />
        </Section>
      )}
    </>
  );
}
export function MatchView({ m }: { m: Match }) {
  const { d } = useDesk();
  const l = d.leagues.find((i) => i.id === m.leagueId);
  const article = d.contents.find((i) => i.id === m.articleId);
  return (
    <>
      <Return text="比赛详情" />
      <div className="paper matchView">
        <button
          className="leagueLink"
          onClick={() => go("league/" + m.leagueId)}
        >
          {l?.name} · {m.stage}
          <ChevronRight size={15} />
        </button>
        <p>
          {date(m.startsAt)} {time(m.startsAt)}　{m.venue}
        </p>
        <div className="teams">
          {[m.homeTeam, m.awayTeam].map((name, i) => {
            const id = i ? m.awayTeamId : m.homeTeamId;
            return (
              <div key={i}>
                {i === 1 && (
                  <strong>
                    {m.score ? m.score.home + " : " + m.score.away : "VS"}
                  </strong>
                )}
                <button
                  disabled={!id || !d.teams.some((x) => x.id === id)}
                  onClick={() => go("team/" + id)}
                >
                  <Shirt side={i} team={name} />
                  {name}
                  {id && <ChevronRight size={14} />}
                </button>
              </div>
            );
          })}
        </div>
        {future(m) ? (
          <Save id={"match/" + m.id} field="plan" />
        ) : (
          <b>{m.status === "finished" ? "已结束" : "待更新"}</b>
        )}
        <Source url={m.originalUrl} name={m.source + " · 公告"} />
        {m.guideId && (
          <button className="rowlink" onClick={() => go("guide/" + m.guideId)}>
            <MapPin size={18} />
            观赛交通与住宿
            <ChevronRight size={16} />
          </button>
        )}
        {article && (
          <button
            className="rowlink"
            onClick={() => go("article/" + article.id)}
          >
            {article.title}
            <ChevronRight size={16} />
          </button>
        )}
        <Actions />
      </div>
      <Discussion />
    </>
  );
}
export function TeamView({ t }: { t: Team }) {
  const { d } = useDesk();
  const [tab, set] = useState("资讯");
  const matches = d.matches.filter((m) =>
    [m.homeTeamId, m.awayTeamId].includes(t.id),
  );
  const items = d.contents.filter(
    (x) =>
      matches.some((m) => m.articleId === x.id) ||
      x.teamId === t.id ||
      x.title.includes(t.name),
  );
  return (
    <>
      <Return text="球队主页" />
      <section className="paper">
        <div className="summary">
          <h2>{t.name}</h2>
          <Save id={"team/" + t.id} field="following" />
        </div>
        <Tabs
          tabs={["资讯", "赛程", "球员", "讨论", "球队信息"]}
          active={tab}
          choose={set}
        />
        {tab === "资讯" ? (
          <Feed items={items} />
        ) : tab === "赛程" ? (
          matches.length ? (
            matches.map((m) => <Score key={m.id} m={m} />)
          ) : (
            <Empty>暂无已核实赛程</Empty>
          )
        ) : tab === "球员" ? (
          <div className="prose">
            <small>仅列出公开报道提及的球员</small>
            {t.players?.length ? (
              t.players.map((p) => <p key={p}>{p}</p>)
            ) : (
              <Empty>暂无公开名单</Empty>
            )}
          </div>
        ) : tab === "讨论" ? (
          <PostList team={t} />
        ) : (
          <div className="prose">
            <p>{t.honors[0] || "暂无核实的荣誉记录"}</p>
            <More path={"league/" + t.leagueId}>查看联赛</More>
            <Source url={t.sourceUrl} name="资料来源" />
          </div>
        )}
      </section>
    </>
  );
}
