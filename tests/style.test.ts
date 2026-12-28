import { elementTypes } from '../src/element-types.ts';

import { config } from '@vale-cli/vale';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vite-plus/test';
import { parse } from 'yaml';

const root = new URL('../', import.meta.url);
const styleDirectory = new URL('vale/styles/Solstice/', root);

const propertyOf = (value: unknown, key: string): unknown =>
    typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;

const listOf = async (rule: string, key: 'scope' | 'tests'): Promise<unknown[]> => {
    const list = propertyOf(parse(await readFile(new URL(`${rule}.yml`, styleDirectory), 'utf8')), key);

    return Array.isArray(list) ? list : [];
};

const scopesOf = async (rule: string): Promise<string[]> => (await listOf(rule, 'scope')).map(String).toSorted();

const markdownCasesOf = async (rule: string): Promise<string[]> => {
    const kinds = (await listOf(rule, 'tests')).flatMap((testCase) =>
        propertyOf(testCase, 'format') === 'md' ? [propertyOf(testCase, 'want') === '' ? 'passing' : 'failing'] : [],
    );

    return [...new Set(kinds)].toSorted();
};

describe('the Solstice style', () => {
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

    test('gives every rule it turns on for Markdown and MDX a failing and a passing Markdown case', async () => {
        // Given
        const { SChecks } = await config({ config: fileURLToPath(new URL('vale/.vale.ini', root)) });
        const rules = Object.entries(propertyOf(SChecks, '*.{md,mdx}') ?? {}).flatMap(([check, on]) =>
            on === true && check.startsWith('Solstice.') ? [check.replace('Solstice.', '')] : [],
        );

        // When
        const cases = Object.fromEntries(
            await Promise.all(rules.map(async (rule) => [rule, await markdownCasesOf(rule)] as const)),
        );

        // Then
        expect(rules).not.toEqual([]);
        expect(cases).toEqual(Object.fromEntries(rules.map((rule) => [rule, ['failing', 'passing']])));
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
