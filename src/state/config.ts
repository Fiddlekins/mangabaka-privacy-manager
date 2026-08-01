import {isValidObject} from "@/state/utils/validation/isValidObject.ts";
import {isValidString} from "@/state/utils/validation/isValidString.ts";
import {observable} from '@legendapp/state';
import {ObservablePersistLocalStorage} from "@legendapp/state/persist-plugins/local-storage";
import {synced} from "@legendapp/state/sync";
import {isValidBoolean} from "./utils/validation/isValidBoolean.ts";
import {validate} from "./utils/validation/validate.ts";

export type TargetState = 'private' | 'public';

export const config$ = observable(synced({
    initial: {
      exceptions: {} as Record<string, boolean>,
      unsyncedExceptionTargetStates: {} as Record<string, TargetState>,
    },
    persist: {
      name: 'mpm-rules',
      plugin: ObservablePersistLocalStorage,
      transform: {
        load: (value) => {
          validate(value, 'exceptions', isValidObject());
          if (value.exceptions) {
            for (const key of Object.keys(value.exceptions)) {
              validate(value.exceptions, key, isValidBoolean());
            }
          }
          validate(value, 'unsyncedExceptionTargetStates', isValidObject());
          if (value.unsyncedExceptionTargetStates) {
            for (const key of Object.keys(value.unsyncedExceptionTargetStates)) {
              if (value.exceptions[key]) {
                validate(value.unsyncedExceptionTargetStates, key, isValidString({oneOf: ['private', 'public']}));
              } else {
                // Unsynced target state for an entry that was removed from the exceptions list before page reload is
                //   cleared away since it seems highly unlikely that a user would expect the app to keep remembering it
                delete value.unsyncedExceptionTargetStates[key];
              }
            }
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

          if (value.exceptions) {
            for (const [seriesId, isException] of Object.entries(value.exceptions)) {
              if (!isException) {
                delete value.exceptions[seriesId];
                value.exceptions[seriesId] = undefined;
              }
            }
          }
          return value;
        }
      }
    }
  }
));
