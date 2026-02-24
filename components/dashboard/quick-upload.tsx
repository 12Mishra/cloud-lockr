"use client";

import { useState, useRef } from "react";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { formatBytes } from "@/lib/utils";

export function QuickUpload() {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      toast.success(`${file.name} uploaded successfully!`);
      setFile(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl p-5 border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
      <h3 className="font-semibold text-white mb-4">Quick Upload</h3>

      {!file ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all"
          style={{
            borderColor: dragOver ? "#7A5CFF" : "#1A2338",
            background: dragOver ? "rgba(122,92,255,0.08)" : "transparent",
          }}
        >
          <Upload className="w-8 h-8 mx-auto mb-3" style={{ color: "#8B9BB4" }} />
          <p className="text-sm font-medium" style={{ color: "#C7D0E0" }}>
            Drop a file here or <span style={{ color: "#7A5CFF" }}>browse</span>
          </p>
          <p className="text-xs mt-1" style={{ color: "#8B9BB4" }}>Maximum file size: 100MB</p>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-xl p-3 border" style={{ background: "#0D1220", borderColor: "#1A2338" }}>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{file.name}</p>
              <p className="text-xs" style={{ color: "#8B9BB4" }}>{formatBytes(file.size)}</p>
            </div>
            <button
              onClick={() => setFile(null)}
              className="shrink-0 transition-colors"
              style={{ color: "#8B9BB4" }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="flex-1 text-white py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
            >
              {uploading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  Upload File
                </>
              )}
            </button>
            <button
              onClick={() => setFile(null)}
              disabled={uploading}
              className="px-4 rounded-xl text-sm transition-colors"
              style={{ background: "#1A2338", color: "#C7D0E0" }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
