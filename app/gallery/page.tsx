import { redirect } from "next/navigation";

/**
 * Route lama /gallery dialihkan ke /running-journey agar tautan & bookmark lama tetap berfungsi.
 */
export default function GalleryRedirect() {
  redirect("/running-journey");
}
