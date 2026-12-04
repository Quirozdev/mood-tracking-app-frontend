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

    const classessToAdd = [
      "overflow-y-hidden",
      "scrollbar-gutter-stable",
      ...additionalClasses.split(" ").filter(Boolean),
    ];

    const classesToRemove = classessToAdd.filter(
      (className) => !root.classList.contains(className),
    );

    root.classList.add(...classessToAdd);

    return () => {
      root.classList.remove(...classesToRemove);
    };
  }, [shouldRemove, additionalClasses]);
}
