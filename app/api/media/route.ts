import { promises as fs } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { audit } from "@/lib/api/audit";
import { requireArticleAuth } from "@/lib/api/security";
import { createMediaAsset, listMediaAssets } from "@/lib/media";
import { safeUploadPath, uploadDir } from "@/lib/uploads";

export const runtime = "nodejs";

const maxUploadSize = 20 * 1024 * 1024;
const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm"
]);

function safeFilename(name: string) {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .normalize("NFKD")
    .replace(/[^\w-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
    .slice(0, 80);
  return `${base || "media"}-${Date.now()}${ext}`;
}

export async function GET(req: NextRequest) {
  const auth = await requireArticleAuth(req, "media:read");
  if ("error" in auth) return auth.error;
  return NextResponse.json({ media: listMediaAssets() }, { headers: auth.headers });
}

export async function POST(req: NextRequest) {
  const auth = await requireArticleAuth(req, "media:write");
  if ("error" in auth) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file field" }, { status: 422 });
    }
    if (!allowedTypes.has(file.type)) {
      return NextResponse.json({ error: "Unsupported media type" }, { status: 415 });
    }
    if (file.size > maxUploadSize) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    await fs.mkdir(uploadDir, { recursive: true });
    const filename = safeFilename(file.name);
    const destination = safeUploadPath(filename);
    if (!destination) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 422 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(destination, buffer);
    const media = createMediaAsset({
      name: filename,
      url: `/uploads/${filename}`,
      type: file.type,
      size: file.size
    });
    await audit({ type: "media.uploaded", status: 201, actor: auth.actor, ip: auth.ip, message: media.url });
    return NextResponse.json({ media }, { status: 201, headers: auth.headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    await audit({ type: "media.upload_failed", status: 500, actor: auth.actor, ip: auth.ip, message });
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
