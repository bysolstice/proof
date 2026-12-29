import { elementTypes, keyPattern } from './element-types.ts';

import ajvErrors from 'ajv-errors';
import { Ajv2020 } from 'ajv/dist/2020.js';

const typedKey = keyPattern(elementTypes);

const untypedKey = 'This key has no element-type suffix. End it in the type of the string it holds.';

export const catalogSchema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://unpkg.com/@bysolstice/proof/catalog.schema.json',
    title: 'Solstice catalog',
    description:
        'A catalog of plain strings, nested or flat, whose every leaf key ends in its element type, as COPY.md lists them.',
    $ref: '#/$defs/group',
    $defs: {
        group: {
            type: 'object',
            patternProperties: {
                [typedKey]: { type: 'string', errorMessage: 'A key with an element-type suffix holds a string.' },
            },
            additionalProperties: { $ref: '#/$defs/group' },
            errorMessage: { type: untypedKey },
        },
    },
} as const;

const formatJsMessageSchema = {
    type: 'object',
    properties: {
        defaultMessage: { type: 'string', errorMessage: "A message's defaultMessage is a string." },
        description: { type: ['string', 'object'], errorMessage: "A message's description is a string or an object." },
    },
    required: ['defaultMessage'],
    errorMessage: {
        type: 'A FormatJS catalog holds a message object, with a defaultMessage, under each ID.',
        required: 'This message has no defaultMessage.',
    },
} as const;

export const formatJsMessagesSchema = { type: 'object', additionalProperties: formatJsMessageSchema } as const;

export const formatJsCatalogSchema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://unpkg.com/@bysolstice/proof/formatjs-catalog.schema.json',
    title: 'Solstice FormatJS catalog',
    description: 'A FormatJS source catalog whose every message ID ends in its element type, as COPY.md lists them.',
    type: 'object',
    patternProperties: {
        [typedKey]: { $ref: '#/$defs/message' },
    },
    additionalProperties: { not: {}, errorMessage: untypedKey },
    $defs: {
        message: formatJsMessageSchema,
    },
} as const;

type UntypedKey = {
    pointer: string;
    message: string;
};

export const ajv = ajvErrors.default(new Ajv2020({ allErrors: true, allowUnionTypes: true }));

export const untypedKeys = (catalog: unknown, schema: object = catalogSchema): UntypedKey[] => {
    const validate = ajv.compile(schema);

    return validate(catalog)
        ? []
        : (validate.errors ?? []).map((error) => ({ pointer: error.instancePath, message: error.message ?? '' }));
};
