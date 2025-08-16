import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { CreateUserDto } from 'src/users/dto/createUser.dto';
import { AuthService } from './auth.service';
import { LoginUserDto } from 'src/users/dto/loginUser.dto';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { IRequest } from 'src/common/types/request.type';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('register')
  async register(
    @Body() createUserDto: CreateUserDto,
    @Res({ passthrough: true })
    res: Response,
  ) {
    const { user, tokens } = await this.authService.register(createUserDto);
    this.setAuthCookies(res, tokens);
    return user;
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Body() loginUserDto: LoginUserDto,
    @Res({ passthrough: true })
    res: Response,
  ) {
    const { user, tokens } = await this.authService.login(loginUserDto);
    this.setAuthCookies(res, tokens);
    return user;
  }

  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  async refresh(
    @Req() req: IRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const userReq = req.user;

    if (!userReq) {
      throw new UnauthorizedException();
    }

    const { user, tokens } = await this.authService.checkAuth(userReq.id);

    this.setAuthCookies(res, tokens);
    return user;
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout(
    @Res({ passthrough: true })
    res: Response,
  ) {
    res.clearCookie('access_token', {
      path: '/',
      httpOnly: true,
    });
    res.clearCookie('refresh_token', {
      path: '/',
      httpOnly: true,
    });
  }

  private setAuthCookies(
    res: Response,
    tokens: {
      access_token: {
        token: string;
        lifeTime: number;
      };
      refresh_token: {
        token: string;
        lifeTime: number;
      };
    },
  ) {
    res.cookie('access_token', tokens.access_token.token, {
      path: '/',
      maxAge: tokens.access_token.lifeTime,
    });
    res.cookie('refresh_token', tokens.refresh_token.token, {
      path: '/',
      httpOnly: true,
      maxAge: tokens.refresh_token.lifeTime,
      secure: true,
    });
  }
}
