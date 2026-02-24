import {
  S3Client,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectVersionsCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Upload } from "@aws-sdk/lib-storage";
import { Readable } from "stream";

// ─── S3 Clients ──────────────────────────────────────────────────────────────

const credentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {}),
};

export const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials,
});

export const s3BackupClient = new S3Client({
  region: process.env.AWS_BACKUP_REGION || process.env.AWS_REGION || "us-east-1",
  credentials,
});

export const s3ReplicaClient = new S3Client({
  region: process.env.AWS_S3_REPLICA_REGION || process.env.AWS_REGION || "us-east-1",
  credentials,
});

// ─── Bucket Names ─────────────────────────────────────────────────────────────

export const PRIMARY_BUCKET = process.env.AWS_S3_BUCKET_NAME!;
export const BACKUP_BUCKET = process.env.AWS_S3_BACKUP_BUCKET!;
export const REPLICA_BUCKET = process.env.AWS_S3_REPLICA_BUCKET ?? null;

// ─── Key Generation ───────────────────────────────────────────────────────────

/**
 * Sanitize a display name into a valid S3 folder name.
 * "Abhyuday Mishra" → "abhyuday-mishra"
 */
export function sanitizeUsername(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Generate the S3 key for a file.
 * This key is CONSTANT — S3 versioning tracks history.
 * Format: {sanitizedUsername}/{fileId}/{originalName}
 */
export function generateS3Key(
  username: string,
  fileId: string,
  originalName: string
): string {
  const folder = sanitizeUsername(username) || fileId;
  return `${folder}/${fileId}/${originalName}`;
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export async function uploadToS3(
  client: S3Client,
  bucket: string,
  key: string,
  body: Buffer | Readable,
  contentType: string,
  metadata?: Record<string, string>
): Promise<void> {
  const upload = new Upload({
    client,
    params: {
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      Metadata: metadata,
    },
  });
  await upload.done();
}

// ─── Download ─────────────────────────────────────────────────────────────────

/**
 * Generate a presigned download URL for the latest version of a file.
 */
export async function getDownloadUrl(
  client: S3Client,
  bucket: string,
  key: string,
  fileName: string,
  expiresIn = 3600
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    ResponseContentDisposition: `attachment; filename="${fileName}"`,
  });
  return getSignedUrl(client, command, { expiresIn });
}

// ─── Delete ───────────────────────────────────────────────────────────────────

/**
 * Delete the latest version of an object.
 * With versioning enabled this creates a delete marker (soft delete in S3).
 */
export async function deleteFromS3(
  client: S3Client,
  bucket: string,
  key: string
): Promise<void> {
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

// ─── List Versions ────────────────────────────────────────────────────────────

export interface S3Version {
  versionId: string;
  lastModified: Date;
  size: number;
  isLatest: boolean;
}

/**
 * List all versions of an object from S3 (requires versioning enabled on bucket).
 */
export async function listS3Versions(
  client: S3Client,
  bucket: string,
  key: string
): Promise<S3Version[]> {
  const command = new ListObjectVersionsCommand({ Bucket: bucket, Prefix: key });
  const response = await client.send(command);

  return (response.Versions ?? [])
    .filter((v) => v.Key === key)
    .map((v) => ({
      versionId: v.VersionId ?? "null",
      lastModified: v.LastModified ?? new Date(),
      size: v.Size ?? 0,
      isLatest: v.IsLatest ?? false,
    }))
    .sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime());
}

// ─── Copy (for Backup) ────────────────────────────────────────────────────────

/**
 * Copy the latest version of an object from primary to backup bucket.
 */
export async function copyToS3(
  sourceClient: S3Client,
  sourceBucket: string,
  sourceKey: string,
  destClient: S3Client,
  destBucket: string,
  destKey: string
): Promise<void> {
  const getCommand = new GetObjectCommand({ Bucket: sourceBucket, Key: sourceKey });
  const sourceObject = await sourceClient.send(getCommand);

  if (!sourceObject.Body) throw new Error("Source object body is empty");

  const upload = new Upload({
    client: destClient,
    params: {
      Bucket: destBucket,
      Key: destKey,
      Body: sourceObject.Body as Readable,
      ContentType: sourceObject.ContentType || "application/octet-stream",
    },
  });
  await upload.done();
}
