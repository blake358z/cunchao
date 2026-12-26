import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {checkedMatches} from "./fixtures.mjs";

const root=new URL("../apps/web/public/",import.meta.url);
const {data}=JSON.parse(readFileSync(new URL("data/bootstrap.json",root),"utf8"));
test("fixtures require provenance and never display pre-game scores",()=>{
  assert.equal(checkedMatches(data.matches,data.leagues).length,data.matches.length);
  const m=data.matches.find(x=>x.status==="scheduled");
  if(m)assert.throws(()=>checkedMatches([{...m,score:{home:0,away:0}}],data.leagues));
  assert.throws(()=>checkedMatches([{...data.matches[0],originalUrl:""}],data.leagues));
  assert.deepEqual(checkedMatches([],data.leagues),[]);
});
test("retain the community and publish complete, unique stories",()=>{
  assert.ok(data.posts.length>=30 && data.comments.length>=1500);
  assert.equal(new Set(data.contents.map(i=>i.id)).size,data.contents.length);
  for(const item of [...data.contents,...data.travelGuides]){
    assert.ok(item.title && item.image && existsSync(new URL(item.image.slice(1),root)),item.title);
    assert.ok(!item.title.startsWith("村超官网-"));
  }
});
