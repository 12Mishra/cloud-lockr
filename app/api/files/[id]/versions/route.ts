import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { s3Client, uploadToS3, listS3Versions } from "@/lib/s3";
import { serializeFile } from "@/lib/utils";

// GET /api/files/[id]/versions — list all S3 versions of a file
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

    const file = await db.file.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const versions = await listS3Versions(s3Client, file.s3Bucket, file.s3Key);
    return NextResponse.json({ versions });
  } catch (error) {
    console.error("Error listing versions:", error);
    return NextResponse.json({ error: "Failed to list versions" }, { status: 500 });
  }
}

// POST /api/files/[id]/versions — overwrite the file with a new version
// Uploads to the SAME S3 key; S3 bucket versioning archives the previous content.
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
    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const formData = await req.formData();
    const newFile = formData.get("file") as File | null;
    if (!newFile) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await newFile.arrayBuffer());

    // Upload to the SAME key — S3 creates a new version automatically
    await uploadToS3(
      s3Client,
      file.s3Bucket,
      file.s3Key,
      buffer,
      newFile.type || "application/octet-stream",
      { userId: session.user.id }
    );

    const updated = await db.file.update({
      where: { id },
      data: { size: BigInt(newFile.size), updatedAt: new Date() },
    });

    return NextResponse.json({ file: serializeFile(updated) }, { status: 200 });
  } catch (error) {
    console.error("Error uploading new version:", error);
    return NextResponse.json({ error: "Failed to upload new version" }, { status: 500 });
  }
}
