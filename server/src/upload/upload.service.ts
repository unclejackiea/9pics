import { Injectable } from '@nestjs/common';
import { getS3Storage } from '../storage/s3-storage';

@Injectable()
export class UploadService {
	async uploadImage(file: Express.Multer.File): Promise<{ key: string; url: string }> {
		const storage = getS3Storage();

		// 上传文件到对象存储
		const fileKey = await storage.uploadFile({
			fileContent: file.buffer,
			fileName: `uploads/${Date.now()}_${file.originalname}`,
			contentType: file.mimetype,
		});

		// 生成签名 URL（有效期 7 天）
		const url = await storage.generatePresignedUrl({
			key: fileKey,
			expireTime: 7 * 24 * 60 * 60, // 7 天
		});

		return { key: fileKey, url };
	}
}
