import { Overlay } from "@/shared/components/Overlay";
import { getMoodOptionData } from "@/features/mood/lib/mood";

interface Props {
  isLoggingOut: boolean;
}

export function LoggingOutOverlay({ isLoggingOut }: Props) {
  const { label, icon } = getMoodOptionData("sad");

  return (
    <Overlay
      isVisible={isLoggingOut}
      onVisibilityChange={() => {}}
      className="top-0 grid h-full place-items-center"
    >
      <div className="flex flex-col items-center">
        <img
          src={icon}
          alt={label}
          className="max-h-20 max-w-20 animate-bounce"
        />
        <p className="text-preset-3-mobile md:text-preset-3 text-center text-blue-100">
          Logging out...
        </p>
      </div>
    </Overlay>
  );
}
