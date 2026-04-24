import { Home, Building, Activity, ShieldCheck, Headphones, BarChart3 } from 'lucide-react';
import { UserRole } from '../../types/user/user';
import type { SidebarItemWithChildren } from './sidebar-item.tsx';
import i18n from '../../i18n';

export const sidebarItems: SidebarItemWithChildren[] = [
  {
    id: 'home',
    label: i18n.t('shared.Home', 'Início'),
    href: '#',
    icon: <Home />,
  },
  {
    id: 'organizations',
    label: i18n.t('client-select.Title', 'Organizações'),
    href: '/organizations',
    icon: <Building />,
    allowedRoles: [UserRole.SYSTEM_ADMIN],
  },
];
