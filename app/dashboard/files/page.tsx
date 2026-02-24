import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { FileManager } from "@/components/files/file-manager";

export default async function FilesPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">File Manager</h1>
        <p className="text-slate-400 mt-1">
          Upload, manage, backup, and replicate your files.
        </p>
      </div>
      <FileManager userId={session!.user.id} />
    </div>
  );
}
