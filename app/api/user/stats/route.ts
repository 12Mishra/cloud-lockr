import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [totalFiles, totalBackups] = await Promise.all([
      db.file.count({
        where: { userId: session.user.id, status: "ACTIVE" },
      }),
      db.fileBackup.count({
        where: {
          file: { userId: session.user.id },
          status: "COMPLETED",
        },
      }),
    ]);

    return NextResponse.json({ totalFiles, totalBackups });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
