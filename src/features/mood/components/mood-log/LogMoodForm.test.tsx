import { LogMoodForm } from "@/features/mood/components/mood-log/LogMoodForm";
import type { MoodEntry } from "@/features/mood/model/mood.types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  showToast: vi.fn(),
  isPending: false,
}));

vi.mock("@/features/mood/hooks/use-log-mood-entry", () => ({
  useLogMoodEntry: () => ({
    mutateAsync: mocks.mutateAsync,
    isPending: mocks.isPending,
  }),
}));

vi.mock("@/features/toast/lib/toast", () => ({
  showToast: mocks.showToast,
}));

function renderForm(initialValues?: Partial<MoodEntry>) {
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

  const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");

  const onClose = vi.fn();

  const { container } = render(
    <QueryClientProvider client={queryClient}>
      <LogMoodForm initialValues={initialValues} onClose={onClose} />
    </QueryClientProvider>,
  );

  return { container, queryClient, invalidateQueries, onClose };
}

function getSubmitButton(container: HTMLElement) {
  const button = container.querySelector<HTMLButtonElement>(
    `button[type="submit"]`,
  );

  if (!button) {
    throw new Error("Submit button was not found");
  }

  return button;
}

type User = ReturnType<typeof userEvent.setup>;

async function goToFeelingsStep(user: User) {
  await user.click(screen.getByRole("radio", { name: /^Happy/ }));

  await user.click(screen.getByRole("button", { name: "Continue" }));
}

async function goToJournalStep(user: User) {
  await goToFeelingsStep(user);

  await user.click(screen.getByRole("checkbox", { name: /^Calm/ }));

  await user.click(screen.getByRole("button", { name: "Continue" }));
}

async function goToSleepStep(user: User) {
  await goToJournalStep(user);

  await user.type(
    screen.getByPlaceholderText("Today, I felt..."),
    "Had a wonderful day!",
  );

  await user.click(screen.getByRole("button", { name: "Continue" }));
}

async function completeForm(user: User, container: HTMLElement) {
  await goToSleepStep(user);

  await user.click(screen.getByRole("radio", { name: "7-8 hours" }));

  await user.click(getSubmitButton(container));
}

describe("LogMoodForm", () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset();
    mocks.mutateAsync.mockResolvedValue(undefined);
    mocks.showToast.mockReset();
    mocks.isPending = false;
  });

  describe("initial rendering", () => {
    it("renders the first step initially", () => {
      renderForm();

      expect(
        screen.getByRole("heading", {
          name: "Log your mood",
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "How was your mood today?",
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: "Continue",
        }),
      ).toBeInTheDocument();

      expect(
        screen.queryByRole("button", {
          name: "Submit",
        }),
      ).not.toBeInTheDocument();
    });

    it("calls onClose when the close button is clicked", async () => {
      const user = userEvent.setup();

      const { onClose } = renderForm();

      await user.click(
        screen.getByRole("button", {
          name: "Close icon",
        }),
      );

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("navigation and validation", () => {
    it("does not advance without selecting a mood", async () => {
      const user = userEvent.setup();

      renderForm();

      await user.click(
        screen.getByRole("button", {
          name: "Continue",
        }),
      );

      expect(
        screen.getByText("Please select a mood before continuing."),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "How was your mood today?",
        }),
      ).toBeInTheDocument();
    });

    it("advances to the feelings step after selecting a mood", async () => {
      const user = userEvent.setup();

      renderForm();

      await goToFeelingsStep(user);

      expect(
        screen.getByRole("heading", {
          name: "How did you feel?",
        }),
      ).toBeInTheDocument();
    });

    it("does not advance without selecting feelings", async () => {
      const user = userEvent.setup();

      renderForm();

      await goToFeelingsStep(user);

      await user.click(
        screen.getByRole("button", {
          name: "Continue",
        }),
      );

      expect(
        screen.getByText("Please select atleast a tag before continuing."),
      ).toBeInTheDocument();
    });

    it("does not allow selecting more than tree feelings", async () => {
      const user = userEvent.setup();

      renderForm();

      await goToFeelingsStep(user);

      await user.click(screen.getByRole("checkbox", { name: "Joyful" }));
      await user.click(screen.getByRole("checkbox", { name: "Down" }));
      await user.click(screen.getByRole("checkbox", { name: "Anxious" }));
      await user.click(screen.getByRole("checkbox", { name: /^Calm/ }));

      await user.click(screen.getByRole("button", { name: "Continue" }));

      expect(
        screen.getByText("You can only select a maximum of 3 tags."),
      ).toBeInTheDocument();
    });

    it("does not advance without a journal entry", async () => {
      const user = userEvent.setup();

      renderForm();

      await goToJournalStep(user);

      await user.click(screen.getByRole("button", { name: "Continue" }));

      expect(
        screen.getByText(
          "Please write a few words about your day before continuing.",
        ),
      ).toBeInTheDocument();
    });

    it("does not submit without selecting sleep hours", async () => {
      const user = userEvent.setup();

      renderForm();

      await goToSleepStep(user);

      await user.click(screen.getByRole("button", { name: "Submit" }));

      expect(
        screen.getByText(
          "Please select how many hours did you sleep before continuing.",
        ),
      ).toBeInTheDocument();

      expect(mocks.mutateAsync).not.toHaveBeenCalled();
    });
  });

  describe("initial values", () => {
    it("populates all form fields with initial values", async () => {
      const user = userEvent.setup();

      renderForm({
        day: "2026-01-15",
        mood: "happy",
        feelings: ["calm"],
        journalEntry: "An existing journal entry.",
        sleepHours: "7-8_hours",
      });

      expect(screen.getByRole("radio", { name: /^Happy/ })).toBeChecked();

      await user.click(
        screen.getByRole("button", {
          name: "Continue",
        }),
      );

      expect(
        screen.getByRole("checkbox", {
          name: /^Calm/,
        }),
      ).toBeChecked();

      await user.click(screen.getByRole("button", { name: "Continue" }));

      expect(screen.getByPlaceholderText("Today, I felt...")).toHaveValue(
        "An existing journal entry.",
      );

      await user.click(screen.getByRole("button", { name: "Continue" }));

      expect(screen.getByRole("radio", { name: "7-8 hours" })).toBeChecked();
    });
  });

  describe("submission", () => {
    it("submits the correct data and executes success side effects", async () => {
      const user = userEvent.setup();

      const { container, invalidateQueries, onClose } = renderForm({
        day: "2026-01-15",
      });

      await completeForm(user, container);

      await waitFor(() => {
        expect(mocks.mutateAsync).toHaveBeenCalledTimes(1);

        expect(mocks.mutateAsync).toHaveBeenCalledWith({
          day: "2026-01-15",
          logMoodInput: {
            mood: "happy",
            feelings: ["calm"],
            journalEntry: "Had a wonderful day!",
            sleepHours: "7-8_hours",
          },
        });

        expect(onClose).toHaveBeenCalledTimes(1);
      });

      expect(mocks.showToast).toHaveBeenCalledWith("success", "Mood logged!");

      expect(invalidateQueries).toHaveBeenCalledWith({
        queryKey: ["mood-entries", "2026-01-15"],
      });
    });

    it("shows an error toast and preserves the form when submission fails", async () => {
      const user = userEvent.setup();

      mocks.mutateAsync.mockRejectedValueOnce(new Error("Request failed"));

      const { container, invalidateQueries, onClose } = renderForm({
        day: "2026-01-15",
      });

      await completeForm(user, container);

      await waitFor(() => {
        expect(mocks.showToast).toHaveBeenCalledWith(
          "error",
          expect.any(String),
        );
      });

      expect(mocks.showToast).not.toHaveBeenCalledWith(
        "success",
        "Mood logged!",
      );

      expect(onClose).not.toHaveBeenCalled();

      expect(invalidateQueries).not.toHaveBeenCalled();

      expect(mocks.mutateAsync).toHaveBeenCalledTimes(1);

      expect(
        screen.getByRole("heading", {
          name: /how many hours did you sleep/i,
        }),
      ).toBeInTheDocument();

      expect(screen.getByRole("radio", { name: "7-8 hours" })).toBeChecked();
    });
  });

  describe("loading state", () => {
    it("disables the submit button while the mutation is pending", async () => {
      const user = userEvent.setup();

      mocks.isPending = true;

      const { container } = renderForm();

      await goToSleepStep(user);

      const submitButton = getSubmitButton(container);

      expect(submitButton).toBeDisabled();
    });
  });
});
