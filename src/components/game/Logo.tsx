import { LOGO_BODY } from "./logo";

export function Logo({
  className = "",
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width="256"
      height="256"
      className={`shrink-0 ${className}`}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "The Long Way Up crest"}
      aria-hidden={decorative || undefined}
      dangerouslySetInnerHTML={{ __html: LOGO_BODY }}
    />
  );
}
