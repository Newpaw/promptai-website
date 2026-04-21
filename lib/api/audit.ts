import { promises as fs } from "node:fs";
import path from "node:path";

const auditDir = path.join(process.cwd(), ".data");
const auditPath = path.join(auditDir, "audit.log");

export async function audit(event: {
  type: string;
  status: number;
  actor?: string;
  ip?: string;
  articleId?: string;
  message?: string;
}) {
  await fs.mkdir(auditDir, { recursive: true });
  const line = JSON.stringify({
    at: new Date().toISOString(),
    ...event
  });
  await fs.appendFile(auditPath, `${line}\n`, "utf8");
}
