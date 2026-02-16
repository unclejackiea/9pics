import { Controller, Post, Body } from '@nestjs/common';
import { DownloadService } from './download.service';

@Controller('download')
export class DownloadController {
	constructor(private readonly downloadService: DownloadService) {}

	/**
	 * 获取下载链接
	 */
	@Post('get-link')
	async getDownloadLink(@Body() body: {
		photoId: string;
		userId: string;
		useFree: boolean;
	}) {
		try {
			const result = await this.downloadService.getDownloadLink(
				body.photoId,
				body.userId,
				body.useFree,
			);

			return {
				code: result.success ? 200 : 400,
				msg: result.message || (result.success ? '获取成功' : '获取失败'),
				data: result.success ? { downloadUrl: result.downloadUrl } : null,
			};
		} catch (error) {
			console.error('获取下载链接失败:', error);
			return {
				code: 500,
				msg: '获取下载链接失败',
				data: null,
			};
		}
	}
}
