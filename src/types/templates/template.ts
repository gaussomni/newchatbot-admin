export interface MessageTemplate {
  _id: string;
  name: string;
  content: string;
  channelType?: string;
  createdAt: string;
  updatedAt: string;
  provider?: string;
  providerTemplateName?: string;
  providerLanguage?: string;
  providerParamOrder?: string[];
}

export interface CreateMessageTemplatePayload {
  name: string;
  content: string;
  channelType?: string;
  provider?: string;
  providerTemplateName?: string;
  providerLanguage?: string;
  providerParamOrder?: string[];
}
