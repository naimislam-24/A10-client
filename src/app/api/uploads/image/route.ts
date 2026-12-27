import { NextResponse } from "next/server";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

interface ImgBbResponse {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
    image?: { url?: string };
  };
  error?: { message?: string };
}

/**
 * POST /api/uploads/image
 *
 * Server-side ImgBB proxy so the API key never reaches the browser. Used by
 * sign-up (before a session exists) and Profile Settings (after sign-in).
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Select an image to upload." },
        { status: 400 },
      );
    }

    if (!ALLOWED_IMAGE_TYPES.includes(image.type.toLowerCase())) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid image (JPG, PNG, WEBP, GIF, or AVIF).",
        },
        { status: 400 },
      );
    }

    if (image.size === 0 || image.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { success: false, message: "Image size must be less than 5MB." },
        { status: 400 },
      );
    }

    // Prefer the server-only `IMGBB_API_KEY`; the `NEXT_PUBLIC_` name is kept
    // as a fallback for existing deployments and is read only on the server.
    const apiKey = String(
      process.env.IMGBB_API_KEY || process.env.NEXT_PUBLIC_IMGBB_API_KEY || "",
    ).trim();

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "Image upload service is not configured." },
        { status: 503 },
      );
    }

    const outbound = new FormData();
    outbound.append("image", image, image.name || "avatar");

    const imgbbResponse = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: outbound,
        cache: "no-store",
      },
    );

    const payload = (await imgbbResponse
      .json()
      .catch(() => null)) as ImgBbResponse | null;
    const url =
      payload?.data?.url ||
      payload?.data?.display_url ||
      payload?.data?.image?.url ||
      "";

    if (!imgbbResponse.ok || !payload?.success || !url) {
      console.error(
        "ImgBB upload failed:",
        imgbbResponse.status,
        payload?.error?.message || "No URL returned",
      );

      return NextResponse.json(
        { success: false, message: "Image upload failed. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Image uploaded successfully",
      data: { url },
    });
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      { success: false, message: "Image upload failed. Please try again." },
      { status: 500 },
    );
  }
}
