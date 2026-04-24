import http from '../../libs/http';
import type {
  TFlow,
  TCreateFlowPayload,
  TUpdateFlowPayload,
} from '../../types/flows/flow';

export const getFlowsService = async (
  organizationId?: string,
): Promise<TFlow[]> => {
  const response = await http.get<{
    data: TFlow[]
  }>('flows', {
    params: { organizationId },
  });
  return response.data.data;
};

export const getFlowByIdService = async (id: string): Promise<TFlow> => {
  const response = await http.get<TFlow>(`flows/${id}`);
  return response.data;
};

export const createFlowService = async (
  data: TCreateFlowPayload,
): Promise<TFlow> => {
  const response = await http.post<TFlow>('flows', data);
  return response.data;
};

export const updateFlowService = async (
  id: string,
  data: TUpdateFlowPayload,
): Promise<TFlow> => {
  const response = await http.patch<TFlow>(`flows/${id}`, data);
  return response.data;
};

export const deleteFlowService = async (id: string): Promise<void> => {
  const response = await http.delete(`flows/${id}`);
  return response.data;
};

export const publishFlowService = async (id: string): Promise<TFlow> => {
  const response = await http.post<TFlow>(`flows/${id}/publish`);
  return response.data;
};

export const getFlowStatsService = async (id: string): Promise<Record<string, number>> => {
  const response = await http.get<{ success: boolean; data: Record<string, number> }>(`reports/flow-node-stats/${id}`);
  return response.data.data;
};

export const simulateFlowService = async (payload: any): Promise<any> => {
  const response = await http.post('flows/simulate', payload);
  return response.data;
};

export const testHTTPRequestService = async (payload: any): Promise<any> => {
  const response = await http.post('flows/test-request', payload);
  return response.data;
};

export const testDBQueryService = async (payload: { integrationId: string; query: string; variables?: any }): Promise<any> => {
  const response = await http.post('flows/test-db-query', payload);
  return response.data;
};

export const getQueuesService = async (
  organizationId?: string,
): Promise<any[]> => {
  const response = await http.get<{
    data: any[]
  }>('queues', {
    params: { organizationId },
  });
  return response.data.data;
};
