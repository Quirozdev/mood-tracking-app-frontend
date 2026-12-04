import { getMoodOptionData } from "@/features/mood/lib/mood";
import { Button } from "@/shared/components/Button";
import { Link } from "react-router";

export default function RouteErrorPage() {
  const { label, icon } = getMoodOptionData("very_sad");

  return (
    <div className="bg-light-gradient flex min-h-dvh w-full flex-col items-center justify-center">
      <img
        src={icon}
        alt={label}
        className="max-h-20 max-w-20 animate-bounce"
      />
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-preset-3-mobile md:text-preset-3 text-center text-neutral-600">
          An unexpected error occurred
        </h1>
        <Link to="/">
          <Button>Go to Home</Button>
        </Link>
      </div>
    </div>
  );
}
