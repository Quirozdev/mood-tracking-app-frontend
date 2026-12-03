import { Skeleton } from "@/shared/components/Skeleton";
import clsx from "clsx";
import type React from "react";

type Props = React.ComponentProps<"section">;

export function TrendsSectionSkeleton({ className }: Props) {
  return (
    <section
      className={clsx(
        "bg-neutral-0 rounded-16 box-border flex min-w-0 flex-col gap-y-8 border border-blue-100 px-4 py-5 md:px-5 md:py-8 xl:px-8",
        className,
      )}
    >
      <p className="text-preset-3-mobile shimmer md:text-preset-3 text-neutral-900">
        Mood and sleep trends
      </p>
      <Skeleton className="shimmer-duration-2000 rounded-16 h-63 xl:h-65.5" />
    </section>
  );
}
