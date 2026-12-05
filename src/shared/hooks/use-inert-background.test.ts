import { useInertBackground } from "@/shared/hooks/use-inert-background";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

describe("useInertBackground", () => {
  let main: HTMLElement;

  let excludedElement: HTMLElement;
  let excludedBtnChild: HTMLElement;

  let notExcludedElement: HTMLElement;
  let notExcludedButtonChildOne: HTMLElement;
  let notExcludedButtonChildTwo: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = `
            <main>
                <div id="exclude-me">
                    <button id="test-btn">Test</button>
                </div>
                <div id="dont-exclude-me">
                    <button id="excluded-btn-1">Excluded 1!</button>
                    <button id="excluded-btn-2">Excluded 2!</button>
                </div>
            </main>
        `;

    main = document.querySelector("main")!;
    excludedElement = document.getElementById("exclude-me")!;
    excludedBtnChild = document.getElementById("test-btn")!;
    notExcludedElement = document.getElementById("dont-exclude-me")!;
    notExcludedButtonChildOne = document.getElementById("excluded-btn-1")!;
    notExcludedButtonChildTwo = document.getElementById("excluded-btn-2")!;
  });

  it("makes all non parent nor child elements of excluded element inert", () => {
    renderHook(() =>
      useInertBackground({
        shouldBeInert: true,
        excludeElementWithId: "exclude-me",
      }),
    );

    expect(main.inert).toBeFalsy();
    expect(excludedElement.inert).toBeFalsy();
    expect(excludedBtnChild.inert).toBeFalsy();

    expect(notExcludedElement.inert).toBe(true);
    expect(notExcludedButtonChildOne.inert).toBe(true);
    expect(notExcludedButtonChildTwo.inert).toBe(true);
  });

  it("restores inert properties when unmounted", () => {
    const { unmount } = renderHook(() =>
      useInertBackground({
        shouldBeInert: true,
        excludeElementWithId: "exclude-me",
      }),
    );

    unmount();

    expect(main.inert).toBeFalsy();
    expect(excludedElement.inert).toBeFalsy();
    expect(excludedBtnChild.inert).toBeFalsy();

    expect(notExcludedElement.inert).toBeFalsy();
    expect(notExcludedButtonChildOne.inert).toBeFalsy();
    expect(notExcludedButtonChildTwo.inert).toBeFalsy();
  });

  it("does not make background elements inert when shouldBeInert is false", () => {
    renderHook(() => {
      useInertBackground({
        shouldBeInert: false,
        excludeElementWithId: "exclude-me",
      });
    });

    expect(notExcludedElement.inert).toBeFalsy();
    expect(notExcludedButtonChildOne.inert).toBeFalsy();
    expect(notExcludedButtonChildTwo.inert).toBeFalsy();
  });

  it("restores previously inert elements when unmounted", () => {
    notExcludedElement.inert = true;

    const { unmount } = renderHook(() =>
      useInertBackground({
        shouldBeInert: true,
        excludeElementWithId: "exclude-me",
      }),
    );

    unmount();

    expect(notExcludedElement.inert).toBe(true);
    expect(notExcludedButtonChildOne.inert).toBeFalsy();
  });

  it("restores inert properties when shouldBeInert changes to false", () => {
    const { rerender } = renderHook(
      ({ shouldBeInert }) =>
        useInertBackground({
          shouldBeInert,
          excludeElementWithId: "exclude-me",
        }),
      { initialProps: { shouldBeInert: true } },
    );

    expect(notExcludedElement.inert).toBe(true);

    rerender({ shouldBeInert: false });

    expect(notExcludedElement.inert).toBeFalsy();
  });

  it("does nothing when the excluded element does not exist", () => {
    renderHook(() =>
      useInertBackground({
        shouldBeInert: true,
        excludeElementWithId: "nonexistent",
      }),
    );

    expect(main.inert).toBeFalsy();
    expect(excludedElement.inert).toBeFalsy();
    expect(notExcludedElement.inert).toBeFalsy();
  });
});
