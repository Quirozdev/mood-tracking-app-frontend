import { useEffect } from "react";

interface Props {
  shouldRemove: boolean;
  extraClassesForRoot?: string[];
}

export function useRemoveVerticalScrolling({
  shouldRemove,
  extraClassesForRoot,
}: Props) {
  const additionalClasses = extraClassesForRoot?.join(" ") ?? "";

  useEffect(() => {
    if (!shouldRemove) return;

    const root = document.documentElement;

    const classesToAdd = [
      "overflow-y-hidden",
      "scrollbar-gutter-stable",
      ...additionalClasses.split(" ").filter(Boolean),
    ];

    const classesToRemove = classesToAdd.filter(
      (className) => !root.classList.contains(className),
    );

    root.classList.add(...classesToAdd);

    return () => {
      root.classList.remove(...classesToRemove);
    };
  }, [shouldRemove, additionalClasses]);
}
