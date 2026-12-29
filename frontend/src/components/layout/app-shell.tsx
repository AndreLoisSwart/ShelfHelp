import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router'
import { ErrorBoundary } from '@/components/error-boundary'
import { DetailSkeleton } from '@/components/loading'
import { QuickAddProvider } from '@/features/inbox/quick-add'
import { QuickLookProvider } from '@/features/quick-look/quick-look'
import { BottomBar } from './bottom-bar'
import { ConnectionBanner } from './connection-banner'
import { Sidebar } from './sidebar'
import { TopBar } from './top-bar'
import { usePersistentState } from '@/lib/use-persistent-state'

/**
 * Desktop: sidebar plus top bar. Mobile: top bar plus bottom bar.
 *
 * Every page starts at the same left edge. Its frame stops short of very wide screens, as
 * the top bar's controls do. Content keeps to a reading width within it; what needs the
 * whole frame (page headers, the projects board) takes w-[100cqw], the frame being a
 * container.
 */
export function AppShell() {
  const { pathname } = useLocation()
  const [sidebar, setSidebar] = usePersistentState('sidebar', 'open', ['open', 'closed'])
  return (
    <QuickAddProvider>
      <QuickLookProvider>
        <div className="flex min-h-svh">
          <Sidebar collapsed={sidebar === 'closed'} />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar
              sidebarOpen={sidebar === 'open'}
              onToggleSidebar={() => setSidebar(sidebar === 'open' ? 'closed' : 'open')}
            />
            <ConnectionBanner />
            <main className="w-full max-w-[100rem] flex-1 px-4 pt-6 pb-24 md:px-8 md:pb-8">
              <div className="@container">
                <div className="max-w-5xl">
                  {/* Keyed by path: a crash on one page clears when you move to another. */}
                  <ErrorBoundary key={pathname}>
                    <Suspense fallback={<DetailSkeleton />}>
                      <Outlet />
                    </Suspense>
                  </ErrorBoundary>
                </div>
              </div>
            </main>
          </div>
          <BottomBar />
        </div>
      </QuickLookProvider>
    </QuickAddProvider>
  )
}
