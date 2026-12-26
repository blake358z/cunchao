import { useState } from "react";
import { Bookmark, Heart, MessageCircle, PenLine, Send } from "lucide-react";
import type { Comment, Post, Team } from "@cunchao/shared";
import { avatar, date, go, uid, useDesk } from "../application/desk";
import { Actions, Empty, Return, Save, Section, Tabs } from "./Common";

export function Discussion({ seed = [] }: { seed?: Comment[] }) {
  const { book, page, set, notify, name, toggle } = useDesk();
  const [reply, select] = useState<Comment | null>(null);
  const [value, edit] = useState("");
  const own = book.responses.filter((c) => c.postId === page);
  const list = [...own, ...seed];
  function send() {
    if (!value.trim()) return;
    const c: Comment = {
      id: uid(),
      body: value.trim(),
      postId: page,
      author: name,
      createdAt: new Date().toISOString(),
      parentId: reply?.id,
      replyTo: reply?.author,
      likes: 0,
      replies: 0,
    };
    set((prev) => ({ ...prev, responses: [c, ...prev.responses] }));
    edit("");
    select(null);
    notify("评论已保存在本机");
  }
  return (
    <Section
      title={"评论 " + list.length}
      aside={<small>{seed.length ? "含模拟讨论" : "本机记录"}</small>}
    >
      <div className="compose">
        {reply && (
          <button onClick={() => select(null)}>
            回复 {reply.author} · 取消
          </button>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            id="comment"
            value={value}
            maxLength={500}
            onChange={(e) => edit(e.target.value)}
            placeholder="聊聊你的看法…"
          />
          <button type="submit" disabled={!value.trim()} aria-label="发送评论">
            <Send size={18} />
          </button>
        </form>
      </div>
      {list.map((c) => {
        const key = "reply/" + c.id;
        const active = book.liked.includes(key);
        const parent = list.find((item) => item.id === c.parentId);
        return (
          <div className="comment" key={c.id}>
            <img src={avatar(c.author)} loading="lazy" alt="" />
            <div>
              <b>{c.author}</b>
              {parent && (
                <blockquote>
                  {parent.author}：{parent.body}
                </blockquote>
              )}
              <p>
                {!parent && c.replyTo ? "回复 " + c.replyTo + "：" : ""}
                {c.body}
              </p>
              <small>
                {c.postId === page ? "仅本机" : "示例"}
                <button
                  onClick={() => {
                    select(c);
                    document.getElementById("comment")?.focus();
                  }}
                >
                  回复
                </button>
                <button
                  className={active ? "red" : ""}
                  onClick={() => toggle("liked", key)}
                  aria-label="点赞评论"
                >
                  <Heart size={15} fill={active ? "currentColor" : "none"} />
                  {c.likes + Number(active)}
                </button>
              </small>
            </div>
          </div>
        );
      })}
      {!list.length && <Empty>还没有评论</Empty>}
    </Section>
  );
}
export function PostList({ team }: { team?: Team }) {
  const { book, d, set, notify, name } = useDesk();
  const [writing, open] = useState(false),
    [title, edit] = useState(""),
    [text, type] = useState("");
  const [tab, choose] = useState("全部话题");
  const posts = (tab === "我的帖子" ? book.posts : d.posts).filter(
    (i) => !team || i.teamId === team.id,
  );
  function send() {
    if (!title.trim() || !text.trim()) return;
    const entry: Post = {
      id: "local-" + uid(),
      author: name,
      teamId: team?.id,
      leagueId: team?.leagueId,
      title: title.trim(),
      body: text.trim(),
      likes: 0,
      favorites: 0,
      comments: 0,
      createdAt: new Date().toISOString(),
    };
    set((prev) => ({ ...prev, posts: [entry, ...prev.posts] }));
    open(false);
    edit("");
    type("");
    notify("已保存在本机");
    go("post/" + entry.id);
  }
  return (
    <>
      <div className="summary">
        <h2>{team ? "球队讨论" : "球迷社区"}</h2>
        <button className="cta" onClick={() => open(!writing)}>
          <PenLine size={16} />
          {writing ? "取消" : "写帖子"}
        </button>
      </div>
      {writing && (
        <div className="compose">
          <input
            placeholder="标题"
            maxLength={60}
            value={title}
            onChange={(e) => edit(e.target.value)}
          />
          <textarea
            placeholder="分享你的看球故事"
            maxLength={2000}
            value={text}
            onChange={(e) => type(e.target.value)}
          />
          <button
            disabled={!title.trim() || !text.trim()}
            className="cta"
            onClick={send}
          >
            保存到本机
          </button>
        </div>
      )}
      {!team && (
        <Tabs tabs={["全部话题", "我的帖子"]} active={tab} choose={choose} />
      )}
      {posts.map((p) => {
        const k = "post/" + p.id;
        return (
          <button className="post" key={p.id} onClick={() => go(k)}>
            <small>
              <img src={avatar(p.author)} alt="" />
              {p.author} · {p.id.startsWith("local-") ? "本机帖子" : "模拟讨论"}
            </small>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
            <small>
              <Heart size={15} />
              {p.likes + Number(book.liked.includes(k))}
              <MessageCircle size={15} />
              {p.comments + book.responses.filter((c) => c.postId === k).length}
              <Bookmark size={15} />
              {p.favorites + Number(book.saved.includes(k))}
            </small>
          </button>
        );
      })}
      {!posts.length && <Empty>暂无帖子</Empty>}
    </>
  );
}
export function Thread({ p }: { p: Post }) {
  const { d } = useDesk();
  return (
    <>
      <Return text="社区话题" />
      <article className="paper prose">
        <h1>{p.title}</h1>
        <small>
          <img src={avatar(p.author)} alt="" />
          {p.author} ·{" "}
          {p.id.startsWith("local-")
            ? date(p.createdAt) + " · 仅本机"
            : "模拟讨论"}
        </small>
        <p>{p.body}</p>
        <Actions />
      </article>
      <Discussion seed={d.comments.filter((c) => c.postId === p.id)} />
    </>
  );
}
