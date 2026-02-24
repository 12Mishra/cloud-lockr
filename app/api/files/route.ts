import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { s3Client, s3BackupClient, s3ReplicaClient, PRIMARY_BUCKET, BACKUP_BUCKET, REPLICA_BUCKET, generateS3Key, uploadToS3, copyToS3 } from "@/lib/s3";
import { serializeFile } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

// GET /api/files — list files for the current user
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const where = {
      userId: session.user.id,
      status: "ACTIVE" as const,
      ...(search
        ? { name: { contains: search, mode: "insensitive" as const } }
        : {}),
    };

    const [files, total] = await Promise.all([
      db.file.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        include: {
          backups: { orderBy: { createdAt: "desc" } },
          _count: { select: { backups: true } },
        },
      }),
      db.file.count({ where }),
    ]);

    return NextResponse.json({
      files: files.map((f) => ({ ...serializeFile(f), replicaBucket: REPLICA_BUCKET })),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error listing files:", error);
    return NextResponse.json({ error: "Failed to list files" }, { status: 500 });
  }
}

// POST /api/files — upload a new file
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const description = formData.get("description") as string | null;
    const tags = formData.get("tags") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const maxSize = parseInt(process.env.MAX_FILE_SIZE_MB || "100") * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File exceeds maximum size of ${process.env.MAX_FILE_SIZE_MB || 100}MB` },
        { status: 400 }
      );
    }

    const fileId = uuidv4();
    const buffer = Buffer.from(await file.arrayBuffer());
    const s3Key = generateS3Key(session.user.name!, fileId, file.name);

    await uploadToS3(
      s3Client,
      PRIMARY_BUCKET,
      s3Key,
      buffer,
      file.type || "application/octet-stream",
      { userId: session.user.id, originalName: file.name }
    );

    const newFile = await db.file.create({
      data: {
        id: fileId,
        name: file.name,
        size: BigInt(file.size),
        mimeType: file.type || "application/octet-stream",
        description: description || null,
        tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        s3Key,
        s3Bucket: PRIMARY_BUCKET,
        userId: session.user.id,
      },
    });

    // Auto-backup: fire-and-forget copy to backup bucket
    const region = process.env.AWS_BACKUP_REGION || process.env.AWS_REGION || "us-east-1";
    db.fileBackup.create({
      data: { fileId: newFile.id, s3Bucket: BACKUP_BUCKET, region, status: "IN_PROGRESS" },
    }).then((backup) =>
      copyToS3(s3Client, PRIMARY_BUCKET, s3Key, s3BackupClient, BACKUP_BUCKET, s3Key)
        .then(() => db.fileBackup.update({ where: { id: backup.id }, data: { status: "COMPLETED" } }))
        .catch(() => db.fileBackup.update({ where: { id: backup.id }, data: { status: "FAILED" } }))
    ).catch((err) => console.error("Auto-backup failed:", err));

    // Auto-replica: fire-and-forget copy to replica bucket
    if (REPLICA_BUCKET) {
      copyToS3(s3Client, PRIMARY_BUCKET, s3Key, s3ReplicaClient, REPLICA_BUCKET, s3Key)
        .catch((err) => console.error("Auto-replica failed:", err));
    }

    return NextResponse.json({ file: { ...serializeFile(newFile), replicaBucket: REPLICA_BUCKET } }, { status: 201 });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}
