export function chunkArray<ElementType>(array: ElementType[], size: number) {
  const result = [];
  const length = array.length;
  for (let i = 0; i < length; i += size) {
    const chunk = array.slice(i, i + size) as (ElementType | null)[];
    while (chunk.length < size) {
      chunk.push(null);
    }
    result.push(chunk);
  }
  return result;
}
