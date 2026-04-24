import http from '../../libs/http';
import type { Bot } from '../../types/bots/bot';

export const createBotService = async (orgId: string, payload: Partial<Bot>) => {
  const response = await http.post<Bot>(`/organizations/${orgId}/bots`, payload);
  return response.data;
};

export const getBotsService = async (orgId: string) => {
  const response = await http.get<Bot[]>(`/organizations/${orgId}/bots`);
  return response.data;
};

export const getBotByIdService = async (orgId: string, botId: string) => {
  const response = await http.get<Bot>(`/organizations/${orgId}/bots/${botId}`);
  return response.data;
};

export const updateBotService = async (orgId: string, botId: string, payload: Partial<Bot>) => {
  const response = await http.patch<Bot>(`/organizations/${orgId}/bots/${botId}`, payload);
  return response.data;
};

export const deleteBotService = async (orgId: string, botId: string) => {
  const response = await http.delete(`/organizations/${orgId}/bots/${botId}`);
  return response.data;
};

export const uploadBotAvatarService = async (orgId: string, botId: string, file: File) => {
  const formData = new FormData();
  formData.append('avatar', file);
  
  const response = await http.post(`/organizations/${orgId}/bots/${botId}/avatar`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};