import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  s3Client,
  s3BackupClient,
  PRIMARY_BUCKET,
  BACKUP_BUCKET,
  copyToS3,
} from "@/lib/s3";

// GET /api/files/[id]/backup — list all backups for a file
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const file = await db.file.findFirst({ where: { id, userId: session.user.id } });
    if (!file) return NextResponse.json({ error: "File not found" }, { status: 404 });

    const backups = await db.fileBackup.findMany({
      where: { fileId: id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ backups });
  } catch {
    return NextResponse.json({ error: "Failed to fetch backups" }, { status: 500 });
  }
}

// POST /api/files/[id]/backup — backup current file to secondary bucket
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const file = await db.file.findFirst({
      where: { id, userId: session.user.id, status: "ACTIVE" },
    });
    if (!file) return NextResponse.json({ error: "File not found" }, { status: 404 });

    const region = process.env.AWS_BACKUP_REGION || process.env.AWS_REGION || "us-east-1";

    const backup = await db.fileBackup.create({
      data: {
        fileId: id,
        s3Bucket: BACKUP_BUCKET,
        region,
        status: "IN_PROGRESS",
      },
    });

    copyToS3(s3Client, PRIMARY_BUCKET, file.s3Key, s3BackupClient, BACKUP_BUCKET, file.s3Key)
      .then(async () => {
        await db.fileBackup.update({
          where: { id: backup.id },
          data: { status: "COMPLETED", updatedAt: new Date() },
        });
      })
      .catch(async (error) => {
        await db.fileBackup.update({
          where: { id: backup.id },
          data: { status: "FAILED", updatedAt: new Date() },
        });
        console.error("Backup failed:", error);
      });

    return NextResponse.json({ backup, message: "Backup initiated" }, { status: 202 });
  } catch (error) {
    console.error("Error creating backup:", error);
    return NextResponse.json({ error: "Failed to create backup" }, { status: 500 });
  }
}
