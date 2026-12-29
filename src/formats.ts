import type { Catalog, CatalogEntry, CatalogError } from './catalog.ts';
import { ajv, catalogSchema, formatJsCatalogSchema, formatJsMessagesSchema } from './schema.ts';

export type Reading = {
    errors: CatalogError[];
    messages: CatalogEntry[];
    descriptions: CatalogEntry[];
};

type CatalogFormat = {
    read: (catalog: Catalog) => Reading;
    schema: object;
};

const validateFormatJs = ajv.compile(formatJsMessagesSchema);

const disjunction = new Intl.ListFormat('en', { type: 'disjunction' });

const fieldEntries = (catalog: Catalog, field: string): CatalogEntry[] =>
    catalog.entries.flatMap((entry) => {
        const [id, name, ...rest] = entry.keys;

        return id !== undefined && name === field && rest.length === 0 ? [{ ...entry, keys: [id], key: id }] : [];
    });

const readFormatJs = (catalog: Catalog): Reading => {
    const skipShape = catalog.structureErrors.length > 0 || validateFormatJs(catalog.value);
    const errors = (skipShape ? [] : (validateFormatJs.errors ?? [])).map((error) => {
        const { line, column } = catalog.locate(error.instancePath);

        return { message: error.message ?? '', line, column };
    });

    return {
        errors: [...catalog.structureErrors, ...errors],
        messages: fieldEntries(catalog, 'defaultMessage'),
        descriptions: fieldEntries(catalog, 'description'),
    };
};

export const formats = {
    strings: {
        read: (catalog) => ({ errors: [...catalog.errors], messages: [...catalog.entries], descriptions: [] }),
        schema: catalogSchema,
    },
    formatjs: { read: readFormatJs, schema: formatJsCatalogSchema },
} as const satisfies Record<string, CatalogFormat>;

export type Format = keyof typeof formats;

export const formatNames = disjunction.format(Object.keys(formats));

export const isFormat = (name: string): name is Format => Object.hasOwn(formats, name);
