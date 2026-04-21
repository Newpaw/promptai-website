import { getDb } from "@/lib/db";

export type AuditEvent = {
  id: number;
  createdAt: string;
  type: string;
  status: number;
  actor?: string;
  ip?: string;
  articleId?: string;
  message?: string;
  eventJson: string;
};

type AuditEventRow = {
  id: number;
  created_at: string;
  type: string;
  status: number;
  actor: string | null;
  ip: string | null;
  article_id: string | null;
  message: string | null;
  event_json: string;
};

function rowToAuditEvent(row: AuditEventRow): AuditEvent {
  return {
    id: row.id,
    createdAt: row.created_at,
    type: row.type,
    status: row.status,
    actor: row.actor || undefined,
    ip: row.ip || undefined,
    articleId: row.article_id || undefined,
    message: row.message || undefined,
    eventJson: row.event_json
  };
}

export function listAuditEvents(limit = 100) {
  const rows = getDb()
    .prepare(
      `SELECT id, created_at, type, status, actor, ip, article_id, message, event_json
       FROM audit_events
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(limit) as AuditEventRow[];
  return rows.map(rowToAuditEvent);
}
