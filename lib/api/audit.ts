import { getDb } from "@/lib/db";

export async function audit(event: {
  type: string;
  status: number;
  actor?: string;
  ip?: string;
  articleId?: string;
  message?: string;
}) {
  try {
    const createdAt = new Date().toISOString();
    const record = {
      at: createdAt,
      ...event
    };
    getDb()
      .prepare(
        `INSERT INTO audit_events (created_at, type, status, actor, ip, article_id, message, event_json)
         VALUES (@created_at, @type, @status, @actor, @ip, @article_id, @message, @event_json)`
      )
      .run({
        created_at: createdAt,
        type: event.type,
        status: event.status,
        actor: event.actor || null,
        ip: event.ip || null,
        article_id: event.articleId || null,
        message: event.message || null,
        event_json: JSON.stringify(record)
      });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown audit log error";
    console.warn(
      JSON.stringify({
        at: new Date().toISOString(),
        type: "audit.write_failed",
        message,
        event
      })
    );
  }
}
