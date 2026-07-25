import {Progress} from "@/components/ui/progress.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {mbData$} from "@/state/mbData.ts";
import {useValue} from "@legendapp/state/react";

export function LoadingLibrary() {
  const {
    state,
    errorMessage,
    totalRequestCount,
    finishedRequestCount,
  } = useValue(mbData$.loadProgress);

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-2 items-center ">
          {
            state === "loading" && (
              <div className="flex items-center gap-2">
                <Spinner/>
                Loading library...
              </div>
            )
          }
          {
            state === "failed" && (
              <div className="flex items-center gap-2 text-destructive">
                {errorMessage}
              </div>
            )
          }
          <Progress value={totalRequestCount > 0 ? 100 * (finishedRequestCount / totalRequestCount) : 1} className="h-1"/>
        </div>
      </div>
    </div>
  );
}
