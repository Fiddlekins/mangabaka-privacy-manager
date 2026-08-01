import type {ContentRating} from "@/state/mbData.ts";
import {settings$} from "@/state/settings.ts";
import {observable, observe} from '@legendapp/state';

export type PaneId =
  'get-started'
  | 'my-library'
  | 'rules'
  | 'exceptions'
  | 'preview'
  | 'pending-changes'
  | 'mangabaka';

export const app$ = observable({
  maxEnabledContentRating: (): ContentRating => {
    const displayContentRating = settings$.displayContentRating.get();
    if (displayContentRating.pornographic) {
      return 'pornographic';
    }
    if (displayContentRating.erotica) {
      return 'erotica';
    }
    if (displayContentRating.suggestive) {
      return 'suggestive';
    }
    return 'safe';
  },
  themeId: () => {
    const themeId = settings$.themeId.get();
    if (themeId === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return themeId;
  },
  activePane: 'get-started' as PaneId,
});

observe(() => {
  const themeId = app$.themeId.get();
  const root = window.document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(themeId);
});
