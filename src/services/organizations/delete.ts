import http from '../../libs/http';

export const deleteOrganizationService = async (id: string) => {
  const response = await http.delete(`organizations/${id}`);
  return response.data;
};
