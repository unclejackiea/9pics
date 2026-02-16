import { Controller, Post, Body } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
	constructor(private readonly userService: UserService) {}

	/**
	 * 登录或注册（通过 openid）
	 */
	@Post('login')
	async login(@Body() body: { openid: string }) {
		try {
			const user = await this.userService.getOrCreateUser(body.openid);
			return {
				code: 200,
				msg: '登录成功',
				data: user,
			};
		} catch (error) {
			console.error('登录失败:', error);
			return {
				code: 500,
				msg: '登录失败',
				data: null,
			};
		}
	}

	/**
	 * 分享后增加免费次数
	 */
	@Post('share')
	async addFreeDownload(@Body() body: { userId: string }) {
		try {
			const user = await this.userService.addFreeDownload(body.userId);
			return {
				code: 200,
				msg: '分享成功，获得一次免费下载机会',
				data: user,
			};
		} catch (error) {
			console.error('分享失败:', error);
			return {
				code: 500,
				msg: '分享失败',
				data: null,
			};
		}
	}

	/**
	 * 消耗免费次数
	 */
	@Post('consume-free')
	async consumeFreeDownload(@Body() body: { userId: string }) {
		try {
			const success = await this.userService.consumeFreeDownload(body.userId);
			return {
				code: 200,
				msg: success ? '消耗成功' : '免费次数不足',
				data: { success },
			};
		} catch (error) {
			console.error('消耗失败:', error);
			return {
				code: 500,
				msg: '消耗失败',
				data: { success: false },
			};
		}
	}
}
