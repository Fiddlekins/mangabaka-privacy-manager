import {layout$} from "@/state/layout.ts";
import {observable} from "@legendapp/state";

export const seriesColumnCount$ = observable(() => {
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
