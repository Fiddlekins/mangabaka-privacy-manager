import {CoverImage} from "@/components/blocks/Series/CoverImage.tsx";
import {SeriesCardHiddenContent} from "@/components/blocks/Series/SeriesCardHiddenContent.tsx";
import {cn} from "@/lib/utils";
import {mbData$} from "@/state/mbData.ts";
import {settings$} from "@/state/settings.ts";
import {useValue} from "@legendapp/state/react";
import {EyeIcon, HatGlassesIcon} from "lucide-react";
import * as React from "react";

export function SeriesCardContainer(
  {
    seriesId,
    content,
    className,
  }: {
    seriesId: number;
    content: React.ReactNode;
  } & Pick<React.ComponentProps<"div">, 'className'>,
) {
  const {entry, series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  const isContentWarning = !useValue(settings$.displayContentRating[series.content_rating]);

  return (
    <div className={cn(className, "h-40 border rounded-lg flex overflow-hidden")}>
      <div className="overflow-hidden w-21/100 shrink-0">
        <CoverImage cover={series.cover} forceBlur={isContentWarning}/>
      </div>
      {isContentWarning ? (
        <SeriesCardHiddenContent contentRating={series.content_rating}/>
      ) : content}
      <div className={`flex flex-col gap-2 items-center py-2 px-0.5 ${
        entry.is_private ? "bg-neutral-700 dark:bg-neutral-200 text-accent" : "bg-neutral-200 dark:bg-neutral-800"
      }`}>
        <div>
          {entry.is_private ? (<HatGlassesIcon className="size-4"/>) : (<EyeIcon className="size-4"/>)}
        </div>
        <div className="[writing-mode:vertical-rl] [text-orientation:mixed]">
          {entry.is_private ? 'Private' : 'Public'}
        </div>
      </div>
    </div>
  );
}
