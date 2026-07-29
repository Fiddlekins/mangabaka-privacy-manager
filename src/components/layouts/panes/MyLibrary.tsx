import {MangaBakaButton} from "@/components/blocks/MangaBakaButton.tsx";
import {ContentRatingBadge} from "@/components/blocks/Series/ContentRatingBadge.tsx";
import {ExceptionToggleButtons} from "@/components/blocks/Series/ExceptionToggleButtons.tsx";
import {SeriesCardContainer} from "@/components/blocks/Series/SeriesCardContainer.tsx";
import {SeriesDescription} from "@/components/blocks/Series/SeriesDescription.tsx";
import {SeriesTitles} from "@/components/blocks/Series/SeriesTitles.tsx";
import {SeriesTypeBadge} from "@/components/blocks/Series/SeriesTypeBadge.tsx";
import {seriesColumnCount$} from "@/components/blocks/Series/utils/seriesColumnCount.ts";
import {ViewOnMangaBakaButton} from "@/components/blocks/Series/ViewOnMangaBakaButton.tsx";
import {VirtualList} from "@/components/blocks/VirtualList.tsx";
import {type LibraryEntry, mbData$} from "@/state/mbData.ts";
import type {Observable} from "@legendapp/state";
import {useValue} from "@legendapp/state/react";
import * as React from "react";

function SeriesCardContent(
  {seriesId}: { seriesId: number },
) {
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
      <div className="flex justify-between gap-2">
        <ExceptionToggleButtons seriesId={seriesId}/>
        <ViewOnMangaBakaButton seriesId={seriesId}/>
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
  const seriesId = libraryEntry$.seriesId.peek();

  return (
    <SeriesCardContainer
      libraryEntry$={libraryEntry$}
      content={<SeriesCardContent seriesId={seriesId}/>}
    />
  );
}

export function MyLibrary() {
  const columnCount = useValue(seriesColumnCount$);
  const data = mbData$.library.filter(() => true);

  if (data.length === 0) {
    return (
      <div>
        It seems you have nothing in your library. Head over and start adding some!
        <MangaBakaButton href={'https://mangabaka.org/'} label={'MangaBaka'}/>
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
