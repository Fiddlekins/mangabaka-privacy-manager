import {observable} from '@legendapp/state';
import {ObservablePersistLocalStorage} from "@legendapp/state/persist-plugins/local-storage"
import {synced} from "@legendapp/state/sync";
import {isValidBoolean} from "./utils/validation/isValidBoolean.ts";
import {isValidString} from "./utils/validation/isValidString.ts";
import {validate} from "./utils/validation/validate.ts";

export const settings$ = observable(synced({
    initial: {
      // languageLocale: 'autodetect',
      themeId: 'system',
      displayContentRating: {
        safe: true,
        suggestive: false,
        erotica: false,
        pornographic: false,
      },
    },
    persist: {
      name: 'mpm-settings',
      plugin: ObservablePersistLocalStorage,
      transform: {
        load: (value) => {
          // validate(value, 'languageLocale', isValidString());
          validate(value, 'themeId', isValidString({oneOf: ['system', 'light', 'dark']}));
          validate(value.displayContentRating, 'safe', isValidBoolean());
          validate(value.displayContentRating, 'suggestive', isValidBoolean());
          validate(value.displayContentRating, 'erotica', isValidBoolean());
          validate(value.displayContentRating, 'pornographic', isValidBoolean());
          return value;
        }
      }
    }
  }
));
