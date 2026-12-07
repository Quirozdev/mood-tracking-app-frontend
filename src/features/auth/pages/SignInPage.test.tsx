import { queryClient } from "@/api/query-client";
import { useSignIn } from "@/features/auth/hooks/use-sign-in";
import { ACCESS_TOKEN_KEY } from "@/features/auth/model/auth.types";
import { SignInPage } from "@/features/auth/pages/SignInPage";
import { showToast } from "@/features/toast/lib/toast";
import { setItem } from "@/shared/lib/local-storage";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/auth/hooks/use-sign-in", () => ({
  useSignIn: vi.fn(),
}));

vi.mock("@/shared/lib/local-storage", () => ({
  setItem: vi.fn(),
}));

vi.mock("@/features/toast/lib/toast", () => ({
  showToast: vi.fn(),
}));

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();

  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

const mockedUseSignIn = vi.mocked(useSignIn);
const mockedSetItem = vi.mocked(setItem);
const mockedShowToast = vi.mocked(showToast);
const mockedUseNavigate = vi.mocked(useNavigate);

const mockSignIn = vi.fn();
const mockNavigate = vi.fn();

function renderSignInPage() {
  return render(
    <MemoryRouter initialEntries={["/auth/login"]}>
      <Routes>
        <Route path="/auth/login" element={<SignInPage />}></Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("SignInPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockSignIn.mockResolvedValue({
      accessToken: "test-access-token",
    });

    mockedUseSignIn.mockReturnValue({
      mutateAsync: mockSignIn,
      isPending: false,
    } as unknown as ReturnType<typeof useSignIn>);

    mockedUseNavigate.mockReturnValue(mockNavigate);
  });

  it("renders the sign-in form", () => {
    renderSignInPage();

    expect(
      screen.getByRole("textbox", { name: "Email address" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Password")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
  });

  it("does not submit when the form is invalid", async () => {
    const user = userEvent.setup();

    renderSignInPage();

    await user.click(screen.getByRole("button", { name: "Log In" }));

    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it("submits the credentials and handles successful authentication", async () => {
    const user = userEvent.setup();

    renderSignInPage();

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "test@example.com",
    );

    await user.type(screen.getByLabelText("Password"), "Password123!");

    const clearQueryClientSpy = vi.spyOn(queryClient, "clear");

    await user.click(screen.getByRole("button", { name: "Log In" }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "Password123!",
      });
    });

    expect(clearQueryClientSpy).toHaveBeenCalledOnce();

    expect(mockedSetItem).toHaveBeenCalledWith(
      ACCESS_TOKEN_KEY,
      "test-access-token",
    );

    expect(mockedShowToast).toHaveBeenCalledWith(
      "success",
      "Logged in successfully",
    );

    expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });

    clearQueryClientSpy.mockRestore();
  });

  it("shows the loading state while signing in", () => {
    mockedUseSignIn.mockReturnValue({
      mutateAsync: mockSignIn,
      isPending: true,
    } as unknown as ReturnType<typeof useSignIn>);

    renderSignInPage();

    expect(screen.getByRole("button", { name: "Log In" })).toBeDisabled();
  });
});
