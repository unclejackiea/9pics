import { Module } from '@nestjs/common';
import { DownloadController } from './download.controller';
import { DownloadService } from './download.service';
import { UserModule } from '../user/user.module';

@Module({
	imports: [UserModule],
	controllers: [DownloadController],
	providers: [DownloadService],
	exports: [DownloadService],
})
export class DownloadModule {}
