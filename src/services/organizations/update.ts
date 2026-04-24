import http from '../../libs/http';
import type { TOrganization } from '../../types/organizations/organization';

export type UpdateOrganizationDto = {
  name?: string;
  billingEmail?: string;
  isActive?: boolean;
  timezone?: string;
};

export const updateOrganizationService = async (id: string, data: UpdateOrganizationDto) => {
  const response = await http.patch<TOrganization>(`organizations/${id}`, data);
  return response.data;
};
