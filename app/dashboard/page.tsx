import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { RecentFiles } from "@/components/dashboard/recent-files";
import { UploadTrigger } from "@/components/dashboard/upload-trigger";

async function getDashboardData(userId: string) {
  const [user, totalFiles, totalBackups, recentFiles] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { name: true },
    }),
    db.file.count({ where: { userId, status: "ACTIVE" } }),
    db.fileBackup.count({ where: { file: { userId }, status: "COMPLETED" } }),
    db.file.findMany({
      where: { userId, status: "ACTIVE" },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
  ]);

  return {
    user,
    stats: { totalFiles, totalBackups },
    recentFiles,
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const data = await getDashboardData(session!.user.id);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Welcome back, {data.user?.name?.split(" ")[0]}
        </h1>
        <p className="text-slate-400 mt-1">
          Here&apos;s an overview of your CloudLockr workspace.
        </p>
      </div>

      <StatsCards
        totalFiles={data.stats.totalFiles}
        totalBackups={data.stats.totalBackups}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UploadTrigger />
        </div>
        <div>
          <RecentFiles files={data.recentFiles} />
        </div>
      </div>
    </div>
  );
}
