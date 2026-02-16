import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { getS3Storage } from '../storage/s3-storage';
import { UserService } from '../user/user.service';

@Injectable()
export class DownloadService {
	private storageClient = getSupabaseClient();
	private s3Storage = getS3Storage();

	constructor(private readonly userService: UserService) {}

	/**
	 * 获取下载链接（付费或免费下载）
	 */
	async getDownloadLink(photoId: string, userId: string, useFree: boolean): Promise<{
		success: boolean;
		downloadUrl?: string;
		message?: string;
	}> {
		console.log('获取下载链接:', { photoId, userId, useFree });

		// 获取照片信息
		const { data: photo, error: photoError } = await this.storageClient
			.from('photos')
			.select('*')
			.eq('id', photoId)
			.single();

		if (photoError || !photo) {
			return {
				success: false,
				message: '照片不存在',
			};
		}

		// 检查是否已付费
		if (photo.is_paid) {
			const downloadUrl = await this.generateDownloadUrl(photo.generated_image_urls);
			return {
				success: true,
				downloadUrl,
				message: '已付费，可直接下载',
			};
		}

		// 免费下载
		if (useFree) {
			const success = await this.userService.consumeFreeDownload(userId);
			if (!success) {
				return {
					success: false,
					message: '免费次数不足，请分享获取或付费下载',
				};
			}

			// 标记为已付费
			await this.userService.markPhotoAsPaid(photoId);
		}

		// 付费下载（实际场景中需要调用微信支付接口）
		// 这里暂时直接允许下载，后续对接真实支付
		await this.userService.markPhotoAsPaid(photoId);

		const downloadUrl = await this.generateDownloadUrl(photo.generated_image_urls);
		return {
			success: true,
			downloadUrl,
			message: useFree ? '免费下载成功' : '付费下载成功',
		};
	}

	/**
	 * 生成下载链接
	 */
	async generateDownloadUrl(imageUrls: string[]): Promise<string> {
		// 这里返回第一张图片的 URL 作为示例
		// 实际场景中可以将 9 张图片打包成 ZIP
		return imageUrls[0] || '';
	}
}
