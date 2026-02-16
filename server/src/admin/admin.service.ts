import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { FeishuService } from '../feishu/feishu.service';

@Injectable()
export class AdminService {
	private storageClient = getSupabaseClient();

	constructor(private readonly feishuService: FeishuService) {}

	/**
	 * 获取所有预设提示词（优先从飞书读取）
	 */
	async getPresets(): Promise<any[]> {
		// 如果配置了飞书，优先从飞书读取
		if (process.env.FEISHU_APP_ID && process.env.FEISHU_APP_SECRET) {
			try {
				const feishuPresets = await this.feishuService.getPresetsFromFeishu();
				if (feishuPresets.length > 0) {
					console.log('从飞书读取预设提示词:', feishuPresets.length, '条');
					return feishuPresets;
				}
			} catch (error) {
				console.error('从飞书读取预设提示词失败，回退到数据库:', error);
			}
		}

		// 回退到数据库读取
		const { data, error } = await this.storageClient
			.from('presets')
			.select('*')
			.eq('is_active', true)
			.order('sort_order', { ascending: true });

		if (error) {
			throw new Error(`获取预设提示词失败: ${error.message}`);
		}

		return data || [];
	}

	/**
	 * 创建预设提示词
	 */
	async createPreset(data: {
		name: string;
		prompt: string;
		icon?: string;
		sort_order?: number;
	}): Promise<any> {
		const { data: preset, error } = await this.storageClient
			.from('presets')
			.insert({
				name: data.name,
				prompt: data.prompt,
				icon: data.icon,
				sort_order: data.sort_order || 0,
			})
			.select()
			.single();

		if (error) {
			throw new Error(`创建预设提示词失败: ${error.message}`);
		}

		return preset;
	}

	/**
	 * 更新预设提示词
	 */
	async updatePreset(id: string, data: {
		name?: string;
		prompt?: string;
		icon?: string;
		sort_order?: number;
		is_active?: boolean;
	}): Promise<any> {
		const { data: preset, error } = await this.storageClient
			.from('presets')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('id', id)
			.select()
			.single();

		if (error) {
			throw new Error(`更新预设提示词失败: ${error.message}`);
		}

		return preset;
	}

	/**
	 * 删除预设提示词（软删除）
	 */
	async deletePreset(id: string): Promise<boolean> {
		const { error } = await this.storageClient
			.from('presets')
			.update({
				is_active: false,
				updated_at: new Date().toISOString(),
			})
			.eq('id', id);

		if (error) {
			throw new Error(`删除预设提示词失败: ${error.message}`);
		}

		return true;
	}

	/**
	 * 获取所有API配置
	 */
	async getApiConfigs(): Promise<any[]> {
		const { data, error } = await this.storageClient
			.from('api_configs')
			.select('*')
			.order('created_at', { ascending: false });

		if (error) {
			throw new Error(`获取API配置失败: ${error.message}`);
		}

		return data || [];
	}

	/**
	 * 获取启用的API配置
	 */
	async getActiveApiConfig(): Promise<any> {
		const { data, error } = await this.storageClient
			.from('api_configs')
			.select('*')
			.eq('is_active', true)
			.order('created_at', { ascending: false })
			.limit(1)
			.single();

		if (error) {
			throw new Error(`获取启用的API配置失败: ${error.message}`);
		}

		return data;
	}

	/**
	 * 创建API配置
	 */
	async createApiConfig(data: {
		name: string;
		provider: string;
		api_key?: string;
		model?: string;
		config?: any;
	}): Promise<any> {
		const { data: config, error } = await this.storageClient
			.from('api_configs')
			.insert({
				name: data.name,
				provider: data.provider,
				api_key: data.api_key,
				model: data.model,
				config: data.config || {},
			})
			.select()
			.single();

		if (error) {
			throw new Error(`创建API配置失败: ${error.message}`);
		}

		return config;
	}

	/**
	 * 更新API配置
	 */
	async updateApiConfig(id: string, data: {
		name?: string;
		provider?: string;
		api_key?: string;
		model?: string;
		config?: any;
		is_active?: boolean;
	}): Promise<any> {
		const { data: config, error } = await this.storageClient
			.from('api_configs')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('id', id)
			.select()
			.single();

		if (error) {
			throw new Error(`更新API配置失败: ${error.message}`);
		}

		return config;
	}

	/**
	 * 删除API配置
	 */
	async deleteApiConfig(id: string): Promise<boolean> {
		const { error } = await this.storageClient
			.from('api_configs')
			.delete()
			.eq('id', id);

		if (error) {
			throw new Error(`删除API配置失败: ${error.message}`);
		}

		return true;
	}

	/**
	 * 从飞书同步预设提示词到数据库
	 */
	async syncPresetsFromFeishu(): Promise<{ success: number; failed: number }> {
		try {
			const feishuPresets = await this.feishuService.getPresetsFromFeishu();
			let success = 0;
			let failed = 0;

			for (const preset of feishuPresets) {
				try {
					const { error } = await this.storageClient
						.from('presets')
						.upsert({
							id: preset.id,
							name: preset.name,
							prompt: preset.prompt,
							icon: preset.icon,
							sort_order: preset.sort_order,
							is_active: preset.is_active,
							updated_at: new Date().toISOString(),
						});

					if (!error) {
						success++;
					} else {
						failed++;
						console.error('同步预设失败:', preset.name, error.message);
					}
				} catch (error) {
					failed++;
					console.error('同步预设异常:', preset.name, error);
				}
			}

			console.log(`同步预设提示词完成: 成功 ${success}, 失败 ${failed}`);
			return { success, failed };
		} catch (error) {
			console.error('从飞书同步预设提示词失败:', error);
			throw new Error('同步预设提示词失败');
		}
	}

	/**
	 * 从飞书同步API配置到数据库
	 */
	async syncApiConfigsFromFeishu(): Promise<{ success: number; failed: number }> {
		try {
			const feishuConfigs = await this.feishuService.getApiConfigsFromFeishu();
			let success = 0;
			let failed = 0;

			for (const config of feishuConfigs) {
				try {
					const { error } = await this.storageClient
						.from('api_configs')
						.upsert({
							id: config.id,
							name: config.name,
							provider: config.provider,
							api_key: config.api_key,
							model: config.model,
							config: config.config,
							is_active: config.is_active,
							updated_at: new Date().toISOString(),
						});

					if (!error) {
						success++;
					} else {
						failed++;
						console.error('同步API配置失败:', config.name, error.message);
					}
				} catch (error) {
					failed++;
					console.error('同步API配置异常:', config.name, error);
				}
			}

			console.log(`同步API配置完成: 成功 ${success}, 失败 ${failed}`);
			return { success, failed };
		} catch (error) {
			console.error('从飞书同步API配置失败:', error);
			throw new Error('同步API配置失败');
		}
	}

	/**
	 * 从飞书同步所有数据
	 */
	async syncAllFromFeishu(): Promise<{ presets: any; apiConfigs: any }> {
		const [presets, apiConfigs] = await Promise.all([
			this.syncPresetsFromFeishu(),
			this.syncApiConfigsFromFeishu(),
		]);

		return { presets, apiConfigs };
	}
}
