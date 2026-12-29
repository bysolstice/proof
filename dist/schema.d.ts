declare const typedKey: string;
export declare const catalogSchema: {
    readonly $schema: 'https://json-schema.org/draft/2020-12/schema';
    readonly $id: 'https://unpkg.com/@bysolstice/proof/catalog.schema.json';
    readonly title: 'Solstice catalog';
    readonly description: 'A catalog of plain strings, nested or flat, whose every leaf key ends in its element type, as COPY.md lists them.';
    readonly $ref: '#/$defs/group';
    readonly $defs: {
        readonly group: {
            readonly type: 'object';
            readonly patternProperties: {
                readonly [typedKey]: {
                    readonly type: 'string';
                    readonly errorMessage: 'A key with an element-type suffix holds a string.';
                };
            };
            readonly additionalProperties: {
                readonly $ref: '#/$defs/group';
            };
            readonly errorMessage: {
                readonly type: "This key has no element-type suffix. End it in the type of the string it holds.";
            };
        };
    };
};
export declare const formatJsMessagesSchema: {
    readonly type: 'object';
    readonly additionalProperties: {
        readonly type: 'object';
        readonly properties: {
            readonly defaultMessage: {
                readonly type: 'string';
                readonly errorMessage: "A message's defaultMessage is a string.";
            };
            readonly description: {
                readonly type: readonly ['string', 'object'];
                readonly errorMessage: "A message's description is a string or an object.";
            };
        };
        readonly required: readonly ['defaultMessage'];
        readonly errorMessage: {
            readonly type: 'A FormatJS catalog holds a message object, with a defaultMessage, under each ID.';
            readonly required: 'This message has no defaultMessage.';
        };
    };
};
export declare const formatJsCatalogSchema: {
    readonly $schema: 'https://json-schema.org/draft/2020-12/schema';
    readonly $id: 'https://unpkg.com/@bysolstice/proof/formatjs-catalog.schema.json';
    readonly title: 'Solstice FormatJS catalog';
    readonly description: 'A FormatJS source catalog whose every message ID ends in its element type, as COPY.md lists them.';
    readonly type: 'object';
    readonly patternProperties: {
        readonly [typedKey]: {
            readonly $ref: '#/$defs/message';
        };
    };
    readonly additionalProperties: {
        readonly not: {};
        readonly errorMessage: "This key has no element-type suffix. End it in the type of the string it holds.";
    };
    readonly $defs: {
        readonly message: {
            readonly type: 'object';
            readonly properties: {
                readonly defaultMessage: {
                    readonly type: 'string';
                    readonly errorMessage: "A message's defaultMessage is a string.";
                };
                readonly description: {
                    readonly type: readonly ['string', 'object'];
                    readonly errorMessage: "A message's description is a string or an object.";
                };
            };
            readonly required: readonly ['defaultMessage'];
            readonly errorMessage: {
                readonly type: 'A FormatJS catalog holds a message object, with a defaultMessage, under each ID.';
                readonly required: 'This message has no defaultMessage.';
            };
        };
    };
};
type UntypedKey = {
    pointer: string;
    message: string;
};
export declare const ajv: import("ajv/dist/core.js").default;
export declare const untypedKeys: (catalog: unknown, schema?: object) => UntypedKey[];
export {};
