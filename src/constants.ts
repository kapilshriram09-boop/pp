import { CaseType, Division, DecisionOutcome } from './types';

export const CASE_TYPES: CaseType[] = ['OA', 'RA', 'MA', 'PT'];
export const DIVISIONS: Division[] = ['Division A', 'Division B', 'Division C', 'Division D'];
export const DECISION_OUTCOMES: DecisionOutcome[] = Object.values(DecisionOutcome);
export const DRAFT_REPLY_OPTIONS: ('Yes' | 'No')[] = ['Yes', 'No'];
