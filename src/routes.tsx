import MonitoringScreen from './screens/monitoring/list';
import TemplatesScreen from './screens/templates/list';
import CampaignsScreen from './screens/campaigns/list';
import ReportsScreen from './screens/reports/list';
import type { ReactNode } from 'react';
import OrganizationsScreen from './screens/org/list';
import CreateOrganizationScreen from './screens/org/create';
import BotsScreen from './screens/bots/list';
import ChannelsScreen from './screens/channels/list';
import FlowEditorScreen from './screens/flows/editor';
import SettingsScreen from './screens/settings';
import IntegrationsScreen from './screens/integrations/list';
import OperatorReportScreen from './screens/reports/operators';
import QueueReportScreen from './screens/reports/queues';
import OperatorProductivityScreen from './screens/reports/productivity';
import InboxScreen from './screens/inbox';
import UsersListScreen from './screens/users/list';
import CreateUserScreen from './screens/users/create';
import DashboardScreen from './screens/dashboard';
import AuditLogsScreen from './screens/audit/list';
import QueuesScreen from './screens/queues/list';
import QuickMessagesScreen from './screens/quick-messages/list';
import PauseReasonsScreen from './screens/pause-reasons/list';
import OrganizationSettingsScreen from './screens/org/settings';


import { RequireRole } from './components/auth/RequireRole';
import { UserRole } from './types/user/user';

const routes: {
  path: string;
  label: string;
  element: ReactNode;
  fullScreen?: boolean;
}[] = [
    {
      path: '/example',
      label: 'Example',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN]}><OrganizationsScreen /></RequireRole>,
    },
    {
      path: '/organizations',
      label: 'Organizations',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN]}><OrganizationsScreen /></RequireRole>,
    },
    {
      path: '/organizations/new',
      label: 'Nova Organização',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN]}><CreateOrganizationScreen /></RequireRole>,
    },
    {
      path: '/dashboard/:orgId',
      label: 'Dashboard',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><DashboardScreen /></RequireRole>,
    },
    {
      path: '/bots/:orgId',
      label: 'Bots',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><BotsScreen /></RequireRole>,
    },
    {
      path: '/channels/:orgId',
      label: 'Channels',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><ChannelsScreen /></RequireRole>,
    },
    {
      path: '/queues/:orgId',
      label: 'Filas',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><QueuesScreen /></RequireRole>,
    },
    {
      path: '/flows/:flowId',
      label: 'Flow Editor',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><FlowEditorScreen /></RequireRole>,
      fullScreen: true,
    },
    {
      path: '/settings',
      label: 'Settings',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><SettingsScreen /></RequireRole>,
    },
    {
      path: '/integrations/:orgId',
      label: 'Integrations',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><IntegrationsScreen /></RequireRole>,
    },
    {
      path: '/inbox/:orgId',
      label: 'Inbox',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR, UserRole.OPERATOR]}><InboxScreen /></RequireRole>,
      fullScreen: true,
    },
    {
      path: '/templates/:orgId',
      label: 'Templates',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><TemplatesScreen /></RequireRole>,
    },
    {
      path: '/campaigns/:orgId',
      label: 'Campanhas',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><CampaignsScreen /></RequireRole>,
    },
    {
      path: '/quick-messages/:orgId',
      label: 'Mensagens Rápidas',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><QuickMessagesScreen /></RequireRole>,
    },
    {
      path: '/pause-reasons/:orgId',
      label: 'Gestão de Pausas',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><PauseReasonsScreen /></RequireRole>,
    },

    {
      path: '/users/:orgId',
      label: 'Usuários',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><UsersListScreen /></RequireRole>,
    },
    {
      path: '/users/:orgId/new',
      label: 'Novo Usuário',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><CreateUserScreen /></RequireRole>,
    },
    {
      path: '/users/:orgId/edit/:userId',
      label: 'Editar Usuário',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><CreateUserScreen /></RequireRole>,
    },
    {
      path: '/monitoring/:orgId',
      label: 'Monitoramento',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><MonitoringScreen /></RequireRole>,
    },
    {
      path: '/reports-operators/:orgId',
      label: 'Relatório de Operadores',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><OperatorReportScreen /></RequireRole>,
    },
    {
      path: '/reports-queues/:orgId',
      label: 'Relatório de Filas',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><QueueReportScreen /></RequireRole>,
    },
    {
      path: '/reports-productivity/:orgId',
      label: 'Produtividade de Operadores',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><OperatorProductivityScreen /></RequireRole>,
    },
    {
      path: '/reports/:orgId',
      label: 'Reports',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN, UserRole.SUPERVISOR]}><ReportsScreen /></RequireRole>,
    },
    {
      path: '/audit-logs',
      label: 'Audit Logs',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><AuditLogsScreen /></RequireRole>,
    },
    {
      path: '/organization/settings/:orgId',
      label: 'Configurações da Organização',
      element: <RequireRole roles={[UserRole.SYSTEM_ADMIN, UserRole.ORG_ADMIN]}><OrganizationSettingsScreen /></RequireRole>,
    },
  ];

export default routes;
