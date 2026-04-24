import http from '../libs/http';

export const getPauseReasonsService = (organizationId: string) => {
  return {
    findAll: () => http.get('/pause-reasons', { params: { organizationId } }),
    findOne: (id: string) => http.get(`/pause-reasons/${id}`),
    create: (data: any) => http.post('/pause-reasons', data),
    update: (id: string, data: any) => http.put(`/pause-reasons/${id}`, data),
    remove: (id: string) => http.delete(`/pause-reasons/${id}`),
  };
};
