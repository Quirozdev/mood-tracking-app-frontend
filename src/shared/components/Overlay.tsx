import { useClickOutsideDetector } from "@/shared/hooks/use-click-outside-detector";
import { useInertBackground } from "@/shared/hooks/use-inert-background";
import { useKeyDown } from "@/shared/hooks/use-key-down";
import { useRemoveVerticalScrolling } from "@/shared/hooks/use-remove-vertical-scrolling";
import { cn } from "@/shared/utils/cn";
import type React from "react";
import { useId, useRef } from "react";

export interface OverlayProps extends React.ComponentPropsWithRef<"div"> {
  isVisible: boolean;
  onVisibilityChange: (isVisible: boolean) => void;
}

export function Overlay({
  children,
  isVisible,
  onVisibilityChange,
  className,
}: OverlayProps) {
  const ref = useRef<HTMLDivElement>(null);

  const updateOverlayId = useId();

  useRemoveVerticalScrolling({
    shouldRemove: isVisible,
    extraClassesForRoot: ["bg-neutral-900/70"],
  });

  useInertBackground({
    shouldBeInert: isVisible,
    excludeElementWithId: updateOverlayId,
  });

  useKeyDown({
    key: "Escape",
    onKeyDown: () => {
      if (isVisible) {
        onVisibilityChange(false);
      }
    },
  });

  useClickOutsideDetector({
    ref: ref,
    onClickOutside: (e) => {
      const mouseButtonPressed = e.button;
      // right click, i dont want to close overlay on right click
      if (mouseButtonPressed === 2) return;
      onVisibilityChange(false);
    },
  });

  return (
    isVisible && (
      <div
        data-testid="overlay-backdrop"
        id={updateOverlayId}
        role="dialog"
        aria-modal="true"
      >
        <div className="fixed inset-0 z-10 min-h-screen w-full bg-neutral-900/70"></div>
        <div
          ref={ref}
          className={cn(
            "fixed top-20 left-1/2 z-20 w-full -translate-x-1/2",
            className,
          )}
          onClick={(e) => {
            // because i put w-full, when clicking at the sides of children, that will count as still
            // clicking this div container, so this is a little patching for that case
            if (e.target === ref.current) {
              onVisibilityChange(false);
            }
          }}
        >
          {children}
        </div>
      </div>
    )
  );
}
