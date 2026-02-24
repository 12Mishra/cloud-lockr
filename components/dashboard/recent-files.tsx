import { formatBytes, formatDate } from "@/lib/utils";
import { FileText } from "lucide-react";
import Link from "next/link";

interface RecentFile {
  id: string;
  name: string;
  size: bigint;
  mimeType: string;
  updatedAt: Date;
}

export function RecentFiles({ files }: { files: RecentFile[] }) {
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "#1A2338" }}>
        <div>
          <h3 className="font-semibold text-white text-sm">Recent Files</h3>
          <p className="text-xs mt-0.5" style={{ color: "#8B9BB4" }}>Your latest uploads</p>
        </div>
        <Link href="/dashboard/files" className="text-xs font-medium transition-colors" style={{ color: "#7A5CFF" }}>
          View all
        </Link>
      </div>
      <div>
        {files.length === 0 ? (
          <div className="p-8 text-center text-sm" style={{ color: "#8B9BB4" }}>
            No files yet. Start by uploading a file.
          </div>
        ) : (
          files.map((file) => (
            <Link key={file.id} href="/dashboard/files"
              className="flex items-center gap-3 px-5 py-3.5 border-b last:border-b-0 transition-colors hover:bg-white/[.02]"
              style={{ borderColor: "#1A2338" }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "#7A5CFF12", border: "1px solid #7A5CFF20" }}>
                <FileText className="w-3.5 h-3.5" style={{ color: "#7A5CFF" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{file.name}</p>
                <p className="text-xs mt-0.5" style={{ color: "#8B9BB4" }}>
                  {formatBytes(Number(file.size))}
                </p>
              </div>
              <span className="text-xs shrink-0" style={{ color: "#8B9BB4" }}>
                {formatDate(file.updatedAt)}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
