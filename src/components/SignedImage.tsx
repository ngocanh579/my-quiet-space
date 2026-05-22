import { useEffect, useState } from "react";
import { signedUrl } from "@/lib/posts";

export function SignedImage({
  path,
  alt,
  className,
}: {
  path: string;
  alt?: string;
  className?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    signedUrl(path).then((u) => { if (!cancelled) setUrl(u); }).catch(() => {});
    return () => { cancelled = true; };
  }, [path]);

  return (
    <div className={`relative overflow-hidden bg-muted ${className ?? ""}`}>
      {url ? (
        <img
          src={url}
          alt={alt ?? ""}
          loading="lazy"
          className="h-full w-full object-cover fade-in"
        />
      ) : (
        <div className="absolute inset-0 animate-pulse bg-muted" />
      )}
    </div>
  );
}
