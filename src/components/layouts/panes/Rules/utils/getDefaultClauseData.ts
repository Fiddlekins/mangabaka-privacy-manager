import type {RuleClause} from "@/state/config.ts";

export function getDefaultClauseData(clauseType: string): RuleClause {
  switch (clauseType) {
    case 'all':
      return {
        type: clauseType,
      };
    case 'contentRating':
      return {
        type: clauseType,
        matchRatings: [],
      };
    case 'tag':
      return {
        type: clauseType,
        tagId: -1,
        matchTagChildren: false,
        matchTagWeight: [],
        matchImplicit: false,
      };
    case 'userRating':
      return {
        type: clauseType,
        matchValue: 0,
        comparison: 'eq',
      };
    default:
      throw new Error(`Unknown clause type: ${clauseType}`);
  }
}
