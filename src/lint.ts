import { Catalog } from './catalog.ts';
import type { CatalogEntry, KeyLocation } from './catalog.ts';
import { keyPattern, patternType } from './element-types.ts';
import { formats } from './formats.ts';
import type { Format } from './formats.ts';
import { Message } from './message.ts';
import { untypedKeys } from './schema.ts';

import { lintText } from '@vale-cli/vale';
import type { Alert as ValeAlert } from '@vale-cli/vale';
import { toMarkdown } from 'mdast-util-to-markdown';
import { relative } from 'node:path';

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

type Line = {
    entry: CatalogEntry;
    text: string;
    branches: string[];
};

type ValeDocument = {
    build: (lines: Line[]) => string;
    ext: string;
    pathSuffix: string;
    indexOf: (line: number) => number;
};

const jsonDocument: ValeDocument = {
    build: (lines) => `[\n${lines.map(({ entry, text }) => JSON.stringify({ [entry.key]: text })).join(',\n')}\n]\n`,
    ext: '.json',
    pathSuffix: '',
    indexOf: (line) => line - 2,
};

const markdownDocument: ValeDocument = {
    build: (lines) =>
        toMarkdown({
            type: 'root',
            children: lines.map(({ text }) => ({
                type: 'paragraph',
                children: [{ type: 'text', value: text.replaceAll(/\s+/gu, ' ').trim() }],
            })),
        }),
    ext: '.md',
    pathSuffix: '.md',
    indexOf: (line) => (line - 1) / 2,
};

const descriptionBranch = 'description';

const patternKey = new RegExp(keyPattern([patternType]), 'u');

const quotedTexts = (pattern: string): string[] =>
    [...pattern.matchAll(/'((?:[^']|'')+)'/gu)].map((match) => (match[1] ?? '').replaceAll("''", "'"));

const lintLines = async (path: string, lines: Line[], document: ValeDocument): Promise<Alert[]> => {
    if (lines.length === 0) {
        return [];
    }

    const virtualPath = `${relative(process.cwd(), path)}${document.pathSuffix}`;
    const valeAlerts = await lintText(document.build(lines), { ext: document.ext, args: [`--path=${virtualPath}`] });

    return valeAlerts.map((valeAlert) => {
        const line = lines[document.indexOf(valeAlert.Line)];

        if (!line) {
            throw new Error(`Vale reported line ${valeAlert.Line} of ${path}, which holds no string.`);
        }

        return {
            ...at(path, line.entry, line.branches),
            check: valeAlert.Check,
            severity: valeAlert.Severity,
            message: valeAlert.Message,
        };
    });
};

export const lintCatalog = async (path: string, options: LintOptions): Promise<Alert[]> => {
    const catalog = await Catalog.read(path);
    const format = formats[options.format];
    const reading = format.read(catalog);

    if (reading.errors.length > 0) {
        return reading.errors.map((error) => ({
            ...at(path, { ...error, keys: [] }),
            check: 'Solstice.CatalogSyntax',
            severity: 'error',
            message: error.message,
        }));
    }

    const alerts: Alert[] = [];

    if (options.requireTypes) {
        for (const untyped of untypedKeys(catalog.value, format.schema)) {
            alerts.push({
                ...at(path, catalog.locate(untyped.pointer)),
                check: 'Solstice.TypedKeys',
                severity: 'error',
                message: untyped.message,
            });
        }
    }

    const messageLines: Line[] = [];

    for (const entry of reading.messages) {
        if (patternKey.test(entry.key)) {
            messageLines.push(...quotedTexts(entry.value).map((text) => ({ entry, text, branches: [] })));
            continue;
        }

        const message = new Message(entry.value);

        for (const problem of message.problems) {
            alerts.push({ ...at(path, entry), ...problem, severity: 'error' });
        }

        for (const variant of message.variants) {
            messageLines.push({ entry, ...variant });
        }
    }

    const descriptionLines = reading.descriptions
        .filter((entry) => entry.value.trim() !== '')
        .map((entry) => ({ entry, text: entry.value, branches: [descriptionBranch] }));
    const linted = await Promise.all([
        lintLines(path, messageLines, jsonDocument),
        lintLines(path, descriptionLines, markdownDocument),
    ]);

    return [...alerts, ...linted.flat()].toSorted((a, b) => a.line - b.line || a.column - b.column);
};

const at = (path: string, { line, column, keys }: KeyLocation, branches: string[] = []) => ({
    path,
    line,
    column,
    key: keys.join('.'),
    branches,
});
