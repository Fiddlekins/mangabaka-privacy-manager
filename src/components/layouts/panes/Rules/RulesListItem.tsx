import {RuleEditor} from "@/components/layouts/panes/Rules/RuleEditor/RuleEditor.tsx";
import {moveRule} from "@/components/layouts/panes/Rules/utils/moveRule.ts";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog.tsx";
import {Button} from "@/components/ui/button.tsx";
import {type Rule} from "@/state/config.ts";
import {RestrictToVerticalAxis} from "@dnd-kit/abstract/modifiers";
import {useSortable} from "@dnd-kit/react/sortable";
import type {Observable} from "@legendapp/state";
import {useValue} from "@legendapp/state/react";
import {EditIcon, EyeIcon, GripVerticalIcon, HatGlassesIcon, Trash2Icon} from "lucide-react";
import {memo, useState} from "react";

function MoveRuleButton(
  {
    currentIndex,
    rule$,
  }: {
    currentIndex: number;
    rule$: Observable<Rule>;
  }) {
  const [targetIndex, setTargetIndex] = useState<number | undefined>(undefined);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          className="h-auto w-10 text-2xl text-muted-foreground rounded-r-none px-3"
        >
          {currentIndex + 1}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Move rule</AlertDialogTitle>
          <AlertDialogDescription>
            Moves the rule to the specified position.
          </AlertDialogDescription>
        </AlertDialogHeader>
        asd
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={targetIndex === undefined}
            onClick={() => {
              if (targetIndex !== undefined) {
                moveRule(currentIndex, targetIndex);
              }
            }}>
            Move
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DeleteRuleButton(
  {
    rule$,
  }: {
    rule$: Observable<Rule>;
  }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="icon"
          variant="outline"
        >
          <Trash2Icon/>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete rule</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently this rule.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              rule$.delete();
            }}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function PrivacyIndicator(
  {
    rule$,
  }: {
    rule$: Observable<Rule>;
  }
) {
  const isPrivate = useValue(rule$.targetPrivacy) === 'private';
  let bgClassName: string;
  if (isPrivate) {
    bgClassName = 'bg-neutral-700 dark:bg-neutral-200 text-accent';
  } else {
    bgClassName = 'bg-neutral-200 dark:bg-neutral-800';
  }
  return (
    <div
      className={`w-22 self-center flex gap-2 p-2 rounded-sm text-sm font-medium items-center ${bgClassName}`}
    >
      {isPrivate ? <HatGlassesIcon className="size-4"/> : <EyeIcon className="size-4"/>}
      {isPrivate ? 'Private' : 'Public'}
    </div>
  );
}

export const RulesListItem = memo(function RulesListItem(
  {
    rule$,
    index,
  }: {
    rule$: Observable<Rule>;
    index: number;
  }
) {
  const id = useValue(rule$.id);
  const name = useValue(rule$.name);
  const description = useValue(rule$.description);
  const {ref, handleRef} = useSortable({id, index, modifiers: [RestrictToVerticalAxis]});

  return (
    <li
      ref={ref}
      className="bg-primary-foreground border rounded-md flex items-stretch"
    >
      <MoveRuleButton currentIndex={index} rule$={rule$}/>
      <PrivacyIndicator rule$={rule$}/>
      <div className="grow flex gap-4 p-2 items-center">
        <div className="flex flex-col">
          <div className="font-bold">{name}</div>
          <div className="text-xs">{description}</div>
        </div>
        <div className="grow"></div>
        <div className="font-mono">
          {id}
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-min">
          <RuleEditor editRuleId={id}>
            <Button size="icon" variant="outline" className="">
              <EditIcon/>
            </Button>
          </RuleEditor>
          <DeleteRuleButton rule$={rule$}/>
        </div>
      </div>
      <Button ref={handleRef} variant="ghost" className="w-4 h-auto rounded-l-none">
        <GripVerticalIcon/>
      </Button>
    </li>
  )
});
