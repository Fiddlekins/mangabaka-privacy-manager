import {MangaBakaLucideIcon} from "@/assets/mangabaka-lucide-icon.tsx";
import {type ContentRating, ContentRatingBadge} from "@/components/blocks/ContentRatingBadge.tsx";
import {CoverImage} from "@/components/blocks/CoverImage.tsx";
import {TitleElement} from "@/components/blocks/TitleElement.tsx";
import {Badge} from "@/components/ui/badge.tsx";
import {ButtonGroup} from "@/components/ui/button-group.tsx";
import {Button} from "@/components/ui/button.tsx";
import {cn} from "@/lib/utils.ts";
import {layout$} from "@/state/layout.ts";
import {type LibraryEntry, mbData$} from "@/state/mbData.ts";
import {rules$} from "@/state/rules.ts";
import {settings$} from "@/state/settings.ts";
import {chunkArray} from "@/utils/chunkArray.ts";
import {LegendList} from "@legendapp/list/react";
import {observable} from "@legendapp/state";
import {Memo, useValue} from "@legendapp/state/react";
import {ExternalLinkIcon, EyeIcon, FileCog, HatGlassesIcon, ListXIcon} from "lucide-react";
import * as React from "react";
import {Fragment} from "react";

function SeriesCardContent(
  {
    libraryEntry,
  }: {
    libraryEntry: LibraryEntry,
  }) {
  const seriesId = libraryEntry.seriesId;
  const {series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  const titles = series.titles || [];
  const userLanguage = 'en'; // Add language settings eventually
  const userLanguageTitles = titles.filter(title => title.language === userLanguage);
  const mainTitle = userLanguageTitles.find(title => title.is_primary)
    || userLanguageTitles[0]
    || titles.filter(title => title.traits.includes('official'))[0]
    || titles.find(title => title.is_primary)
    || titles[0] || undefined;
  const nativeLanguageTitles = titles.filter(title => title.traits.includes('native'));
  return (
    <div className="flex-1 min-w-0 flex flex-col gap-2 px-3 py-1">
      <div>
        <div className="line-clamp-1 font-bold">
          <TitleElement title={mainTitle}/>
        </div>
        <div className="text-xs text-muted-foreground line-clamp-1">{
          nativeLanguageTitles.map((title, index) => {
            return (
              <Fragment key={title.language}>
                {index > 0 && (<span className="mx-2">·</span>)}
                <TitleElement title={title}/>
              </Fragment>
            );
          })
        }</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="rounded-sm text-xs uppercase items-center">{series.type}</Badge>
        <ContentRatingBadge contentRating={series.content_rating}/>
      </div>
      <div className="shrink grow min-h-0 text-xs overflow-hidden">
        <div className="line-clamp-2">
          {series.description}
        </div>
      </div>
      <div className=" flex justify-between gap-2">
        <ButtonGroup>
          <Memo>{
            () => {
              const isException = useValue(rules$.exceptions[seriesId]!);
              const activeClassName = 'bg-primary/10 dark:bg-primary/15';
              const inactiveClassName = '';
              return (
                <>
                  <Button
                    variant="outline" size="sm" className={`${isException ? inactiveClassName : activeClassName}`}
                    onClick={() => {
                      if (isException) {
                        rules$.exceptions[seriesId]!.set(false);
                      }
                    }}
                  >
                    <FileCog/>
                  </Button>
                  <Button
                    variant="outline" size="sm" className={`${isException ? activeClassName : inactiveClassName}`}
                    onClick={() => {
                      if (!isException) {
                        rules$.exceptions[seriesId]!.set(true);
                      }
                    }}
                  >
                    <ListXIcon/>
                  </Button>
                </>
              );
            }
          }</Memo>
        </ButtonGroup>
        <a href={`https://mangabaka.org/${seriesId}`} target="_blank" rel="noopener noreferrer"
           className="shrink min-w-0">
          <Button variant="secondary" size="sm" className="w-full hover:underline">
            <MangaBakaLucideIcon/>
            <span className="line-clamp-1 min-w-0 truncate">
              View on MangaBaka
            </span>
            <ExternalLinkIcon/>
          </Button>
        </a>
      </div>
    </div>
  );
}

function SeriesCardHiddenContent(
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

function SeriesCard(
  {
    libraryEntry,
  }: {
    libraryEntry: LibraryEntry,
  }) {
  const seriesId = libraryEntry.seriesId;
  const {entry, series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  const isContentWarning = !useValue(settings$.displayContentRating[series.content_rating]);

  return (
    <div className="h-40 border rounded-lg flex overflow-hidden">
      <div className="overflow-hidden w-21/100 shrink-0">
        <CoverImage cover={series.cover} forceBlur={isContentWarning}/>
      </div>
      {isContentWarning ? (
        <SeriesCardHiddenContent contentRating={series.content_rating}/>
      ) : (
        <SeriesCardContent libraryEntry={libraryEntry}/>
      )}
      <div className={`flex flex-col gap-2 items-center py-2 px-0.5 ${
        entry.is_private ? "bg-foreground/80 text-accent" : "bg-secondary-foreground/10"
      }`}>
        <div>
          {entry.is_private ? (<HatGlassesIcon className="size-4"/>) : (<EyeIcon className="size-4"/>)}
        </div>
        <div className="[writing-mode:vertical-rl] [text-orientation:mixed]">
          {entry.is_private ? 'Private' : 'Public'}
        </div>
      </div>
    </div>
  )
}

function SeriesListRow(
  {
    className,
    ...props
  }: React.ComponentProps<"div">
) {
  return (
    <div
      className={cn("grid grid-flow-col auto-cols-fr gap-4", className)}
      {...props}
    />
  )
}

function SeriesList(
  {
    columnCount
  }: { columnCount: number }) {
  const library = useValue(mbData$.library);
  const scrollbarType = useValue(layout$.scrollbarType);
  const rows = chunkArray(library, columnCount);

  return (
    // rowGap, estimatedItemSize and ListHeaderComponent are hardcoded due to laziness but should be calculated based on
    //   spacing CSS variable and the height class of the list elements
    // Due to LegendList behaviour quirks, columnCount is handled externally in combination with row elements to
    //   properly control the gap between individual elements
    <LegendList
      data={rows}
      renderItem={({item}) => {
        return (
          <SeriesListRow>
            {item.map((libraryEntry, itemIndex) => (
              libraryEntry ? <SeriesCard key={itemIndex} libraryEntry={libraryEntry}/> : <div key={itemIndex}/>
            ))}
          </SeriesListRow>
        );
      }}
      keyExtractor={(item, index) => index.toString()}
      numColumns={1}
      // recycleItems
      contentContainerStyle={{
        rowGap: 16,
      }}
      estimatedItemSize={160}
      className={`h-full ${scrollbarType === 'classic' ? 'scrollbar-gutter-both' : 'px-4'}`}
      ListHeaderComponent={<div className="h-4"/>}
    />
  );
}

const columnCount$ = observable(() => {
  const bp4Col = layout$.breakpoints['4xl'].get();
  const bp3Col = layout$.breakpoints['2xl'].get();
  const bp2Col = layout$.breakpoints['lg'].get();
  if (bp4Col) {
    return 4;
  }
  if (bp3Col) {
    return 3;
  }
  if (bp2Col) {
    return 2;
  }
  return 1;
});

export function MyLibrary() {
  const columnCount = useValue(columnCount$);
  return (
    <div className="flex-1 min-h-0">
      <SeriesList columnCount={columnCount}/>
    </div>
  );
}
