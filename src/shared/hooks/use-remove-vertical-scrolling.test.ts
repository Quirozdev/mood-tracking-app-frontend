import { useRemoveVerticalScrolling } from "@/shared/hooks/use-remove-vertical-scrolling";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

const classes = ["overflow-y-hidden", "scrollbar-gutter-stable"];

const additionalClasses = ["bg-neutral-700/50", "text-red-300"];

describe("useRemoveVerticalScrolling", () => {
  beforeEach(() => {
    document.documentElement.classList.remove(...classes, ...additionalClasses);
  });

  it("removes vertical scrolling when shouldRemove is true", () => {
    renderHook(() => useRemoveVerticalScrolling({ shouldRemove: true }));

    expect(document.documentElement).toHaveClass(...classes);
  });

  it("does not remove vertical scrolling when shouldRemove is false", () => {
    renderHook(() => useRemoveVerticalScrolling({ shouldRemove: false }));

    expect(document.documentElement).not.toHaveClass(...classes);
  });

  it("restores vertical scrolling when shouldRemove changes to false", () => {
    const { rerender } = renderHook(
      ({ shouldRemove }) => useRemoveVerticalScrolling({ shouldRemove }),
      { initialProps: { shouldRemove: true } },
    );

    expect(document.documentElement).toHaveClass(...classes);

    rerender({ shouldRemove: false });

    expect(document.documentElement).not.toHaveClass(...classes);
  });

  it("restores vertical scrolling when unmounted", () => {
    const { unmount } = renderHook(() =>
      useRemoveVerticalScrolling({ shouldRemove: true }),
    );

    expect(document.documentElement).toHaveClass(...classes);

    unmount();

    expect(document.documentElement).not.toHaveClass(...classes);
  });

  it("restores the previous vertical scrolling state when unmounted", () => {
    document.documentElement.classList.add(classes[0]);

    const { unmount } = renderHook(() =>
      useRemoveVerticalScrolling({ shouldRemove: true }),
    );

    unmount();

    expect(document.documentElement).toHaveClass(classes[0]);
    expect(document.documentElement).not.toHaveClass(classes[1]);
  });

  it("appends additional classes correctly", () => {
    renderHook(() =>
      useRemoveVerticalScrolling({
        shouldRemove: true,
        extraClassesForRoot: additionalClasses,
      }),
    );

    expect(document.documentElement).toHaveClass(
      ...classes,
      ...additionalClasses,
    );
  });

  it("restores additional classes when unmounted", () => {
    const { unmount } = renderHook(() =>
      useRemoveVerticalScrolling({
        shouldRemove: true,
        extraClassesForRoot: additionalClasses,
      }),
    );

    expect(document.documentElement).toHaveClass(...additionalClasses);

    unmount();

    additionalClasses.forEach((className) => {
      expect(document.documentElement).not.toHaveClass(className);
    });
  });

  it("preserves additional classes that already existed", () => {
    document.documentElement.classList.add(additionalClasses[0]);

    const { unmount } = renderHook(() =>
      useRemoveVerticalScrolling({
        shouldRemove: true,
        extraClassesForRoot: additionalClasses,
      }),
    );

    unmount();

    expect(document.documentElement).toHaveClass(additionalClasses[0]);

    expect(document.documentElement).not.toHaveClass(additionalClasses[1]);
  });

  it("updates additional classes when they change", () => {
    const { rerender } = renderHook(
      ({ extraClassesForRoot }) =>
        useRemoveVerticalScrolling({ shouldRemove: true, extraClassesForRoot }),
      { initialProps: { extraClassesForRoot: [additionalClasses[0]] } },
    );

    expect(document.documentElement).toHaveClass(additionalClasses[0]);

    rerender({ extraClassesForRoot: ["text-neutral-300"] });

    expect(document.documentElement).toHaveClass("text-neutral-300");
  });
});
