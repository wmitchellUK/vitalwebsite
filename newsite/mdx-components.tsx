import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import Image from "next/image";
import Link from "next/link";
import { localImageSize } from "@/lib/images";
import { TermageddonPolicy } from "@/components/content/TermageddonPolicy";

function A({ href = "", children, ...rest }: ComponentProps<"a">) {
  if (href.startsWith("/") && !href.startsWith("//")) return <Link href={href}>{children}</Link>;
  if (/^https?:\/\//.test(href)) return <a href={href} rel="noopener" {...rest}>{children}</a>;
  return <a href={href} {...rest}>{children}</a>;
}

function Img({ src, alt, title }: ComponentProps<"img">) {
  if (typeof src !== "string") return null;
  if (!alt) console.warn(`[content] image without alt: ${src}`);
  const size = localImageSize(src);
  if (size) {
    return (
      <Image src={src} alt={alt ?? ""} title={title} width={size.width} height={size.height}
        sizes="(min-width: 768px) 720px, 100vw" className="h-auto w-full rounded-lg" />
    );
  }
  // Remote or unknown size: plain lazy img with a default 3:2 box to limit layout shift.
  return <img src={src} alt={alt ?? ""} title={title} loading="lazy" width={1200} height={800} className="h-auto w-full rounded-lg" />;
}

const components: MDXComponents = {
  // The layout renders the only H1; a stray `#` in MDX becomes h2.
  h1: ({ children, id }) => {
    console.warn(`[content] stray H1 rendered as h2: ${typeof children === "string" ? children : id}`);
    return <h2 id={id}>{children}</h2>;
  },
  TermageddonPolicy,
  a: A,
  img: Img,
  table: (props) => (
    <div className="overflow-x-auto"><table {...props} /></div>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
