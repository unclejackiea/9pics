import { Controller, Post, Body } from '@nestjs/common';
import { PhotoService } from './photo.service';

@Controller('photo')
export class PhotoController {
	constructor(private readonly photoService: PhotoService) {}

	/**
	 * 生成九宫格和文案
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
			// 1. 生成九宫格分镜图
			const { generatedImageUrl } = await this.photoService.generateNineGrid(
				body.originalImageUrl,
				body.stylePrompt,
				body.userId,
			);

			// 2. 生成文案
			const caption = await this.photoService.generateCaption(
				body.originalImageUrl,
				body.style,
			);

			// 3. 创建记录
			const photoId = await this.photoService.createPhotoRecord({
				userId: body.userId,
				originalImageKey: body.originalImageKey,
				generatedImageUrl, // 使用单张图URL
				caption,
				stylePrompt: body.stylePrompt,
			});

			return {
				code: 200,
				msg: '生成成功',
				data: {
					photoId,
					generatedImageUrl, // 返回单张图URL
					caption,
				},
			};
		} catch (error) {
			console.error('生成失败:', error);
			return {
				code: 500,
				msg: '生成失败',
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
