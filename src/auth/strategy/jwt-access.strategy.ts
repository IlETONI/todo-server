import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TJwtPayload } from 'src/common/types/jwt-payload.type';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('ACCESS_TOKEN_SECRET') ?? '',
    });
  }

  validate(payload: TJwtPayload) {
    if (!payload.id) throw new UnauthorizedException();
    return { id: payload.id };
  }
}
