import { Overlay, type OverlayProps } from "@/shared/components/Overlay";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ROOT_CLASSES = [
  "overflow-y-hidden",
  "scrollbar-gutter-stable",
  "bg-neutral-900/70",
];

function OverlayTestHarness({ isVisible, onVisibilityChange }: OverlayProps) {
  return (
    <>
      <main data-testid="background">
        <button>Background action</button>
      </main>

      <Overlay
        isVisible={isVisible}
        onVisibilityChange={onVisibilityChange}
        className="custom-overlay-panel"
      >
        <button>Inside overlay</button>
      </Overlay>
    </>
  );
}

function renderOverlay(isVisible = true) {
  const onVisibilityChange = vi.fn();

  const result = render(
    <OverlayTestHarness
      isVisible={isVisible}
      onVisibilityChange={onVisibilityChange}
    />,
  );

  return { ...result, onVisibilityChange };
}

function getBackdrop(container: HTMLElement) {
  const backdrop = container.querySelector<HTMLElement>(
    '[data-testid="overlay-backdrop"]',
  );

  if (!backdrop) {
    throw new Error("Overlay backdrop was not found");
  }

  return backdrop;
}

describe("Overlay", () => {
  beforeEach(() => {
    document.documentElement.classList.remove(...ROOT_CLASSES);
  });

  describe("rendering", () => {
    it("renders its children when visible", () => {
      renderOverlay();

      expect(
        screen.getByRole("button", { name: "Inside overlay" }),
      ).toBeInTheDocument();
    });

    it("does not render its children when not visible", () => {
      const { container } = renderOverlay(false);

      expect(
        screen.queryByRole("button", { name: "Inside overlay" }),
      ).not.toBeInTheDocument();

      expect(
        container.querySelector('[data-testid="overlay-backdrop"]'),
      ).not.toBeInTheDocument();
    });

    it("applies the provided className to the overlay panel", () => {
      const { container } = renderOverlay();

      const panel = container.querySelector(".custom-overlay-panel");

      expect(panel).toHaveClass("custom-overlay-panel");
    });
  });

  describe("Escape key", () => {
    it("calls onVisibilityChange with false when Escape is pressed", () => {
      const { onVisibilityChange } = renderOverlay();

      fireEvent.keyDown(document, { key: "Escape" });

      expect(onVisibilityChange).toHaveBeenCalledTimes(1);
      expect(onVisibilityChange).toHaveBeenCalledWith(false);
    });

    it("does not call onVisibilityChange when Escape is pressed while hidden", () => {
      const { onVisibilityChange } = renderOverlay(false);

      fireEvent.keyDown(document, { key: "Escape" });

      expect(onVisibilityChange).not.toHaveBeenCalled();
    });

    it("responds to Escape after becoming visible", () => {
      const onVisibilityChange = vi.fn();

      const { rerender } = render(
        <OverlayTestHarness
          isVisible={false}
          onVisibilityChange={onVisibilityChange}
        />,
      );

      rerender(
        <OverlayTestHarness
          isVisible={true}
          onVisibilityChange={onVisibilityChange}
        />,
      );

      fireEvent.keyDown(document, {
        key: "Escape",
      });

      expect(onVisibilityChange).toHaveBeenCalledTimes(1);
      expect(onVisibilityChange).toHaveBeenCalledWith(false);
    });
  });

  describe("outside interaction", () => {
    it("closes when clicking outside the overlay", () => {
      const { container, onVisibilityChange } = renderOverlay();

      const backdrop = getBackdrop(container);

      fireEvent.pointerDown(backdrop, { button: 0 });

      expect(onVisibilityChange).toHaveBeenCalledTimes(1);
      expect(onVisibilityChange).toHaveBeenCalledWith(false);
    });

    it("does not close when right-clicking outside the overlay", () => {
      const { container, onVisibilityChange } = renderOverlay();

      const backdrop = getBackdrop(container);

      fireEvent.keyDown(backdrop, { button: 2 });

      expect(onVisibilityChange).not.toHaveBeenCalled();
    });

    it("does not close when clicking inside the overlay", async () => {
      const user = userEvent.setup();

      const { onVisibilityChange } = renderOverlay();

      await user.click(screen.getByRole("button", { name: "Inside overlay" }));

      expect(onVisibilityChange).not.toHaveBeenCalled();
    });

    it("closes when clicking the empty area of the overlay container", () => {
      const { container, onVisibilityChange } = renderOverlay();

      const panel = container.querySelector<HTMLElement>(
        ".custom-overlay-panel",
      );

      if (!panel) {
        throw new Error("Overlay panel was not found");
      }

      fireEvent.click(panel);

      expect(onVisibilityChange).toHaveBeenCalledTimes(1);
      expect(onVisibilityChange).toHaveBeenCalledWith(false);
    });
  });

  describe("background and scrolling", () => {
    it("disables background interaction and scrolling when visible", () => {
      renderOverlay();

      const background = screen.getByTestId("background");
      const root = document.documentElement;

      expect(background.inert).toBe(true);

      ROOT_CLASSES.forEach((className) => {
        expect(root).toHaveClass(className);
      });
    });

    it("does not disable background interaction or scrolling when hidden", () => {
      renderOverlay(false);

      const background = screen.getByTestId("background");
      const root = document.documentElement;

      expect(background.inert).toBeFalsy();

      ROOT_CLASSES.forEach((className) => {
        expect(root).not.toHaveClass(className);
      });
    });

    it("restores background interaction and scrolling when hidden", () => {
      const onVisibilityChange = vi.fn();

      const { rerender } = render(
        <OverlayTestHarness
          isVisible
          onVisibilityChange={onVisibilityChange}
        />,
      );

      const background = screen.getByTestId("background");
      const root = document.documentElement;

      expect(background.inert).toBe(true);
      expect(root).toHaveClass("overflow-y-hidden");

      rerender(
        <OverlayTestHarness
          isVisible={false}
          onVisibilityChange={onVisibilityChange}
        />,
      );

      expect(background.inert).toBeFalsy();

      ROOT_CLASSES.forEach((className) => {
        expect(root).not.toHaveClass(className);
      });
    });

    it("restores background interaction and scrolling when unmounted", () => {
      const { unmount } = renderOverlay();

      const background = screen.getByTestId("background");
      const root = document.documentElement;

      expect(background.inert).toBe(true);
      expect(root).toHaveClass("overflow-y-hidden");

      unmount();

      expect(background.inert).toBeFalsy();

      ROOT_CLASSES.forEach((className) => {
        expect(root).not.toHaveClass(className);
      });
    });
  });
});
