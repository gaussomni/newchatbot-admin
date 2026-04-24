import http from '../../libs/http';
import type { TLoginResponse } from '../../types/auth/login';
import type { TRefresh } from '../../types/auth/refresh';

export const refreshService = async (payload: TRefresh) => {
  const response = await http.post<TLoginResponse>('/auth/refresh', payload);
  return response.data;
};
