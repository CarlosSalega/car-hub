import { Skeleton } from "@/components/ui/skeleton";

import { Container } from "./ui/Container";

const NAV_BAR_WIDTHS = [28, 83, 49];

export function ShowroomHeaderSkeleton() {
  return (
    <header aria-hidden="true">
      <Container className="pt-6 pb-2">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <span className="inline-flex min-h-9 shrink-0 flex-col justify-center leading-none">
            <Skeleton className="h-2.5 w-24" />
            <Skeleton className="h-2.5 w-16" />
          </span>

          <div className="mr-auto min-w-0">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {NAV_BAR_WIDTHS.map((width) => (
                <li key={width} className="flex">
                  <span className="inline-flex min-h-9 items-center">
                    <Skeleton className="h-2.5" style={{ width }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full min-w-0 sm:w-[18rem] sm:shrink-0">
            <div className="flex w-full min-w-0 items-center gap-3">
              <span className="inline-flex min-h-9 flex-1 items-center">
                <Skeleton className="h-2.5 w-full" />
              </span>
              <span className="inline-flex min-h-9 items-center">
                <Skeleton className="h-2.5 w-12" />
              </span>
            </div>
          </div>
        </div>
      </Container>
    </header>
  );
}
