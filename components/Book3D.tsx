import type { CSSProperties } from "react";
import { imageUrl } from "@/lib/storage";

type Props = {
  title: string;
  author: string;
  color: string;
  cover?: string;
  coverFront?: string;
  coverSpine?: string;
  coverBack?: string;
  size?: "sm" | "lg" | "xl";
};

const isColor = (c: string) => /^#[0-9a-fA-F]{3,8}$/.test(c || "");

/** Buku 3D murni CSS: sampul depan, punggung, dan belakang. Dengan otomatis berputar 360 derajat jika ketiga sampul tersedia. */
export default function Book3D({ title, author, color, cover, coverFront, coverSpine, coverBack, size = "sm" }: Props) {
  const hasFullCover = Boolean(coverFront && coverSpine && coverBack);
  const safeColor = isColor(color) ? color : "#8a5a44";

  const faceBase = (url?: string): CSSProperties =>
    url
      ? {
          backgroundImage: `url(${imageUrl(url)})`,
          backgroundSize: "contain",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundColor: safeColor,
        }
      : { backgroundColor: safeColor };

  const bookStyle: CSSProperties = { "--c": safeColor } as CSSProperties;

  return (
    <div className={`book-scene ${size} ${hasFullCover ? "volume rotating" : ""}`}>
      <div className="book" style={bookStyle}>
        <div className="face back" style={faceBase(coverBack)} />
        <div className="face pages" />
        <div className="face spine" style={faceBase(coverSpine)}>
          <span>{title}</span>
        </div>
        <div className="face cover" style={faceBase(coverFront ?? cover)}>
          {!coverFront && !cover && (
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
