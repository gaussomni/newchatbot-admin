import http from '../../libs/http';

export interface Channel {
  _id: string;
  name: string;
  type: string;
  provider: string;
  organizationId: string;
  botId?: string;
  config: Record<string, any>;
  isActive: boolean;
  businessHours?: {
    enabled: boolean;
    schedule: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
    }>;
    outOfOfficeMessage: string;
  };
  createdAt: string;
  updatedAt: string;
}

export const createChannelService = async (payload: Partial<Channel>): Promise<Channel> => {
  const { data } = await http.post('/channels', payload);
  return data;
};

export const getChannelsService = async (orgId?: string, page = 1, limit = 10) => {
  const response = await http.get<{ data: any[]; meta: any }>('/channels', {
    params: { organizationId: orgId, page, limit }
  });
  return response.data;
};

export const getChannelByIdService = async (id: string): Promise<Channel> => {
  const { data } = await http.get(`/channels/${id}`);
  return data;
};

export const updateChannelService = async (id: string, payload: Partial<Channel>): Promise<Channel> => {
  const { data } = await http.patch(`/channels/${id}`, payload);
  return data;
};

export const deleteChannelService = async (id: string): Promise<Channel> => {
  const { data } = await http.delete(`/channels/${id}`);
  return data;
};
