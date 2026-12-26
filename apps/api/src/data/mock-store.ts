import { readFileSync } from "node:fs";
import type * as Schema from "@cunchao/shared";

const file = new URL(
  "../../../web/public/data/bootstrap.json",
  import.meta.url,
);
export const { updatedAt, data } = JSON.parse(readFileSync(file, "utf8")) as {
  updatedAt: string;
  data: Pick<
    typeof Schema,
    | "activities"
    | "bookingEvents"
    | "comments"
    | "contents"
    | "leagues"
    | "matches"
    | "posts"
    | "standings"
    | "teams"
    | "travelGuides"
  >;
};
export const {
  activities,
  bookingEvents,
  comments,
  contents,
  leagues,
  matches,
  posts,
  standings,
  teams,
  travelGuides,
} = data;
