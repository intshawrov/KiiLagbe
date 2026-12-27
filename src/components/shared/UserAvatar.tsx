"use client";
import { useState } from "react";

/**
 * Profile image with initials fallback. Falls back to initials not only when
 * there is no image, but also when the image URL fails to load (e.g. a stale
 * stored URL whose file/host is gone) instead of showing a broken-image icon.
 */
export default function UserAvatar({
  image, name, className = "size-8", textClassName = "text-sm",
}: { image?: string | null; name?: string | null; className?: string; textClassName?: string }) {
  // Remember WHICH url failed, so a different image still gets a chance to load.
  const [failedFor, setFailedFor] = useState<string | null>(null);

  if (image && failedFor !== image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt="" className={`${className} shrink-0 rounded-full object-cover`} onError={() => setFailedFor(image)} />
    );
  }
  return (
    <span className={`grid ${className} shrink-0 place-items-center rounded-full bg-primary font-bold text-white ${textClassName}`}>
      {(name || "?")[0].toUpperCase()}
    </span>
  );
}
