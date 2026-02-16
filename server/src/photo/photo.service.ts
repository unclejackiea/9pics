import { Injectable } from '@nestjs/common';
import { ImageGenerationClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { photos, users } from '../storage/database/shared/schema';

@Injectable()
export class PhotoService {
	private storageClient = getSupabaseClient();
	private imageClient: ImageGenerationClient;

	constructor() {
		const config = new Config();
		this.imageClient = new ImageGenerationClient(config);
	}

	/**
	 * 生成九宫格分镜图（使用 SeedDream 4.5+ 模型）
	 * 提示词已包含3x3九宫格要求，只需生成1张高清图
	 * @param referenceImageUrl 参考图片URL
	 * @param stylePrompt 风格提示词（已包含3x3九宫格要求）
	 * @param userId 用户ID
	 * @returns 生成的九宫格图片URL（单张）
	 */
	async generateNineGrid(referenceImageUrl: string, stylePrompt: string, userId: string): Promise<{
		imageUrl: string; // 单张图片URL（包含3x3九宫格）
	}> {
		console.log('开始生成九宫格分镜图:', { referenceImageUrl, stylePrompt, userId });

		// 使用 SeedDream 模型生成1张图片（提示词已包含3x3九宫格要求）
		const response = await this.imageClient.generate({
			prompt: stylePrompt,
			image: referenceImageUrl, // 参考图片
			size: '3840x2160', // 4K UHD 分辨率，16:9 比例，最高清晰度
			watermark: false, // 不加水印
		});

		const helper = this.imageClient.getResponseHelper(response);

		if (!helper.success || helper.imageUrls.length === 0) {
			const errorMsg = helper.errorMessages.join(', ');
			console.error('图片生成失败:', errorMsg);
			throw new Error(`生成失败: ${errorMsg}`);
		}

		const imageUrl = helper.imageUrls[0];
		console.log('九宫格分镜图生成完成:', imageUrl);

		return { imageUrl };
	}

	/**
	 * 创建照片记录（存储单张图片URL）
	 */
	async createPhotoRecord(data: {
		userId: string;
		originalImageKey: string;
		imageUrl: string; // 九宫格图片URL（单张）
		stylePrompt: string;
	}): Promise<string> {
		console.log('创建照片记录:', data);

		const { data: photo } = await this.storageClient
			.from('photos')
			.insert({
				user_id: data.userId,
				original_image_key: data.originalImageKey,
				generated_image_url: data.imageUrl, // 存储单张图URL
				caption: '', // 不再生成文案
				style_prompt: data.stylePrompt,
			})
			.select()
			.single();

		console.log('照片记录创建完成:', photo?.id);
		return photo?.id;
	}

	/**
	 * 获取照片记录
	 */
	async getPhotoById(photoId: string): Promise<any> {
		const { data, error } = await this.storageClient
			.from('photos')
			.select('*')
			.eq('id', photoId)
			.single();

		if (error) {
			throw new Error(`获取照片记录失败: ${error.message}`);
		}

		return data;
	}
}
