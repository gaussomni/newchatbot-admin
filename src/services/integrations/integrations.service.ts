import http from '../../libs/http';
import type { Integration, CreateIntegrationPayload, UpdateIntegrationPayload } from '../../types/integrations/integration';

export const getIntegrationsService = async (orgId: string): Promise<Integration[]> => {
  const { data } = await http.get(`/organizations/${orgId}/integrations`);
  return data;
};

export const getIntegrationByIdService = async (orgId: string, id: string): Promise<Integration> => {
  const { data } = await http.get(`/organizations/${orgId}/integrations/${id}`);
  return data;
};

export const createIntegrationService = async (orgId: string, payload: CreateIntegrationPayload): Promise<Integration> => {
  const { data } = await http.post(`/organizations/${orgId}/integrations`, payload);
  return data;
};

export const updateIntegrationService = async (orgId: string, id: string, payload: UpdateIntegrationPayload): Promise<Integration> => {
  const { data } = await http.patch(`/organizations/${orgId}/integrations/${id}`, payload);
  return data;
};

export const deleteIntegrationService = async (orgId: string, id: string): Promise<void> => {
  await http.delete(`/organizations/${orgId}/integrations/${id}`);
};