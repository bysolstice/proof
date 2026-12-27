import { Catalog } from './catalog.js';
import { Message } from './message.js';
import { untypedKeys } from './schema.js';
import { lintText } from '@vale-cli/vale';
import { relative } from 'node:path';
const firstLine = 2;
export const lintCatalog = async (path, options) => {
    const catalog = await Catalog.read(path);
    if (catalog.errors.length > 0) {
        return catalog.errors.map((error) => ({
            ...at(path, { ...error, keys: [] }),
            check: 'Solstice.CatalogSyntax',
            severity: 'error',
            message: error.message,
        }));
    }
    const alerts = [];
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
    const lines = [];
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
    const valeAlerts = lines.length === 0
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
const at = (path, { line, column, keys }, branches = []) => ({
    path,
    line,
    column,
    key: keys.join('.'),
    branches,
});
