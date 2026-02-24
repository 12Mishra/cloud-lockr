import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number | bigint, decimals = 2): string {
  const numBytes = typeof bytes === "bigint" ? Number(bytes) : bytes;
  if (numBytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(numBytes) / Math.log(k));
  return parseFloat((numBytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getFileIcon(mimeType: string): string {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.includes("pdf")) return "pdf";
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel") || mimeType.includes("csv")) return "spreadsheet";
  if (mimeType.includes("document") || mimeType.includes("word") || mimeType.includes("text")) return "document";
  if (mimeType.includes("zip") || mimeType.includes("tar") || mimeType.includes("rar")) return "archive";
  if (mimeType.includes("json") || mimeType.includes("javascript") || mimeType.includes("typescript")) return "code";
  return "file";
}

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() || "";
}

export function truncateFilename(name: string, maxLength = 30): string {
  if (name.length <= maxLength) return name;
  const ext = getFileExtension(name);
  const baseName = name.slice(0, name.lastIndexOf("."));
  const truncatedBase = baseName.slice(0, maxLength - ext.length - 4);
  return `${truncatedBase}...${ext ? "." + ext : ""}`;
}

export function generateChecksum(buffer: Buffer): string {
  const crypto = require("crypto");
  return crypto.createHash("md5").update(buffer).digest("hex");
}

// Converts BigInt `size` to string so NextResponse.json() can serialize it
export function serializeFile<T extends { size: bigint }>(
  file: T
): Omit<T, "size"> & { size: string } {
  return { ...file, size: file.size.toString() };
}
