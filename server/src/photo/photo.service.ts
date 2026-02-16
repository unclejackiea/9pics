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
	 * 生成九宫格图片
	 */
	async generateNineGrid(imageUrl: string, stylePrompt: string, userId: string): Promise<{
		generatedImageUrls: string[];
	}> {
		console.log('开始生成九宫格:', { imageUrl, stylePrompt, userId });

		// 生成 9 张图片
		const promises: Promise<any>[] = [];
		for (let i = 0; i < 9; i++) {
			const prompt = `生成一张${stylePrompt}风格的图片，这是第${i + 1}张九宫格图片，保持风格一致。参考图片：${imageUrl}`;
			promises.push(
				this.imageClient.generate({
					prompt,
					image: imageUrl,
					size: '2K',
					watermark: false,
				}),
			);
		}

		// 等待所有图片生成完成
		const responses = await Promise.all(promises);
		const generatedImageUrls: string[] = [];

		for (const response of responses) {
			const helper = this.imageClient.getResponseHelper(response);
			if (helper.success && helper.imageUrls.length > 0) {
				generatedImageUrls.push(helper.imageUrls[0]);
			}
		}

		console.log('九宫格生成完成:', { count: generatedImageUrls.length });

		return { generatedImageUrls };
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
		generatedImageUrls: string[];
		caption: string;
		stylePrompt: string;
	}): Promise<string> {
		console.log('创建照片记录:', data);

		const { data: photo } = await this.storageClient
			.from('photos')
			.insert({
				user_id: data.userId,
				original_image_key: data.originalImageKey,
				generated_image_urls: data.generatedImageUrls as any,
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
