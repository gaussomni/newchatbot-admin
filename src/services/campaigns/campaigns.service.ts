import api from '../../libs/http';
import type { Campaign, CreateCampaignPayload, PaginatedCampaigns } from '../../types/campaigns/campaign';

export async function getCampaignsService(orgId?: string, page: number = 1, limit: number = 15): Promise<PaginatedCampaigns> {
  const { data } = await api.get<PaginatedCampaigns>('/campaigns', { params: { organizationId: orgId, page, limit } });
  return data;
}

export async function getCampaignService(id: string): Promise<Campaign> {
  const { data } = await api.get<Campaign>(`/campaigns/${id}`);
  return data;
}

export async function createCampaignService(payload: CreateCampaignPayload): Promise<Campaign> {
  const { data } = await api.post<Campaign>('/campaigns', payload);
  return data;
}

export async function deleteCampaignService(id: string): Promise<void> {
  await api.delete(`/campaigns/${id}`);
}

export async function getCampaignReportService(id: string): Promise<{ success: boolean; data: any[] }> {
  const { data } = await api.get(`/reports/campaign-report/${id}`);
  return data;
}

