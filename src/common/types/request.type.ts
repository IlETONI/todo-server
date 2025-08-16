import { Request } from 'express';
import { TJwtPayload } from './jwt-payload.type';

export interface IRequest extends Request {
  cookies: {
    access_token?: string;
    refresh_token?: string;
  };
  user?: TJwtPayload;
}
