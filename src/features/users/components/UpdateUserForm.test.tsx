import { GET_ME_QUERY_KEY } from "@/features/auth/hooks/use-get-me";
import { UpdateUserForm } from "@/features/users/components/UpdateUserForm";
import type { User } from "@/features/users/model/user.types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
  currentUser: null as unknown,
  isLoadingUser: false,
  isUpdatingUser: false,
  isUploadingAvatar: false,
  updateMe: vi.fn(),
  uploadMyAvatar: vi.fn(),
  showToast: vi.fn(),
}));

vi.mock("@/features/auth/hooks/use-get-me", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/auth/hooks/use-get-me")>();

  return {
    ...actual,
    useGetMe: () => ({
      data: mocks.currentUser as User | undefined,
      isLoading: mocks.isLoadingUser,
    }),
  };
});

vi.mock("@/features/users/hooks/use-update-me", () => ({
  useUpdateMe: () => ({
    mutateAsync: mocks.updateMe,
    isPending: mocks.isUpdatingUser,
  }),
}));

vi.mock("@/features/users/hooks/use-upload-my-avatar", () => ({
  useUploadMyAvatar: () => ({
    mutateAsync: mocks.uploadMyAvatar,
    isPending: mocks.isUploadingAvatar,
  }),
}));

vi.mock("@/features/toast/lib/toast", () => ({
  showToast: mocks.showToast,
}));

vi.mock("@/shared/components/Avatar", () => ({
  Avatar: ({ src }: { src: string | null }) => (
    <img src={src ?? undefined} alt="User avatar" />
  ),
}));

const initialUser = {
  id: "user-1",
  email: "jane@example.com",
  name: "Jane Appleseed",
  avatarUrl: "https://example.com/avatar.png",
} as User;

const createObjectURLMock = vi.fn(() => "blob:avatar-preview");

let originalCreateObjectURLDescriptor: PropertyDescriptor | undefined;

beforeAll(() => {
  originalCreateObjectURLDescriptor = Object.getOwnPropertyDescriptor(
    URL,
    "createObjectURL",
  );

  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    writable: true,
    value: createObjectURLMock,
  });
});

afterAll(() => {
  if (originalCreateObjectURLDescriptor) {
    Object.defineProperty(
      URL,
      "createObjectURL",
      originalCreateObjectURLDescriptor,
    );
  } else {
    Reflect.deleteProperty(URL, "createObjectURL");
  }
});

function renderForm(user = initialUser) {
  mocks.currentUser = user;

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  queryClient.setQueryData<User>([GET_ME_QUERY_KEY], user);

  const onUpdatedUser = vi.fn();

  const onClose = vi.fn();

  const { container } = render(
    <QueryClientProvider client={queryClient}>
      <UpdateUserForm onUpdatedUser={onUpdatedUser} onClose={onClose} />
    </QueryClientProvider>,
  );

  return { container, queryClient, onUpdatedUser, onClose };
}

function getSubmitButton(container: HTMLElement) {
  const button = container.querySelector<HTMLButtonElement>(
    'form button[type="submit"]',
  );

  if (!button) {
    throw new Error("Submit button was not found");
  }

  return button;
}

function getFileInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) {
    throw new Error("File input was not found");
  }

  return input;
}

async function selectAvatar(
  user: ReturnType<typeof userEvent.setup>,
  container: HTMLElement,
) {
  const file = new File(["avatar content"], "avatar.png", {
    type: "image/png",
  });

  await user.upload(getFileInput(container), file);

  return file;
}

describe("UpdateUserForm", () => {
  beforeEach(() => {
    mocks.currentUser = null;

    mocks.isLoadingUser = false;
    mocks.isUpdatingUser = false;
    mocks.isUploadingAvatar = false;

    mocks.updateMe.mockReset();
    mocks.updateMe.mockResolvedValue({ name: "Updated Name" });

    mocks.uploadMyAvatar.mockReset();
    mocks.uploadMyAvatar.mockResolvedValue({
      avatarUrl: "https://example.com/new-avatar.png",
    });

    mocks.showToast.mockReset();

    createObjectURLMock.mockClear();
  });

  describe("initial rendering", () => {
    it("renders the name input and file picker", () => {
      const { container } = renderForm();

      expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();

      expect(getFileInput(container)).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: "Upload" }),
      ).toBeInTheDocument();
    });

    it("populates the name with the current user's name", async () => {
      renderForm();

      expect(await screen.findByRole("textbox", { name: "Name" })).toHaveValue(
        "Jane Appleseed",
      );
    });

    it("renders the existing avatar", () => {
      renderForm();

      expect(screen.getByRole("img", { name: "User avatar" })).toHaveAttribute(
        "src",
        "https://example.com/avatar.png",
      );
    });
  });

  describe("validation", () => {
    it("prevents submission when the name is empty", async () => {
      const user = userEvent.setup();

      const { container, onUpdatedUser } = renderForm();

      const nameInput = screen.getByRole("textbox", { name: "Name" });

      await user.clear(nameInput);
      await user.click(getSubmitButton(container));

      expect(await screen.findByText("Name is required")).toBeInTheDocument();

      expect(mocks.updateMe).not.toHaveBeenCalled();
      expect(mocks.uploadMyAvatar).not.toHaveBeenCalled();
      expect(onUpdatedUser).not.toHaveBeenCalled();
    });

    it("rejects names exceeding 255 characters", async () => {
      const user = userEvent.setup();

      const { container } = renderForm();

      const nameInput = screen.getByRole("textbox", { name: "Name" });

      await user.clear(nameInput);
      await user.type(nameInput, "a".repeat(256));

      await user.click(getSubmitButton(container));

      expect(
        await screen.findByText("255 characters maximum"),
      ).toBeInTheDocument();

      expect(mocks.updateMe).not.toHaveBeenCalled();
    });
  });

  describe("name update", () => {
    it("updates the name and updates the query cache", async () => {
      const user = userEvent.setup();

      const { container, queryClient, onUpdatedUser } = renderForm();

      const nameInput = screen.getByRole("textbox", { name: "Name" });

      await user.clear(nameInput);
      await user.type(nameInput, "Updated Name");

      await user.click(getSubmitButton(container));

      await waitFor(() => {
        expect(mocks.updateMe).toHaveBeenCalledTimes(1);
        expect(onUpdatedUser).toHaveBeenCalledWith(true, true);
      });

      expect(mocks.updateMe).toHaveBeenCalledWith({
        updateUserInput: { name: "Updated Name" },
      });

      expect(mocks.uploadMyAvatar).not.toHaveBeenCalled();

      expect(mocks.showToast).toHaveBeenCalledExactlyOnceWith(
        "success",
        "Name updated successfully!",
      );

      expect(queryClient.getQueryData<User>([GET_ME_QUERY_KEY])).toMatchObject({
        name: "Updated Name",
        avatarUrl: initialUser.avatarUrl,
      });
    });
  });

  describe("avatar upload", () => {
    it("uploads the selected avatar and updates the query cache", async () => {
      const user = userEvent.setup();

      const { container, queryClient, onUpdatedUser } = renderForm();

      const file = await selectAvatar(user, container);

      await user.click(getSubmitButton(container));

      await waitFor(() => {
        expect(mocks.uploadMyAvatar).toHaveBeenCalledTimes(1);
        expect(onUpdatedUser).toHaveBeenCalledWith(true, true);
      });

      expect(mocks.uploadMyAvatar).toHaveBeenCalledWith({ file });

      expect(mocks.updateMe).toHaveBeenCalledWith({
        updateUserInput: { name: "Jane Appleseed" },
      });

      expect(mocks.showToast).toHaveBeenCalledWith(
        "success",
        "Name updated successfully!",
      );

      expect(mocks.showToast).toHaveBeenCalledWith(
        "success",
        "Avatar updated successfully!",
      );

      expect(queryClient.getQueryData<User>([GET_ME_QUERY_KEY])).toMatchObject({
        name: "Updated Name",
        avatarUrl: "https://example.com/new-avatar.png",
      });
    });

    it("displays a preview of the selected avatar", async () => {
      const user = userEvent.setup();

      const { container } = renderForm();

      const file = await selectAvatar(user, container);

      expect(createObjectURLMock).toHaveBeenCalledWith(file);

      expect(screen.getByRole("img", { name: "User avatar" })).toHaveAttribute(
        "src",
        "blob:avatar-preview",
      );
    });
  });

  describe("partial success", () => {
    it("preserves the updated name when avatar upload fails", async () => {
      const user = userEvent.setup();

      mocks.uploadMyAvatar.mockRejectedValueOnce(
        new Error("Avatar upload failed"),
      );

      const { container, queryClient, onUpdatedUser } = renderForm();

      const file = await selectAvatar(user, container);

      const nameInput = screen.getByRole("textbox", { name: "Name" });

      await user.clear(nameInput);
      await user.type(nameInput, "Updated Name");

      await user.click(getSubmitButton(container));

      await waitFor(() => {
        expect(onUpdatedUser).toHaveBeenCalledWith(true, true);
      });

      expect(mocks.updateMe).toHaveBeenCalledWith({
        updateUserInput: { name: "Updated Name" },
      });

      expect(mocks.uploadMyAvatar).toHaveBeenCalledWith({ file });

      expect(mocks.showToast).toHaveBeenCalledTimes(2);

      expect(mocks.showToast).toHaveBeenCalledWith(
        "success",
        "Name updated successfully!",
      );

      expect(mocks.showToast).toHaveBeenCalledWith(
        "error",
        "Avatar couldn't be updated",
      );

      expect(queryClient.getQueryData<User>([GET_ME_QUERY_KEY])).toMatchObject({
        name: "Updated Name",
        avatarUrl: initialUser.avatarUrl,
      });
    });

    it("preserves the existing name when name update fails", async () => {
      const user = userEvent.setup();

      mocks.updateMe.mockRejectedValueOnce(new Error("Name update failed"));

      const { container, queryClient, onUpdatedUser } = renderForm();

      const file = await selectAvatar(user, container);

      const nameInput = screen.getByRole("textbox", { name: "Name" });

      await user.clear(nameInput);
      await user.type(nameInput, "Updated Name");

      await user.click(getSubmitButton(container));

      await waitFor(() => {
        expect(onUpdatedUser).toHaveBeenCalledWith(true, true);
      });

      expect(mocks.updateMe).toHaveBeenCalledWith({
        updateUserInput: { name: "Updated Name" },
      });

      expect(mocks.uploadMyAvatar).toHaveBeenCalledWith({ file });

      expect(mocks.showToast).toHaveBeenCalledTimes(2);

      expect(mocks.showToast).toHaveBeenCalledWith(
        "error",
        "Name couldn't be updated",
      );

      expect(mocks.showToast).toHaveBeenCalledWith(
        "success",
        "Avatar updated successfully!",
      );

      expect(queryClient.getQueryData<User>([GET_ME_QUERY_KEY])).toMatchObject({
        name: initialUser.name,
        avatarUrl: "https://example.com/new-avatar.png",
      });
    });

    it("preserves existing user data and does not call onUpdatedUser when both operations fail", async () => {
      const user = userEvent.setup();

      mocks.updateMe.mockRejectedValueOnce(new Error("Name update failed"));

      mocks.uploadMyAvatar.mockRejectedValueOnce(
        new Error("Avatar upload failed"),
      );

      const { container, queryClient, onUpdatedUser } = renderForm();

      await selectAvatar(user, container);

      await user.click(getSubmitButton(container));

      await waitFor(() => {
        expect(mocks.showToast).toHaveBeenCalledTimes(2);
      });

      expect(mocks.showToast).toHaveBeenCalledWith(
        "error",
        "Name couldn't be updated",
      );

      expect(mocks.showToast).toHaveBeenCalledWith(
        "error",
        "Avatar couldn't be updated",
      );

      expect(onUpdatedUser).not.toHaveBeenCalled();

      expect(queryClient.getQueryData<User>([GET_ME_QUERY_KEY])).toMatchObject({
        name: initialUser.name,
        avatarUrl: initialUser.avatarUrl,
      });
    });

    it("does not call onUpdateUser when the only requested operation fails", async () => {
      const user = userEvent.setup();

      mocks.updateMe.mockRejectedValueOnce(new Error("Name update failed"));

      const { container, queryClient, onUpdatedUser } = renderForm();

      const nameInput = screen.getByRole("textbox", { name: "Name" });

      await user.clear(nameInput);
      await user.type(nameInput, "Updated Name");

      await user.click(getSubmitButton(container));

      await waitFor(() => {
        expect(mocks.showToast).toHaveBeenCalledWith(
          "error",
          "Name couldn't be updated",
        );
      });

      expect(mocks.uploadMyAvatar).not.toHaveBeenCalled();
      expect(mocks.showToast).toHaveBeenCalledTimes(1);

      expect(onUpdatedUser).not.toHaveBeenCalled();

      expect(queryClient.getQueryData<User>([GET_ME_QUERY_KEY])).toMatchObject({
        name: initialUser.name,
        avatarUrl: initialUser.avatarUrl,
      });
    });
  });

  describe("loading state", () => {
    it.each(["isLoadingUser", "isUpdatingUser", "isUploadingAvatar"] as const)(
      "disables submission when %s is true",
      (loadingState) => {
        mocks[loadingState] = true;

        const { container } = renderForm();

        expect(getSubmitButton(container)).toBeDisabled();
      },
    );
  });
});
