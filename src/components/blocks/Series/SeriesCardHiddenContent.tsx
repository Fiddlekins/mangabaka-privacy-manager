import {ContentRatingBadge} from "@/components/blocks/Series/ContentRatingBadge.tsx";
import type {ContentRating} from "@/state/mbData.ts";
import * as React from "react";

export function SeriesCardHiddenContent(
  {
    contentRating,
  }: { contentRating: ContentRating }
) {
  return (
    <div className="flex-1 min-w-0 flex flex-col gap-1 px-3 py-1 items-center justify-center">
      <div className="font-medium uppercase">Content Hidden</div>
      <ContentRatingBadge contentRating={contentRating}/>
    </div>
  );
}
