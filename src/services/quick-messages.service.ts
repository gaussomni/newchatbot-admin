import http from '../libs/http';

export type TQuickMessage = {
  _id: string;
  name: string;
  message: string;
  queueId?: any;
  isActive: boolean;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
};

export const getQuickMessagesService = async (
  organizationId: string,
  page = 1,
  limit = 10,
  search?: string,
  queueId?: string,
) => {
  const response = await http.get<{ data: TQuickMessage[]; meta: any }>(
    '/quick-messages',
    {
      params: { organizationId, page, limit, search, queueId },
    },
  );
  return response.data;
};

export const getQuickMessageByIdService = async (id: string) => {
  const response = await http.get<TQuickMessage>(`/quick-messages/${id}`);
  return response.data;
};

export const createQuickMessageService = async (data: Partial<TQuickMessage>) => {
  const response = await http.post<TQuickMessage>('/quick-messages', data);
  return response.data;
};

export const updateQuickMessageService = async (
  id: string,
  data: Partial<TQuickMessage>,
) => {
  const response = await http.patch<TQuickMessage>(`/quick-messages/${id}`, data);
  return response.data;
};

export const deleteQuickMessageService = async (id: string) => {
  const response = await http.delete(`/quick-messages/${id}`);
  return response.data;
};
