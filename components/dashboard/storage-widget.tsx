import { formatBytes, formatDate } from "@/lib/utils";
import { FileText } from "lucide-react";
import Link from "next/link";

interface StorageWidgetProps {
  recentFiles: { id: string; name: string; size: bigint; updatedAt: Date }[];
}

export function StorageWidget({ recentFiles }: StorageWidgetProps) {
  return (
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
                <p className="text-xs" style={{ color: "#8B9BB4" }}>{formatBytes(Number(file.size))}</p>
              </div>
              <span className="text-xs shrink-0" style={{ color: "#8B9BB4" }}>{formatDate(file.updatedAt)}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
