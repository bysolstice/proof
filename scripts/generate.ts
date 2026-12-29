import { elementTypes, keyPattern, longerTypes } from '../src/element-types.ts';
import type { ElementType } from '../src/element-types.ts';
import { catalogSchema, formatJsCatalogSchema } from '../src/schema.ts';

import { readFile, writeFile } from 'node:fs/promises';
import { Document, parseDocument } from 'yaml';

const root = new URL('../', import.meta.url);

const keyIs = (types: ElementType[]): string => `(toString($key) =~ r/${keyPattern(types)}/)`;

const expression = (type: ElementType): string => {
    const longer = longerTypes(type);
    const tests = ['(typeOf($this) == "string")', keyIs([type]), ...(longer.length > 0 ? [`!${keyIs(longer)}`] : [])];

    return `search(${tests.join(' && ')})`;
};

const view = new Document({
    engine: 'dasel',
    scopes: elementTypes.map((type) => ({ name: type.scope, expr: expression(type), type: 'md' })),
});

view.commentBefore = ' Generated from src/element-types.ts by `pnpm run generate`.';

const scopes: Record<string, (type: ElementType) => boolean> = {
    TitleCase: (type) => type.case === 'title',
    SentenceCase: (type) => type.case === 'sentence',
    LowerCase: (type) => type.case === 'lower',
    PeriodEnding: (type) => type.ending === 'period',
    DescriptionEnding: (type) => type.ending === 'periodOrQuestion',
    NoEnding: (type) => type.ending === 'none',
    TitleEnding: (type) => type.ending === 'noneOrQuestion',
    ButtonEnding: (type) => type.ending === 'noneOrEllipsis',
    EllipsisEnding: (type) => type.ending === 'ellipsis',
};

const ruleWithScope = async ([rule, takes]: [string, (type: ElementType) => boolean]): Promise<[string, string]> => {
    const path = `vale/styles/Solstice/${rule}.yml`;
    const document = parseDocument(await readFile(new URL(path, root), 'utf8'));

    document.set(
        'scope',
        elementTypes.filter(takes).map((type) => type.scope),
    );

    return [path, document.toString({ lineWidth: 0 })];
};

const generated: [string, string][] = [
    ['catalog.schema.json', `${JSON.stringify(catalogSchema, null, 4)}\n`],
    ['formatjs-catalog.schema.json', `${JSON.stringify(formatJsCatalogSchema, null, 4)}\n`],
    ['vale/styles/config/views/Solstice.yml', view.toString({ lineWidth: 0 })],
    ...(await Promise.all(Object.entries(scopes).map(ruleWithScope))),
];

await Promise.all(generated.map(([path, content]) => writeFile(new URL(path, root), content)));
