import { setTheme, type Theme, THEMES, useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

/** A little page in a theme's own colours: the sidebar, two rows with a status, a button. */
function Preview({ theme, light }: { theme: Theme; light?: boolean }) {
  return (
    <div
      aria-hidden
      data-theme={theme}
      className={cn(light ? 'light' : 'dark', 'flex h-24 min-w-0 flex-1 bg-background')}
    >
      <div className="grid w-1/4 content-start gap-1.5 border-r bg-sidebar p-1.5 pt-2">
        <span className="h-1 rounded-full bg-primary" />
        <span className="h-1 rounded-full bg-muted-foreground/60" />
        <span className="h-1 rounded-full bg-muted-foreground/60" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-2">
        <span className="h-1.5 w-1/2 rounded-full bg-foreground" />
        {['bg-status-red', 'bg-status-amber'].map((status) => (
          <div
            key={status}
            className="flex items-center justify-between rounded-sm border bg-card p-1.5"
          >
            <span className="h-1 w-1/2 rounded-full bg-muted-foreground" />
            <span className={cn('h-1.5 w-3.5 rounded-full', status)} />
          </div>
        ))}
        <span className="h-2.5 w-6 rounded-sm bg-primary" />
      </div>
    </div>
  )
}

export function ThemeSetting() {
  const current = useTheme()
  return (
    <section>
      <h2 className="text-lg font-semibold">Appearance</h2>
      <p className="mt-1 mb-3 text-sm text-muted-foreground">
        For this browser only. Status colours mean the same in every theme.
      </p>
      <div
        role="radiogroup"
        aria-label="Theme"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        {THEMES.map(({ theme, label, hint }) => (
          <label
            key={theme}
            className="relative cursor-pointer overflow-hidden rounded-lg border bg-card has-checked:border-primary has-checked:ring-1 has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="theme"
              value={theme}
              checked={current === theme}
              onChange={() => setTheme(theme)}
              className="sr-only"
            />
            <div className="flex border-b">
              {theme === 'auto' && <Preview theme="auto" light />}
              <Preview theme={theme} />
            </div>
            <div className="p-2.5">
              <div className="text-sm font-medium">{label}</div>
              <div className="text-xs text-muted-foreground">{hint}</div>
            </div>
          </label>
        ))}
      </div>
    </section>
  )
}
