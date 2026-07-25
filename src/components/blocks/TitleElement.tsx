import type {components} from "@/generated/mb-api";

type Title = NonNullable<components['schemas']['SeriesV2Full']['titles']>[number];

export function TitleElement(
  {
    title,
  }: {
    title?: Title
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
