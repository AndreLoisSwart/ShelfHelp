import type { ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type DetailTab = { value: string; label: string; content: ReactNode }

type Props = {
  header: ReactNode
  tabs: DetailTab[]
  /** The open tab. The first one when it isn't given or doesn't exist. */
  tab?: string
  onTabChange: (tab: string) => void
}

/** A detail page header followed by tabs. */
export function DetailLayout({ header, tabs, tab, onTabChange }: Props) {
  const current = tabs.some(({ value }) => value === tab) ? tab : tabs[0].value
  return (
    <>
      {header}
      <Tabs value={current} onValueChange={onTabChange} className="mt-8">
        <TabsList className="h-auto! max-w-full flex-wrap justify-start">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-4">
            {tab.content}
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}
