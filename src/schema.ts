import { elementTypes, keyPattern } from './element-types.ts';

import { Ajv2020 } from 'ajv/dist/2020.js';

export const catalogSchema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://unpkg.com/@bysolstice/proof/catalog.schema.json',
    title: 'Solstice catalog',
    description: 'A catalog whose every leaf key ends in its element type, as COPY.md lists them.',
    $ref: '#/$defs/group',
    $defs: {
        group: {
            type: 'object',
            patternProperties: {
                [keyPattern(elementTypes)]: { type: 'string' },
            },
            additionalProperties: { $ref: '#/$defs/group' },
        },
    },
} as const;

export type UntypedKey = {
    pointer: string;
    message: string;
};

const validate = new Ajv2020({ allErrors: true }).compile(catalogSchema);

export const untypedKeys = (catalog: unknown): UntypedKey[] =>
    validate(catalog)
        ? []
        : (validate.errors ?? [])
              .filter((error) => error.keyword === 'type')
              .map((error) => ({
                  pointer: error.instancePath,
                  message: error.schemaPath.startsWith('#/patternProperties/')
                      ? 'A key with an element-type suffix holds a string.'
                      : 'This key has no element-type suffix. End it in the type of the string it holds.',
              }));
