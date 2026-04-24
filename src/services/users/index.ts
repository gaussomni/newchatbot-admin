import http from '../../libs/http';
import { UserRole, type TUser } from '../../types/user/user';

export type TCreateUser = {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  organizations?: string[];
};

export type TUpdateUser = Partial<TCreateUser> & { isActive?: boolean };

export type TUserFilters = {
  search?: string;
  organizationId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export type TPaginatedUsers = {
  data: TUser[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pageCount: number;
  };
};

export const getUsersService = async (filters: TUserFilters) => {
  const response = await http.get<TPaginatedUsers>('/users', {
    params: filters,
  });
  return response.data;
};

export const getUserByIdService = async (id: string) => {
  const response = await http.get<TUser>(`/users/${id}`);
  return response.data;
};

export const createUserService = async (data: TCreateUser) => {
  const response = await http.post<TUser>('/users', data);
  return response.data;
};

export const updateUserService = async (id: string, data: TUpdateUser) => {
  const response = await http.patch<TUser>(`/users/${id}`, data);
  return response.data;
};

export const deleteUserService = async (id: string) => {
  const response = await http.delete(`/users/${id}`);
  return response.data;
};
