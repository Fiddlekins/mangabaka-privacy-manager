import type {ContentRating, TagWeight} from "@/state/mbData.ts";
import {assertTypeEquivalence} from "@/state/utils/assertTypeEquivalence.ts";
import {validateSyncInput} from "@/state/utils/validateSyncInput.ts";
import {observable} from '@legendapp/state';
import {ObservablePersistLocalStorage} from "@legendapp/state/persist-plugins/local-storage";
import {synced} from "@legendapp/state/sync";
import {z} from "zod";

export type TargetState = 'private' | 'public';

export type RuleClauseAll = {
  type: 'all';
};

export type RuleClauseContentRating = {
  type: 'contentRating';
  matchRatings: ContentRating[];
};

export type RuleClauseTag = {
  type: 'tag';
  tagId: number;
  matchTagChildren: boolean;
  matchTagWeight: TagWeight[];
  matchImplicit: boolean;
};

export type RuleClauseUserRating = {
  type: 'userRating';
  matchValue: number;
  comparison: 'gt' | 'gte' | 'eq' | 'lte' | 'lt';
};

export type RuleClause = RuleClauseAll | RuleClauseContentRating | RuleClauseTag | RuleClauseUserRating;

export type Rule = {
  id: string;
  name?: string;
  description?: string;
  operator: 'AND' | 'OR';
  clauses: RuleClause[];
  targetPrivacy: TargetState;
};

type Config$ = {
  exceptions: Record<string, boolean>;
  unsyncedExceptionTargetStates: Record<string, TargetState>;
  rules: Rule[];
}

const TargetStateSchema = z.literal(['private', 'public']);
const TagWeightSchema = z.literal(['core', 'defining', 'recurrent', 'incidental', 'unweighted']);
const ContentRatingSchema = z.literal(['safe', 'suggestive', 'erotica', 'pornographic']);
const ComparisonSchema = z.literal(['gt', 'gte', 'eq', 'lte', 'lt']);
const OperatorSchema = z.literal(['AND', 'OR']);

const RuleClauseAllSchema = z.strictObject({
  type: z.literal('all'),
});
const RuleClauseAllSchemaPartial = z.strictObject({
  type: z.literal('all'),
}).partial();

const RuleClauseContentRatingSchema = z.strictObject({
  type: z.literal('contentRating'),
  matchRatings: z.array(ContentRatingSchema),
});
const RuleClauseContentRatingSchemaPartial = z.strictObject({
  type: z.literal('contentRating'),
  matchRatings: z.array(ContentRatingSchema),
}).partial();

const RuleClauseTagSchema = z.strictObject({
  type: z.literal('tag'),
  tagId: z.number(),
  matchTagChildren: z.boolean(),
  matchTagWeight: z.array(TagWeightSchema),
  matchImplicit: z.boolean(),
});
const RuleClauseTagSchemaPartial = z.strictObject({
  type: z.literal('tag'),
  tagId: z.number(),
  matchTagChildren: z.boolean(),
  matchTagWeight: z.array(TagWeightSchema),
  matchImplicit: z.boolean(),
}).partial();

const RuleClauseUserRatingSchema = z.strictObject({
  type: z.literal('userRating'),
  matchValue: z.number(),
  comparison: ComparisonSchema,
});
const RuleClauseUserRatingSchemaPartial = z.strictObject({
  type: z.literal('userRating'),
  matchValue: z.number(),
  comparison: ComparisonSchema,
}).partial();

const RuleClauseSchema = z.discriminatedUnion('type', [
  RuleClauseAllSchema,
  RuleClauseContentRatingSchema,
  RuleClauseTagSchema,
  RuleClauseUserRatingSchema,
]);
const RuleClauseSchemaPartial = z.discriminatedUnion('type', [
  RuleClauseAllSchemaPartial,
  RuleClauseContentRatingSchemaPartial,
  RuleClauseTagSchemaPartial,
  RuleClauseUserRatingSchemaPartial,
]);

const RuleSchema = z.strictObject({
  id: z.string(),
  name: z.string().optional(),
  description: z.string().optional(),
  operator: OperatorSchema,
  clauses: z.array(RuleClauseSchema),
  targetPrivacy: TargetStateSchema,
});
const RuleSchemaPartial = z.strictObject({
  id: z.string(),
  name: z.string().optional(),
  description: z.string().optional(),
  operator: OperatorSchema,
  clauses: z.array(RuleClauseSchemaPartial),
  targetPrivacy: TargetStateSchema,
}).partial();

const ConfigSchema = z.strictObject({
  exceptions: z.record(z.string(), z.boolean()),
  unsyncedExceptionTargetStates: z.record(z.string(), TargetStateSchema),
  rules: z.array(RuleSchema),
});
const ConfigSchemaPartial = z.strictObject({
  exceptions: z.record(z.string(), z.boolean()),
  unsyncedExceptionTargetStates: z.record(z.string(), TargetStateSchema),
  rules: z.array(RuleSchemaPartial),
}).partial();

assertTypeEquivalence<z.infer<typeof ConfigSchema>, Config$>(true);

const initial: Config$ = {
  exceptions: {},
  unsyncedExceptionTargetStates: {},
  rules: []
};

export const config$ = observable(synced({
    initial,
    persist: {
      name: 'mpm-rules',
      plugin: ObservablePersistLocalStorage,
      transform: {
        load: (value) => {
          const validatedInput = validateSyncInput(ConfigSchema, ConfigSchemaPartial, value);
          if (validatedInput.unsyncedExceptionTargetStates) {
            for (const key of Object.keys(validatedInput.unsyncedExceptionTargetStates)) {
              if (!validatedInput?.exceptions?.[key]) {
                // Unsynced target state for an entry that was removed from the exceptions list before page reload is
                //   cleared away since it seems highly unlikely that a user would expect the app to keep remembering it
                delete validatedInput.unsyncedExceptionTargetStates[key];
              }
            }
          }
          return validatedInput;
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

export function validateImportedConfig(input: unknown) {
  const result = ConfigSchema.safeParse(input);
  if (result.error) {
    return {
      errorMessage: z.prettifyError(result.error),
    };
  } else {
    return {
      data: result.data,
    };
  }
}
