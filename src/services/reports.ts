import http from '../libs/http';

export type TDashboardParams = {
  organizationId: string;
  from?: string;
  to?: string;
};

export type TSessionVolumeRow = {
  _id: {
    date: string;
    status: string;
    channel: string;
  };
  count: number;
};

export type TMessageVolumeRow = {
  _id: {
    date: string;
    direction: 'IN' | 'OUT';
  };
  count: number;
};

export type TBusiestHoursRow = {
  _id: {
    hour: number;
    direction: 'IN' | 'OUT';
  };
  count: number;
};

export const getSessionVolumeService = async (params: TDashboardParams) => {
  const response = await http.get<{ success: boolean; data: TSessionVolumeRow[] }>('reports/session-volume', { params });
  return response.data;
};

export const getMessageVolumeService = async (params: TDashboardParams) => {
  const response = await http.get<{ success: boolean; data: TMessageVolumeRow[] }>('reports/message-volume', { params });
  return response.data;
};

export const getBusiestHoursService = async (params: TDashboardParams) => {
  const response = await http.get<{ success: boolean; data: TBusiestHoursRow[] }>('reports/busiest-hours', { params });
  return response.data;
};

export const getUnansweredSessionsService = async (params: TDashboardParams & { hours?: number; limit?: number }) => {
  const response = await http.get<{ success: boolean; count: number; data: any[] }>('reports/unanswered-sessions', { params });
  return response.data;
};

export type TRealTimeSummary = {
  success: boolean;
  summary: {
    total: number;
    bot: number;
    human: number;
  };
  avgResponseTimeSeconds: number;
};

export const getRealTimeSummaryService = async (organizationId?: string) => {
  const response = await http.get<TRealTimeSummary>('reports/real-time-summary', { params: { organizationId } });
  return response.data;
};

export type TOperatorStatusRow = {
  _id: string;
  count: number;
  name: string;
  email: string;
};

export const getOperatorStatusService = async (organizationId?: string) => {
  const response = await http.get<{ success: boolean; data: TOperatorStatusRow[] }>('reports/operator-status', { params: { organizationId } });
  return response.data;
};

export const getOperatorSessionsService = async (params: TDashboardParams & { operatorId?: string; page?: number; limit?: number }) => {
  const response = await http.get<{ success: boolean; data: any[]; meta: any }>('livechat/reports/operator-sessions', { params });
  return response.data;
};

export const getActivityLogService = async (params: TDashboardParams & { userId?: string; page?: number; limit?: number }) => {
  const response = await http.get<{ success: boolean; data: any[]; meta: any }>('livechat/reports/activity-log', { params });
  return response.data;
};
