import api from '../../libs/http';
import type { MessageTemplate, CreateMessageTemplatePayload } from '../../types/templates/template';

export async function getTemplatesService(page = 1, limit = 10): Promise<{ data: MessageTemplate[]; meta: any }> {
  const { data } = await api.get<{ data: MessageTemplate[]; meta: any }>('/templates', {
    params: { page, limit }
  });
  return data;
}

export async function getTemplateService(id: string): Promise<MessageTemplate> {
  const { data } = await api.get<MessageTemplate>(`/templates/${id}`);
  return data;
}

export async function createTemplateService(payload: CreateMessageTemplatePayload): Promise<MessageTemplate> {
  const { data } = await api.post<MessageTemplate>('/templates', payload);
  return data;
}

export async function updateTemplateService(id: string, payload: Partial<CreateMessageTemplatePayload>): Promise<MessageTemplate> {
  const { data } = await api.put<MessageTemplate>(`/templates/${id}`, payload);
  return data;
}

export async function deleteTemplateService(id: string): Promise<void> {
  await api.delete(`/templates/${id}`);
}
