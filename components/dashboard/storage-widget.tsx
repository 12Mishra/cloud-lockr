import { formatBytes, formatDate } from "@/lib/utils";
import { HardDrive, FileText } from "lucide-react";
import Link from "next/link";

interface StorageWidgetProps {
  used: number;
  limit: number;
  recentFiles: { id: string; name: string; size: bigint; createdAt: Date; _count: { versions: number } }[];
}

export function StorageWidget({ used, limit, recentFiles }: StorageWidgetProps) {
  const percent = Math.min((used / limit) * 100, 100);
  const accent = percent > 80 ? "#FF3CF7" : percent > 60 ? "#7A5CFF" : "#00F0FF";

  return (
    <div className="space-y-4">
      {/* Storage card */}
      <div className="rounded-2xl p-5 border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="flex items-center gap-2 mb-4">
          <HardDrive className="w-4 h-4" style={{ color: "#8B9BB4" }} />
          <h3 className="font-semibold text-white text-sm">Storage</h3>
        </div>
        <div className="flex items-end justify-between mb-2">
          <span className="text-2xl font-bold" style={{ color: accent }}>
            {percent.toFixed(1)}%
          </span>
          <span className="text-xs" style={{ color: "#8B9BB4" }}>{formatBytes(limit)} total</span>
        </div>
        <div className="w-full rounded-full h-2 mb-3" style={{ background: "#1A2338" }}>
          <div className="h-2 rounded-full transition-all" style={{ width: `${percent}%`, background: accent }} />
        </div>
        <div className="flex justify-between text-xs" style={{ color: "#8B9BB4" }}>
          <span>{formatBytes(used)} used</span>
          <span>{formatBytes(limit - used)} free</span>
        </div>
      </div>

      {/* Recent files */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "#1A2338" }}>
          <h3 className="font-semibold text-white text-sm">Recent Files</h3>
          <Link href="/dashboard/files" className="text-xs font-medium transition-colors" style={{ color: "#7A5CFF" }}>
            View all
          </Link>
        </div>
        <div>
          {recentFiles.length === 0 ? (
            <div className="p-5 text-center text-sm" style={{ color: "#8B9BB4" }}>No files yet</div>
          ) : (
            recentFiles.map((file) => (
              <Link key={file.id} href="/dashboard/files"
                className="flex items-center gap-3 px-5 py-3 border-b last:border-b-0 transition-colors"
                style={{ borderColor: "#1A2338" }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                <FileText className="w-3.5 h-3.5 shrink-0" style={{ color: "#7A5CFF" }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white truncate">{file.name}</p>
                  <p className="text-xs" style={{ color: "#8B9BB4" }}>
                    {formatBytes(Number(file.size))} · {file._count.versions}v
                  </p>
                </div>
                <span className="text-xs shrink-0" style={{ color: "#8B9BB4" }}>{formatDate(file.createdAt)}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
