#!/usr/bin/env node
import { formatNames, isFormat } from './formats.ts';
import { lintCatalog } from './lint.ts';
import type { Alert } from './lint.ts';

import { sync } from '@vale-cli/vale';
import { parseArgs } from 'node:util';

const usage = `Usage: proof [--require-types] <catalog.json>... [--format <format>]

Lints JSON catalogs of ICU messages against the Solstice style. It syncs the
packages the .vale.ini it finds from the working directory lists, expands
each message into its branches, lints them with Vale, and reports each alert
at its key.

  --format <format>  Read the catalogs as this format:
                       strings   plain strings, nested or flat (the default)
                       formatjs  FormatJS source catalogs, whose descriptions
                                 are linted as prose
  --require-types    Reject every key without an element-type suffix.
  --help             Show this message.`;

const formatAlert = (alert: Alert): string => {
    const key = alert.branches.length > 0 ? `${alert.key} [${alert.branches.join(', ')}]` : alert.key;

    return `${alert.path}:${alert.line}:${alert.column}: ${alert.severity} ${alert.check}: ${key ? `${key}: ` : ''}${alert.message}`;
};

const main = async (): Promise<number> => {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            format: { type: 'string', default: 'strings' },
            'require-types': { type: 'boolean', default: false },
            help: { type: 'boolean', default: false },
        },
    });

    if (values.help) {
        console.log(usage);

        return 0;
    }

    if (positionals.length === 0) {
        console.error(usage);

        return 2;
    }

    const catalogFormat = values.format;

    if (!isFormat(catalogFormat)) {
        console.error(`There's no catalog format '${catalogFormat}'. Use ${formatNames}.`);

        return 2;
    }

    await sync({ ifNeeded: true });

    const results = await Promise.allSettled(
        positionals.map((path) => lintCatalog(path, { requireTypes: values['require-types'], format: catalogFormat })),
    );
    const alerts = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
    const failures: unknown[] = results.flatMap((result) => (result.status === 'rejected' ? [result.reason] : []));

    for (const alert of alerts) {
        console.log(formatAlert(alert));
    }

    for (const failure of failures) {
        console.error(failure instanceof Error ? failure.message : failure);
    }

    if (failures.length > 0) {
        return 2;
    }

    return alerts.some((alert) => alert.severity === 'error') ? 1 : 0;
};

process.exitCode = await main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);

    return 2;
});
