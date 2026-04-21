import { NextResponse } from "next/server";
import { getOpenApiDocument } from "@/lib/openapi/document";

export const runtime = "nodejs";

export function GET() {
  return NextResponse.json(getOpenApiDocument(), {
    headers: {
      "Cache-Control": "public, max-age=300, s-maxage=300"
    }
  });
}
