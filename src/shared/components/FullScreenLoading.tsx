import { getMoodOptionData } from "@/features/mood/lib/mood";

export function FullScreenLoading() {
  const { label, icon } = getMoodOptionData("very_happy");

  return (
    <div className="bg-light-gradient absolute top-1/2 left-1/2 flex h-full w-full -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center">
      <img
        src={icon}
        alt={label}
        className="max-h-20 max-w-20 animate-bounce"
      />
      <p className="text-preset-3-mobile shimmer shimmer-spread-200 shimmer-color-neutral-300 md:text-preset-3 text-center text-blue-600">
        Loading...
      </p>
    </div>
  );
}
