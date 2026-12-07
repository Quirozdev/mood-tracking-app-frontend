import { SignUpPage } from "@/features/auth/pages/SignUpPage";
import { showToast } from "@/features/toast/lib/toast";
import { useCreateUser } from "@/features/users/hooks/use-create-user";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/users/hooks/use-create-user", () => ({
  useCreateUser: vi.fn(),
}));

vi.mock("@/features/toast/lib/toast", () => ({
  showToast: vi.fn(),
}));

const mockedUseCreateUser = vi.mocked(useCreateUser);
const mockedShowToast = vi.mocked(showToast);

const mockCreateUser = vi.fn();

function renderSignUpPage() {
  return render(
    <MemoryRouter initialEntries={["/auth/register"]}>
      <Routes>
        <Route path="/auth/register" element={<SignUpPage />} />
        <Route path="/auth/login" element={<h1>Login page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fillSignUpForm() {
  const user = userEvent.setup();

  await user.type(
    screen.getByRole("textbox", { name: "Email address" }),
    "test@example.com",
  );

  await user.type(screen.getByLabelText("Password"), "Password123!");

  return user;
}

describe("SignUpPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();

    mockCreateUser.mockResolvedValue(undefined);

    mockedUseCreateUser.mockReturnValue({
      mutateAsync: mockCreateUser,
      isPending: false,
    } as unknown as ReturnType<typeof useCreateUser>);
  });

  describe("rendering", () => {
    it("renders the sign-up form", () => {
      renderSignUpPage();

      expect(
        screen.getByRole("textbox", { name: "Email address" }),
      ).toBeInTheDocument();

      expect(screen.getByLabelText("Password")).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: "Sign Up" }),
      ).toBeInTheDocument();
    });
  });

  describe("validation", () => {
    it("does not submit when the form is invalid", async () => {
      const user = userEvent.setup();

      renderSignUpPage();

      await user.click(screen.getByRole("button", { name: "Sign Up" }));

      expect(mockCreateUser).not.toHaveBeenCalled();
    });
  });

  describe("successful registration", () => {
    it("creates the account and redirects to login", async () => {
      renderSignUpPage();

      const user = await fillSignUpForm();

      await user.click(screen.getByRole("button", { name: "Sign Up" }));

      await waitFor(() => {
        expect(mockCreateUser).toHaveBeenCalledWith({
          email: "test@example.com",
          password: "Password123!",
        });
      });

      expect(mockedShowToast).toHaveBeenCalledWith(
        "success",
        "Account created successfully, please log in",
      );

      expect(
        await screen.findByRole("heading", { name: "Login page" }),
      ).toBeInTheDocument();
    });
  });

  describe("error handling", () => {
    it("displays an email error when the email is already taken", async () => {
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      mockCreateUser.mockRejectedValue({ response: { status: 409 } });

      renderSignUpPage();

      const user = await fillSignUpForm();

      await user.click(screen.getByRole("button", { name: "Sign Up" }));

      expect(
        await screen.findByText("Email already taken"),
      ).toBeInTheDocument();

      expect(mockedShowToast).not.toHaveBeenCalled();
    });

    it("displays a generic error toast for other Axios errors", async () => {
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      mockCreateUser.mockRejectedValue({ response: { status: 500 } });

      renderSignUpPage();

      const user = await fillSignUpForm();

      await user.click(screen.getByRole("button", { name: "Sign Up" }));

      await waitFor(() => {
        expect(mockedShowToast).toHaveBeenCalledWith(
          "error",
          "Something went wrong, please try again",
        );
      });
    });

    it("displays a generic error toast for non-Axios errors", async () => {
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      mockCreateUser.mockRejectedValue(new Error("Unexpected error"));

      renderSignUpPage();

      const user = await fillSignUpForm();

      await user.click(screen.getByRole("button", { name: "Sign Up" }));

      await waitFor(() => {
        expect(mockedShowToast).toHaveBeenCalledWith(
          "error",
          "Something went wrong, please try again",
        );
      });
    });
  });

  describe("loading state", () => {
    it("disables the submit button while creating the account", () => {
      mockedUseCreateUser.mockReturnValue({
        mutateAsync: mockCreateUser,
        isPending: true,
      } as unknown as ReturnType<typeof useCreateUser>);

      renderSignUpPage();

      expect(screen.getByRole("button")).toBeDisabled();
    });
  });
});
