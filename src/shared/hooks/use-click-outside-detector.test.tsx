import { useClickOutsideDetector } from "@/shared/hooks/use-click-outside-detector";
import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";

describe("useClickOutsideDetector", () => {
  it("calls callback when pointer goes down outside the referenced element", () => {
    const onClickOutside = vi.fn();

    render(<TestComponent onClickOutside={onClickOutside} includeRef />);

    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));

    expect(onClickOutside).toHaveBeenCalledTimes(1);
  });

  it("does not call callback when clicking inside the referenced element", () => {
    const onClickOutside = vi.fn();

    render(<TestComponent onClickOutside={onClickOutside} includeRef />);

    fireEvent.pointerDown(screen.getByRole("button", { name: "Inside" }));

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it("does not call callback when clicking outside the referenced element but referenced element is null ", () => {
    const onClickOutside = vi.fn();

    render(
      <TestComponent onClickOutside={onClickOutside} includeRef={false} />,
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it("removes the event listener when unmounted", () => {
    const onClickOutside = vi.fn();

    const removeEventListenerSpy = vi.spyOn(document, "removeEventListener");

    const { unmount } = render(
      <TestComponent onClickOutside={onClickOutside} includeRef />,
    );

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      "pointerdown",
      expect.any(Function),
    );

    removeEventListenerSpy.mockRestore();
  });
});

function TestComponent({
  onClickOutside,
  includeRef,
}: {
  onClickOutside: () => void;
  includeRef: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useClickOutsideDetector({ ref, onClickOutside });

  return (
    <>
      <div ref={includeRef ? ref : undefined}>
        <button>Inside</button>
      </div>

      <button>Outside</button>
    </>
  );
}
