import type { TUser } from '../user/user';

export type TLogin = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export type TLoginResponse = {
  accessToken: string;
  refreshToken?: string;
  tokenType: string;
  organization: {
    id?: string;
    _id?: string;
  };
  user: TUser;
};
