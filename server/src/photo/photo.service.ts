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
	 * @param imageUrl 参考图片URL
	 * @param stylePrompt 风格提示词
	 * @param userId 用户ID
	 * @returns 生成的九宫格图片URL数组
	 */
	async generateNineGrid(imageUrl: string, stylePrompt: string, userId: string): Promise<{
		imageUrls: string[]; // 9张图片URL
	}> {
		console.log('开始生成九宫格分镜图:', { imageUrl, stylePrompt, userId });

		// 定义9个分镜的提示词
		const scenePrompts = [
			`全景视角，展示整体氛围，${stylePrompt}`,
			`特写镜头，突出主体细节，${stylePrompt}`,
			`侧面视角，展示空间层次，${stylePrompt}`,
			`动态瞬间，捕捉生动画面，${stylePrompt}`,
			`细节特写，展现精致质感，${stylePrompt}`,
			`俯视角度，展示场景全貌，${stylePrompt}`,
			`情感瞬间，传达人物情绪，${stylePrompt}`,
			`光影效果，营造氛围感，${stylePrompt}`,
			`总结画面，呼应整体主题，${stylePrompt}`,
		];

		// 使用 SeedDream 模型批量生成9张图片
		const requests = scenePrompts.map((prompt) => ({
			prompt,
			image: imageUrl, // 参考图片
			size: '1024x1024',
			watermark: false, // 不加水印
		}));

		console.log('开始批量生成9张图片...');
		const responses = await this.imageClient.batchGenerate(requests);

		// 提取图片URL
		const imageUrls: string[] = [];
		const errors: string[] = [];

		for (let i = 0; i < responses.length; i++) {
			const response = responses[i];
			const helper = this.imageClient.getResponseHelper(response);

			if (helper.success && helper.imageUrls.length > 0) {
				imageUrls.push(helper.imageUrls[0]);
				console.log(`图片 ${i + 1} 生成成功:`, helper.imageUrls[0]);
			} else {
				const errorMsg = `图片 ${i + 1} 生成失败: ${helper.errorMessages.join(', ')}`;
				console.error(errorMsg);
				errors.push(errorMsg);
			}
		}

		if (errors.length > 0) {
			console.error('部分图片生成失败:', errors);
			throw new Error(`生成失败: ${errors.join('; ')}`);
		}

		if (imageUrls.length === 0) {
			throw new Error('生成失败：所有图片均未生成');
		}

		console.log('九宫格分镜图生成完成，共', imageUrls.length, '张图片');
		return { imageUrls };
	}

	/**
	 * 创建照片记录（存储9张图片URL）
	 */
	async createPhotoRecord(data: {
		userId: string;
		originalImageKey: string;
		imageUrls: string[]; // 九宫格图片URL数组
		stylePrompt: string;
	}): Promise<string> {
		console.log('创建照片记录:', data);

		const { data: photo } = await this.storageClient
			.from('photos')
			.insert({
				user_id: data.userId,
				original_image_key: data.originalImageKey,
				generated_image_urls: data.imageUrls, // 存储图片URL数组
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
