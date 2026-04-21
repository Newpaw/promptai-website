import path from "node:path";

export const uploadDir = path.join(process.cwd(), "public", "uploads");

export function safeUploadPath(filename: string) {
  const normalized = path.normalize(filename).replace(/^(\.\.(\/|\\|$))+/, "");
  const basename = path.basename(normalized);
  if (!basename || basename !== normalized || basename.includes("..")) return null;
  return path.join(uploadDir, basename);
}

export function contentTypeFromFilename(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".svg":
      return "image/svg+xml";
    case ".mp4":
      return "video/mp4";
    case ".webm":
      return "video/webm";
    default:
      return "application/octet-stream";
  }
}
