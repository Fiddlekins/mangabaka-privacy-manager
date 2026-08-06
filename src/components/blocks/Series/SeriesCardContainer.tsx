import {CoverImage} from "@/components/blocks/Series/CoverImage.tsx";
import {SeriesCardHiddenContent} from "@/components/blocks/Series/SeriesCardHiddenContent.tsx";
import {cn} from "@/lib/utils";
import {type LibraryEntry, mbData$} from "@/state/mbData.ts";
import {settings$} from "@/state/settings.ts";
import type {Observable} from "@legendapp/state";
import {useValue} from "@legendapp/state/react";
import {EyeIcon, HatGlassesIcon, MoveDownIcon} from "lucide-react";
import * as React from "react";
import {memo, useDeferredValue} from "react";

function PrivacyState(
  {
    libraryEntry$,
    showTargetState = false,
  }: {
    libraryEntry$: Observable<LibraryEntry>,
    showTargetState?: boolean
  }) {
  const seriesId = libraryEntry$.seriesId.peek();
  const {entry} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  const isCurrentlyPrivate = entry.is_private;
  const isTargetPrivate = useValue(libraryEntry$.isTargetPrivate);

  let bgClassName: string;
  if (!showTargetState || isCurrentlyPrivate === isTargetPrivate) {
    if (isCurrentlyPrivate) {
      bgClassName = 'bg-neutral-700 dark:bg-neutral-200 text-accent';
    } else {
      bgClassName = 'bg-neutral-200 dark:bg-neutral-800';
    }
  } else {
    bgClassName = `bg-linear-to-t from-15% to-55% ${
      isCurrentlyPrivate ? 'from-neutral-200 dark:from-neutral-800 text-accent' : 'from-neutral-700 dark:from-neutral-200'
    } ${
      isCurrentlyPrivate ? 'to-neutral-700 dark:to-neutral-200' : 'to-neutral-200 dark:to-neutral-800'
    }`;
  }

  return (
    <div className={`flex flex-col gap-1 items-center py-2 px-0.5 ${bgClassName}`}>
      <div>
        {entry.is_private ? (<HatGlassesIcon className="size-4"/>) : (<EyeIcon className="size-4"/>)}
      </div>
      <div className="[writing-mode:vertical-rl] [text-orientation:mixed]">
        {entry.is_private ? 'Private' : 'Public'}
      </div>
      {(showTargetState && isCurrentlyPrivate !== isTargetPrivate) && (
        <>
          <MoveDownIcon className={`mt-auto mb-2 size-5 ${isTargetPrivate ? 'text-accent' : 'text-foreground'}`}/>
          {isTargetPrivate ?
            (<HatGlassesIcon className="size-4 text-accent"/>) :
            (<EyeIcon className="size-4 text-foreground"/>)}
        </>
      )}
    </div>
  );
}

const SeriesCardContainerInner = memo(function SeriesCardContainerInner(
  {
    libraryEntry$,
    content,
    isContentWarning,
    showTargetState = false,
    className,
  }: {
    libraryEntry$: Observable<LibraryEntry>,
    content: React.ReactNode;
    isContentWarning: boolean
    showTargetState?: boolean
  } & Pick<React.ComponentProps<"div">, 'className'>,
) {
  const seriesId = libraryEntry$.seriesId.peek();
  const {series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  return (
    <div className={cn(className, "h-40 border rounded-lg flex overflow-hidden")}>
      <div className="overflow-hidden w-21/100 shrink-0">
        <CoverImage cover={series.cover} forceBlur={isContentWarning}/>
      </div>
      {isContentWarning ? (
        <SeriesCardHiddenContent contentRating={series.content_rating}/>
      ) : content}
      <PrivacyState libraryEntry$={libraryEntry$} showTargetState={showTargetState}/>
    </div>
  );
})

export function SeriesCardContainer(
  {
    libraryEntry$,
    content,
    showTargetState = false,
    className,
  }: {
    libraryEntry$: Observable<LibraryEntry>,
    content: React.ReactNode;
    showTargetState?: boolean
  } & Pick<React.ComponentProps<"div">, 'className'>,
) {
  const seriesId = libraryEntry$.seriesId.peek();
  const {series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  const isContentWarning = !useValue(settings$.displayContentRating[series.content_rating]);
  // The deferred value means that toggling content rating doesn't block the wider UI and instead defers the series card
  //   update rendering until it can complete in time.
  const deferredIsContentWarning = useDeferredValue(isContentWarning);
  return (
    <SeriesCardContainerInner
      libraryEntry$={libraryEntry$}
      content={content}
      isContentWarning={deferredIsContentWarning}
      showTargetState={showTargetState}
      className={className}
    />
  );
}
