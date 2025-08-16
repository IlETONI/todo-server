import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigService } from '@nestjs/config';
import { ConfigService } from './config.service';

@Module({
  imports: [NestConfigService],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
