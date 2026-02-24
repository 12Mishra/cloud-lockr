"use client";

import { useState, useEffect, useRef } from "react";
import {
  X,
  Download,
  Database,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  MapPin,
  History,
  Upload,
} from "lucide-react";
import { formatBytes, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

interface S3Version {
  versionId: string;
  lastModified: string;
  size: number;
  isLatest: boolean;
}

interface FileDetailModalProps {
  file: {
    id: string;
    name: string;
    size: string;
    mimeType: string;
    description?: string | null;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
    s3Bucket: string;
    backups: { id: string; status: string; region: string; createdAt: Date; s3Bucket: string }[];
    _count: { backups: number };
    replicaBucket: string | null;
  };
  onClose: () => void;
  onDelete: () => void;
  onDownload: () => void;
  onBackup: () => void;
  onRefresh: () => void;
}

type Tab = "info" | "backups" | "versions";

const statusIcon = {
  COMPLETED: <CheckCircle className="w-3.5 h-3.5" style={{ color: "#00F0FF" }} />,
  PENDING: <Clock className="w-3.5 h-3.5 text-amber-400" />,
  IN_PROGRESS: <div className="w-3.5 h-3.5 border-2 rounded-full animate-spin" style={{ borderColor: "rgba(122,92,255,0.3)", borderTopColor: "#7A5CFF" }} />,
  FAILED: <AlertCircle className="w-3.5 h-3.5 text-red-400" />,
};

const statusText: Record<string, string> = {
  COMPLETED: "#00F0FF",
  PENDING: "#f59e0b",
  IN_PROGRESS: "#7A5CFF",
  FAILED: "#f87171",
};

export function FileDetailModal({
  file,
  onClose,
  onDelete,
  onDownload,
  onBackup,
  onRefresh,
}: FileDetailModalProps) {
  const [tab, setTab] = useState<Tab>("info");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [versions, setVersions] = useState<S3Version[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const versionInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (tab === "versions" && versions.length === 0) {
      fetchVersions();
    }
  }, [tab]);

  async function fetchVersions() {
    setVersionsLoading(true);
    try {
      const res = await fetch(`/api/files/${file.id}/versions`);
      if (!res.ok) throw new Error("Failed to load versions");
      const data = await res.json();
      setVersions(data.versions);
    } catch {
      toast.error("Failed to load version history");
    } finally {
      setVersionsLoading(false);
    }
  }

  async function handleUploadNewVersion(e: React.ChangeEvent<HTMLInputElement>) {
    const newFile = e.target.files?.[0];
    if (!newFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", newFile);
      const res = await fetch(`/api/files/${file.id}/versions`, { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      toast.success("New version uploaded");
      setVersions([]);
      fetchVersions();
      onRefresh();
    } catch {
      toast.error("Failed to upload new version");
    } finally {
      setUploading(false);
      if (versionInputRef.current) versionInputRef.current.value = "";
    }
  }

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "info", label: "Info" },
    { id: "backups", label: "Backups", count: file._count.backups },
    { id: "versions", label: "Versions" },
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border"
        style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b" style={{ borderColor: "#1A2338" }}>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-white truncate">{file.name}</h2>
            <p className="text-sm mt-0.5" style={{ color: "#8B9BB4" }}>
              {formatBytes(Number(file.size))} · {file.mimeType}
            </p>
          </div>
          <button
            onClick={onClose}
            className="ml-4 shrink-0 p-1.5 rounded-lg transition-colors"
            style={{ color: "#8B9BB4" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 px-6 py-3 border-b flex-wrap" style={{ borderColor: "#1A2338" }}>
          <button
            onClick={onDownload}
            className="flex items-center gap-1.5 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
          >
            <Download className="w-3.5 h-3.5" /> Download
          </button>
          <button
            onClick={onBackup}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border"
            style={{ background: "rgba(0,240,255,0.08)", borderColor: "rgba(0,240,255,0.2)", color: "#00F0FF" }}
          >
            <Database className="w-3.5 h-3.5" /> Backup
          </button>
          <button
            onClick={() => versionInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border disabled:opacity-50"
            style={{ background: "rgba(122,92,255,0.08)", borderColor: "rgba(122,92,255,0.2)", color: "#7A5CFF" }}
          >
            {uploading
              ? <><span className="w-3 h-3 border-2 border-[#7A5CFF]/30 border-t-[#7A5CFF] rounded-full animate-spin" /> Uploading...</>
              : <><Upload className="w-3.5 h-3.5" /> New Version</>}
          </button>
          <input ref={versionInputRef} type="file" className="hidden" onChange={handleUploadNewVersion} />
          <button
            onClick={() => setConfirmDelete(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ml-auto"
            style={{ background: "rgba(255,60,60,0.08)", borderColor: "rgba(255,60,60,0.2)", color: "#ff6b6b" }}
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b px-6" style={{ borderColor: "#1A2338" }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-1.5 px-1 py-3 mr-6 text-sm border-b-2 transition-colors"
              style={tab === t.id
                ? { borderColor: "#7A5CFF", color: "#7A5CFF", fontWeight: 500 }
                : { borderColor: "transparent", color: "#8B9BB4" }}
            >
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className="text-xs rounded-full px-1.5 py-0.5" style={{ background: "#1A2338", color: "#8B9BB4" }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === "info" && (
            <dl className="space-y-4">
              {[
                { label: "File Name", value: file.name },
                { label: "File Size", value: formatBytes(Number(file.size)) },
                { label: "MIME Type", value: file.mimeType },
                { label: "Uploaded", value: formatDateTime(file.createdAt) },
                { label: "Last Modified", value: formatDateTime(file.updatedAt) },
                ...(file.description ? [{ label: "Description", value: file.description }] : []),
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <dt className="w-36 shrink-0 text-sm" style={{ color: "#8B9BB4" }}>{item.label}</dt>
                  <dd className="text-sm text-white flex-1 break-all">{item.value}</dd>
                </div>
              ))}

              {/* Storage redundancy */}
              <div className="pt-2 border-t" style={{ borderColor: "#1A2338" }}>
                <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "#8B9BB4" }}>Storage Redundancy</p>
                {[
                  { label: "Primary", bucket: file.s3Bucket, color: "#7A5CFF" },
                  { label: "Backup", bucket: file.backups[0]?.s3Bucket ?? "Pending…", color: "#00F0FF" },
                  { label: "Replica", bucket: file.replicaBucket ?? "Not configured", color: "#FF3CF7" },
                ].map((r) => (
                  <div key={r.label} className="flex items-center gap-3 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: r.color }} />
                    <span className="text-xs w-14 shrink-0" style={{ color: "#8B9BB4" }}>{r.label}</span>
                    <span className="text-xs text-white font-mono">{r.bucket}</span>
                  </div>
                ))}
              </div>

              {file.tags.length > 0 && (
                <div className="flex items-start gap-4">
                  <dt className="w-36 shrink-0 text-sm" style={{ color: "#8B9BB4" }}>Tags</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {file.tags.map((tag) => (
                      <span key={tag} className="text-xs rounded-full px-2 py-0.5"
                        style={{ background: "#1A2338", color: "#C7D0E0" }}>
                        {tag}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {tab === "backups" && (
            <div className="space-y-3">
              {file.backups.length === 0 ? (
                <div className="text-center py-8">
                  <Database className="w-8 h-8 mx-auto mb-2" style={{ color: "#1A2338" }} />
                  <p className="text-sm" style={{ color: "#8B9BB4" }}>No backups yet</p>
                  <button
                    onClick={onBackup}
                    className="mt-3 text-xs underline transition-colors"
                    style={{ color: "#00F0FF" }}
                  >
                    Create backup now
                  </button>
                </div>
              ) : (
                file.backups.map((backup) => (
                  <div key={backup.id}
                    className="flex items-center gap-4 rounded-xl p-4 border"
                    style={{ background: "rgba(13,18,32,0.6)", borderColor: "#1A2338" }}>
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: "rgba(0,240,255,0.1)", border: "1px solid rgba(0,240,255,0.2)" }}>
                      <Database className="w-4 h-4" style={{ color: "#00F0FF" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        {statusIcon[backup.status as keyof typeof statusIcon]}
                        <span className="text-sm font-medium"
                          style={{ color: statusText[backup.status] || "#C7D0E0" }}>
                          {backup.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs" style={{ color: "#8B9BB4" }}>
                        <MapPin className="w-3 h-3" />
                        {backup.region} · {backup.s3Bucket}
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: "#8B9BB4" }}>{formatDateTime(backup.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "versions" && (
            <div className="space-y-3">
              {versionsLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="w-6 h-6 rounded-full animate-spin"
                    style={{ border: "2px solid #1A2338", borderTopColor: "#7A5CFF" }} />
                </div>
              ) : versions.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-8 h-8 mx-auto mb-2" style={{ color: "#1A2338" }} />
                  <p className="text-sm" style={{ color: "#8B9BB4" }}>No version history found</p>
                  <p className="text-xs mt-1" style={{ color: "#8B9BB4" }}>
                    Make sure versioning is enabled on your S3 bucket
                  </p>
                </div>
              ) : (
                versions.map((v, i) => (
                  <div key={v.versionId}
                    className="flex items-center gap-4 rounded-xl p-4 border"
                    style={{ background: "rgba(13,18,32,0.6)", borderColor: v.isLatest ? "rgba(122,92,255,0.3)" : "#1A2338" }}>
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
                      style={v.isLatest
                        ? { background: "rgba(122,92,255,0.15)", border: "1px solid rgba(122,92,255,0.3)", color: "#7A5CFF" }
                        : { background: "rgba(139,155,180,0.08)", border: "1px solid #1A2338", color: "#8B9BB4" }}>
                      v{versions.length - i}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium text-white">
                          {formatDateTime(new Date(v.lastModified))}
                        </span>
                        {v.isLatest && (
                          <span className="text-xs rounded-full px-2 py-0.5 font-medium"
                            style={{ background: "rgba(122,92,255,0.15)", color: "#7A5CFF" }}>
                            Latest
                          </span>
                        )}
                      </div>
                      <p className="text-xs" style={{ color: "#8B9BB4" }}>
                        {formatBytes(v.size)} · ID: {v.versionId.slice(0, 16)}…
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirm Delete Dialog */}
      {confirmDelete && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-60">
          <div className="rounded-2xl p-6 max-w-sm w-full mx-4 border"
            style={{ background: "#0F1525", borderColor: "#1A2338" }}>
            <h3 className="text-white font-semibold mb-2">Delete File?</h3>
            <p className="text-sm mb-5" style={{ color: "#8B9BB4" }}>
              This will permanently delete <strong className="text-white">{file.name}</strong>. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { onDelete(); onClose(); }}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2 rounded-xl text-sm font-medium transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 py-2 rounded-xl text-sm font-medium transition-colors"
                style={{ background: "#1A2338", color: "#C7D0E0" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
