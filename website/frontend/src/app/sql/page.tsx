import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'SQL Studio & Big Data DuckDB OLAP',
  description: 'Latih 20 query referensi Q01 sampai Q20 dan 30 tantangan SQL berpenilaian otomatis pada SQLite serta DuckDB Big Data jutaan baris.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/sql' },
  openGraph: { title: 'SQL Studio & Big Data DuckDB OLAP | ZAA\'DS', description: 'Latih 20 query referensi Q01 sampai Q20 dan 30 tantangan SQL berpenilaian otomatis pada SQLite serta DuckDB Big Data jutaan baris.', url: 'https://zaa-ds.vercel.app/sql' },
};

import { getSharedJson, getSqlAssets } from "@/lib/content";
import { SqlStudio, type SqlChallenge } from "@/components/SqlStudio";

export default function SqlPage() {
  const assets = getSqlAssets();
  const ch = getSharedJson<{ challenges: SqlChallenge[] }>("sql-challenges.json");
  return <SqlStudio schemaSql={assets.schema} referenceQueries={assets.queries} challenges={ch.challenges} />;
}
