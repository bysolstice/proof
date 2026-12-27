import {
    isLiteralElement,
    isPluralElement,
    isPoundElement,
    isSelectElement,
    isTagElement,
    parse,
} from '@formatjs/icu-messageformat-parser';
import type { MessageFormatElement, PluralElement } from '@formatjs/icu-messageformat-parser';

export const maxVariants = 20;

export const sampleValue = 2;

const pluralCandidates = [sampleValue, ...Array.from({ length: 101 }, (_, n) => n)];

export type Variant = {
    text: string;
    branches: string[];
};

export type MessageProblem = {
    check: string;
    message: string;
};

const genderedPronoun = /\b(?:he|she|him|her|his|hers|himself|herself)\b/gi;
const boldTags = new Set(['b', 'strong']);

export class Message {
    readonly variants: Variant[];
    readonly problems: MessageProblem[];

    constructor(source: string) {
        let elements: MessageFormatElement[];

        try {
            elements = parse(source, { requiresOtherClause: true });
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);

            this.variants = [];
            this.problems = [
                { check: 'Solstice.MessageSyntax', message: `This isn't a valid ICU message: ${reason}.` },
            ];

            return;
        }

        const count = countVariants(elements);

        this.variants = count > maxVariants ? [] : expand(elements);
        this.problems = findProblems(source, elements, count);
    }
}

const findProblems = (source: string, elements: MessageFormatElement[], count: number): MessageProblem[] => {
    const problems: MessageProblem[] = [];

    if (source.trim() !== source) {
        problems.push({
            check: 'Solstice.Whitespace',
            message: 'Remove the space at the start or end. A sentence is one message, never glued from pieces.',
        });
    }

    if (count > maxVariants) {
        problems.push({
            check: 'Solstice.Branches',
            message: `This message expands to ${count} strings. Keep it to ${maxVariants} or split it into keys.`,
        });
    }

    for (const pronoun of pronounsOutsideSelect(elements)) {
        problems.push({
            check: 'Solstice.Pronouns',
            message: `Use the person's name or put '${pronoun}' in a select on a pronoun argument with 'they' as other.`,
        });
    }

    for (const tag of tagsIn(elements).filter((name) => boldTags.has(name))) {
        problems.push({ check: 'Solstice.Bold', message: `Remove the bold tag <${tag}>.` });
    }

    return problems;
};

const countVariants = (elements: MessageFormatElement[]): number =>
    elements.reduce((product, element) => {
        if (isTagElement(element)) {
            return product * countVariants(element.children);
        }

        if (isSelectElement(element) || isPluralElement(element)) {
            return (
                product * Object.values(element.options).reduce((sum, option) => sum + countVariants(option.value), 0)
            );
        }

        return product;
    }, 1);

const pluralSample = (key: string, element: PluralElement): number => {
    const exact = /^=(\d+)$/.exec(key)?.[1];
    const rules = new Intl.PluralRules('en', { type: element.pluralType });

    return exact === undefined
        ? (pluralCandidates.find((n) => rules.select(n) === key) ?? sampleValue)
        : Number(exact) - element.offset;
};

const expand = (elements: MessageFormatElement[], pound?: number): Variant[] =>
    elements.reduce<Variant[]>(
        (variants, element) =>
            variants.flatMap((variant) =>
                expandElement(element, pound).map((next) => ({
                    text: variant.text + next.text,
                    branches: [...variant.branches, ...next.branches],
                })),
            ),
        [{ text: '', branches: [] }],
    );

const expandElement = (element: MessageFormatElement, pound?: number): Variant[] => {
    if (isLiteralElement(element)) {
        return [{ text: element.value, branches: [] }];
    }

    if (isPoundElement(element)) {
        return [{ text: String(pound ?? sampleValue), branches: [] }];
    }

    if (isTagElement(element)) {
        return expand(element.children, pound);
    }

    if (isSelectElement(element)) {
        return Object.entries(element.options).flatMap(([key, option]) =>
            expand(option.value).map((variant) => ({
                text: variant.text,
                branches: [`${element.value}: ${key}`, ...variant.branches],
            })),
        );
    }

    if (isPluralElement(element)) {
        return Object.entries(element.options).flatMap(([key, option]) =>
            expand(option.value, pluralSample(key, element)).map((variant) => ({
                text: variant.text,
                branches: [`${element.value}: ${key}`, ...variant.branches],
            })),
        );
    }

    return [{ text: String(sampleValue), branches: [] }];
};

const pronounsOutsideSelect = (elements: MessageFormatElement[]): string[] =>
    elements.flatMap((element) => {
        if (isLiteralElement(element)) {
            return [...element.value.matchAll(genderedPronoun)].map(([pronoun]) => pronoun);
        }

        if (isTagElement(element)) {
            return pronounsOutsideSelect(element.children);
        }

        if (isPluralElement(element) || (isSelectElement(element) && element.value !== 'pronoun')) {
            return Object.values(element.options).flatMap((option) => pronounsOutsideSelect(option.value));
        }

        return [];
    });

const tagsIn = (elements: MessageFormatElement[]): string[] =>
    elements.flatMap((element) => {
        if (isTagElement(element)) {
            return [element.value, ...tagsIn(element.children)];
        }

        if (isSelectElement(element) || isPluralElement(element)) {
            return Object.values(element.options).flatMap((option) => tagsIn(option.value));
        }

        return [];
    });
