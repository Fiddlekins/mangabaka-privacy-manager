import {ContentRatingBadge} from "@/components/blocks/Series/ContentRatingBadge.tsx";
import {ExceptionToggleButtons} from "@/components/blocks/Series/ExceptionToggleButtons.tsx";
import {SeriesCardContainer} from "@/components/blocks/Series/SeriesCardContainer.tsx";
import {SeriesDescription} from "@/components/blocks/Series/SeriesDescription.tsx";
import {SeriesTitles} from "@/components/blocks/Series/SeriesTitles.tsx";
import {SeriesTypeBadge} from "@/components/blocks/Series/SeriesTypeBadge.tsx";
import {seriesColumnCount$} from "@/components/blocks/Series/utils/seriesColumnCount.ts";
import {ViewOnMangaBakaButton} from "@/components/blocks/Series/ViewOnMangaBakaButton.tsx";
import {VirtualList} from "@/components/blocks/VirtualList.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Switch} from "@/components/ui/switch.tsx";
import {type LibraryEntry, mbData$} from "@/state/mbData.ts";
import {config$} from "@/state/config.ts";
import type {Observable} from "@legendapp/state";
import {useValue} from "@legendapp/state/react";
import {EyeIcon, HatGlassesIcon} from "lucide-react";
import * as React from "react";
import {useMemo} from "react";

function PrivacySwitch(
  {
    libraryEntry$,
  }: {
    libraryEntry$: Observable<LibraryEntry>,
  }) {
  const isTargetPrivate = useValue(libraryEntry$.isTargetPrivate);

  return (
    <Button
      asChild
      size="sm"
      variant="outline"
      className="w-30 justify-start select-none"
      onClick={() => {
        const currentValue = libraryEntry$.isTargetPrivate.peek();
        const newValue = !currentValue;
        libraryEntry$.isTargetPrivate.set(newValue);
        const seriesId = libraryEntry$.seriesId.peek();
        const {is_private} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!.entry;
        if (newValue === is_private) {
          config$.unsyncedExceptionTargetStates[seriesId]?.delete();
        } else {
          config$.unsyncedExceptionTargetStates[seriesId]?.set(newValue ? 'private' : 'public');
        }
      }}
    >
      <div
        role="button"
      >
        {isTargetPrivate ? <HatGlassesIcon/> : <EyeIcon/>}
        <Switch size={'sm'} checked={isTargetPrivate}/>
        {isTargetPrivate ? 'Private' : 'Public'}
      </div>
    </Button>
  )
}

function SeriesCardContent(
  {
    libraryEntry$,
  }: {
    libraryEntry$: Observable<LibraryEntry>,
  }) {
  const seriesId = libraryEntry$.seriesId.peek();
  const {series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;

  return (
    <div className="flex-1 min-w-0 flex flex-col gap-2 px-3 py-1">
      <SeriesTitles seriesId={seriesId}/>
      <div className="flex flex-wrap gap-2">
        <SeriesTypeBadge seriesId={seriesId}/>
        <ContentRatingBadge contentRating={series.content_rating}/>
      </div>
      <div className="shrink grow min-h-0 overflow-hidden">
        <SeriesDescription seriesId={seriesId}/>
      </div>
      <div className="flex gap-2">
        <ExceptionToggleButtons seriesId={seriesId}/>
        <PrivacySwitch libraryEntry$={libraryEntry$}/>
        <ViewOnMangaBakaButton seriesId={seriesId} size={'sm'}/>
      </div>
    </div>
  );
}

function SeriesCard(
  {
    libraryEntry$,
  }: {
    libraryEntry$: Observable<LibraryEntry>,
  }) {
  const seriesId = libraryEntry$.peek().seriesId;
  const isException = useValue(config$.exceptions[seriesId]!);

  return (
    <SeriesCardContainer
      libraryEntry$={libraryEntry$}
      content={<SeriesCardContent libraryEntry$={libraryEntry$}/>}
      className={isException ? '' : 'opacity-25'}
      showTargetState
    />
  );
}

export function Exceptions() {
  const columnCount = useValue(seriesColumnCount$);

  // Snapshot the entries to display, as the intended behaviour is for them to remain in the list when they are set to
  //   stop being exceptions until the list is navigated away from.
  const data = useMemo(() => {
    return mbData$.library.filter((libraryEntry$) => {
      const {seriesId} = libraryEntry$.peek();
      return config$.exceptions[seriesId]?.peek() === true;
    });
  }, []);

  if (data.length === 0) {
    return (
      <div>
        It seems you have no exceptions. This is fine.
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0">
      <VirtualList
        data={data}
        columnCount={columnCount}
        renderElement={(libraryEntry$, key) => (<SeriesCard key={key} libraryEntry$={libraryEntry$}/>)}
        elementHeightClass={'h-40'}
        gap={4}
      />
    </div>
  );
}
