import { useGetMoodEntryByDay } from "@/features/mood/hooks/use-get-mood-entry-by-day";
import { LogMoodForm } from "@/features/mood/components/mood-log/LogMoodForm";
import { Overlay } from "@/shared/components/Overlay";
import { getMoodOptionData } from "@/features/mood/lib/mood";

interface Props {
  date: string;
  isVisible: boolean;
  onVisibilityChange: (isVisible: boolean) => void;
}

export function PrefilledLogForm({
  date,
  isVisible,
  onVisibilityChange,
}: Props) {
  const { icon, label } = getMoodOptionData("very_happy");

  const { data, isLoading } = useGetMoodEntryByDay(date);

  return (
    <Overlay
      isVisible={isVisible}
      onVisibilityChange={onVisibilityChange}
      className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <div className="mx-auto flex max-h-[calc(100dvh-2rem)] max-w-xl justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center">
            <img
              src={icon}
              alt={label}
              className="max-h-20 max-w-20 animate-spin"
            />
            <p className="text-preset-3-mobile shimmer md:text-preset-3 text-center text-blue-100">
              Loading...
            </p>
          </div>
        ) : (
          <LogMoodForm
            initialValues={data ? { ...data, day: date } : { day: date }}
            onClose={() => onVisibilityChange(false)}
          />
        )}
      </div>
    </Overlay>
  );
}
