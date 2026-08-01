import {TitleElement} from "@/components/blocks/Series/TitleElement.tsx";
import {mbData$, type MbTitle} from "@/state/mbData.ts";
import {Fragment, useMemo} from "react";

function getMainTitle(titles: MbTitle[], userLocale: string): MbTitle | undefined {
  // Exact locale match (e.g. en-gb matches only en-gb)
  const userLocaleTitles = titles.filter(title => title.language === userLocale);
  if (userLocaleTitles.length > 0) {
    return userLocaleTitles.find(title => title.is_primary) || userLocaleTitles[0];
  }
  // Language match (e.g. en-gb matches en, en-us)
  const userLanguage = userLocale.split('-')[0];
  const userLanguageTitles = titles.filter(title => {
    return title.language === userLanguage || title.language.startsWith(`${userLanguage}-`);
  });
  if (userLanguageTitles.length > 0) {
    return userLanguageTitles.find(title => title.is_primary) || userLanguageTitles[0];
  }
  // If there's no title for the user's language then get increasingly desperate at trying to find any title to use
  return titles.find(title => title.traits.includes('official'))
    || titles.find(title => title.is_primary)
    || titles[0] || undefined;
}

function titleCompareFunc(a: MbTitle, b: MbTitle | undefined): MbTitle {
  if (!b) {
    return a;
  }
  if (a.traits.includes('official')) {
    return a;
  }
  if (b.traits.includes('official')) {
    return b;
  }
  if (a.is_primary) {
    return a;
  }
  if (b.is_primary) {
    return b;
  }
  return a;
}

function languageSortFunc(a: MbTitle, b: MbTitle) {
  return a.language.localeCompare(b.language);
}

function getNativeLanguageTitles(titles: MbTitle[]): MbTitle[] {
  const bestNativeLanguageTitles: Record<string, MbTitle> = {};
  for (const title of titles) {
    if (title.traits.includes('native')) {
      bestNativeLanguageTitles[title.language] = titleCompareFunc(title, bestNativeLanguageTitles[title.language]);
    }
  }
  return Object.values(bestNativeLanguageTitles).sort(languageSortFunc);
}

function dedupeIdenticalTitles(titles: MbTitle[], alsoOmit?: MbTitle[]): MbTitle[] {
  const usedTitles = new Set<string>(alsoOmit?.map(title => title.title));
  return titles.filter(title => {
    if (usedTitles.has(title.title)) {
      return false;
    }
    usedTitles.add(title.title);
    return true;
  });
}

export function SeriesTitles(
  {seriesId}: { seriesId: number },
) {
  const {series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  const titles = series.titles || [];
  const userLanguage = 'en'; // Add language settings eventually
  const mainTitle = useMemo(() => {
    return getMainTitle(titles, userLanguage);
  }, [titles, userLanguage]);
  const nativeLanguageTitles = useMemo(() => {
    const nativeTitles = dedupeIdenticalTitles(getNativeLanguageTitles(titles));
    if (nativeTitles.length > 1 && mainTitle) {
      // We want at least one nativeTitle for more consistent display layout even if it's a dupe of the main title
      return dedupeIdenticalTitles(nativeTitles, [mainTitle]);
    }
    return nativeTitles;
  }, [titles, mainTitle]);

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
