import type {components, paths} from "@/generated/mb-api";
import {mbApi} from "@/MbApi.ts";
import {config$} from "@/state/config.ts";
import {beginBatch, endBatch, observable, ObservableHint, type OpaqueObject} from '@legendapp/state';

export type MbUser = paths['/v1/my/profile']['get']['responses']['200']['content']['application/json']['data'];
export type MbTag = paths['/v1/tags']['get']['responses']['200']['content']['application/json']['data'][number];
export type MbLibraryEntry = Omit<components["schemas"]["LibraryEntryV2"], 'series'> & {
  series: components["schemas"]["SeriesV2Full"]
};
export type MbLibraryEntryTag = NonNullable<components["schemas"]["SeriesV2Full"]["tags"]>[number];
export type MbTitle = NonNullable<MbLibraryEntry['series']['titles']>[number];
export type ContentRating = MbLibraryEntry['series']['content_rating'];
export type TagWeight = MbLibraryEntryTag['weight'];
export type LoadState = 'initial' | 'loading' | 'complete' | 'failed';

export interface LibraryEntry {
  seriesId: number;
  seriesIdAsString: string;
  isTargetPrivate: boolean;
}

export type EntryTag = Pick<MbLibraryEntryTag, 'id' | 'is_explicit' | 'weight'>;

export interface ProcessedTags {
  explicit: Record<string, EntryTag>;
  implicit: Record<string, EntryTag>;
  inherited: Record<string, EntryTag>;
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
  tags: {} as Record<string, MbTag>,
  seriesIdToTags: {} as Record<string, OpaqueObject<ProcessedTags>>,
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
        schema: 'full',
        page,
        limit,
      }
    },
  });
  if (error) {
    throw new Error(error.message);
  }
  if (data.status !== 200) {
    throw new Error(`Unexpected response status ${data.status}`);
  }
  return data.data;
}

async function getTags() {
  const {data, error} = await mbApi.GET('/v1/tags');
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
  const tagsPromise = getTags();
  mbData$.loadProgress.totalRequestCount.set((prev) => prev + 1);

  [userProfilePromise, ...libraryPagePromises, tagsPromise].map(reqPromise => reqPromise.then(() => {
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

  const exceptionsCurrent = config$.exceptions.peek();
  const unsyncedExceptionTargetStates = config$.unsyncedExceptionTargetStates.peek();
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
    config$.exceptions.assign(exceptionsNew);
    endBatch();
  } catch (error) {
    mbData$.loadProgress.state.set('failed');
    mbData$.loadProgress.errorMessage.set(`Encountered error loading user's MangaBaka library`);
    console.error(error);
    throw error;
  }

  try {
    const tagList = await tagsPromise;
    const tags: Record<string, MbTag> = {};
    for (const tag of tagList) {
      tags[tag.id] = tag;
    }
    mbData$.tags.set(tags);
  } catch (error) {
    mbData$.loadProgress.state.set('failed');
    mbData$.loadProgress.errorMessage.set(`Encountered error loading MangaBaka tags`);
    console.error(error);
    throw error;
  }

  try {
    const seriesIdToTags: Record<string, OpaqueObject<ProcessedTags>> = {};
    for (const {series} of Object.values(mbData$.seriesIdToLibraryEntry.peek())) {
      const processedTags: ProcessedTags = {explicit: {}, implicit: {}, inherited: {}};
      const tags = mbData$.tags.peek();
      if (series.tags) {
        for (const seriesTag of series.tags) {
          const entryTag: EntryTag = {
            id: seriesTag.id,
            is_explicit: seriesTag.is_explicit,
            weight: seriesTag.weight,
          };
          if (entryTag.is_explicit) {
            processedTags.explicit[entryTag.id] = entryTag;
          } else {
            processedTags.implicit[entryTag.id] = entryTag;
          }
        }
        for (const entryTag of Object.values(processedTags.explicit).concat(Object.values(processedTags.implicit))) {
          let parentId: number | null = tags[entryTag.id]?.parent_id || null;
          while (parentId !== null) {
            // Avoid duplicating tags between inherited and ex/implicit
            if (processedTags.explicit[parentId] === undefined && processedTags.implicit[parentId] === undefined) {
              processedTags.inherited[parentId] = {...entryTag, id: parentId};
            }
            parentId = tags[parentId]?.parent_id || null;
          }
        }
      }
      seriesIdToTags[series.id] = ObservableHint.opaque(processedTags);
    }
    mbData$.seriesIdToTags.set(seriesIdToTags);
  } catch (error) {
    mbData$.loadProgress.state.set('failed');
    mbData$.loadProgress.errorMessage.set(`Encountered error processing tags`);
    console.error(error);
    throw error;
  }

  mbData$.loadProgress.state.set('complete');
}
