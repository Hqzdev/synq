import { cn } from '@/lib/utils'

interface PlaceholderProps {
  className?: string
}

function Placeholder({ className }: PlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-muted motion-reduce:animate-none', className)}
    />
  )
}

const navigationWidths = ['w-28', 'w-20', 'w-24', 'w-16', 'w-24', 'w-20']

export function DashboardLoadingScreen() {
  return (
    <div className="flex min-h-dvh overflow-hidden bg-background">
      <aside className="hidden w-[266px] shrink-0 border-r bg-sidebar md:flex md:flex-col">
        <div className="flex h-16 items-center gap-2.5 border-b px-4">
          <Placeholder className="size-5 rounded-[6px]" />
          <Placeholder className="h-4 w-24" />
        </div>
        <div className="space-y-5 px-3 py-6">
          <Placeholder className="h-8 w-full" />
          <div className="space-y-3 px-3">
            {navigationWidths.map((width, index) => (
              <Placeholder key={index} className={cn('h-3.5', width)} />
            ))}
          </div>
        </div>
        <div className="mt-auto border-t p-4">
          <div className="flex items-center gap-2.5">
            <Placeholder className="size-7 rounded-[6px]" />
            <Placeholder className="h-3.5 w-20" />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 overflow-hidden">
          <div className="workspace-content space-y-6">
            <div className="flex items-center justify-between gap-5">
              <Placeholder className="h-8 w-44" />
              <Placeholder className="h-8 w-28" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Placeholder className="h-28" />
              <Placeholder className="h-28" />
              <Placeholder className="hidden h-28 md:block" />
            </div>
            <div className="overflow-hidden rounded-[8px] border">
              <div className="flex h-14 items-center justify-between border-b px-6">
                <Placeholder className="h-4 w-40" />
                <Placeholder className="h-4 w-24" />
              </div>
              {Array.from({ length: 7 }, (_, index) => (
                <div key={index} className="flex h-[68px] items-center justify-between border-b px-6 last:border-b-0">
                  <div className="flex flex-1 items-center gap-5">
                    <Placeholder className="size-8 rounded-full" />
                    <Placeholder className={cn('h-4', index % 2 === 0 ? 'w-56' : 'w-40')} />
                  </div>
                  <div className="hidden items-center gap-4 sm:flex">
                    <Placeholder className="h-4 w-24" />
                    <Placeholder className="h-8 w-20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
