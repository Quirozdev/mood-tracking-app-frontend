import { Skeleton } from "@/shared/components/Skeleton";

export function AveragesSectionSkeleton() {
  return (
    <section className="bg-neutral-0 rounded-16 box-border flex flex-col gap-y-6 border border-blue-100 px-4 py-5 md:px-5 md:py-6">
      <div className="relative flex flex-col gap-y-3 overflow-hidden">
        <p className="text-preset-5 shimmer text-neutral-900">Average Mood</p>
        <Skeleton className="shimmer-duration-2000 rounded-16 h-36.5 xl:min-w-77.75" />
      </div>
      <div className="relative flex flex-col gap-y-3 overflow-hidden">
        <p className="text-preset-5 shimmer text-neutral-900">Average Sleep</p>
        <Skeleton className="shimmer-duration-2000 rounded-16 h-36.5 xl:min-w-77.75" />
      </div>
    </section>
  );
}
