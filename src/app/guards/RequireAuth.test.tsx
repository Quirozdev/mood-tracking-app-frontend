import RequireAuth from "@/app/guards/RequireAuth";
import { useGetMe } from "@/features/auth/hooks/use-get-me";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/auth/hooks/use-get-me", () => ({
  useGetMe: vi.fn(),
}));

vi.mock("@/shared/components/FullScreenLoading", () => ({
  FullScreenLoading: () => <div>Loading...</div>,
}));

const mockedUseGetMe = vi.mocked(useGetMe);

function renderRequireAuth(initialEntry = "/") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/auth/login" element={<h1>Login page</h1>} />

        <Route element={<RequireAuth />}>
          <Route path="/" element={<h1>Home page</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("RequireAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the loading component while fetching the user", () => {
    mockedUseGetMe.mockReturnValue({
      data: undefined,
      isLoading: true,
    } as ReturnType<typeof useGetMe>);

    renderRequireAuth();

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.queryByText("Home page")).not.toBeInTheDocument();
  });

  it("renders the protected route when the user is authenticated", () => {
    mockedUseGetMe.mockReturnValue({
      data: {
        id: "user-1",
        email: "test@email.com",
        name: "Test User",
        avatarUrl: "https://example.com",
        createdAt: new Date("2026-01-10"),
        updatedAt: new Date("2026-01-10"),
      },
      isLoading: false,
    } as ReturnType<typeof useGetMe>);

    renderRequireAuth();

    expect(
      screen.getByRole("heading", { name: "Home page" }),
    ).toBeInTheDocument();
  });
});
