export declare const catalogSchema: {
    readonly $schema: 'https://json-schema.org/draft/2020-12/schema';
    readonly $id: 'https://unpkg.com/@bysolstice/proof/catalog.schema.json';
    readonly title: 'Solstice catalog';
    readonly description: 'A catalog whose every leaf key ends in its element type, as COPY.md lists them.';
    readonly $ref: '#/$defs/group';
    readonly $defs: {
        readonly group: {
            readonly type: 'object';
            readonly patternProperties: {
                readonly [x: string]: {
                    readonly type: 'string';
                };
            };
            readonly additionalProperties: {
                readonly $ref: '#/$defs/group';
            };
        };
    };
};
type UntypedKey = {
    pointer: string;
    message: string;
};
export declare const untypedKeys: (catalog: unknown) => UntypedKey[];
export {};
