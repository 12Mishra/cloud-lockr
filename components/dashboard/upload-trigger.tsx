"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { UploadModal } from "@/components/files/upload-modal";

export function UploadTrigger() {
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  return (
    <>
      <div className="rounded-2xl p-8 border flex flex-col items-center justify-center text-center h-full min-h-[200px]"
        style={{ background: "#0F1525", borderColor: "#1A2338" }}>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
          style={{ background: "rgba(122,92,255,0.1)", border: "1px solid rgba(122,92,255,0.2)" }}>
          <Upload className="w-6 h-6" style={{ color: "#7A5CFF" }} />
        </div>
        <h3 className="text-white font-semibold mb-1">Upload a File</h3>
        <p className="text-sm mb-5" style={{ color: "#8B9BB4" }}>
          Add a description, tags, and more
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90"
          style={{ background: "linear-gradient(135deg,#7A5CFF,#FF3CF7)" }}
        >
          <Upload className="w-4 h-4" />
          Upload File
        </button>
      </div>

      {showModal && (
        <UploadModal
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
