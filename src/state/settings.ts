import {assertTypeEquivalence} from "@/state/utils/assertTypeEquivalence.ts";
import {validateSyncInput} from "@/state/utils/validateSyncInput.ts";
import {observable} from '@legendapp/state';
import {ObservablePersistLocalStorage} from "@legendapp/state/persist-plugins/local-storage"
import {synced} from "@legendapp/state/sync";
import {z} from "zod";

export type ThemeId = 'system' | 'light' | 'dark';

type Settings$ = {
  // languageLocale: 'autodetect';
  themeId: ThemeId;
  displayContentRating: {
    safe: boolean;
    suggestive: boolean;
    erotica: boolean;
    pornographic: boolean;
  };
}

const SettingsSchema = z.strictObject({
  themeId: z.literal(['system', 'light', 'dark']),
  displayContentRating: z.strictObject({
    safe: z.boolean(),
    suggestive: z.boolean(),
    erotica: z.boolean(),
    pornographic: z.boolean(),
  }),
});

// Ideally https://github.com/colinhacks/zod/pull/5928 gets merged so we don't need a duplicate definition for the
//   partial one.
const SettingsSchemaPartial = z.strictObject({
  themeId: z.literal(['system', 'light', 'dark']),
  displayContentRating: z.strictObject({
    safe: z.boolean(),
    suggestive: z.boolean(),
    erotica: z.boolean(),
    pornographic: z.boolean(),
  }).partial(),
}).partial();

assertTypeEquivalence<z.infer<typeof SettingsSchema>, Settings$>(true);

const initial: Settings$ = {
  themeId: 'system',
  displayContentRating: {
    safe: true,
    suggestive: false,
    erotica: false,
    pornographic: false,
  },
};

export const settings$ = observable(synced({
    initial,
    persist: {
      name: 'mpm-settings',
      plugin: ObservablePersistLocalStorage,
      transform: {
        load: (value) => {
          return validateSyncInput(SettingsSchema, SettingsSchemaPartial, value);
        }
      }
    }
  }
));
