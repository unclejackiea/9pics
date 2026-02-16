import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { UploadModule } from './upload/upload.module';
import { PhotoModule } from './photo/photo.module';
import { UserModule } from './user/user.module';
import { DownloadModule } from './download/download.module';

@Module({
	imports: [UploadModule, PhotoModule, UserModule, DownloadModule],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
