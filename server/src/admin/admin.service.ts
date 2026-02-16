import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';

@Injectable()
export class AdminService {
	private storageClient = getSupabaseClient();

	/**
	 * 获取所有预设提示词
	 */
	async getPresets(): Promise<any[]> {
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
}
