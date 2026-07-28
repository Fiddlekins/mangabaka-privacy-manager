import {Button} from "@/components/ui/button.tsx";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip.tsx";
import {rules$} from "@/state/rules.ts";
import {useValue} from "@legendapp/state/react";
import {FileCog, ListXIcon} from "lucide-react";
import * as React from "react";

// export function ExceptionToggleButtons(
//   {seriesId}: { seriesId: number },
// ) {
//   const isException = useValue(rules$.exceptions[seriesId]!);
//   const activeClassName ='';// 'bg-primary/10 dark:bg-primary/15';
//   const inactiveClassName = 'text-muted-foreground bg-muted';
//   return (
//     <ButtonGroup>
//       <Button
//         variant="outline" size="sm" className={`${isException ? inactiveClassName : activeClassName}`}
//         onClick={() => {
//           if (isException) {
//             rules$.exceptions[seriesId]!.set(false);
//           }
//         }}
//       >
//         <FileCog/>
//       </Button>
//       <Button
//         variant="outline" size="sm" className={`${isException ? activeClassName : inactiveClassName}`}
//         onClick={() => {
//           if (!isException) {
//             rules$.exceptions[seriesId]!.set(true);
//           }
//         }}
//       >
//         <ListXIcon/>
//       </Button>
//     </ButtonGroup>
//   );
// }

export function ExceptionToggleButtons(
  {seriesId}: { seriesId: number },
) {
  const isException = useValue(rules$.exceptions[seriesId]!);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            rules$.exceptions[seriesId]!.set((prev) => !prev);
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
