import { generated } from '../scripts/generate.ts';
import { elementTypes } from '../src/element-types.ts';
import type { Case, Ending } from '../src/element-types.ts';

import { readFile, readdir } from 'node:fs/promises';
import { describe, expect, test } from 'vite-plus/test';
import { parse } from 'yaml';

const root = new URL('../', import.meta.url);
const styleDirectory = new URL('vale/styles/Solstice/', root);

const scopesOf = async (rule: string): Promise<string[]> => {
    const parsed: unknown = parse(await readFile(new URL(`${rule}.yml`, styleDirectory), 'utf8'));

    return typeof parsed === 'object' && parsed !== null && 'scope' in parsed && Array.isArray(parsed.scope)
        ? parsed.scope.map(String).toSorted()
        : [];
};

const scopesWith = (property: 'case' | 'ending', value: Case | Ending): string[] =>
    elementTypes
        .filter((type) => type[property] === value)
        .map((type) => type.scope)
        .toSorted();

describe('the Solstice style', () => {
    test.for(Object.entries(generated))('has %s as generated', async ([path, content]) => {
        // When / Then
        expect(await readFile(new URL(path, root), 'utf8')).toBe(content);
    });

    test.for([
        ['TitleCase', 'title'],
        ['SentenceCase', 'sentence'],
    ] as const)('applies %s to every %s-case type and no other', async ([rule, textCase]) => {
        // When / Then
        expect(await scopesOf(rule)).toEqual(scopesWith('case', textCase));
    });

    test.for([
        ['PeriodEnding', 'period'],
        ['NoEnding', 'none'],
        ['TitleEnding', 'noneOrQuestion'],
        ['ButtonEnding', 'noneOrEllipsis'],
        ['EllipsisEnding', 'ellipsis'],
    ] as const)('applies %s to every type that ends with %s and no other', async ([rule, ending]) => {
        // When / Then
        expect(await scopesOf(rule)).toEqual(scopesWith('ending', ending));
    });

    test('names only element types in its rules’ scope lists', async () => {
        // Given
        const known = new Set(elementTypes.map((type) => type.scope));
        const rules = (await readdir(styleDirectory)).filter((file) => file.endsWith('.yml'));

        // When
        const unknown = await Promise.all(
            rules.map(async (rule) =>
                (await scopesOf(rule.replace(/\.yml$/, '')))
                    .filter((scope) => !known.has(scope))
                    .map((scope) => `${rule}: ${scope}`),
            ),
        );

        // Then
        expect(unknown.flat()).toEqual([]);
    });

    test('is what COPY.md describes: every rule cited, every cited check real, every type listed', async () => {
        // Given
        const copy = await readFile(new URL('COPY.md', root), 'utf8');
        const installed = await readFile(new URL('vale/.vale.ini', root), 'utf8');
        const rules = [
            ...(await readdir(styleDirectory))
                .filter((file) => file.endsWith('.yml'))
                .map((file) => `Solstice.${file.replace(/\.yml$/, '')}`),
            ...[...installed.matchAll(/^(alex\.\w+) = YES$/gm)].flatMap((match) => match[1] ?? []),
        ];
        const commandChecks = new Set([
            'Solstice.TypedKeys',
            'Solstice.Whitespace',
            'Solstice.Branches',
            'Solstice.Pronouns',
        ]);

        // When
        const cited = new Set([...copy.matchAll(/`((?:Solstice|alex)\.\w+)`/g)].flatMap((match) => match[1] ?? []));

        // Then
        expect(rules.filter((rule) => !cited.has(rule))).toEqual([]);
        expect([...cited].filter((check) => !rules.includes(check) && !commandChecks.has(check))).toEqual([]);
        expect(elementTypes.filter((type) => !copy.includes(`\`${type.name}\``)).map((type) => type.name)).toEqual([]);
    });
});
