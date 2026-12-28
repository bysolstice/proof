import { Message, maxVariants } from '../src/message.ts';

import { describe, expect, test } from 'vite-plus/test';

const checks = (source: string): string[] => new Message(source).problems.map((problem) => problem.check);

describe('Message', () => {
    test('expands each plural branch, with # as the branch’s number', () => {
        // Given
        const message = new Message('{count, plural, =0 {No keys} one {# key} other {# keys}}');

        // When / Then
        expect(message.variants).toEqual([
            { text: 'No keys', branches: ['count: =0'] },
            { text: '1 key', branches: ['count: one'] },
            { text: '2 keys', branches: ['count: other'] },
        ]);
    });

    test('gives each ordinal branch a number of its own category', () => {
        // Given
        const message = new Message('{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}');

        // When / Then
        expect(message.variants.map((variant) => variant.text)).toEqual(['1st', '2nd', '3rd', '0th']);
    });

    test('subtracts the offset from an exact branch’s number', () => {
        // Given
        const message = new Message('{count, plural, offset:1 =2 {You and # other} other {You and # others}}');

        // When / Then
        expect(message.variants).toEqual([
            { text: 'You and 1 other', branches: ['count: =2'] },
            { text: 'You and 2 others', branches: ['count: other'] },
        ]);
    });

    test('combines the branches of nested and sibling selectors', () => {
        // Given
        const message = new Message(
            '{role, select, owner {{count, plural, one {# owner} other {# owners}}} other {Members}} in {workspace}',
        );

        // When / Then
        expect(message.variants).toEqual([
            { text: '1 owner in 2', branches: ['role: owner', 'count: one'] },
            { text: '2 owners in 2', branches: ['role: owner', 'count: other'] },
            { text: 'Members in 2', branches: ['role: other'] },
        ]);
    });

    test('writes every value as a numeral and keeps the text inside tags', () => {
        // Given
        const message = new Message('Paid {amount, number} on {date, date} by <link>{name}</link>');

        // When / Then
        expect(message.variants).toEqual([{ text: 'Paid 2 on 2 by 2', branches: [] }]);
    });

    test('reports a message that doesn’t parse, and expands nothing', () => {
        // Given / When
        const message = new Message('{count, plural, one {# key}}');

        // Then
        expect(message.variants).toEqual([]);
        expect(message.problems.map((problem) => problem.check)).toEqual(['Solstice.MessageSyntax']);
    });

    test('caps the strings a message expands to', () => {
        // Given
        const options = Array.from({ length: 5 }, (_, i) => `v${i} {x}`).join(' ');

        // When
        const message = new Message(`{a, select, ${options} other {y}} {b, select, ${options} other {y}}`);

        // Then
        expect(36).toBeGreaterThan(maxVariants);
        expect(message.variants).toEqual([]);
        expect(message.problems).toEqual([
            {
                check: 'Solstice.Branches',
                message: `This message expands to 36 strings. Keep it to ${maxVariants} or split it into keys.`,
            },
        ]);
    });

    test('reports space at either end', () => {
        // When / Then
        expect(checks('Saved ')).toEqual(['Solstice.Whitespace']);
        expect(checks(' Saved')).toEqual(['Solstice.Whitespace']);
    });

    test('reports every gendered pronoun outside a pronoun select, even inside a plural or another select', () => {
        // When / Then
        expect(checks('He told her and him.')).toEqual(['Solstice.Pronouns', 'Solstice.Pronouns', 'Solstice.Pronouns']);
        expect(checks('{role, select, owner {She owns it.} other {They own it.}}')).toEqual(['Solstice.Pronouns']);
        expect(checks('{count, plural, one {He has # key.} other {She has # keys.}}')).toEqual([
            'Solstice.Pronouns',
            'Solstice.Pronouns',
        ]);
    });

    test('reports a gendered pronoun inside a tag', () => {
        // When / Then
        expect(checks('<link>Ask her</link> to sign in.')).toEqual(['Solstice.Pronouns']);
    });

    test('takes a pronoun select inside a tag', () => {
        // When / Then
        expect(checks('<link>Ask {pronoun, select, female {her} male {him} other {them}}</link> to sign in.')).toEqual(
            [],
        );
    });

    test('takes a gendered pronoun inside a pronoun select and words that only contain one', () => {
        // When / Then
        expect(checks('Ask {pronoun, select, female {her} male {him} other {them}} to sign in here.')).toEqual([]);
    });

    test('reports a bold tag', () => {
        // When / Then
        expect(checks('You can’t <b>undo</b> this.')).toEqual(['Solstice.Bold']);
    });
});
