import {config$} from "@/state/config.ts";

export function moveRule(indexSrc: number, indexDst: number) {
  const rules = config$.rules.peek().slice();
  const rule = rules[indexSrc];
  if (!rule) {
    throw new Error("moveRule called on out of bounds rule");
  }
  rules.splice(indexSrc, 1);
  rules.splice(indexDst, 0, rule);
  config$.rules.set(rules);
}
