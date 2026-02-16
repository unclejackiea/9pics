import { Injectable } from '@nestjs/common';
import { GrsaiService } from '../grsai/grsai.service';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { photos, users } from '../storage/database/shared/schema';

@Injectable()
export class PhotoService {
	private storageClient = getSupabaseClient();

	constructor(private readonly grsaiService: GrsaiService) {}

	/**
	 * 生成九宫格分镜图（生成一张图，包含9个分镜）
	 */
	async generateNineGrid(imageUrl: string, stylePrompt: string, userId: string): Promise<{
		generatedImageUrl: string;
	}> {
		console.log('开始生成九宫格分镜图:', { imageUrl, stylePrompt, userId });

		// 使用GRS AI生成九宫格图片
		const prompt = `九宫格分镜图，${stylePrompt}。将图片分成3x3的九个格子，每个格子展示不同的场景，保持风格统一，整体协调美观。`;
		const response = await this.grsaiService.generateNineGrid(prompt);

		if (response.error) {
			console.error('GRS AI 生成图片失败:', response.error.message);
			throw new Error(response.error.message || '生成失败');
		}

		if (!response.data || response.data.length === 0) {
			throw new Error('生成失败：未返回图片数据');
		}

		const generatedImageUrl = response.data[0].url;

		console.log('九宫格分镜图生成完成:', generatedImageUrl);

		return { generatedImageUrl };
	}

	/**
	 * 创建照片记录（不再生成文案）
	 */
	async createPhotoRecord(data: {
		userId: string;
		originalImageKey: string;
		generatedImageUrl: string; // 九宫格分镜图URL（单张）
		stylePrompt: string;
	}): Promise<string> {
		console.log('创建照片记录:', data);

		const { data: photo } = await this.storageClient
			.from('photos')
			.insert({
				user_id: data.userId,
				original_image_key: data.originalImageKey,
				generated_image_url: data.generatedImageUrl, // 使用单张图URL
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
