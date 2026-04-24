import { UserRole } from '../../types/user/user';
import { isPathActive } from '../../helpers';

export type SidebarItemBase = {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  allowedRoles?: UserRole[];
};

export type SidebarItemWithChildren = SidebarItemBase & {
  children?: SidebarItemBase[];
};
export function mapItemsWithActive(
  items: SidebarItemWithChildren[],
  pathname: string,
): Array<
  SidebarItemBase & {
    active?: boolean;
    children?: Array<SidebarItemBase & { active?: boolean }>;
  }
> {
  return items.map((item) => {
    const active = isPathActive(pathname, item.href);
    const childrenWithActive = item.children?.map((child) => ({
      ...child,
      active: isPathActive(pathname, child.href),
    }));
    const parentActive =
      active ||
      (item.children?.some((c) => isPathActive(pathname, c.href)) ?? false);
    return {
      ...item,
      active: parentActive,
      ...(childrenWithActive?.length ? { children: childrenWithActive } : {}),
    };
  });
}
