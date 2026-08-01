import {Button} from "@/components/ui/button.tsx";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip.tsx";
import {config$} from "@/state/config.ts";
import {useValue} from "@legendapp/state/react";
import {FileCog, ListXIcon} from "lucide-react";
import * as React from "react";

export function ExceptionToggleButtons(
  {seriesId}: { seriesId: number },
) {
  const isException = useValue(config$.exceptions[seriesId]!);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            config$.exceptions[seriesId]!.set((prev) => !prev);
          }}
        >
          {isException ? (
            <ListXIcon/>
          ) : (
            <FileCog/>
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>
          {isException ? 'Privacy managed manually' : 'Privacy automated by rules'}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
