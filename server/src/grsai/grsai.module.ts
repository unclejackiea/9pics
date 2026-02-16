import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { GrsaiService } from './grsai.service';

@Module({
  imports: [HttpModule],
  providers: [GrsaiService],
  exports: [GrsaiService],
})
export class GrsaiModule {}
