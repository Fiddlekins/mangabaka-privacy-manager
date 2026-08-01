import {Badge} from "@/components/ui/badge.tsx";
import type {ContentRating} from "@/state/mbData.ts";
import {BananaIcon, ChurchIcon} from "lucide-react";
import * as React from "react";

const contentRatingBadgeClassNames: Record<ContentRating, string> = {
  'safe': 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
  'suggestive': 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300',
  'erotica': 'bg-rose-200 text-rose-800 dark:bg-rose-800 dark:text-rose-200',
  'pornographic': 'bg-rose-300 text-rose-900 dark:bg-rose-700 dark:text-rose-100',
};

export function ContentRatingBadge(
  {
    contentRating,
  }: { contentRating: ContentRating },
) {
  const commonIconClass = ""
  return (
    <Badge
      variant="secondary"
      className={`rounded-sm text-xs uppercase items-center [&>svg]:size-3.5 ${contentRatingBadgeClassNames[contentRating]}`}
    >
      {contentRating === 'safe' ?
        <ChurchIcon className={`${commonIconClass}`}/> :
        <BananaIcon className={`${commonIconClass}`}/>}
      {contentRating}
    </Badge>
  );
}
