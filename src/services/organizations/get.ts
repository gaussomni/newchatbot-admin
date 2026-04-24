import http from '../../libs/http';
import type { TOrganization } from '../../types/organizations/organization';

export const getAllOrganizationsService = async () => {
  const response = await http.get<TOrganization[]>('organizations');
  return response.data;
};

export const getOrganizationByIdService = async (id: string) => {
  const response = await http.get<TOrganization>(`organizations/${id}`);
  return response.data;
};
