import RequireOnboarding from "@/app/guards/RequireOnboarding";
import { useGetMe } from "@/features/auth/hooks/use-get-me";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/auth/hooks/use-get-me", () => ({
  useGetMe: vi.fn(),
}));

const mockedUseGetMe = vi.mocked(useGetMe);

function renderRequireOnboarding() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/auth/onboarding" element={<h1>Onboarding page</h1>} />

        <Route element={<RequireOnboarding />}>
          <Route path="/" element={<h1>Home page</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("RequireOnboarding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to onboarding when the user has no name", () => {
    mockedUseGetMe.mockReturnValue({
      data: {
        id: "user-1",
        name: null,
      },
    } as ReturnType<typeof useGetMe>);

    renderRequireOnboarding();

    expect(
      screen.getByRole("heading", {
        name: "Onboarding page",
      }),
    ).toBeInTheDocument();
  });

  it("renders the protected route when the user has a name", () => {
    mockedUseGetMe.mockReturnValue({
      data: {
        id: "user-1",
        name: "Test User",
      },
    } as ReturnType<typeof useGetMe>);

    renderRequireOnboarding();

    expect(
      screen.getByRole("heading", { name: "Home page" }),
    ).toBeInTheDocument();
  });
});
