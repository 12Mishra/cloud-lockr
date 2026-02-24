"use client";

import {
  File,
  Image,
  Video,
  Music,
  FileText,
  Archive,
  Code,
  MoreVertical,
  Download,
  Database,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { formatBytes, formatDate, getFileIcon } from "@/lib/utils";
import { useState } from "react";

interface FileCardProps {
  file: {
    id: string;
    name: string;
    size: bigint;
    mimeType: string;
    currentVersion: number;
    createdAt: Date;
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

export function FileCard({
  file,
  onSelect,
  onDelete,
  onDownload,
  onBackup,
  onReplicate,
}: FileCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const iconType = getFileIcon(file.mimeType);
  const Icon = iconMap[iconType] || File;

  return (
    <div
      className="rounded-2xl p-4 transition-all group"
      style={{ background: "#0F1525", border: "1px solid #1A2338" }}
    >
      <div className="flex items-start justify-between mb-3">
        <button
          onClick={onSelect}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
          style={{ background: "rgba(122,92,255,0.1)", border: "1px solid rgba(122,92,255,0.2)" }}
        >
          <Icon className="w-5 h-5" style={{ color: "#7A5CFF" }} />
        </button>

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
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors text-red-400 hover:text-red-300"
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

      <button onClick={onSelect} className="w-full text-left">
        <p className="text-sm font-medium text-white truncate mb-1">{file.name}</p>
        <p className="text-xs mb-3" style={{ color: "#8B9BB4" }}>{formatBytes(Number(file.size))}</p>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs rounded-full px-2 py-0.5"
            style={{ background: "rgba(122,92,255,0.1)", color: "#7A5CFF", border: "1px solid rgba(122,92,255,0.25)" }}>
            V{file.currentVersion}
          </span>
          {file._count.backups > 0 && (
            <span className="inline-flex items-center gap-1 text-xs rounded-full px-2 py-0.5"
              style={{ background: "rgba(0,240,255,0.1)", color: "#00F0FF", border: "1px solid rgba(0,240,255,0.25)" }}>
              {file._count.backups}B
            </span>
          )}
          {file._count.replicas > 0 && (
            <span className="inline-flex items-center gap-1 text-xs rounded-full px-2 py-0.5"
              style={{ background: "rgba(255,60,247,0.1)", color: "#FF3CF7", border: "1px solid rgba(255,60,247,0.25)" }}>
              {file._count.replicas}R
            </span>
          )}
        </div>
        <p className="text-xs mt-2" style={{ color: "#8B9BB4" }}>{formatDate(file.updatedAt)}</p>
      </button>
    </div>
  );
}
