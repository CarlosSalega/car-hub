import type { Car } from "@generated/prisma/client";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { PaginationProps } from "@/components/pagination/pagination";
import { WithPagination } from "@/components/pagination/with-pagination";

import { CarCard } from "@/components/cars";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface CarGridProps {
  cars: (Car & {
    brand: { name: string };
    model: { name: string };
  })[];
  pagination?: PaginationProps;
  currentPage?: number;
  totalPages?: number;
  emptyAction?: { href: string; label: string };
}

export function CarGrid({
  cars,
  pagination,
  currentPage,
  totalPages,
  emptyAction,
}: CarGridProps) {
  const finalPagination = pagination
    ? {
        ...pagination,
      }
    : currentPage && totalPages
      ? { currentPage, totalPages, baseUrl: "?" }
      : undefined;

  if (cars.length === 0) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Card
          role="status"
          className="w-full max-w-md items-center gap-5 py-10 text-center"
        >
          <div className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-lg">
            <SearchX className="size-6" aria-hidden="true" />
          </div>
          <CardHeader className="w-full items-center gap-2">
            <CardTitle>Sin resultados con esos filtros</CardTitle>
            <CardDescription>
              Probá ampliando el precio o quitando algún filtro.
            </CardDescription>
          </CardHeader>
          {emptyAction ? (
            <CardFooter className="w-full justify-center">
              <Button
                className="rounded-lg"
                render={
                  <Link href={emptyAction.href}>{emptyAction.label}</Link>
                }
              />
            </CardFooter>
          ) : null}
        </Card>
      </div>
    );
  }

  const gridContent = (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </div>
  );

  return finalPagination ? (
    <WithPagination
      pagination={finalPagination}
      containerClassName="flex flex-col min-h-[400px]"
      contentClassName="flex-1"
    >
      {gridContent}
    </WithPagination>
  ) : (
    gridContent
  );
}
