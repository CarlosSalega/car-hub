import { Skeleton } from "@/components/ui/skeleton";

import { Container } from "./ui/Container";

/**
 * The masthead's placeholder twin: the same container, padding, row and block
 * heights as `ShowroomHeader`, with no marks of any business.
 */
const NAV_BAR_WIDTHS = [28, 83, 49];

export function ShowroomHeaderSkeleton() {
  return (
    <header aria-hidden="true" className="bg-background">
      <Container className="pt-4 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex min-h-9 shrink-0 items-center leading-none">
            <Skeleton className="h-4 w-40 md:h-5 md:w-48" />
          </span>

          <div className="min-w-0 sm:w-full sm:max-w-[20rem]">
            <div className="border-border bg-card flex w-full items-center overflow-hidden rounded-lg border">
              <Skeleton className="h-[38px] w-full rounded-none" />
            </div>
          </div>
        </div>

        <nav className="border-border mt-3 border-t">
          <ul className="-ml-2 flex flex-wrap gap-x-4 sm:gap-x-6">
            {NAV_BAR_WIDTHS.map((width) => (
              <li key={width} className="flex">
                <span className="inline-flex min-h-9 items-center px-2">
                  <Skeleton className="h-2.5" style={{ width }} />
                </span>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
