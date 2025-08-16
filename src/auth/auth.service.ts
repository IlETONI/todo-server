import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from 'src/users/dto/createUser.dto';
import { LoginUserDto } from 'src/users/dto/loginUser.dto';
import { IUserWithoutPass } from 'src/users/types/user.type';
import { UsersService } from 'src/users/users.service';
import { JWT_TOKENS_LIFE_TIME } from './config/jwtToken.config';
import { TJwtPayload } from 'src/common/types/jwt-payload.type';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const user = await this.userService.createUser(createUserDto);

    if (!user) {
      throw new BadRequestException('При регистрации произошла ошибка');
    }

    const tokens = await this.generateTokensPair({ id: user.id });
    return { user, tokens };
  }

  async login(loginUserDto: LoginUserDto) {
    const user = await this.userService.getUserByIdentifier({
      email: loginUserDto.email,
    });

    if (!user) {
      throw new BadRequestException('Неправильный логин или пароль');
    }

    const tokens = await this.generateTokensPair({ id: user.id });
    return { user, tokens };
  }

  async checkAuth(userId: IUserWithoutPass['id']) {
    if (!userId) {
      throw new UnauthorizedException();
    }

    try {
      const user = await this.userService.getUserByIdentifier({
        id: userId,
      });

      if (!user) {
        throw new UnauthorizedException();
      }

      const newTokensPair = await this.generateTokensPair({ id: user.id });

      return { user, tokens: newTokensPair };
    } catch {
      throw new UnauthorizedException();
    }
  }

  async generateTokensPair(payload: TJwtPayload) {
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: JWT_TOKENS_LIFE_TIME.accessToken / 1000,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: JWT_TOKENS_LIFE_TIME.refreshToken / 1000,
    });

    return {
      access_token: {
        token: accessToken,
        lifeTime: JWT_TOKENS_LIFE_TIME.accessToken,
      },
      refresh_token: {
        token: refreshToken,
        lifeTime: JWT_TOKENS_LIFE_TIME.refreshToken,
      },
    };
  }

  async validateAccessToken(
    token: string,
  ): Promise<Pick<IUserWithoutPass, 'id'>> {
    return await this.jwtService.verifyAsync(token);
  }

  async validateRefreshToken(token: string): Promise<IUserWithoutPass> {
    return await this.jwtService.verifyAsync(token);
  }
}
