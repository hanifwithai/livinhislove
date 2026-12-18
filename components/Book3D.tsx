import type { CSSProperties } from "react";
import { imageUrl } from "@/lib/storage";

type Props = {
  title: string;
  author: string;
  color: string;
  cover?: string;
  size?: "sm" | "lg";
};

/** Buku 3D murni CSS: sampul, punggung, dan halaman. Ringan dan tanpa JavaScript. */
export default function Book3D({ title, author, color, cover, size = "sm" }: Props) {
  const coverStyle: CSSProperties | undefined = cover
    ? {
        backgroundImage: `url(${imageUrl(cover)})`,
        // Tampilkan sampul utuh (tak terpotong), di tengah, atas warna buku.
        backgroundSize: "contain",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundColor: color,
        padding: 0,
      }
    : undefined;

  return (
    <div className={`book-scene ${size}`}>
      <div className="book" style={{ "--c": color } as CSSProperties}>
        <div className="face back" />
        <div className="face pages" />
        <div className="face spine">
          <span>{title}</span>
        </div>
        <div className="face cover" style={coverStyle}>
          {!cover && (
            <>
              <span className="ct">{title}</span>
              <span className="ca">{author}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
