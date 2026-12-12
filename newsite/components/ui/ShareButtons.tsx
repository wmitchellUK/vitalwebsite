export function ShareButtons({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["X", `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
  ];
  return (
    <nav aria-label="Share this page" className="flex gap-3 text-sm">
      <span>Share:</span>
      {links.map(([name, href]) => (
        <a key={name} href={href} rel="noopener noreferrer" target="_blank" className="underline">
          {name}
        </a>
      ))}
    </nav>
  );
}
