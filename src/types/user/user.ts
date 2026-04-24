export enum UserRole {
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',
  ORG_ADMIN = 'ORG_ADMIN',
  SUPERVISOR = 'SUPERVISOR',
  OPERATOR = 'OPERATOR',
}

export type TUser = {
  _id: string;
  id: string;
  email: string;
  name: string;
  organizations: string[];
  role: UserRole;
  isActive: boolean;
  createdAt: string;
};
