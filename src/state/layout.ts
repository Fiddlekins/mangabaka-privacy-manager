import {observable} from '@legendapp/state';

export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
export type ScrollbarType = 'classic' | 'overlay';

export const layout$ = observable({
  breakpoints: {} as Record<Breakpoint, boolean | undefined>,
  scrollbarType: 'classic' as ScrollbarType,
});

function remToPx(rem: number) {
  // Does this ever need to be responsive to root fontsize?
  return rem * 16;
}

const queries: Record<Breakpoint, string> = {
  sm: `(min-width: ${remToPx(40)}px)`,
  md: `(min-width: ${remToPx(48)}px)`,
  lg: `(min-width: ${remToPx(64)}px)`,
  xl: `(min-width: ${remToPx(80)}px)`,
  '2xl': `(min-width: ${remToPx(96)}px)`,
  '3xl': `(min-width: ${remToPx(112)}px)`,
  '4xl': `(min-width: ${remToPx(128)}px)`,
};

export function breakpointsInit() {
  const mediaQueryLists = Object.entries(queries).reduce(
    (acc, [key, query]) => {
      acc[key as Breakpoint] = window.matchMedia(query);
      return acc;
    },
    {} as Record<Breakpoint, MediaQueryList>
  );

  let animationFrameId: number | null = null;

  const handleChange = () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
    animationFrameId = requestAnimationFrame(() => {
      const currentState = Object.keys(queries).reduce(
        (acc, breakpointRaw) => {
          const breakpoint = breakpointRaw as Breakpoint;
          acc[breakpoint] = mediaQueryLists[breakpoint].matches;
          return acc;
        },
        {} as Record<Breakpoint, boolean>
      );
      layout$.breakpoints.assign(currentState);
    });
  };

  Object.values(mediaQueryLists).forEach((mql) => {
    mql.addEventListener('change', handleChange);
  });
  handleChange();

  // Return a cleanup function
  return function destroy() {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    Object.values(mediaQueryLists).forEach((mql) => {
      mql.removeEventListener('change', handleChange);
    });
  };
}

breakpointsInit();

function scrollbarTypeInit() {
  const sentinel = document.createElement("div");
  sentinel.style.cssText = "visibility:hidden; overflow:scroll; width:100px; position:absolute; top:-999px;";
  document.body.appendChild(sentinel);

  const detectScrollbarType = () => {
    const scrollbarWidth = sentinel.offsetWidth - sentinel.clientWidth;
    const newType = scrollbarWidth > 0 ? "classic" : "overlay";

    if (newType !== layout$.scrollbarType.peek()) {
      layout$.scrollbarType.set(newType);
    }
  }

  detectScrollbarType();
  const sentinelObserver = new ResizeObserver(() => detectScrollbarType());
  sentinelObserver.observe(sentinel);
}

scrollbarTypeInit();
