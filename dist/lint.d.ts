import type { Format } from './formats.ts';
import type { Alert as ValeAlert } from '@vale-cli/vale';
type Severity = ValeAlert['Severity'];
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
type LintOptions = {
    requireTypes: boolean;
    format: Format;
};
export declare const lintCatalog: (path: string, options: LintOptions) => Promise<Alert[]>;
export {};
