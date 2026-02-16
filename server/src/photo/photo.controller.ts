import { Controller, Post, Body } from '@nestjs/common';
import { PhotoService } from './photo.service';

@Controller('photo')
export class PhotoController {
	constructor(private readonly photoService: PhotoService) {}

	/**
	 * 生成九宫格（使用 SeedDream 4.5+）
	 */
	@Post('generate')
	async generateNineGrid(@Body() body: {
		userId: string;
		originalImageKey: string;
		originalImageUrl: string;
		stylePrompt: string;
		style: string;
	}) {
		console.log('收到生成请求:', body);

		try {
			// 1. 生成九宫格分镜图（单张图片，提示词已包含3x3要求）
			const { imageUrl } = await this.photoService.generateNineGrid(
				body.originalImageUrl,
				body.stylePrompt,
				body.userId,
			);

			// 2. 创建记录（不再生成文案）
			const photoId = await this.photoService.createPhotoRecord({
				userId: body.userId,
				originalImageKey: body.originalImageKey,
				imageUrl, // 存储单张图URL
				stylePrompt: body.stylePrompt,
			});

			return {
				code: 200,
				msg: '生成成功',
				data: {
					photoId,
					imageUrl, // 返回单张图片URL
					caption: '', // 不再返回文案
				},
			};
		} catch (error) {
			console.error('生成失败:', error);
			return {
				code: 500,
				msg: error.message || '生成失败',
				data: null,
			};
		}
	}

	/**
	 * 获取照片详情
	 */
	@Post('detail')
	async getPhotoDetail(@Body() body: { photoId: string }) {
		try {
			const photo = await this.photoService.getPhotoById(body.photoId);
			return {
				code: 200,
				msg: '获取成功',
				data: photo,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '获取失败',
				data: null,
			};
		}
	}
}
