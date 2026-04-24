import http from '../../libs/http';
import type { TLogin, TLoginResponse } from '../../types/auth/login';

export const loginService = async (payload: TLogin) => {
  console.debug(
    `This is Login service with payload ${JSON.stringify(payload)}`,
  );
  const response = await http.post<TLoginResponse>('/auth/login', payload);
  return response.data;
};
