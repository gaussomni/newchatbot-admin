import http from '../../libs/http';
import type { TOrganization } from '../../types/organizations/organization';

export type CreateOrganizationDto = {
  name: string;
  billingEmail?: string;
  isActive?: boolean;
  timezone?: string;
};

export const createOrganizationService = async (data: CreateOrganizationDto) => {
  const response = await http.post<TOrganization>('organizations', data);
  return response.data;
};
