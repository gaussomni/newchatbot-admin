import http from '../../libs/http';

export type TQueue = {
  _id: string;
  name: string;
  description?: string;
  organizationId: string;
  operators: any[];
  isActive: boolean;
  priority?: number;
  maxConcurrentSessions?: number;
  businessHours?: {
    enabled: boolean;
    schedule: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
    }>;
    outOfOfficeMessage: string;
  };
  welcomeMessage?: string;
  offlineMessage?: string;
  postTabulationAction?: {
    type: 'NONE' | 'MESSAGE' | 'FLOW';
    message?: string;
    flowId?: string;
  };
  serviceTimeout?: number;
  showQueuePosition?: boolean;
  queuePositionMessage?: string;
  queueArrivalMessage?: string;
  createdAt: string;
};

export const getQueuesService = async (organizationId: string, page = 1, limit = 10) => {
  const response = await http.get<{ data: TQueue[]; meta: any }>('/queues', {
    params: { organizationId, page, limit },
  });
  return response.data;
};

export const getQueueByIdService = async (id: string) => {
  const response = await http.get<TQueue>(`/queues/${id}`);
  return response.data;
};

export const createQueueService = async (data: Partial<TQueue>) => {
  const response = await http.post<TQueue>('/queues', data);
  return response.data;
};

export const updateQueueService = async (id: string, data: Partial<TQueue>) => {
  const response = await http.patch<TQueue>(`/queues/${id}`, data);
  return response.data;
};

export const deleteQueueService = async (id: string) => {
  const response = await http.delete(`/queues/${id}`);
  return response.data;
};
