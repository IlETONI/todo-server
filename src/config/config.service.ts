import { ConfigService as NestConfigService } from '@nestjs/config';
import { TEnvKeys } from './types/env';

export class ConfigService extends NestConfigService<TEnvKeys> {}
