import {TitleElement} from "@/components/blocks/Series/TitleElement.tsx";
import {mbData$} from "@/state/mbData.ts";
import {Fragment} from "react";

export function SeriesTitles(
  {seriesId}: { seriesId: number },
) {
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
  );
}
