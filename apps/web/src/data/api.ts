import { Capacitor } from "@capacitor/core";
import type { BootstrapData } from "../domain/types";

export const production = "https://cunchao-static.vercel.app";
export const mirror = "https://blake358z.github.io/cunchao";
export const native = Capacitor.isNativePlatform();
export interface Snapshot {
  data: BootstrapData;
  updatedAt: string;
  meta: { schema: number; updateStatus: string };
}
const cacheKey = "cunchao.snapshot.v2";
export function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function persist(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function valid(x: Snapshot | null): x is Snapshot {
  return (
    x?.meta?.schema === 2 &&
    !!x.data &&
    Number.isFinite(Date.parse(x.updatedAt)) &&
    [
      "matches",
      "teams",
      "contents",
      "leagues",
      "travelGuides",
      "posts",
      "comments",
      "standings",
    ].every((k) => Array.isArray(x.data[k as keyof BootstrapData]))
  );
}
export function cached() {
  const value = load<Snapshot | null>(cacheKey, null);
  return valid(value) ? value : null;
}
export async function fetchBootstrap(endpoint = "") {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8500);
  try {
    const response = await fetch(
      (endpoint ? endpoint + "/" : import.meta.env.BASE_URL) +
        "data/bootstrap.json",
      { cache: "no-cache", signal: controller.signal },
    );
    if (!response.ok) throw Error("Feed unavailable");
    const result: Snapshot = await response.json();
    if (!valid(result)) throw Error("Invalid feed");
    const saved = cached();
    if (saved && Date.parse(saved.updatedAt) > Date.parse(result.updatedAt))
      return saved;
    persist(cacheKey, result);
    return result;
  } finally {
    clearTimeout(timeout);
  }
}
