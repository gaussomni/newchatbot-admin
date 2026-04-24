export interface IntegrationHeader {
  key: string;
  value: string;
}

export interface IntegrationAuth {
  type: 'None' | 'Bearer' | 'Basic' | 'ApiKey';
  token?: string;
  username?: string;
  password?: string;
  apiKey?: string;
  apiKeyHeader?: string;
}

export interface Integration {
  _id: string;
  name: string;
  description?: string;
  organizationId: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  headers: IntegrationHeader[];
  auth: IntegrationAuth;
  bodyTemplate?: string;
  timeout?: number;
  type: 'HTTP' | 'DATABASE';
  dbConfig?: {
    driver: 'postgres' | 'mysql' | 'mssql' | 'mongodb';
    host: string;
    port: number;
    username: string;
    password?: string;
    databaseName: string;
    ssl?: boolean;
  };
  createdAt?: string;
  updatedAt?: string;
}

export type CreateIntegrationPayload = Omit<
  Integration,
  '_id' | 'organizationId' | 'createdAt' | 'updatedAt'
>;

export type UpdateIntegrationPayload = Partial<CreateIntegrationPayload>;