import {RulesListItem} from "@/components/layouts/panes/Rules/RulesListItem.tsx";
import {moveRule} from "@/components/layouts/panes/Rules/utils/moveRule.ts";
import {config$} from "@/state/config.ts";
import {PointerActivationConstraints, PointerSensor} from "@dnd-kit/dom";
import {DragDropProvider} from "@dnd-kit/react";
import {isSortable} from "@dnd-kit/react/sortable";
import {useValue} from "@legendapp/state/react";

export function RulesList() {
  // Trigger component update when rules array updates
  useValue(config$.rules);

  return (
    <div className="flex-1 min-h-0 isolate-scrollbar-context overflow-auto">
      <DragDropProvider
        sensors={(defaults) => [
          ...defaults.filter((sensor) => sensor !== PointerSensor),
          PointerSensor.configure({
            activationConstraints: [
              new PointerActivationConstraints.Distance({value: 8}),
              new PointerActivationConstraints.Delay({value: 100, tolerance: 10}),
            ],
          }),
        ]}
        onDragEnd={(event) => {
          if (event.canceled) {
            return;
          }
          const {source} = event.operation;
          if (isSortable(source)) {
            const {initialIndex, index} = source;
            if (initialIndex !== index) {
              moveRule(initialIndex, index);
            }
          }
        }}
      >
        <ul className="pl-4 py-4 pr-scrollbar-padding-4 space-y-4">
          {config$.rules.map((rule$, index) => (
            <RulesListItem key={rule$.peek().id} rule$={rule$} index={index}/>
          ))}
        </ul>
      </DragDropProvider>
    </div>
  );
}
