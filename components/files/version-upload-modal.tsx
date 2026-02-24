"use client";

import { useState, useRef } from "react";
import { X, Upload, File, GitBranch } from "lucide-react";
import { toast } from "sonner";
import { formatBytes } from "@/lib/utils";

interface VersionUploadModalProps {
  fileId: string;
  fileName: string;
  currentVersion: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function VersionUploadModal({
  fileId,
  fileName,
  currentVersion,
  onClose,
  onSuccess,
}: VersionUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [changeNote, setChangeNote] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleUpload() {
    if (!file) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (changeNote) formData.append("changeNote", changeNote);

      const res = await fetch(`/api/files/${fileId}/versions`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Version upload failed");
      }

      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload version");
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="rounded-2xl w-full max-w-md border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: "#1A2338" }}>
          <div>
            <h2 className="text-lg font-semibold text-white">Upload New Version</h2>
            <p className="text-sm mt-0.5" style={{ color: "#8B9BB4" }}>
              {fileName} · Currently at{" "}
              <span className="font-medium" style={{ color: "#7A5CFF" }}>V{currentVersion}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={uploading}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "#8B9BB4" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 rounded-xl p-3 border"
            style={{ background: "rgba(122,92,255,0.08)", borderColor: "rgba(122,92,255,0.2)" }}>
            <GitBranch className="w-4 h-4 shrink-0" style={{ color: "#7A5CFF" }} />
            <p className="text-xs" style={{ color: "#C7D0E0" }}>
              This will create <strong style={{ color: "#7A5CFF" }}>V{currentVersion + 1}</strong> and archive V{currentVersion}.
            </p>
          </div>

          {!file ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
              onClick={() => inputRef.current?.click()}
              className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all"
              style={{
                borderColor: dragOver ? "#7A5CFF" : "#1A2338",
                background: dragOver ? "rgba(122,92,255,0.08)" : "transparent",
              }}
            >
              <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: "#8B9BB4" }} />
              <p className="text-sm" style={{ color: "#C7D0E0" }}>
                Drop updated file or <span style={{ color: "#7A5CFF" }}>browse</span>
              </p>
              <input ref={inputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])} />
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl p-3 border" style={{ background: "#0D1220", borderColor: "#1A2338" }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "rgba(122,92,255,0.1)", border: "1px solid rgba(122,92,255,0.2)" }}>
                <File className="w-4 h-4" style={{ color: "#7A5CFF" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{file.name}</p>
                <p className="text-xs" style={{ color: "#8B9BB4" }}>{formatBytes(file.size)}</p>
              </div>
              <button onClick={() => setFile(null)} style={{ color: "#8B9BB4" }}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>
              Change Note <span className="font-normal" style={{ color: "#8B9BB4" }}>(optional)</span>
            </label>
            <input
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              placeholder="What changed in this version?"
              className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition"
              style={{ background: "#0D1220", border: "1px solid #1A2338", color: "#C7D0E0" }}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="flex-1 flex items-center justify-center gap-2 text-white py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
            >
              {uploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Uploading V{currentVersion + 1}...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload as V{currentVersion + 1}
                </>
              )}
            </button>
            <button
              onClick={onClose}
              disabled={uploading}
              className="px-5 rounded-xl text-sm font-medium transition-colors"
              style={{ background: "#1A2338", color: "#C7D0E0" }}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
