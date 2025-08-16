import { BadRequestException, Injectable } from '@nestjs/common';
import { hash } from 'bcrypt';
import { CreateUserDto } from './dto/createUser.dto';
import { IUserWithoutPass } from './types/user.type';
import { PrismaService } from 'src/prisma/prisma.service';

export const roundsOfHashing = 10;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async createUser(createUserDto: CreateUserDto): Promise<IUserWithoutPass> {
    const findUser = await this.getUserByIdentifier({
      email: createUserDto.email,
    });

    if (findUser) {
      throw new BadRequestException('Такой пользователь уже существует');
    }

    const hashedPassword = await hash(createUserDto.password, roundsOfHashing);

    const createdUser = await this.prisma.user.create({
      data: {
        name: createUserDto.name,
        email: createUserDto.email,
        password: hashedPassword,
      },
      omit: {
        password: true,
      },
      include: {
        roles: true,
      },
    });

    return createdUser;
  }

  async getAllUsers(): Promise<IUserWithoutPass[]> {
    return this.prisma.user.findMany({
      omit: {
        password: true,
      },
      include: {
        roles: true,
      },
    });
  }

  async getUserByIdentifier(identifier?: {
    email?: string;
    id?: number;
  }): Promise<IUserWithoutPass | null> {
    if (!Object.keys(identifier || {}).length) {
      throw new Error('Either email or id must be provided');
    }

    const user = await this.prisma.user.findFirst({
      omit: {
        password: true,
      },
      include: {
        roles: true,
      },
      where: identifier,
    });

    return user;
  }
}
