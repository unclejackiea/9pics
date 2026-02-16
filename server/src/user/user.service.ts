import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { users } from '../storage/database/shared/schema';

@Injectable()
export class UserService {
	private storageClient = getSupabaseClient();

	/**
	 * 根据 openid 获取或创建用户
	 */
	async getOrCreateUser(openid: string): Promise<any> {
		console.log('获取或创建用户:', openid);

		// 尝试获取用户
		const { data: existingUser, error } = await this.storageClient
			.from('users')
			.select('*')
			.eq('openid', openid)
			.single();

		if (existingUser) {
			console.log('用户已存在:', existingUser.id);
			return existingUser;
		}

		// 创建新用户
		const { data: newUser, error: createError } = await this.storageClient
			.from('users')
			.insert({
				openid,
				free_downloads: 0,
				total_downloads: 0,
			})
			.select()
			.single();

		if (createError) {
			throw new Error(`创建用户失败: ${createError.message}`);
		}

		console.log('新用户创建成功:', newUser.id);
		return newUser;
	}

	/**
	 * 增加免费下载次数
	 */
	async addFreeDownload(userId: string): Promise<any> {
		console.log('增加免费次数:', userId);

		// 获取当前用户
		const { data: user, error } = await this.storageClient
			.from('users')
			.select('*')
			.eq('id', userId)
			.single();

		if (!user) {
			throw new Error('用户不存在');
		}

		// 增加免费次数
		const { data: updatedUser, error: updateError } = await this.storageClient
			.from('users')
			.update({
				free_downloads: user.free_downloads + 1,
				updated_at: new Date().toISOString(),
			})
			.eq('id', userId)
			.select()
			.single();

		if (updateError) {
			throw new Error(`更新用户失败: ${updateError.message}`);
		}

		console.log('免费次数增加成功:', updatedUser.free_downloads);
		return updatedUser;
	}

	/**
	 * 消耗免费次数
	 */
	async consumeFreeDownload(userId: string): Promise<boolean> {
		console.log('消耗免费次数:', userId);

		// 获取当前用户
		const { data: user, error } = await this.storageClient
			.from('users')
			.select('*')
			.eq('id', userId)
			.single();

		if (!user) {
			throw new Error('用户不存在');
		}

		if (user.free_downloads <= 0) {
			console.log('免费次数不足');
			return false;
		}

		// 减少免费次数，增加总下载次数
		const { error: updateError } = await this.storageClient
			.from('users')
			.update({
				free_downloads: user.free_downloads - 1,
				total_downloads: user.total_downloads + 1,
				updated_at: new Date().toISOString(),
			})
			.eq('id', userId);

		if (updateError) {
			throw new Error(`更新用户失败: ${updateError.message}`);
		}

		console.log('免费次数消耗成功，剩余:', user.free_downloads - 1);
		return true;
	}

	/**
	 * 增加总下载次数（付费下载）
	 */
	async addTotalDownload(userId: string): Promise<any> {
		console.log('增加总下载次数（付费）:', userId);

		// 获取当前用户
		const { data: user } = await this.storageClient
			.from('users')
			.select('*')
			.eq('id', userId)
			.single();

		if (!user) {
			throw new Error('用户不存在');
		}

		const { error } = await this.storageClient
			.from('users')
			.update({
				total_downloads: user.total_downloads + 1,
				updated_at: new Date().toISOString(),
			})
			.eq('id', userId);

		if (error) {
			throw new Error(`更新用户失败: ${error.message}`);
		}

		console.log('总下载次数增加成功');
		return { success: true };
	}

	/**
	 * 标记照片为已付费
	 */
	async markPhotoAsPaid(photoId: string): Promise<boolean> {
		console.log('标记照片为已付费:', photoId);

		const { error } = await this.storageClient
			.from('photos')
			.update({
				is_paid: true,
				updated_at: new Date().toISOString(),
			})
			.eq('id', photoId);

		if (error) {
			throw new Error(`更新照片状态失败: ${error.message}`);
		}

		console.log('照片标记为已付费成功');
		return true;
	}
}
