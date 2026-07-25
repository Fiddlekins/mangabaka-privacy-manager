import {isValidObject} from "@/state/utils/validation/isValidObject.ts";
import {observable} from '@legendapp/state';
import {ObservablePersistLocalStorage} from "@legendapp/state/persist-plugins/local-storage"
import {synced} from "@legendapp/state/sync";
import {isValidBoolean} from "./utils/validation/isValidBoolean.ts";
import {validate} from "./utils/validation/validate.ts";

export const rules$ = observable(synced({
    initial: {
      exceptions: {} as Record<string, boolean>,
    },
    persist: {
      name: 'mpm-rules',
      plugin: ObservablePersistLocalStorage,
      transform: {
        load: (value) => {
          validate(value, 'exceptions', isValidObject());
          for (const key of Object.keys(value.exceptions)) {
            validate(value.exceptions, key, isValidBoolean());
          }
          return value;
        },
        save: (value) => {
          // If I'm being perfectly honest the documentation (and design?) of this part of LegendState is terrible.
          // transform.load receives the entire state, transform.save receives only the data that has changed.
          // The docs demonstrate deleting and adding properties to mutate the value in the save function - this does
          //   not work, as additional properties are ignored and deleted ones are overridden by the initial value.
          // Fortunately for my purposes of reducing the size of JSON blob stored for this by omitting false values
          //   we can apparently assign undefined and that works.
          for (const [seriesId, isException] of Object.entries(value.exceptions)) {
            if (!isException) {
              delete value.exceptions[seriesId];
              value.exceptions[seriesId] = undefined;
            }
          }
          return value;
        }
      }
    }
  }
));
