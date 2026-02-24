"use client";

import {
  File,
  Image,
  Video,
  Music,
  FileText,
  Archive,
  Code,
  Download,
  Database,
  RefreshCw,
  Trash2,
  MoreVertical,
  GitBranch,
} from "lucide-react";
import { formatBytes, formatDateTime, getFileIcon } from "@/lib/utils";
import { useState } from "react";

interface FileRowProps {
  file: {
    id: string;
    name: string;
    size: bigint;
    mimeType: string;
    currentVersion: number;
    updatedAt: Date;
    _count: { versions: number; backups: number; replicas: number };
  };
  onSelect: () => void;
  onDelete: () => void;
  onDownload: () => void;
  onBackup: () => void;
  onReplicate: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  image: Image,
  video: Video,
  audio: Music,
  pdf: FileText,
  spreadsheet: FileText,
  document: FileText,
  archive: Archive,
  code: Code,
  file: File,
};

export function FileRow({
  file,
  onSelect,
  onDelete,
  onDownload,
  onBackup,
  onReplicate,
}: FileRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const iconType = getFileIcon(file.mimeType);
  const Icon = iconMap[iconType] || File;

  return (
    <div
      className="grid grid-cols-12 gap-4 px-5 py-3.5 transition-colors group items-center"
      style={{ borderColor: "#1A2338" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(122,92,255,0.04)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <div className="col-span-5 flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "rgba(122,92,255,0.1)", border: "1px solid rgba(122,92,255,0.2)" }}>
          <Icon className="w-3.5 h-3.5" style={{ color: "#7A5CFF" }} />
        </div>
        <button onClick={onSelect} className="text-left min-w-0 group/name">
          <p className="text-sm font-medium text-white truncate transition-colors group-hover/name:text-[#00F0FF]">
            {file.name}
          </p>
          <p className="text-xs truncate" style={{ color: "#8B9BB4" }}>{file.mimeType}</p>
        </button>
      </div>

      <div className="col-span-2 text-sm" style={{ color: "#8B9BB4" }}>
        {formatBytes(Number(file.size))}
      </div>

      <div className="col-span-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs rounded-full px-2 py-0.5"
            style={{ background: "rgba(122,92,255,0.1)", color: "#7A5CFF", border: "1px solid rgba(122,92,255,0.25)" }}>
            <GitBranch className="w-2.5 h-2.5" />
            V{file.currentVersion}
          </span>
          {file._count.backups > 0 && (
            <span className="text-xs rounded-full px-1.5 py-0.5"
              style={{ background: "rgba(0,240,255,0.1)", color: "#00F0FF", border: "1px solid rgba(0,240,255,0.25)" }}>
              {file._count.backups}B
            </span>
          )}
          {file._count.replicas > 0 && (
            <span className="text-xs rounded-full px-1.5 py-0.5"
              style={{ background: "rgba(255,60,247,0.1)", color: "#FF3CF7", border: "1px solid rgba(255,60,247,0.25)" }}>
              {file._count.replicas}R
            </span>
          )}
        </div>
      </div>

      <div className="col-span-2 text-sm truncate" style={{ color: "#8B9BB4" }}>
        {formatDateTime(file.updatedAt)}
      </div>

      <div className="col-span-1 flex justify-end">
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
            style={{ color: "#8B9BB4" }}
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-1 w-44 rounded-xl shadow-xl z-20 py-1 border"
                style={{ background: "#0D1220", borderColor: "#1A2338" }}>
                <button
                  onClick={() => { onSelect(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors"
                  style={{ color: "#C7D0E0" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(122,92,255,0.1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <File className="w-3.5 h-3.5" /> View Details
                </button>
                <button
                  onClick={() => { onDownload(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors"
                  style={{ color: "#C7D0E0" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(122,92,255,0.1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                <button
                  onClick={() => { onBackup(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors"
                  style={{ color: "#C7D0E0" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(122,92,255,0.1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <Database className="w-3.5 h-3.5" /> Backup
                </button>
                <button
                  onClick={() => { onReplicate(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors"
                  style={{ color: "#C7D0E0" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(122,92,255,0.1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Replicate
                </button>
                <div className="border-t my-1" style={{ borderColor: "#1A2338" }} />
                <button
                  onClick={() => { onDelete(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:text-red-300 transition-colors"
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,60,60,0.08)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
