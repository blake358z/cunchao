import { useState, useEffect } from "react";
import {
  cached,
  fetchBootstrap,
  native,
  mirror,
  production,
} from "../data/api";

export function useBootstrap() {
  const [snapshot, setSnapshot] = useState(cached);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    let alive = true;
    function refresh() {
      const show = (s: Awaited<ReturnType<typeof fetchBootstrap>>) => {
        if (!alive) return;
        setSnapshot((prev) =>
          prev && prev.updatedAt >= s.updatedAt ? prev : s,
        );
      };
      if (native)
        fetchBootstrap()
          .then(show)
          .catch(() => {});
      const feed = native
        ? Promise.allSettled(
            [production, mirror].map((url) => fetchBootstrap(url).then(show)),
          ).then((results) => {
            if (results.every((r) => r.status === "rejected"))
              throw Error("offline");
          })
        : fetchBootstrap().then(show);
      feed
        .then(() => {
          if (alive) setOffline(false);
        })
        .catch(() => {
          if (alive) setOffline(true);
        });
    }
    const resume = () => {
      if (!document.hidden) refresh();
    };
    refresh();
    const timer = setInterval(resume, 15 * 60 * 1000);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", resume);
    };
  }, []);
  return { snapshot, offline };
}
