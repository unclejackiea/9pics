import { S3Storage } from "coze-coding-dev-sdk";

let storageInstance: S3Storage | null = null;

/**
 * 获取 S3Storage 实例（单例模式）
 */
export function getS3Storage(): S3Storage {
	if (!storageInstance) {
		storageInstance = new S3Storage({
			endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
			accessKey: "",
			secretKey: "",
			bucketName: process.env.COZE_BUCKET_NAME,
			region: "cn-beijing",
		});
	}
	return storageInstance;
}
