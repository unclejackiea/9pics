import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
	constructor(private readonly uploadService: UploadService) {}

	@Post('image')
	@UseInterceptors(
		FileInterceptor('file', {
			storage: memoryStorage(), // 使用内存存储
			limits: { fileSize: 10 * 1024 * 1024 }, // 限制 10MB
		}),
	)
	async uploadImage(@UploadedFile() file: Express.Multer.File) {
		console.log('收到文件上传请求:', {
			filename: file?.originalname,
			size: file?.size,
			mimetype: file?.mimetype,
		});

		if (!file) {
			return {
				code: 400,
				msg: '请选择文件',
				data: null,
			};
		}

		const result = await this.uploadService.uploadImage(file);

		return {
			code: 200,
			msg: '上传成功',
			data: result,
		};
	}
}
