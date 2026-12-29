export type DriveImage = {
  id: string;
  href: string;
  thumb: string;
  alternate: string;
};

export function galleryImages(raw: string): DriveImage[] {
  const drive = driveImages(raw);
  const extras: DriveImage[] = [];
  for (const line of raw.split(/\n+/)) {
    const href = line.trim();
    if (!/^https?:\/\//i.test(href)) continue;
    if (/drive\.google\.com|googleusercontent\.com/i.test(href)) continue;
    extras.push({ id: href, href, thumb: href, alternate: href });
  }
  return [...drive, ...extras];
}

export function driveImages(raw: string): DriveImage[] {
  const ids: string[] = [];
  const seen = new Set<string>();
  const add = (id: string | undefined) => {
    if (!id || seen.has(id)) return;
    seen.add(id);
    ids.push(id);
  };
  for (const match of raw.matchAll(/\/file\/d\/([a-zA-Z0-9_-]+)/g)) add(match[1]);
  for (const match of raw.matchAll(/[?&]id=([a-zA-Z0-9_-]+)/g)) add(match[1]);
  return ids.map((id) => ({
    id,
    href: `https://drive.google.com/file/d/${id}/view`,
    thumb: `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`,
    alternate: `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w1000`,
  }));
}
