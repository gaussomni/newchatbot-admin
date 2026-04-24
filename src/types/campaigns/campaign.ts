export interface Campaign {
  _id: string;
  name: string;
  channelId: string;
  flowId?: string;
  templateId?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  data: any[];
  recipientsCount?: number;
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCampaignPayload {
  name: string;
  organizationId: string;
  channelId: string;
  flowId?: string;
  templateId?: string;
  data: any[];
  scheduledAt?: string;
}



export interface PaginatedCampaigns {
  data: Campaign[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pageCount: number;
  };
}
