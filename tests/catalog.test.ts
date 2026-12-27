import { Catalog } from '../src/catalog.ts';
import { untypedKeys } from '../src/schema.ts';

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, onTestFinished, test } from 'vite-plus/test';

describe('Catalog', () => {
    test('places each string at its first character, whatever ends its lines', () => {
        // Given
        const texts = [
            '{\n"a": {\n"saveButton": "Save"}}',
            '{\r\n"a": {\r\n"saveButton": "Save"}}',
            '{\r"a": {\r"saveButton": "Save"}}',
        ];

        // When
        const entries = texts.map((text) => new Catalog(text).entries);

        // Then
        expect(entries).toEqual(
            texts.map(() => [{ keys: ['a', 'saveButton'], key: 'saveButton', value: 'Save', line: 3, column: 16 }]),
        );
    });

    test('rejects every value that is neither a string nor a group, and lints none inside it', () => {
        // Given
        const catalog = new Catalog('{"listItems": ["Revoke key", {"saveButton": "x"}], "count": 3, "on": true}');

        // When / Then
        expect(catalog.errors).toEqual([
            { message: 'A catalog holds only strings and groups of keys.', line: 1, column: 15 },
            { message: 'A catalog holds only strings and groups of keys.', line: 1, column: 61 },
            { message: 'A catalog holds only strings and groups of keys.', line: 1, column: 70 },
        ]);
        expect(catalog.entries).toEqual([]);
    });

    test('rejects a key written twice in one group', () => {
        // Given
        const catalog = new Catalog('{"saveButton": "Save", "saveButton": "Keep"}');

        // When / Then
        expect(catalog.errors).toEqual([
            { message: "The key 'saveButton' appears twice in this group.", line: 1, column: 24 },
        ]);
    });

    test('reads a file that starts with a byte order mark', async () => {
        // Given
        const directory = await mkdtemp(join(tmpdir(), 'catalog-'));
        const path = join(directory, 'bom.json');

        onTestFinished(() => rm(directory, { recursive: true }));
        await writeFile(path, '\uFEFF{"saveButton":"Save"}');

        // When
        const catalog = await Catalog.read(path);

        // Then
        expect(catalog.errors).toEqual([]);
        expect(catalog.entries.map(({ line, column }) => ({ line, column }))).toEqual([{ line: 1, column: 16 }]);
    });

    test('locates the keys the schema rejects, escaped characters included', () => {
        // Given
        const catalog = new Catalog('{\n    "a/b~c": "x"\n}');

        // When
        const located = untypedKeys(catalog.value).map((untyped) => catalog.locate(untyped.pointer));

        // Then
        expect(located).toEqual([{ keys: ['a/b~c'], line: 2, column: 5 }]);
    });
});
