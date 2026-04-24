import http from '../../libs/http';
import type { Bot } from '../../types/bots/bot';

export const getAllBotsByOrganizationId = async (orgId: string, page = 1, limit = 10) => {
  const response = await http.get<{ data: Bot[]; meta: any }>(`/organizations/${orgId}/bots`, {
    params: { page, limit },
  });
  return response.data;
};
