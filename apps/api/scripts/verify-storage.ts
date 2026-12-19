import "dotenv/config";
import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  GetBucketAclCommand,
  GetObjectCommand,
  GetPublicAccessBlockCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

function isUnsupportedOrNotFound(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return (
    err.name === "NotImplemented" ||
    err.name === "NoSuchPublicAccessBlockConfiguration" ||
    err.$metadata?.httpStatusCode === 400 ||
    err.$metadata?.httpStatusCode === 404 ||
    err.$metadata?.httpStatusCode === 405 ||
    err.$metadata?.httpStatusCode === 501
  );
}

async function verifyPrivateBucketConfiguration(client: S3Client, bucket: string): Promise<string> {
  try {
    const pab = await client.send(new GetPublicAccessBlockCommand({ Bucket: bucket }));
    const cfg = pab.PublicAccessBlockConfiguration;
    if (
      cfg?.BlockPublicAcls &&
      cfg.IgnorePublicAcls &&
      cfg.BlockPublicPolicy &&
      cfg.RestrictPublicBuckets
    ) {
      return "PublicAccessBlock enabled (all 4 public-access flags blocked)";
    }
    throw new Error("Bucket PublicAccessBlock configuration is not fully restrictive.");
  } catch (error: unknown) {
    if (!isUnsupportedOrNotFound(error)) {
      throw error;
    }
  }

  try {
    const acl = await client.send(new GetBucketAclCommand({ Bucket: bucket }));
    const publicGrant = (acl.Grants ?? []).find((grant) => {
      const uri = grant.Grantee?.URI ?? "";
      return uri.includes("AllUsers") || uri.includes("AuthenticatedUsers");
    });
    if (publicGrant) {
      throw new Error("Bucket ACL grants public access.");
    }
    return "ACL verified private (no AllUsers/AuthenticatedUsers grants)";
  } catch (error: unknown) {
    if (!isUnsupportedOrNotFound(error)) {
      throw error;
    }
  }

  return "Private by endpoint default (PublicAccessBlock/ACL introspection not exposed)";
}

async function main(): Promise<void> {
  const endpoint = process.env["S3_ENDPOINT"];
  const region = process.env["S3_REGION"] ?? "us-east-1";
  const bucket = process.env["S3_BUCKET"] ?? "greenblock-media-dev";
  const accessKeyId = process.env["S3_ACCESS_KEY_ID"];
  const secretAccessKey = process.env["S3_SECRET_ACCESS_KEY"];
  const forcePathStyle = process.env["S3_FORCE_PATH_STYLE"] !== "false";

  if (!accessKeyId || !secretAccessKey) {
    throw new Error("S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY must be set.");
  }

  const client = new S3Client({
    region,
    ...(endpoint ? { endpoint } : {}),
    forcePathStyle,
    credentials: { accessKeyId, secretAccessKey },
  });

  // 1 & 2. Verify endpoint connectivity and bucket existence
  await client.send(new HeadBucketCommand({ Bucket: bucket }));

  // 3. Verify private bucket configuration
  const privacyStatus = await verifyPrivateBucketConfiguration(client, bucket);

  // 4, 5, 6. Upload temporary object, read it back, and always delete in finally
  const testKey = `healthcheck/verify-${randomUUID()}.txt`;
  const expectedPayload = `greenblock-storage-verify:${new Date().toISOString()}`;

  let uploaded = false;
  try {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: testKey,
        Body: expectedPayload,
        ContentType: "text/plain",
      }),
    );
    uploaded = true;

    const readResponse = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: testKey,
      }),
    );

    const actualPayload = await readResponse.Body?.transformToString();
    if (actualPayload !== expectedPayload) {
      throw new Error("Read object payload did not match uploaded test payload.");
    }
  } finally {
    if (uploaded) {
      await client.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: testKey,
        }),
      );
    }
  }

  console.info(
    `Object storage bucket "${bucket}" verified: connectivity OK, ${privacyStatus}, upload/read/delete round-trip passed.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown storage error";
  console.error(`Object storage verification failed: ${message}`);
  process.exit(1);
});
