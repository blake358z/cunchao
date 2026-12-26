import { lazy, Suspense, useEffect, useState } from "react";
import type { AuthSession } from "@cunchao/shared";
import {
  CalendarDays,
  Home,
  MessagesSquare,
  MapPinned,
  UserRound,
  Search,
} from "lucide-react";
import {
  Context,
  go,
  useRoute,
  useJournal,
  date,
  time,
} from "../application/desk";
import { useBootstrap } from "../application/useBootstrap";
import { load, persist, type Snapshot } from "../data/api";
import { Empty, More } from "./Common";
import { Article, Front, Hot, Destination } from "./Home";
import { Schedule, Events, MatchView, TeamView } from "./Fixtures";
import { PostList, Thread } from "./Talk";
import { Finder, Profile, Travel, Guide } from "./Library";
import { trackPage } from "../data/admin";
import "./stand.css";

const Admin = lazy(() =>
  import("./AdminDashboard").then((m) => ({ default: m.AdminDashboard })),
);
const menu = [
  { key: "home", label: "首页", icon: Home },
  { key: "events", label: "赛事", icon: CalendarDays },
  { key: "community", label: "社区", icon: MessagesSquare },
  { key: "travel", label: "文旅", icon: MapPinned },
  { key: "profile", label: "我的", icon: UserRound },
];
function safeQuery(id: string) {
  try {
    return decodeURIComponent(id);
  } catch {
    return "";
  }
}
export function App() {
  const { snapshot, offline } = useBootstrap();
  const [session, set] = useState<AuthSession | null>(() => {
    const s = load<AuthSession | null>("cunchao.session", null);
    return s && Date.parse(s.expiresAt) > Date.now() ? s : null;
  });
  if (!snapshot)
    return (
      <div className="startup">
        <img src={import.meta.env.BASE_URL + "mark.svg"} alt="村超" />
        {offline ? (
          <button onClick={() => location.reload()}>
            内容暂时无法载入，点击重试
          </button>
        ) : (
          "正在打开看台…"
        )}
      </div>
    );
  if (/\/admin\/?$/.test(location.pathname))
    return (
      <Suspense fallback="载入中">
        <Admin data={snapshot.data} />
      </Suspense>
    );
  return (
    <Desk
      key={session?.user.id || "guest"}
      snapshot={snapshot}
      offline={offline}
      session={session}
      login={(s) => {
        persist("cunchao.session", s);
        set(s);
      }}
    />
  );
}
function Desk({
  snapshot,
  offline,
  session,
  login,
}: {
  snapshot: Snapshot;
  offline: boolean;
  session: AuthSession | null;
  login: (s: AuthSession | null) => void;
}) {
  const page = useRoute();
  const [kind, id = ""] = page.split("/");
  const journal = useJournal(page, session?.user.id || "guest");
  const d = {
    ...snapshot.data,
    posts: [...journal.book.posts, ...snapshot.data.posts],
  };
  const active =
    (
      {
        article: "home",
        match: "events",
        team: "events",
        league: "events",
        post: "community",
        guide: "travel",
      } as Record<string, string>
    )[kind] || kind;
  const team = d.teams.find((i) => i.id === id);
  const match = d.matches.find((i) => i.id === id);
  const guide = d.travelGuides.find((i) => i.id === id);
  const item = d.contents.find((i) => i.id === id);
  const post = d.posts.find((i) => i.id === id);
  const [q, setQ] = useState("");
  useEffect(() => trackPage(kind), [page]);
  function render() {
    switch (kind) {
      case "events":
        return <Events />;
      case "league":
        if (d.leagues.some((i) => i.id === id)) return <Events leagueId={id} />;
        break;
      case "team":
        if (team) return <TeamView t={team} />;
        break;
      case "match":
        if (match) return <MatchView m={match} />;
        break;
      case "travel":
        return <Travel />;
      case "community":
        return (
          <section className="paper">
            <PostList />
          </section>
        );
      case "profile":
        return <Profile session={session} login={login} />;
      case "guide":
        if (guide) return <Guide g={guide} />;
        break;
      case "article":
        if (item) return <Article item={item} />;
        break;
      case "post":
        if (post) return <Thread p={post} />;
        break;
      case "search":
        return <Finder query={id ? safeQuery(id) : ""} />;
    }
    return (
      <Empty>
        暂未找到该内容<More path="home">返回首页</More>
      </Empty>
    );
  }
  return (
    <Context.Provider
      value={{ ...journal, page, d, name: session?.user.nickname || "我" }}
    >
      <header className="mast">
        <div className="width">
          <button className="brand" onClick={() => go("home")}>
            <img src={import.meta.env.BASE_URL + "mark.svg"} alt="" />
            村超看台
          </button>
          <nav>
            {menu.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                aria-current={key === active ? "page" : undefined}
                onClick={() => go(key)}
              >
                <Icon size={22} />
                {label}
              </button>
            ))}
          </nav>
          <form
            className="searchBar"
            onSubmit={(e) => {
              e.preventDefault();
              go("search/" + encodeURIComponent(q));
            }}
          >
            <button type="submit" title="搜索">
              <Search size={18} />
            </button>
            <input
              type="search"
              value={q}
              placeholder="搜索球队、赛事、资讯"
              onChange={(e) => setQ(e.target.value)}
            />
          </form>
          <button
            className="user"
            title="我的行程"
            onClick={() => go("profile")}
          >
            <UserRound size={20} />
          </button>
        </div>
      </header>
      <main className="width">
        {offline && (
          <div role="status" className="offline">
            正在阅读本地版本 · {date(snapshot.updatedAt)}
          </div>
        )}
        {kind === "home" ? (
          <Front filter={id} />
        ) : (
          <div className="columns">
            <div className="maincol" key={page}>
              {render()}
            </div>
            <aside>
              {active === "events" ? <Hot /> : <Schedule />}
              <Destination />
            </aside>
          </div>
        )}
        <footer>
          村超看台 ·{" "}
          {snapshot.meta.updateStatus === "retained"
            ? "保留上次内容"
            : "数据检查"}{" "}
          {date(snapshot.updatedAt)} {time(snapshot.updatedAt)}
        </footer>
      </main>
      {journal.message && (
        <div role="status" className="toast">
          {journal.message}
        </div>
      )}
    </Context.Provider>
  );
}
