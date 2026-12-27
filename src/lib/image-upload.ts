const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface ImageUploadResponse {
  success?: boolean;
  message?: string;
  data?: { url?: string };
}

/**
 * Client-side guard mirroring the old sign-up checks (image type and <= 5MB).
 * The server re-validates the file before forwarding it to ImgBB.
 */
export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please select a valid image.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Image size must be less than 5MB.";
  }

  return null;
}

/**
 * Uploads an image through the same-origin `/api/uploads/image` proxy. The
 * ImgBB API key stays on the server and is never sent to the browser.
 */
export async function uploadImageFile(file: File): Promise<string> {
  const validationError = validateImageFile(file);

  if (validationError) throw new Error(validationError);

  const formData = new FormData();
  formData.append("image", file);

  let response: Response;

  try {
    response = await fetch("/api/uploads/image", {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("Image upload failed. Please try again.");
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ImageUploadResponse | null;
  const url = payload?.data?.url;

  if (!response.ok || !payload?.success || !url) {
    throw new Error(payload?.message || "Image upload failed. Please try again.");
  }

  return url;
}
