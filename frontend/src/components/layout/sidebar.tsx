import { LibraryBig } from 'lucide-react'
import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { settings, sidebarNav, type NavItem } from './nav'

function SidebarLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground',
          isActive && 'bg-sidebar-accent font-medium text-sidebar-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <item.icon className={cn('size-4 shrink-0', isActive && 'text-sidebar-primary')} />
          <span className={cn(collapsed && 'sr-only')}>{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

/** Collapsed, it's a strip of icons, which stay where they were. */
export function Sidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-svh shrink-0 flex-col gap-6 overflow-x-hidden overflow-y-auto border-r bg-sidebar p-3 md:flex',
        collapsed ? 'w-[4.0625rem]' : 'w-56',
      )}
    >
      <div className="flex items-center gap-2 px-2.5 pt-2 font-semibold">
        <LibraryBig className="size-5 shrink-0 text-primary" />
        <span className={cn('whitespace-nowrap', collapsed && 'sr-only')}>Shelf-help</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {sidebarNav.map((item) => (
          <SidebarLink key={item.to} item={item} collapsed={collapsed} />
        ))}
      </nav>
      <SidebarLink item={settings} collapsed={collapsed} />
    </aside>
  )
}
