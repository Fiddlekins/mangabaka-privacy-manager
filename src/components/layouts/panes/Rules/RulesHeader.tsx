import {RuleEditor} from "@/components/layouts/panes/Rules/RuleEditor/RuleEditor.tsx";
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
import {config$} from "@/state/config.ts";
import {useValue} from "@legendapp/state/react";
import {PlusIcon, Trash2Icon} from "lucide-react";

function AddRuleButton() {
  return (
    <RuleEditor>
      <Button>
        <PlusIcon/>
        Add Rule
      </Button>
    </RuleEditor>
  );
}

function deleteAllRules() {
  config$.rules.set([]);
}

function DeleteAllRulesButton() {
  const hasRules = useValue(config$.rules).length > 0;
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          disabled={!hasRules}
          variant="destructive"
        >
          <Trash2Icon/>
          Delete All
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete all rules</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete all configured rules.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={deleteAllRules}>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function RulesHeader() {
  return (
    <div
      className="w-full flex justify-end gap-4"
    >
      <DeleteAllRulesButton/>
      <AddRuleButton/>
    </div>
  );
}
