// Ingest a licensed partner's normalized fixtures, with a durable last-known copy.
export function checkedMatches(input, leagues) {
  if (!Array.isArray(input)) throw Error("Expected a matches array");
  return input.map(raw => {
    const { id, leagueId, homeTeam, awayTeam, startsAt, venue, status, score,
      homeTeamId = "", awayTeamId = "", articleId, guideId, source, stage, originalUrl } = raw;
    if (![id, homeTeam, awayTeam, venue, source, startsAt, originalUrl].every(x => typeof x==="string" && x.trim())
        || !leagues.some(l=>l.id===leagueId) || !/^[a-z0-9_-]+$/i.test(id)
        || !Number.isFinite(Date.parse(startsAt)) || !originalUrl.startsWith("https://")
        || !["scheduled","finished","postponed"].includes(status)
        || (status==="scheduled" && !/T\d\d:\d\d.*(Z|[+-]\d\d:\d\d)$/.test(startsAt))
        || (status!=="finished" ? score!=null : ![score?.home,score?.away].every(n=>Number.isInteger(n)&&n>=0))
        || [homeTeamId,awayTeamId,articleId,guideId,stage].some(x=>x!=null&&typeof x!=="string")) {
      throw Error("Invalid fixture");
    }
    return {id,leagueId,homeTeam,awayTeam,startsAt,venue,status,score:score?{home:score.home,away:score.away}:undefined,
      homeTeamId,awayTeamId,articleId,guideId,source,stage,originalUrl};
  });
}
export async function syncPartner(previous,leagues) {
  const url=process.env.FIXTURES_URL;
  const retained=previous.filter(m=>m.partner);
  if(!url)return {matches:retained,status:"not_configured"};
  try{
    if(!url.startsWith("https://"))throw Error("HTTPS required");
    const headers=process.env.FIXTURES_TOKEN?{Authorization:"Bearer "+process.env.FIXTURES_TOKEN}:{};
    const res=await fetch(url,{headers,signal:AbortSignal.timeout(12000),redirect:"error"});
    if(!res.ok)throw Error("Bad response");
    const incoming=checkedMatches((await res.json()).matches,leagues);
    const merged=new Map(retained.map(m=>[m.id,m]));
    for(const row of incoming)merged.set(row.id,{...row,partner:true});
    return {matches:[...merged.values()],status:"updated"};
  }catch{
    console.warn("Partner feed unavailable or invalid. Retaining verified matches.");
    return {matches:retained,status:"retained"};
  }
}
