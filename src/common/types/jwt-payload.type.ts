import { IUserWithoutPass } from 'src/users/types/user.type';

export type TJwtPayload = Pick<IUserWithoutPass, 'id'>;
