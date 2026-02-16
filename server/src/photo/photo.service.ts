import { Injectable } from '@nestjs/common';
import { ImageGenerationClient, LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { photos, users } from '../storage/database/shared/schema';

@Injectable()
export class PhotoService {
	private imageClient: ImageGenerationClient;
	private llmClient: LLMClient;
	private storageClient = getSupabaseClient();

	constructor() {
		const config = new Config();
		this.imageClient = new ImageGenerationClient(config);
		this.llmClient = new LLMClient(config);
	}

	/**
	 * 生成九宫格分镜图（生成一张图，包含9个分镜）
	 */
	async generateNineGrid(imageUrl: string, stylePrompt: string, userId: string): Promise<{
		generatedImageUrl: string;
	}> {
		console.log('开始生成九宫格分镜图:', { imageUrl, stylePrompt, userId });

		// 生成一张包含9个分镜的图片
		const prompt = `生成一张${stylePrompt}风格的九宫格分镜图，将图片分成3x3的九个格子，每个格子展示不同的场景，保持风格统一。参考图片：${imageUrl}`;

		const response = await this.imageClient.generate({
			prompt,
			image: imageUrl,
			size: '4K', // 使用更高分辨率，确保九宫格清晰
			watermark: false,
		});

		const helper = this.imageClient.getResponseHelper(response);

		if (!helper.success || helper.imageUrls.length === 0) {
			throw new Error('生成失败');
		}

		const generatedImageUrl = helper.imageUrls[0];

		console.log('九宫格分镜图生成完成:', generatedImageUrl);

		return { generatedImageUrl };
	}

	/**
	 * 生成朋友圈文案
	 */
	async generateCaption(imageUrl: string, style: string): Promise<string> {
		console.log('开始生成文案:', { imageUrl, style });

		const response = await this.llmClient.invoke([
			{
				role: 'system',
				content: `你是一个专业的社交媒体文案专家，擅长生成朋友圈文案。请根据图片内容和风格生成一段吸引人的文案。要求：
1. 文案要符合${style}风格
2. 文案要吸引人，富有感染力
3. 文案要简短，不超过100字
4. 文案可以适当使用表情符号`,
			},
			{
				role: 'user',
				content: [
					{ type: 'text', text: '请为这张图片生成一段朋友圈文案' },
					{ type: 'image_url', image_url: { url: imageUrl } },
				],
			},
		], {
			model: 'doubao-seed-1-8-251228',
			temperature: 0.8,
		});

		console.log('文案生成完成:', response.content);
		return response.content;
	}

	/**
	 * 创建照片记录
	 */
	async createPhotoRecord(data: {
		userId: string;
		originalImageKey: string;
		generatedImageUrl: string; // 九宫格分镜图URL（单张）
		caption: string;
		stylePrompt: string;
	}): Promise<string> {
		console.log('创建照片记录:', data);

		const { data: photo } = await this.storageClient
			.from('photos')
			.insert({
				user_id: data.userId,
				original_image_key: data.originalImageKey,
				generated_image_url: data.generatedImageUrl, // 使用单张图URL
				caption: data.caption,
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
