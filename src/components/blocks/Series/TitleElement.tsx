import type {MbTitle} from "@/state/mbData.ts";

export function TitleElement(
  {
    title,
  }: {
    title?: MbTitle
  }
) {
  const titleText = title?.title || 'Error: missing title';
  return (
    <span
      title={titleText}
      lang={title?.language}
    >
      {titleText}
    </span>
  );
}
