export type CaseType = 'OA' | 'RA' | 'MA' | 'PT';

export type Division = 'Division A' | 'Division B' | 'Division C' | 'Division D';

export enum DecisionOutcome {
    IN_FAVOUR = "In Favour",
    AGAINST = "Against",
    PARTIALLY_IN_FAVOUR = "Partially In Favour",
    SETTLED = "Settled/Withdrawn",
    REMANDED = "Remanded",
}

export interface Case {
    id: string;
    caseType: CaseType;
    typeOfCase: string;
    caseNumber: string;
    division: Division;
    applicantName: string;
    draftReplyReceived: 'Yes' | 'No';
    nextHearingDate: string; // YYYY-MM-DD
    dateOfDecision?: string; // YYYY-MM-DD
    decisionOutcome?: DecisionOutcome;
}
