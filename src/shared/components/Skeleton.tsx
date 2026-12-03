import { cn } from "@/shared/utils/cn";
import type React from "react";

type Props = React.ComponentProps<"div">;

export function Skeleton({ className, ...props }: Props) {
  return (
    <div
      className={cn(
        "shimmer shimmer-bg shimmer-color-blue-200 shimmer-duration-2000 bg-blue-100",
        className,
      )}
      {...props}
    ></div>
  );
}
