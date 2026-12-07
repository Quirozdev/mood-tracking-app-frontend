import { FilePicker } from "@/shared/components/FilePicker";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const MAX_FILE_SIZE = 250 * 1024;

function renderFilePicker({
  accept = "image/png,image/jpeg",
  maxFileSize = MAX_FILE_SIZE,
}: {
  accept?: string;
  maxFileSize?: number;
} = {}) {
  const user = userEvent.setup({
    applyAccept: false,
  });

  const onFilesChange = vi.fn<(files: FileList | null) => void>();

  const { container } = render(
    <FilePicker
      accept={accept}
      maxFileSize={maxFileSize}
      onFilesChange={onFilesChange}
    />,
  );

  const input = container.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) {
    throw new Error("File input was not found");
  }

  return {
    container,
    input,
    user,
    onFilesChange,
  };
}

describe("FilePicker", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("rendering", () => {
    it("renders the upload button and file input", () => {
      const { input } = renderFilePicker();

      expect(
        screen.getByRole("button", {
          name: "Upload",
        }),
      ).toBeInTheDocument();

      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute("type", "file");
      expect(input).toHaveAttribute("accept", "image/png,image/jpeg");
    });

    it("opens the file picker when clicking Upload", async () => {
      const { input, user } = renderFilePicker();

      const clickSpy = vi.spyOn(input, "click");

      await user.click(
        screen.getByRole("button", {
          name: "Upload",
        }),
      );

      expect(clickSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe("file selection", () => {
    it("accepts a valid PNG file", async () => {
      const file = new File(["avatar"], "avatar.png", {
        type: "image/png",
      });

      const { input, user, onFilesChange } = renderFilePicker();

      await user.upload(input, file);

      expect(onFilesChange).toHaveBeenCalledTimes(1);

      const receivedFiles = onFilesChange.mock.calls[0]?.[0];

      expect(receivedFiles).not.toBeNull();
      expect(receivedFiles?.[0]).toBe(file);
    });

    it("accepts a valid JPEG file", async () => {
      const file = new File(["avatar"], "avatar.jpg", {
        type: "image/jpeg",
      });

      const { input, user, onFilesChange } = renderFilePicker();

      await user.upload(input, file);

      expect(onFilesChange).toHaveBeenCalledTimes(1);

      const receivedFiles = onFilesChange.mock.calls[0]?.[0];

      expect(receivedFiles?.[0]).toBe(file);
    });

    it("accepts a file when its MIME type matches a wildcard", async () => {
      const file = new File(["avatar"], "avatar.png", {
        type: "image/png",
      });

      const { input, user, onFilesChange } = renderFilePicker({
        accept: "image/*",
      });

      await user.upload(input, file);

      expect(onFilesChange).toHaveBeenCalledTimes(1);

      const receivedFiles = onFilesChange.mock.calls[0]?.[0];

      expect(receivedFiles?.[0]).toBe(file);
    });

    it("accepts comma-separated MIME types containing whitespace", async () => {
      const file = new File(["avatar"], "avatar.jpg", {
        type: "image/jpeg",
      });

      const { input, user, onFilesChange } = renderFilePicker({
        accept: "image/png, image/jpeg",
      });

      await user.upload(input, file);

      expect(onFilesChange).toHaveBeenCalledTimes(1);

      const receivedFiles = onFilesChange.mock.calls[0]?.[0];

      expect(receivedFiles?.[0]).toBe(file);
    });

    it("does nothing when no files are selected", async () => {
      const { input, user, onFilesChange } = renderFilePicker();

      await user.upload(input, []);

      expect(onFilesChange).not.toHaveBeenCalled();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("file type validation", () => {
    it("rejects unsupported file types", async () => {
      const file = new File(["document"], "document.pdf", {
        type: "application/pdf",
      });

      const { input, user, onFilesChange } = renderFilePicker();

      await user.upload(input, file);

      expect(
        screen.getByText("Unsupported file type. Please upload a PNG or JPEG"),
      ).toBeInTheDocument();

      expect(onFilesChange).toHaveBeenCalledExactlyOnceWith(null);
    });

    it("resets the input after an invalid file type", async () => {
      const file = new File(["document"], "document.pdf", {
        type: "application/pdf",
      });

      const { input, user } = renderFilePicker();

      await user.upload(input, file);

      expect(input.value).toBe("");
    });
  });

  describe("file size validation", () => {
    it("accepts files exactly at the maximum size", async () => {
      const file = new File([new Uint8Array(MAX_FILE_SIZE)], "avatar.png", {
        type: "image/png",
      });

      const { input, user, onFilesChange } = renderFilePicker();

      await user.upload(input, file);

      expect(onFilesChange).toHaveBeenCalledTimes(1);

      const receivedFiles = onFilesChange.mock.calls[0]?.[0];

      expect(receivedFiles?.[0]).toBe(file);
    });

    it("rejects files exceeding the maximum size", async () => {
      const file = new File([new Uint8Array(MAX_FILE_SIZE + 1)], "avatar.png", {
        type: "image/png",
      });

      const { input, user, onFilesChange } = renderFilePicker();

      await user.upload(input, file);

      expect(
        screen.getByText("Please upload a file with a max size of 250KB"),
      ).toBeInTheDocument();

      expect(onFilesChange).toHaveBeenCalledExactlyOnceWith(null);
    });

    it("resets the input after an oversized file", async () => {
      const file = new File([new Uint8Array(MAX_FILE_SIZE + 1)], "avatar.png", {
        type: "image/png",
      });

      const { input, user } = renderFilePicker();

      await user.upload(input, file);

      expect(input.value).toBe("");
    });
  });

  describe("error handling", () => {
    it("clears the previous error when a valid file is selected", async () => {
      const { input, user, onFilesChange } = renderFilePicker();

      const invalidFile = new File(["document"], "document.pdf", {
        type: "application/pdf",
      });

      await user.upload(input, invalidFile);

      expect(
        screen.getByText("Unsupported file type. Please upload a PNG or JPEG"),
      ).toBeInTheDocument();

      const validFile = new File(["avatar"], "avatar.png", {
        type: "image/png",
      });

      await user.upload(input, validFile);

      expect(
        screen.queryByText(
          "Unsupported file type. Please upload a PNG or JPEG",
        ),
      ).not.toBeInTheDocument();

      expect(onFilesChange).toHaveBeenLastCalledWith(input.files);
    });
  });
});
