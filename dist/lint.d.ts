import type { Alert as ValeAlert } from '@vale-cli/vale';
export type Severity = ValeAlert['Severity'];
export type Alert = {
    path: string;
    line: number;
    column: number;
    key: string;
    branches: string[];
    check: string;
    severity: Severity;
    message: string;
};
export type LintOptions = {
    requireTypes: boolean;
};
export declare const lintCatalog: (path: string, options: LintOptions) => Promise<Alert[]>;
