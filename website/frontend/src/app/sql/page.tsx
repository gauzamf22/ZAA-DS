import { getSharedJson, getSqlAssets } from "@/lib/content";
import { SqlStudio, type SqlChallenge } from "@/components/SqlStudio";

export default function SqlPage() {
  const assets = getSqlAssets();
  const ch = getSharedJson<{ challenges: SqlChallenge[] }>("sql-challenges.json");
  return <SqlStudio schemaSql={assets.schema} referenceQueries={assets.queries} challenges={ch.challenges} />;
}
