import http from '../../libs/http';
import { UserRole } from '../../types/user/user';

export const sessionCheckerService = async () => {
  const response = await http.get<{
    userId: string;
    email: string;
    organizationId: string;
    role: UserRole;
  }>('/auth/me');
  return response.data;
};
