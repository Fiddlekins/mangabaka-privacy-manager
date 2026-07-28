import {Badge} from "@/components/ui/badge.tsx";
import {mbData$} from "@/state/mbData.ts";
import * as React from "react";

export function SeriesTypeBadge(
  {seriesId}: { seriesId: number },
) {
  const {series} = mbData$.seriesIdToLibraryEntry.peek()[seriesId]!;
  return (
    <Badge variant="secondary" className="rounded-sm text-xs uppercase items-center">{series.type}</Badge>
  );
}
