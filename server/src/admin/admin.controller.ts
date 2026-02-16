import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
	constructor(private readonly adminService: AdminService) {}

	// ==================== 预设提示词管理 ====================

	/**
	 * 获取所有预设提示词
	 */
	@Get('presets')
	async getPresets() {
		try {
			const presets = await this.adminService.getPresets();
			return {
				code: 200,
				msg: '获取成功',
				data: presets,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '获取失败',
				data: null,
			};
		}
	}

	/**
	 * 创建预设提示词
	 */
	@Post('presets')
	async createPreset(@Body() body: {
		name: string;
		prompt: string;
		icon?: string;
		sort_order?: number;
	}) {
		try {
			const preset = await this.adminService.createPreset(body);
			return {
				code: 200,
				msg: '创建成功',
				data: preset,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '创建失败',
				data: null,
			};
		}
	}

	/**
	 * 更新预设提示词
	 */
	@Put('presets/:id')
	async updatePreset(
		@Param('id') id: string,
		@Body() body: {
			name?: string;
			prompt?: string;
			icon?: string;
			sort_order?: number;
			is_active?: boolean;
		},
	) {
		try {
			const preset = await this.adminService.updatePreset(id, body);
			return {
				code: 200,
				msg: '更新成功',
				data: preset,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '更新失败',
				data: null,
			};
		}
	}

	/**
	 * 删除预设提示词
	 */
	@Delete('presets/:id')
	async deletePreset(@Param('id') id: string) {
		try {
			await this.adminService.deletePreset(id);
			return {
				code: 200,
				msg: '删除成功',
				data: null,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '删除失败',
				data: null,
			};
		}
	}

	// ==================== API配置管理 ====================

	/**
	 * 获取所有API配置
	 */
	@Get('api-configs')
	async getApiConfigs() {
		try {
			const configs = await this.adminService.getApiConfigs();
			return {
				code: 200,
				msg: '获取成功',
				data: configs,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '获取失败',
				data: null,
			};
		}
	}

	/**
	 * 获取启用的API配置
	 */
	@Get('api-configs/active')
	async getActiveApiConfig() {
		try {
			const config = await this.adminService.getActiveApiConfig();
			return {
				code: 200,
				msg: '获取成功',
				data: config,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '获取失败',
				data: null,
			};
		}
	}

	/**
	 * 创建API配置
	 */
	@Post('api-configs')
	async createApiConfig(@Body() body: {
		name: string;
		provider: string;
		api_key?: string;
		model?: string;
		config?: any;
	}) {
		try {
			const config = await this.adminService.createApiConfig(body);
			return {
				code: 200,
				msg: '创建成功',
				data: config,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '创建失败',
				data: null,
			};
		}
	}

	/**
	 * 更新API配置
	 */
	@Put('api-configs/:id')
	async updateApiConfig(
		@Param('id') id: string,
		@Body() body: {
			name?: string;
			provider?: string;
			api_key?: string;
			model?: string;
			config?: any;
			is_active?: boolean;
		},
	) {
		try {
			const config = await this.adminService.updateApiConfig(id, body);
			return {
				code: 200,
				msg: '更新成功',
				data: config,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '更新失败',
				data: null,
			};
		}
	}

	/**
	 * 删除API配置
	 */
	@Delete('api-configs/:id')
	async deleteApiConfig(@Param('id') id: string) {
		try {
			await this.adminService.deleteApiConfig(id);
			return {
				code: 200,
				msg: '删除成功',
				data: null,
			};
		} catch (error) {
			return {
				code: 500,
				msg: '删除失败',
				data: null,
			};
		}
	}
}
