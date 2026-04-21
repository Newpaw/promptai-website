import { promises as fs } from "node:fs";
import { NextResponse } from "next/server";
import { contentTypeFromFilename, safeUploadPath } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const filePath = safeUploadPath(filename);
  if (!filePath) {
    return NextResponse.json({ error: "Invalid upload path" }, { status: 400 });
  }

  try {
    const file = await fs.readFile(filePath);
    return new NextResponse(file, {
      headers: {
        "Content-Type": contentTypeFromFilename(filename),
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "Upload not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Could not read upload" }, { status: 500 });
  }
}
