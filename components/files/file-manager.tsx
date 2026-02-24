"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Upload,
  Search,
  RefreshCw,
  Files,
  Grid,
  List,
} from "lucide-react";
import { toast } from "sonner";
import { formatBytes, formatDateTime } from "@/lib/utils";
import { FileCard } from "./file-card";
import { FileRow } from "./file-row";
import { FileDetailModal } from "./file-detail-modal";
import { UploadModal } from "./upload-modal";

interface FileVersion {
  id: string;
  versionNumber: number;
  s3Key: string;
  size: bigint;
  changeNote?: string | null;
  uploadedBy: string;
  createdAt: Date;
}

interface FileItem {
  id: string;
  name: string;
  originalName: string;
  size: bigint;
  mimeType: string;
  description?: string | null;
  tags: string[];
  currentVersion: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  versions: FileVersion[];
  backups: { id: string; status: string; region: string; s3Bucket: string; createdAt: Date }[];
  replicas: { id: string; status: string; region: string; s3Bucket: string; createdAt: Date }[];
  _count: { versions: number; backups: number; replicas: number };
}

interface FileManagerProps {
  userId: string;
}

export function FileManager({ userId }: FileManagerProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchFiles = useCallback(async (searchQuery = "", pageNum = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery,
        page: pageNum.toString(),
        limit: "20",
      });
      const res = await fetch(`/api/files?${params}`);
      if (!res.ok) throw new Error("Failed to fetch files");
      const data = await res.json();
      setFiles(data.files);
      setTotalPages(data.pagination.totalPages);
    } catch {
      toast.error("Failed to load files");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  function handleSearchChange(value: string) {
    setSearch(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setPage(1);
      fetchFiles(value, 1);
    }, 400);
  }

  async function handleDelete(fileId: string) {
    try {
      const res = await fetch(`/api/files/${fileId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("File deleted");
      setSelectedFile(null);
      fetchFiles(search, page);
    } catch {
      toast.error("Failed to delete file");
    }
  }

  async function handleDownload(fileId: string, fileName: string, version?: number) {
    try {
      const params = version ? `?version=${version}` : "";
      const res = await fetch(`/api/files/${fileId}/download${params}`);
      if (!res.ok) throw new Error("Download failed");
      const { url } = await res.json();
      window.open(url, "_blank");
      toast.success("Download started");
    } catch {
      toast.error("Failed to download file");
    }
  }

  async function handleBackup(fileId: string) {
    try {
      const res = await fetch(`/api/files/${fileId}/backup`, { method: "POST" });
      if (!res.ok) throw new Error("Backup failed");
      toast.success("Backup initiated! Check file details for status.");
      fetchFiles(search, page);
    } catch {
      toast.error("Failed to create backup");
    }
  }

  async function handleReplicate(fileId: string) {
    try {
      const res = await fetch(`/api/files/${fileId}/replicate`, { method: "POST" });
      if (!res.ok) throw new Error("Replication failed");
      toast.success("Replication initiated! Check file details for status.");
      fetchFiles(search, page);
    } catch {
      toast.error("Failed to replicate file");
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8B9BB4" }} />
          <input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search files..."
            className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none transition"
            style={{ background: "#0D1220", border: "1px solid #1A2338", color: "#C7D0E0" }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("list")}
            className="p-2.5 rounded-xl transition-colors"
            style={viewMode === "list"
              ? { background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)", color: "#fff" }
              : { background: "#0F1525", border: "1px solid #1A2338", color: "#8B9BB4" }}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className="p-2.5 rounded-xl transition-colors"
            style={viewMode === "grid"
              ? { background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)", color: "#fff" }
              : { background: "#0F1525", border: "1px solid #1A2338", color: "#8B9BB4" }}
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => fetchFiles(search, page)}
          className="p-2.5 rounded-xl transition-colors"
          style={{ background: "#0F1525", border: "1px solid #1A2338", color: "#8B9BB4" }}
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90"
          style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
        >
          <Upload className="w-4 h-4" />
          Upload File
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 rounded-full animate-spin"
            style={{ border: "2px solid #1A2338", borderTopColor: "#7A5CFF" }} />
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
          <Files className="w-12 h-12 mx-auto mb-3" style={{ color: "#1A2338" }} />
          <h3 className="text-white font-medium mb-1">
            {search ? "No files match your search" : "No files yet"}
          </h3>
          <p className="text-sm mb-4" style={{ color: "#8B9BB4" }}>
            {search ? "Try a different search term" : "Upload your first file to get started"}
          </p>
          {!search && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
            >
              <Upload className="w-4 h-4" />
              Upload File
            </button>
          )}
        </div>
      ) : viewMode === "list" ? (
        <div className="rounded-2xl overflow-hidden border" style={{ background: "#0F1525", borderColor: "#1A2338" }}>
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b text-xs font-medium uppercase tracking-wider"
            style={{ borderColor: "#1A2338", color: "#8B9BB4" }}>
            <div className="col-span-5">Name</div>
            <div className="col-span-2">Size</div>
            <div className="col-span-2">Versions</div>
            <div className="col-span-2">Modified</div>
            <div className="col-span-1">Actions</div>
          </div>
          <div className="divide-y" style={{ borderColor: "#1A2338" }}>
            {files.map((file) => (
              <FileRow
                key={file.id}
                file={file}
                onSelect={() => setSelectedFile(file)}
                onDelete={() => handleDelete(file.id)}
                onDownload={() => handleDownload(file.id, file.originalName)}
                onBackup={() => handleBackup(file.id)}
                onReplicate={() => handleReplicate(file.id)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {files.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              onSelect={() => setSelectedFile(file)}
              onDelete={() => handleDelete(file.id)}
              onDownload={() => handleDownload(file.id, file.originalName)}
              onBackup={() => handleBackup(file.id)}
              onReplicate={() => handleReplicate(file.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => { setPage(p => p - 1); fetchFiles(search, page - 1); }}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "#0F1525", border: "1px solid #1A2338", color: "#8B9BB4" }}
          >
            Previous
          </button>
          <span className="text-sm" style={{ color: "#8B9BB4" }}>
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => { setPage(p => p + 1); fetchFiles(search, page + 1); }}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "#0F1525", border: "1px solid #1A2338", color: "#8B9BB4" }}
          >
            Next
          </button>
        </div>
      )}

      {/* Modals */}
      {selectedFile && (
        <FileDetailModal
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
          onDelete={() => handleDelete(selectedFile.id)}
          onDownload={(version) => handleDownload(selectedFile.id, selectedFile.originalName, version)}
          onBackup={() => handleBackup(selectedFile.id)}
          onReplicate={() => handleReplicate(selectedFile.id)}
          onRefresh={() => fetchFiles(search, page)}
        />
      )}

      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            fetchFiles(search, page);
          }}
        />
      )}
    </div>
  );
}
