export type TFlowNodeData = {
  label?: string;
  text?: string;
  prompt?: string;
  options?: string[];
  [key: string]: any;
};

export type TFlowNode = {
  id: string;
  type: string;
  data: TFlowNodeData;
};

export type TFlowEdge = {
  id: string;
  source: string;
  target: string;
  condition?: string;
};

export type TFlow = {
  _id: string;
  name: string;
  description: string;
  organizationId: string;
  nodes: Record<string, TFlowNode>;
  edges: TFlowEdge[];
  draftNodes?: Record<string, TFlowNode>;
  draftEdges?: TFlowEdge[];
  version: number;
  hasUnpublishedChanges: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type TCreateFlowPayload = Omit<TFlow, '_id' | 'createdAt' | 'updatedAt' | 'version' | 'hasUnpublishedChanges' | 'draftNodes' | 'draftEdges'>;

export type TUpdateFlowPayload = Partial<TCreateFlowPayload>;
