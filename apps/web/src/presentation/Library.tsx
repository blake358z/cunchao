import { useState } from "react";
import type { TravelGuide, AuthSession } from "@cunchao/shared";
import { ChevronRight, Search, MapPin, UserRound } from "lucide-react";
import {
  go,
  labelFor,
  time,
  day,
  matchName,
  useDesk,
} from "../application/desk";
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
import { LoginSheet } from "./LoginSheet";

export function Travel() {
  const { d } = useDesk();
  const [q, set] = useState("");
  const matches = d.travelGuides.filter((g) =>
    [g.title, g.region, g.village, g.teamName, g.summary]
      .join(" ")
      .includes(q.trim()),
  );
  return (
    <section className="paper">
      <div className="summary">
        <h2>跟着比赛去旅行</h2>
      </div>
      <div className="field">
        <Search size={18} />
        <input
          type="search"
          placeholder="搜索目的地、村寨"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <div className="travelGrid">
        {matches.map((g) => {
          const count = d.matches.filter(
            (m) => m.guideId === g.id && Date.parse(m.startsAt) > Date.now(),
          ).length;
          return (
            <button key={g.id} onClick={() => go("guide/" + g.id)}>
              <Photo src={g.image} />
              <small>
                <MapPin size={14} />
                {g.region} · {count ? count + " 场比赛" : "周边游"}
              </small>
              <h3>{g.title}</h3>
              <p>{g.summary}</p>
            </button>
          );
        })}
      </div>
      {!matches.length && <Empty>暂未收录该目的地</Empty>}
    </section>
  );
}
export function Guide({ g }: { g: TravelGuide }) {
  const { d } = useDesk();
  const matches = d.matches.filter(
    (m) =>
      m.guideId === g.id ||
      (g.teamId && [m.homeTeamId, m.awayTeamId].includes(g.teamId)),
  );
  return (
    <>
      <Return text="文旅攻略" />
      <article className="paper prose">
        <h1>{g.title}</h1>
        <Photo src={g.image} eager />
        <small>{g.imageCredit}</small>
        <p>{g.intro}</p>
        {matches.length > 0 && <h2>相关赛事</h2>}
        {matches.map((m) => (
          <button
            className="rowlink"
            key={m.id}
            onClick={() => go("match/" + m.id)}
          >
            {day(m.startsAt)} {time(m.startsAt)} {matchName(m)}
            <ChevronRight size={16} />
          </button>
        ))}
        {[g.travelTips, g.lodgingTips, g.foodTips].map((tips, i) => (
          <div key={i}>
            <h2>{["交通与路线", "住在哪里", "当地美食"][i]}</h2>
            {tips?.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        ))}
        <Source name="资料来源" url={g.sourceUrls?.[0]} />
        <Source name="图片来源" url={g.imageSourceUrl} />
        <Actions />
      </article>
    </>
  );
}
function Links({ ids }: { ids: string[] }) {
  const { d } = useDesk();
  const rows = ids.filter((id) => labelFor(d, id));
  return rows.length ? (
    <>
      {rows.map((id) => (
        <button className="rowlink" key={id} onClick={() => go(id)}>
          {labelFor(d, id)}
          <ChevronRight size={16} />
        </button>
      ))}
    </>
  ) : (
    <Empty>暂无记录</Empty>
  );
}
export function Profile({
  session,
  login,
}: {
  session: AuthSession | null;
  login: (s: AuthSession | null) => void;
}) {
  const { book, d } = useDesk();
  const [tab, change] = useState("行程"),
    [modal, open] = useState(false);
  const ids: Record<string, string[]> = {
    行程: book.plan,
    收藏: book.saved,
    关注: book.following,
    点赞: book.liked,
    评论: [],
    历史: book.history,
  };
  const auth = import.meta.env.DEV || !!import.meta.env.VITE_API_BASE_URL;
  const comments = [...book.responses, ...d.comments];
  return (
    <>
      <section className="paper">
        <div className="summary">
          <h2>
            <UserRound size={22} />
            {session?.user.nickname || "本机球迷"}
          </h2>
          {session ? (
            <button onClick={() => login(null)}>退出登录</button>
          ) : auth ? (
            <button className="cta" onClick={() => open(true)}>
              登录
            </button>
          ) : (
            <small>本机记录</small>
          )}
        </div>
        <Tabs tabs={Object.keys(ids)} active={tab} choose={change} />
        {tab === "评论" ? (
          book.responses.length ? (
            book.responses.map((c) => (
              <button
                className="rowlink"
                key={c.id}
                onClick={() => go(c.postId!)}
              >
                <span>
                  {c.body}
                  <small>{labelFor(d, c.postId!)}</small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))
          ) : (
            <Empty>暂无评论</Empty>
          )
        ) : (
          <Links
            ids={Array.from(
              new Set(
                ids[tab].map((id) => {
                  if (!id.startsWith("reply/")) return id;
                  const target = comments.find(
                    (c) => c.id === id.slice(6),
                  )?.postId;
                  return target?.includes("/") ? target : "post/" + target;
                }),
              ),
            )}
          />
        )}
      </section>
      <Section title="我的帖子" aside={<More path="community">社区</More>}>
        <Links ids={book.posts.map((i) => "post/" + i.id)} />
      </Section>
      {modal && (
        <LoginSheet
          onClose={() => open(false)}
          onSuccess={(s) => {
            login(s);
            open(false);
          }}
        />
      )}
    </>
  );
}
export function Finder({ query }: { query: string }) {
  const { d } = useDesk();
  const [q, set] = useState(query);
  const pairs: [string, string[]][] = [
    ["联赛", d.leagues.map((i) => "league/" + i.id)],
    ["球队", d.teams.map((i) => "team/" + i.id)],
    ["比赛", d.matches.map((i) => "match/" + i.id)],
    ["资讯", d.contents.map((i) => "article/" + i.id)],
    ["文旅", d.travelGuides.map((i) => "guide/" + i.id)],
    ["话题", d.posts.map((i) => "post/" + i.id)],
  ];
  const term = q.trim().toLowerCase();
  const groups = pairs
    .map(([label, list]) => ({
      label,
      rows: list.filter((key) => {
        const [kind, id] = key.split("/");
        const m = kind === "match" ? d.matches.find((i) => i.id === id) : null;
        const t = kind === "team" ? d.teams.find((i) => i.id === id) : null;
        const extra = m
          ? m.venue + " " + d.leagues.find((i) => i.id === m.leagueId)?.name
          : (t?.players?.join(" ") ?? "");
        return (labelFor(d, key) + " " + extra).toLowerCase().includes(term);
      }),
    }))
    .filter((g) => g.rows.length);
  return (
    <>
      <Return text="全站搜索" />
      <div className="paper searchView">
        <div className="field">
          <Search size={19} />
          <input
            autoFocus
            type="search"
            value={q}
            placeholder="搜索球队、球员、比赛、资讯"
            onChange={(e) => set(e.target.value)}
          />
        </div>
      </div>
      {term ? (
        groups.length ? (
          groups.map((g) => (
            <Section key={g.label} title={g.label}>
              <Links ids={g.rows} />
            </Section>
          ))
        ) : (
          <Empty>没有找到相关内容</Empty>
        )
      ) : (
        <Section title="联赛">
          <Links ids={pairs[0][1]} />
        </Section>
      )}
    </>
  );
}
