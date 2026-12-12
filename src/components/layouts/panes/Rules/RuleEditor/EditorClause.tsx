import {TagPicker} from "@/components/layouts/panes/Rules/RuleEditor/TagPicker.tsx";
import {getDefaultClauseData} from "@/components/layouts/panes/Rules/utils/getDefaultClauseData.ts";
import {Button} from "@/components/ui/button.tsx";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select.tsx";
import type {
  RuleClause,
  RuleClauseAll,
  RuleClauseContentRating,
  RuleClauseTag,
  RuleClauseUserRating
} from "@/state/config.ts";
import type {Observable} from "@legendapp/state";
import {Switch, useValue} from "@legendapp/state/react";
import {MinusCircleIcon} from "lucide-react";
import * as React from "react";
import {useCallback} from "react";

const clauseTypeMap: Record<RuleClause['type'], string> = {
  all: 'All',
  contentRating: 'Content Rating',
  tag: 'Tag',
  userRating: 'User Rating',
};
const clauseTypes = Object.keys(clauseTypeMap) as RuleClause['type'][];
const clauseTypeLabels = clauseTypes.map((clauseType) => {
  return {
    clauseType,
    label: clauseTypeMap[clauseType],
  };
});

function ClauseAllContent(
  {
    clause$,
  }: {
    clause$: Observable<RuleClauseAll>;
  }
) {

  return (
    <div className="text-sm text-muted-foreground">
      Matches all series
    </div>
  );
}

function ClauseContentRatingContent(
  {
    clause$,
  }: {
    clause$: Observable<RuleClauseContentRating>;
  }
) {

  return (
    <div>
      all
    </div>
  );
}

function ClauseTagContent(
  {
    clause$,
  }: {
    clause$: Observable<RuleClauseTag>;
  }
) {

  return (
    <div>
      <TagPicker tagId$={clause$.tagId}/>
    </div>
  );
}

function ClauseUserRatingContent(
  {
    clause$,
  }: {
    clause$: Observable<RuleClauseUserRating>;
  }
) {

  return (
    <div>
      all
    </div>
  );
}

export function EditorClause(
  {
    clause$,
  }: {
    clause$: Observable<RuleClause>;
  }
) {
  const type = useValue(clause$.type);
  const onClauseDelete = useCallback(() => {
    clause$.delete();
  }, [clause$]);
  const onClauseTypeChange = useCallback((value: string) => {
    clause$.set(getDefaultClauseData(value));
  }, [clause$]);

  return (
    <div className="flex gap-1 items-center">
      <Button
        size="icon"
        variant="ghost"
        className="size-6 rounded-full text-muted-foreground"
        onClick={onClauseDelete}
      >
        <MinusCircleIcon/>
      </Button>
      <div className="grow border p-0.5 rounded-md bg-primary-foreground flex flex-col md:flex-row gap-2 items-center">
        <Select
          value={type}
          onValueChange={onClauseTypeChange}
        >
          <SelectTrigger size="sm" className="w-full md:max-w-36 bg-background">
            <SelectValue placeholder="Select clause type"/>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Clause Type</SelectLabel>
              {
                clauseTypeLabels.map(({clauseType, label}) => {
                  return (
                    <SelectItem value={clauseType}>{label}</SelectItem>
                  );
                })
              }
            </SelectGroup>
          </SelectContent>
        </Select>
        <Switch value={type}>
          {{
            'all': () => <ClauseAllContent clause$={clause$ as Observable<RuleClauseAll>}/>,
            'contentRating': () => <ClauseContentRatingContent
              clause$={clause$ as Observable<RuleClauseContentRating>}/>,
            'tag': () => <ClauseTagContent clause$={clause$ as Observable<RuleClauseTag>}/>,
            'userRating': () => <ClauseUserRatingContent clause$={clause$ as Observable<RuleClauseUserRating>}/>,
            default: () => <div>Error: unexpected app state</div>,
          }}
        </Switch>
      </div>
    </div>
  );
}
