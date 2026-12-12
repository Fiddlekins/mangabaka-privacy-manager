import {RulesList} from "@/components/layouts/panes/Rules/RulesList.tsx";
import {getRuleId} from "@/components/layouts/panes/Rules/utils/getRuleId.ts";
import {Button} from "@/components/ui/button.tsx";
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {config$} from "@/state/config.ts";
import {useValue} from "@legendapp/state/react";

function setDefaultRules() {
  config$.rules.set([
    {
      id: getRuleId(),
      name: "Show safe series",
      operator: 'AND',
      clauses: [
        {
          type: 'contentRating',
          matchRatings: ['safe'],
        },
      ],
      targetPrivacy: 'public',
    },
    {
      id: getRuleId(),
      name: "Default to private",
      description: 'Fallback rule that privates all series that do not match a higher priority rule',
      operator: 'AND',
      clauses: [
        {
          type: 'all',
        },
      ],
      targetPrivacy: 'private',
    },
  ]);
}

function NoRulesContent() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div className="w-full max-w-lg pb-32">
        <Card>
          <CardHeader>
            <CardTitle>No rules defined</CardTitle>
            <CardDescription>
              Rules automatically classify a series as private or public
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p>
                You can use rules to automatically set the privacy state of a series based on its properties, such as
                content rating or tags.
              </p>
              <p>
                Get started by defining rules of your own, or use the default rules as an example to build from.
              </p>
            </div>
          </CardContent>
          <CardFooter className="justify-end ">
            <Button onClick={setDefaultRules}>
              Use default rules
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

function RulesContent() {
  return (
    <RulesList/>
  );
}

export function Rules() {
  const hasRules = useValue(() => config$.rules.get().length !== 0);
  if (hasRules) {
    return (<RulesContent/>);
  }
  return (<NoRulesContent/>);
}
