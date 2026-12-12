import {PrivacySwitch} from "@/components/blocks/PrivacySwitch.tsx";
import {EditorClause} from "@/components/layouts/panes/Rules/RuleEditor/EditorClause.tsx";
import {getDefaultClauseData} from "@/components/layouts/panes/Rules/utils/getDefaultClauseData.ts";
import {getRuleId} from "@/components/layouts/panes/Rules/utils/getRuleId.ts";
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
import {Field, FieldLabel} from "@/components/ui/field.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {LazyTooltip} from "@/components/ui/tooltip.tsx";
import {config$, type Rule} from "@/state/config.ts";
import {type Observable, observable} from "@legendapp/state";
import {useValue} from "@legendapp/state/react";
import {PlusIcon} from "lucide-react";
import * as React from "react";
import {type ChangeEventHandler, type ReactNode, useCallback, useRef, useState} from "react";

function simpleDeepClone<T extends object>(input: T): T {
  return JSON.parse(JSON.stringify(input));
}

function initRule(editRuleId?: string) {
  if (editRuleId) {
    const existingRule = config$.rules.peek().find((rule) => rule.id === editRuleId);
    if (!existingRule) {
      throw new Error(`Rule ${editRuleId} not found.`);
    }
    return observable(simpleDeepClone(existingRule));
  }
  const newRule: Rule = {
    id: getRuleId(),
    operator: 'AND',
    clauses: [],
    targetPrivacy: 'private',
  };
  return observable(newRule);
}

function saveRule(rule: Rule) {
  const existingRule$ = config$.rules.find((rule$) => rule$.peek().id === rule.id);
  if (existingRule$) {
    existingRule$.set(rule);
  } else {
    config$.rules.unshift(rule);
  }
}

function EditorName(
  {
    rule$,
  }: {
    rule$: Observable<Rule>;
  }
) {
  const name = useValue(rule$.name);
  const onChange = useCallback<ChangeEventHandler<HTMLInputElement, HTMLInputElement>>(
    (e) => {
      rule$.name.set(e.target.value);
    }, [rule$]
  );
  return (
    <Field>
      <FieldLabel htmlFor="input-field-rulename">Name</FieldLabel>
      <Input
        id="input-field-rulename"
        type="text"
        placeholder="Rule name"
        value={name}
        onChange={onChange}
      />
    </Field>
  );
}

function EditorDescription(
  {
    rule$,
  }: {
    rule$: Observable<Rule>;
  }
) {
  const description = useValue(rule$.description);
  const onChange = useCallback<ChangeEventHandler<HTMLTextAreaElement, HTMLTextAreaElement>>(
    (e) => {
      rule$.description.set(e.target.value);
    }, [rule$]
  );
  return (
    <Field>
      <FieldLabel htmlFor="input-field-description">Description</FieldLabel>
      <Textarea
        id="input-field-description"
        placeholder="A description or note can help remind you of the purpose of the rule"
        value={description}
        onChange={onChange}
      />
    </Field>
  );
}

function EditorTargetPrivacy(
  {
    rule$,
  }: {
    rule$: Observable<Rule>;
  }
) {
  const targetPrivacy = useValue(rule$.targetPrivacy);
  const onClick = useCallback(() => {
    if (rule$.targetPrivacy.peek() === 'private') {
      rule$.targetPrivacy.set('public');
    } else {
      rule$.targetPrivacy.set('private');
    }
  }, [rule$]);
  return (
    <Field className="h-full">
      <FieldLabel>Target Privacy</FieldLabel>
      <div className="h-full">
        {/* wrapped in div to negate the width override from Field */}
        <PrivacySwitch
          isPrivate={targetPrivacy === 'private'}
          onClick={onClick}
          className="h-full"
        />
      </div>
    </Field>
  );
}

function ClauseOperatorButton(
  {
    rule$,
  }: {
    rule$: Observable<Rule>;
  }
) {
  const operator = useValue(rule$.operator);
  const onClick = useCallback(() => {
    rule$.operator.set(prev => prev === 'AND' ? 'OR' : 'AND');
  }, [rule$]);
  return (
    <LazyTooltip
      content={(
        <p>
          {operator === 'AND' ? 'The rule executes when ALL clauses apply' : 'The rule executes when ANY clause applies'}
        </p>
      )}
    >
      <Button
        variant="outline"
        className="w-16"
        onClick={onClick}
      >
        {operator}
      </Button>
    </LazyTooltip>
  );
}

function EditorClauses(
  {
    rule$,
  }: {
    rule$: Observable<Rule>;
  }
) {
  const clauses = useValue(rule$.clauses);
  const onAddClause = useCallback(() => {
    rule$.clauses.push(getDefaultClauseData('contentRating'));
  }, [rule$]);
  return (
    <Field className="min-h-0">
      <FieldLabel>Clauses</FieldLabel>
      <div className="flex flex-col gap-2 min-h-0">
        <div className="flex flex-col gap-2 overflow-y-auto min-h-0 pl-0.5">
          {rule$.clauses.map((clause$) => {
            return (
              <EditorClause clause$={clause$}/>
            );
          })}
        </div>
        <div className="flex justify-between">
          <Button
            variant="secondary"
            className=""
            onClick={onAddClause}
          >
            <PlusIcon/>
            Add Clause
          </Button>
          {clauses.length > 1 && (
            <ClauseOperatorButton rule$={rule$}/>
          )}
        </div>
      </div>
    </Field>
  );
}

function RuleEditorInstance(
  {
    editRuleId,
  }: {
    editRuleId?: string;
  }
) {
  const isEdit = editRuleId !== undefined;
  // For the lifetime of this editor instance, create a local rule state to edit and commit it to global state if the
  //   modal ends without being cancelled.
  const {current: rule$} = useRef(initRule(editRuleId));

  return (
    <AlertDialogContent size="lg" className="h-full max-h-192 grid-rows-[auto_1fr_auto]">
      <AlertDialogHeader>
        <AlertDialogTitle>
          {isEdit ? 'Edit Rule' : 'Add New Rule'}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {isEdit ? '' : 'A new rule will be created at the top of the list'}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <div className="flex flex-col gap-4 min-h-0">
        <div className="flex gap-4">
          <EditorName rule$={rule$}/>
          <div className="shrink h-full">
            <EditorTargetPrivacy rule$={rule$}/>
          </div>
        </div>
        <EditorDescription rule$={rule$}/>
        <EditorClauses rule$={rule$}/>
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction
          onClick={() => {
            saveRule(rule$.peek());
          }}
        >
          Save Rule
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}

export function RuleEditor(
  {
    editRuleId,
    children,
  }: {
    editRuleId?: string;
    children?: ReactNode;
  }
) {
  // Unmount content when not open to force fresh rule data clone/init when opening menu
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        {children}
      </AlertDialogTrigger>
      {open && (<RuleEditorInstance editRuleId={editRuleId}/>)}
    </AlertDialog>
  );
}
