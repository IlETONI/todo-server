import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private UsersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('/all')
  async getAllUsers() {
    return this.UsersService.getAllUsers();
  }

  @Get('/')
  async getUserByIdentifier(
    @Query('id') id: string,
    @Query('email') email: string,
  ) {
    return this.UsersService.getUserByIdentifier({
      id: Number(id),
      email,
    });
  }
}
