import { User } from '@prisma/client';

export interface IUserWithoutPass extends Omit<User, 'password'> {}
