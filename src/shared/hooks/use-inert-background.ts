import { useEffect } from "react";

interface Props {
  shouldBeInert: boolean;
  excludeElementWithId: string;
}

export function useInertBackground({
  shouldBeInert,
  excludeElementWithId,
}: Props) {
  useEffect(() => {
    if (!shouldBeInert) return;

    const targetElement = document.querySelector<HTMLElement>(
      `#${excludeElementWithId}`,
    );

    if (!targetElement) return;

    const elementsToInert = Array.from(
      document.querySelectorAll<HTMLElement>(
        `body :not(#${excludeElementWithId} *)`,
      ),
    ).filter((element) => !element.contains(targetElement));

    const previousInertStates = elementsToInert.map((element) => element.inert);

    elementsToInert.forEach((element) => {
      element.inert = true;
    });

    return () => {
      elementsToInert.forEach((element, index) => {
        element.inert = previousInertStates[index];
      });
    };
  }, [shouldBeInert, excludeElementWithId]);
}
