// Preview-only stand-in for next/link: the single-file preview switches pages with the URL hash.
import type { AnchorHTMLAttributes } from "react";

export default function Link({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const to = href === "/" ? "#home" : "#" + href.replace(/^\//, "");
  return <a href={to} {...rest} />;
}
