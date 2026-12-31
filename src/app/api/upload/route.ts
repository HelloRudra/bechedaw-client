import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 3 * 1024 * 1024;

export async function POST(request: Request) {
  // Only logged-in users may upload
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ message: "Please log in first" }, { status: 401 });

  const key = process.env.IMGBB_API_KEY;
  if (!key) return NextResponse.json({ message: "Image upload is not configured" }, { status: 500 });

  const form = await request.formData();
  const file = form.get("image");
  if (!(file instanceof File)) return NextResponse.json({ message: "No image received" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ message: "Only JPG, PNG or WebP images are allowed" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ message: "Image is too large (max 3 MB)" }, { status: 413 });

  const body = new FormData();
  body.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
  const json = await res.json().catch(() => null);

  if (!res.ok || !json?.data?.url) {
    return NextResponse.json({ message: "Image upload failed, please try again" }, { status: 502 });
  }
  return NextResponse.json({ url: json.data.url });
}