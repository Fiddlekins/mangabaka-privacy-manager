import {mbData$} from "@/state/mbData.ts";
import * as React from "react";

export function SeriesDescription(
  {seriesId}: { seriesId: number },
) {
  const {series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  return (
    <div className="text-xs line-clamp-2">
      {series.description}
    </div>
  );
}
