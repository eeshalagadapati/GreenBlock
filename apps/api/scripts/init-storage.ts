import "dotenv/config";
import {
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketCorsCommand,
  PutPublicAccessBlockCommand,
  S3Client,
} from "@aws-sdk/client-s3";

function isBucketNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return (
    err.name === "NotFound" || err.name === "NoSuchBucket" || err.$metadata?.httpStatusCode === 404
  );
}

function isUnsupportedFeatureError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const err = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return (
    err.name === "NotImplemented" ||
    err.$metadata?.httpStatusCode === 400 ||
    err.$metadata?.httpStatusCode === 405 ||
    err.$metadata?.httpStatusCode === 501
  );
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

  let created = false;
  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch (error: unknown) {
    if (!isBucketNotFoundError(error)) {
      throw error;
    }
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
    created = true;
  }

  let publicAccessBlocked = false;
  try {
    await client.send(
      new PutPublicAccessBlockCommand({
        Bucket: bucket,
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          IgnorePublicAcls: true,
          BlockPublicPolicy: true,
          RestrictPublicBuckets: true,
        },
      }),
    );
    publicAccessBlocked = true;
  } catch (error: unknown) {
    if (!isUnsupportedFeatureError(error)) {
      throw error;
    }
  }

  const allowedOrigins = (
    process.env["CORS_ORIGIN"] ?? "http://localhost:3001,http://127.0.0.1:3001"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  await client.send(
    new PutBucketCorsCommand({
      Bucket: bucket,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: allowedOrigins,
            AllowedMethods: ["GET", "PUT", "HEAD"],
            AllowedHeaders: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  );

  console.info(
    `Bucket "${bucket}" ${created ? "created" : "already exists"} (private access ${
      publicAccessBlocked ? "enforced via PublicAccessBlock" : "defaulted by S3 endpoint"
    }, CORS configured).`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown storage initialization error";
  console.error(`Object storage initialization failed: ${message}`);
  process.exit(1);
});
