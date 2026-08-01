import type {components, paths} from "@/generated/mb-api";
import {mbApi} from "@/MbApi.ts";
import {rules$} from "@/state/rules.ts";
import {beginBatch, endBatch, observable, ObservableHint, type OpaqueObject} from '@legendapp/state';

type MbUser = paths['/v1/my/profile']['get']['responses']['200']['content']['application/json']['data'];
type MbLibraryEntry = components["schemas"]["LibraryEntryV2"];
type LoadState = 'initial' | 'loading' | 'complete' | 'failed';
export type ContentRating = MbLibraryEntry['series']['content_rating'];

export interface LibraryEntry {
  seriesId: number;
  seriesIdAsString: string;
  isTargetPrivate: boolean;
}

export const mbData$ = observable({
  loadProgress: {
    state: 'initial' as LoadState,
    errorMessage: null as null | string,
    totalRequestCount: 0,
    finishedRequestCount: 0,
  },
  userProfile: null as null | MbUser,
  library: [] as LibraryEntry[],
  library_keyExtractor: (libraryEntry: LibraryEntry) => libraryEntry.seriesId,
  seriesIdToLibraryEntry: {} as Record<string, OpaqueObject<MbLibraryEntry>>,
});

async function getLibraryEntryCount() {
  const {data, error} = await mbApi.GET('/v2/my/library', {
    params: {
      query: {
        page: 1,
        limit: 1
      }
    },
  });
  if (error) {
    throw new Error(error.message);
  }
  if (data.status !== 200) {
    throw new Error(`Unexpected response status ${data.status}`);
  }
  return data.pagination.count;
}

async function getUserProfile() {
  const {data, error} = await mbApi.GET('/v1/my/profile');
  if (error) {
    throw new Error(error.message);
  }
  if (data.status !== 200) {
    throw new Error(`Unexpected response status ${data.status}`);
  }
  return data.data;
}

async function getLibraryPage(page: number, limit: number): Promise<MbLibraryEntry[]> {
  const {data, error} = await mbApi.GET('/v2/my/library', {
    params: {
      query: {
        page,
        limit,
      }
    },
  });
  page++;
  if (error) {
    throw new Error(error.message);
  }
  if (data.status !== 200) {
    throw new Error(`Unexpected response status ${data.status}`);
  }
  return data.data;
}

export async function loadLibrary() {
  if (mbData$.loadProgress.state.peek() === 'loading') {
    console.warn('Duplicate call of loadLibrary, skipping');
    return;
  }
  mbData$.loadProgress.state.set('loading');

  mbData$.loadProgress.totalRequestCount.set((prev) => prev + 1);
  const libraryEntryCount = await getLibraryEntryCount();
  mbData$.loadProgress.finishedRequestCount.set((prev) => prev + 1);

  const userProfilePromise = getUserProfile();
  mbData$.loadProgress.totalRequestCount.set((prev) => prev + 1);
  const libraryPagePromises: Promise<MbLibraryEntry[]>[] = [];
  const pageSize = 100;
  const pageCount = Math.ceil(libraryEntryCount / pageSize);
  mbData$.loadProgress.totalRequestCount.set((prev) => prev + pageCount);
  for (let page = 1; page <= pageCount; page++) {
    libraryPagePromises.push(getLibraryPage(page, pageSize));
  }

  [userProfilePromise, ...libraryPagePromises].map(reqPromise => reqPromise.then(() => {
    mbData$.loadProgress.finishedRequestCount.set((prev) => prev + 1);
  }));

  try {
    const userProfile = await userProfilePromise;
    mbData$.userProfile.set(userProfile);
  } catch (error) {
    mbData$.loadProgress.state.set('failed');
    mbData$.loadProgress.errorMessage.set(`Encountered error loading user's MangaBaka profile`);
    console.error(error);
    throw error;
  }

  const exceptionsCurrent = rules$.exceptions.peek();
  const unsyncedExceptionTargetStates = rules$.unsyncedExceptionTargetStates.peek();
  const exceptionsNew = {} as Record<string, boolean>;
  const seriesIdToLibraryEntry = {} as Record<string, OpaqueObject<MbLibraryEntry>>;
  try {
    const libraryPages = await Promise.all(libraryPagePromises);
    beginBatch();
    for (const libraryPage of libraryPages) {
      for (const libraryEntry of libraryPage) {
        const seriesId = libraryEntry.series.id;
        const opaqueEntry = ObservableHint.opaque(libraryEntry);
        const isTargetPrivate = unsyncedExceptionTargetStates[seriesId] ?
          unsyncedExceptionTargetStates[seriesId] === 'private' :
          libraryEntry.entry.is_private;
        mbData$.library.push({
          seriesId,
          seriesIdAsString: `${seriesId}`,
          isTargetPrivate,
        });
        seriesIdToLibraryEntry[seriesId] = opaqueEntry;
        if (exceptionsCurrent[seriesId] === undefined) {
          exceptionsNew[seriesId] = false;
        }
      }
    }
    mbData$.seriesIdToLibraryEntry.assign(seriesIdToLibraryEntry);
    rules$.exceptions.assign(exceptionsNew);
    endBatch();
  } catch (error) {
    mbData$.loadProgress.state.set('failed');
    mbData$.loadProgress.errorMessage.set(`Encountered error loading user's MangaBaka library`);
    console.error(error);
    throw error;
  }

  mbData$.loadProgress.state.set('complete');
}
