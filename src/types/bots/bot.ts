export interface Bot {
  _id: string;
  name: string;
  description?: string;
  organizationId: string;
  activeFlowId: string;
  avatarUrl?: string;
  config: Config;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Config {
  phoneNumber?: string;
  apiKey?: string;
}
