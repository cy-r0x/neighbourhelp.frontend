/** DiceBear avatar URL — https://www.dicebear.com/ */
export function dicebearUrl(seed: string, size = 80): string {
  const params = new URLSearchParams({
    seed,
    size: String(size),
    radius: "50",
    backgroundColor: "b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf",
  });
  return `https://api.dicebear.com/9.x/notionists/svg?${params.toString()}`;
}
