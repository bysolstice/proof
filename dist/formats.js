import { ajv, catalogSchema, formatJsCatalogSchema, formatJsMessagesSchema } from './schema.js';
const validateFormatJs = ajv.compile(formatJsMessagesSchema);
const disjunction = new Intl.ListFormat('en', { type: 'disjunction' });
const fieldEntries = (catalog, field) => catalog.entries.flatMap((entry) => {
    const [id, name, ...rest] = entry.keys;
    return id !== undefined && name === field && rest.length === 0 ? [{ ...entry, keys: [id], key: id }] : [];
});
const readFormatJs = (catalog) => {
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
};
export const formatNames = disjunction.format(Object.keys(formats));
export const isFormat = (name) => Object.hasOwn(formats, name);
