import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";

export type MediaAsset = {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  createdAt: string;
};

type MediaRow = {
  id: string;
  name: string;
  url: string;
  mime_type: string;
  size: number;
  created_at: string;
};

function rowToMedia(row: MediaRow): MediaAsset {
  return {
    id: row.id,
    name: row.name,
    url: row.url,
    type: row.mime_type,
    size: row.size,
    createdAt: row.created_at
  };
}

export function listMediaAssets() {
  const rows = getDb()
    .prepare("SELECT * FROM media_assets ORDER BY created_at DESC")
    .all() as MediaRow[];
  return rows.map(rowToMedia);
}

export function createMediaAsset(input: {
  name: string;
  url: string;
  type: string;
  size: number;
}) {
  const asset: MediaAsset = {
    id: randomUUID(),
    name: input.name,
    url: input.url,
    type: input.type,
    size: input.size,
    createdAt: new Date().toISOString()
  };
  getDb()
    .prepare(
      `INSERT INTO media_assets (id, name, url, mime_type, size, created_at)
       VALUES (@id, @name, @url, @type, @size, @createdAt)`
    )
    .run(asset);
  return asset;
}
