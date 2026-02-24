"use client";

import { useState, useRef } from "react";
import { X, Upload, File } from "lucide-react";
import { toast } from "sonner";
import { formatBytes } from "@/lib/utils";

interface UploadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function UploadModal({ onClose, onSuccess }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (description) formData.append("description", description);
      if (tags) formData.append("tags", tags);

      setProgress(30);

      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      setProgress(90);

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      setProgress(100);
      toast.success(`${file.name} uploaded successfully!`);
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
      setUploading(false);
      setProgress(0);
    }
  }

  const inputClass = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition";
  const inputStyle = { background: "#0D1220", border: "1px solid #1A2338", color: "#C7D0E0" };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-2xl w-full max-w-lg border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: "#1A2338" }}>
          <h2 className="text-lg font-semibold text-white">Upload File</h2>
          <button
            onClick={onClose}
            disabled={uploading}
            className="p-1.5 rounded-lg transition-colors disabled:opacity-50"
            style={{ color: "#8B9BB4" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {!file ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all"
              style={{
                borderColor: dragOver ? "#7A5CFF" : "#1A2338",
                background: dragOver ? "rgba(122,92,255,0.08)" : "transparent",
              }}
            >
              <Upload className="w-10 h-10 mx-auto mb-3" style={{ color: "#8B9BB4" }} />
              <p className="text-sm font-medium" style={{ color: "#C7D0E0" }}>
                Drop file here or <span style={{ color: "#7A5CFF" }}>click to browse</span>
              </p>
              <p className="text-xs mt-1" style={{ color: "#8B9BB4" }}>Any file type up to 100MB</p>
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl p-3 border" style={{ background: "#0D1220", borderColor: "#1A2338" }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "rgba(122,92,255,0.1)", border: "1px solid rgba(122,92,255,0.2)" }}>
                <File className="w-4 h-4" style={{ color: "#7A5CFF" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{file.name}</p>
                <p className="text-xs" style={{ color: "#8B9BB4" }}>{formatBytes(file.size)}</p>
              </div>
              <button
                onClick={() => setFile(null)}
                disabled={uploading}
                className="shrink-0 transition-colors disabled:opacity-50"
                style={{ color: "#8B9BB4" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>
              Description <span className="font-normal" style={{ color: "#8B9BB4" }}>(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description for this file..."
              rows={2}
              className={inputClass + " resize-none"}
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#C7D0E0" }}>
              Tags <span className="font-normal" style={{ color: "#8B9BB4" }}>(optional, comma-separated)</span>
            </label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. reports, 2024, finance"
              className={inputClass}
              style={inputStyle}
            />
          </div>

          {uploading && (
            <div>
              <div className="flex justify-between text-xs mb-1" style={{ color: "#8B9BB4" }}>
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full rounded-full h-1.5" style={{ background: "#1A2338" }}>
                <div
                  className="h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="flex-1 flex items-center justify-center gap-2 text-white py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
            >
              {uploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload File
                </>
              )}
            </button>
            <button
              onClick={onClose}
              disabled={uploading}
              className="px-5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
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
