import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TJwtPayload } from 'src/common/types/jwt-payload.type';
import { IRequest } from 'src/common/types/request.type';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: IRequest) => req.cookies?.refresh_token || null,
      ]),
      secretOrKey: configService.get('REFRESH_TOKEN_SECRET') ?? '',
    });
  }

  validate(payload: TJwtPayload) {
    if (!payload.id) throw new UnauthorizedException();
    return { id: payload.id };
  }
}
