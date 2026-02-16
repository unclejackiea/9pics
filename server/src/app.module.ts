import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { UploadModule } from './upload/upload.module';
import { PhotoModule } from './photo/photo.module';
import { UserModule } from './user/user.module';
import { DownloadModule } from './download/download.module';
import { AdminModule } from './admin/admin.module';
import { GrsaiModule } from './grsai/grsai.module';
import { FeishuModule } from './feishu/feishu.module';

@Module({
	imports: [
		UploadModule,
		PhotoModule,
		UserModule,
		DownloadModule,
		AdminModule,
		GrsaiModule,
		FeishuModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
