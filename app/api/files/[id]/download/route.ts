import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { s3Client, getDownloadUrl } from "@/lib/s3";

// GET /api/files/[id]/download
// Returns a presigned URL for the latest version of the file.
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
      where: { id, userId: session.user.id, status: "ACTIVE" },
    });
    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const url = await getDownloadUrl(
      s3Client,
      file.s3Bucket,
      file.s3Key,
      file.name,
      3600
    );

    return NextResponse.json({ url, fileName: file.name });
  } catch (error) {
    console.error("Error generating download URL:", error);
    return NextResponse.json({ error: "Failed to generate download URL" }, { status: 500 });
  }
}
