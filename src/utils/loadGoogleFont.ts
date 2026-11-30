// Fetch a Google Font subset containing only the characters in `text`.
// Used for OG images: the bundled font has no CJK glyphs, so satori would
// draw boxes for Chinese titles.
export async function loadGoogleFont(
  family: string,
  weight: number,
  text: string
): Promise<ArrayBuffer> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
    family
  )}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await fetch(cssUrl).then(res => res.text());
  const fontUrl = css.match(
    /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/
  )?.[1];
  if (!fontUrl) throw new Error(`Cannot load font ${family} ${weight}`);
  const res = await fetch(fontUrl);
  if (!res.ok) throw new Error(`Cannot download font ${family} ${weight}`);
  return res.arrayBuffer();
}
