import { OnboardingPage } from "@/features/auth/pages/OnboardingPage";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/users/components/UpdateUserForm", () => ({
  UpdateUserForm: ({
    variant,
    onUpdatedUser,
  }: {
    variant: string;
    onUpdatedUser: (nameHasValue: boolean, avatarHasValue: boolean) => void;
  }) => (
    <div data-testid="update-user-form" data-variant={variant}>
      <button onClick={() => onUpdatedUser(true, false)}>
        Complete onboarding
      </button>

      <button onClick={() => onUpdatedUser(false, false)}>
        Update without name
      </button>
    </div>
  ),
}));

function renderOnboardingPage() {
  return render(
    <MemoryRouter initialEntries={["/auth/onboarding"]}>
      <Routes>
        <Route path="/auth/onboarding" element={<OnboardingPage />} />
        <Route path="/" element={<h1>Home page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("OnboardingPage", () => {
  it("renders UpdateUserForm with the onboarding variant", () => {
    renderOnboardingPage();

    expect(screen.getByTestId("update-user-form")).toHaveAttribute(
      "data-variant",
      "onboarding",
    );
  });

  it("navigates to home when the user has a name", async () => {
    const user = userEvent.setup();

    renderOnboardingPage();

    await user.click(
      screen.getByRole("button", { name: "Complete onboarding" }),
    );

    expect(
      screen.getByRole("heading", { name: "Home page" }),
    ).toBeInTheDocument();
  });

  it("does not navigate when the user has no name", async () => {
    const user = userEvent.setup();

    renderOnboardingPage();

    await user.click(
      screen.getByRole("button", { name: "Update without name" }),
    );

    expect(
      screen.queryByRole("heading", { name: "Home page" }),
    ).not.toBeInTheDocument();
  });
});
