import { Catalog } from './catalog.ts';
import type { CatalogEntry, KeyLocation } from './catalog.ts';
import { Message } from './message.ts';
import type { Variant } from './message.ts';
import { untypedKeys } from './schema.ts';

import { lintText } from '@vale-cli/vale';
import type { Alert as ValeAlert } from '@vale-cli/vale';
import { relative } from 'node:path';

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

type Line = {
    entry: CatalogEntry;
    variant: Variant;
};

const firstLine = 2;

export const lintCatalog = async (path: string, options: LintOptions): Promise<Alert[]> => {
    const catalog = await Catalog.read(path);

    if (catalog.errors.length > 0) {
        return catalog.errors.map((error) => ({
            ...at(path, { ...error, keys: [] }),
            check: 'Solstice.CatalogSyntax',
            severity: 'error',
            message: error.message,
        }));
    }

    const alerts: Alert[] = [];

    if (options.requireTypes) {
        for (const untyped of untypedKeys(catalog.value)) {
            alerts.push({
                ...at(path, catalog.locate(untyped.pointer)),
                check: 'Solstice.TypedKeys',
                severity: 'error',
                message: untyped.message,
            });
        }
    }

    const lines: Line[] = [];

    for (const entry of catalog.entries) {
        const message = new Message(entry.value);

        for (const problem of message.problems) {
            alerts.push({ ...at(path, entry), ...problem, severity: 'error' });
        }

        for (const variant of message.variants) {
            lines.push({ entry, variant });
        }
    }

    const document = `[\n${lines
        .map(({ entry, variant }) => JSON.stringify({ [entry.key]: variant.text }))
        .join(',\n')}\n]\n`;
    const valeAlerts =
        lines.length === 0
            ? []
            : await lintText(document, { ext: '.json', args: [`--path=${relative(process.cwd(), path)}`] });

    for (const valeAlert of valeAlerts) {
        const line = lines[valeAlert.Line - firstLine];

        if (!line) {
            throw new Error(`Vale reported line ${valeAlert.Line} of ${path}, which holds no string.`);
        }

        alerts.push({
            ...at(path, line.entry, line.variant.branches),
            check: valeAlert.Check,
            severity: valeAlert.Severity,
            message: valeAlert.Message,
        });
    }

    return alerts.toSorted((a, b) => a.line - b.line || a.column - b.column);
};

const at = (path: string, { line, column, keys }: KeyLocation, branches: string[] = []) => ({
    path,
    line,
    column,
    key: keys.join('.'),
    branches,
});
